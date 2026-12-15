import { fetchJson, fetchText, mapWithConcurrency, stripHtml } from './http.mjs';
import { isSafePublicUrl } from './web-markdown-adapter.mjs';

function decodeXml(s) {
    if (!s) return '';
    return s
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .trim();
}

function getTag(xml, tag) {
    const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return m ? decodeXml(m[1]) : '';
}

function parsePodcastRss(xml, maxEpisodes = 5) {
    // Header portion before first <item>
    const firstItemIdx = xml.search(/<item[\s>]/i);
    const channelHead = firstItemIdx > 0 ? xml.slice(0, firstItemIdx) : xml;

    const emailMatch = channelHead.match(/<itunes:email>([^<]+)<\/itunes:email>/i)
        || channelHead.match(/<managingEditor>([^<]+)<\/managingEditor>/i);
    const rawEmail = emailMatch ? decodeXml(emailMatch[1]) : '';
    const emailExtract = rawEmail.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,15}/);
    const hostEmail = emailExtract ? emailExtract[0].toLowerCase() : null;

    const author = getTag(channelHead, 'itunes:author') || getTag(channelHead, 'itunes:name') || null;
    const websiteUrl = getTag(channelHead, 'link') || null;
    const language = getTag(channelHead, 'language') || null;
    const description = stripHtml(getTag(channelHead, 'description') || getTag(channelHead, 'itunes:summary')).slice(0, 1200) || null;

    const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
    const totalEpisodesInFeed = itemMatches.length;

    const episodes = [];
    for (const block of itemMatches.slice(0, maxEpisodes)) {
        const epTitle = getTag(block, 'title');
        const pubRaw = getTag(block, 'pubDate');
        let publishedAt = null;
        if (pubRaw) {
            const d = new Date(pubRaw);
            if (!Number.isNaN(d.getTime())) publishedAt = d.toISOString();
        }
        const encMatch = block.match(/<enclosure[^>]+>/i);
        const audioUrl = encMatch?.[0].match(/url=["']([^"']+)["']/i)?.[1] || null;
        const audioBytesRaw = encMatch?.[0].match(/length=["'](\d+)["']/i)?.[1];
        const duration = getTag(block, 'itunes:duration') || null;
        const epLink = getTag(block, 'link') || null;
        const summary = stripHtml(getTag(block, 'itunes:summary') || getTag(block, 'description')).slice(0, 1000) || null;

        episodes.push({
            episodeTitle: epTitle,
            publishedAt,
            duration,
            audioUrl: audioUrl ? decodeXml(audioUrl) : null,
            audioSizeBytes: audioBytesRaw ? Number(audioBytesRaw) : null,
            episodeUrl: epLink,
            summary,
        });
    }

    return {
        hostEmail,
        author,
        websiteUrl,
        language,
        description,
        totalEpisodesInFeed,
        episodes,
    };
}

export async function fetchPodcasts({
    mode = 'shows',
    searchTerm = 'artificial intelligence',
    country = 'us',
    feedUrls = [],
    onlyWithEmail = false,
    maxShows = 15,
    maxEpisodesPerShow = 5,
    maxItems = 50,
    concurrency = 4,
} = {}) {
    const scrapedAt = new Date().toISOString();
    const shows = [];

    // 1. Direct RSS feed URLs if provided
    for (const raw of feedUrls || []) {
        const u = String(raw || '').trim();
        if (isSafePublicUrl(u)) {
            shows.push({
                podcastId: null,
                showTitle: u,
                artistName: null,
                primaryGenre: null,
                genres: [],
                country: String(country || 'us').toUpperCase(),
                trackCount: null,
                explicit: false,
                artworkUrl: null,
                applePodcastUrl: null,
                feedUrl: u,
            });
        }
    }

    // 2. Apple Podcasts official public search API
    if (shows.length === 0 || searchTerm) {
        const limit = Math.min(200, Math.max(5, maxShows * (onlyWithEmail ? 2 : 1)));
        const cc = String(country || 'us').trim().toLowerCase();
        const url = `https://itunes.apple.com/search?media=podcast&term=${encodeURIComponent(searchTerm || 'technology')}&country=${encodeURIComponent(cc)}&limit=${limit}`;
        const res = await fetchJson(url, { timeoutMs: 15000, retries: 2 });
        const list = Array.isArray(res.data?.results) ? res.data.results : [];
        for (const r of list) {
            if (!r.feedUrl || !isSafePublicUrl(r.feedUrl)) continue;
            shows.push({
                podcastId: String(r.collectionId || r.trackId || ''),
                showTitle: r.collectionName || r.trackName || '',
                artistName: r.artistName || null,
                primaryGenre: r.primaryGenreName || null,
                genres: Array.isArray(r.genres) ? r.genres : [],
                country: r.country || cc.toUpperCase(),
                trackCount: Number(r.trackCount || 0),
                explicit: r.collectionExplicitness === 'explicit',
                artworkUrl: r.artworkUrl600 || r.artworkUrl100 || null,
                applePodcastUrl: r.collectionViewUrl || null,
                feedUrl: r.feedUrl,
            });
        }
    }

    const dedupedShows = [];
    const seenFeeds = new Set();
    for (const s of shows) {
        if (seenFeeds.has(s.feedUrl)) continue;
        seenFeeds.add(s.feedUrl);
        dedupedShows.push(s);
        if (dedupedShows.length >= (onlyWithEmail ? maxShows * 2 : maxShows)) break;
    }

    // Enrich shows concurrently via their live RSS XML feeds
    const enriched = await mapWithConcurrency(dedupedShows, concurrency, async (show) => {
        const rss = await fetchText(show.feedUrl, { timeoutMs: 12000, retries: 1 });
        if (!rss.ok || !rss.text) {
            return { ...show, hostEmail: null, websiteUrl: null, description: null, episodes: [], totalEpisodesInFeed: show.trackCount || 0 };
        }
        const parsed = parsePodcastRss(rss.text, mode === 'episodes' ? maxEpisodesPerShow : 1);
        return {
            ...show,
            showTitle: show.showTitle === show.feedUrl ? (getTag(rss.text, 'title') || show.feedUrl) : show.showTitle,
            artistName: show.artistName || parsed.author,
            hostEmail: parsed.hostEmail,
            websiteUrl: parsed.websiteUrl,
            language: parsed.language,
            description: parsed.description,
            totalEpisodesInFeed: parsed.totalEpisodesInFeed || show.trackCount || 0,
            episodes: parsed.episodes,
        };
    });

    const filteredShows = enriched.filter((s) => !onlyWithEmail || Boolean(s.hostEmail)).slice(0, maxShows);

    if (mode === 'episodes') {
        const rows = [];
        for (const s of filteredShows) {
            for (const ep of s.episodes || []) {
                rows.push({
                    recordType: 'episode',
                    podcastId: s.podcastId,
                    showTitle: s.showTitle,
                    artistName: s.artistName,
                    hostEmail: s.hostEmail,
                    primaryGenre: s.primaryGenre,
                    episodeTitle: ep.episodeTitle,
                    publishedAt: ep.publishedAt,
                    duration: ep.duration,
                    audioUrl: ep.audioUrl,
                    audioSizeBytes: ep.audioSizeBytes,
                    episodeUrl: ep.episodeUrl,
                    summary: ep.summary,
                    feedUrl: s.feedUrl,
                    applePodcastUrl: s.applePodcastUrl,
                    scrapedAt,
                });
                if (rows.length >= maxItems) return rows;
            }
        }
        return rows;
    }

    return filteredShows.slice(0, maxItems).map((s) => {
        const latest = s.episodes?.[0] || null;
        return {
            recordType: 'show',
            podcastId: s.podcastId,
            showTitle: s.showTitle,
            artistName: s.artistName,
            hostEmail: s.hostEmail,
            websiteUrl: s.websiteUrl,
            primaryGenre: s.primaryGenre,
            genres: s.genres,
            country: s.country,
            language: s.language || null,
            episodeCount: s.totalEpisodesInFeed,
            latestEpisodeTitle: latest?.episodeTitle || null,
            latestEpisodeDate: latest?.publishedAt || null,
            explicit: s.explicit,
            artworkUrl: s.artworkUrl,
            feedUrl: s.feedUrl,
            applePodcastUrl: s.applePodcastUrl,
            description: s.description,
            scrapedAt,
        };
    });
}
