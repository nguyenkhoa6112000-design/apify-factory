import dns from 'node:dns/promises';
import { mapWithConcurrency } from './http.mjs';

const EMAIL_SYNTAX_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const DISPOSABLE_DOMAINS = new Set([
    'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'sharklasers.com',
    'yopmail.com', 'yopmail.fr', 'yopmail.net', 'tempmail.com', 'temp-mail.org', 'temp-mail.io',
    '10minutemail.com', '10minutemail.net', 'trashmail.com', 'trashmail.net', 'trashmail.me',
    'dispostable.com', 'maildrop.cc', 'getnada.com', 'nada.email', 'mohmal.com', 'fakeinbox.com',
    'mailnesia.com', 'throwawaymail.com', 'mintemail.com', 'mytemp.email', 'emailondeck.com',
    'burnermail.io', 'grr.la', 'guerrillamailblock.com', 'spam4.me', 'harakirimail.com',
    'mailcatch.com', 'tempr.email', 'discard.email', 'tmpmail.org', 'tmpmail.net', 'dropmail.me',
    'moakt.com', 'inboxkitten.com', 'mailtemp.info', 'tempmailo.com', 'crazymailing.com',
    'getairmail.com', 'anonbox.net', 'binkmail.com', 'bobmail.info', 'chammy.info', 'devnullmail.com',
    'dodgit.com', 'e4ward.com', 'gishpuppy.com', 'haltospam.com', 'jetable.org', 'kasmail.com',
    'klzlk.com', 'mail-temporaire.fr', 'mailexpire.com', 'mailforspam.com', 'mailin8r.com',
    'mailinator2.com', 'mailnull.com', 'meltmail.com', 'mt2015.com', 'mytrashmail.com',
    'nobulk.com', 'noclickemail.com', 'nogmailspam.info', 'nomail.xl.cx', 'nospamfor.us',
    'nowmymail.com', 'pookmail.com', 'shortmail.net', 'sneakemail.com', 'sogetthis.com',
    'spamavert.com', 'spambox.us', 'spamcannon.com', 'spamcon.org', 'spamcorptastic.com',
    'spamcowboy.com', 'spamday.com', 'spamex.com', 'spamfree24.org', 'spamgourmet.com',
    'spamherelots.com', 'spamhereplease.com', 'spamhole.com', 'spaml.com', 'spammotel.com',
    'spamobox.com', 'spamspot.com', 'spamthis.co.uk', 'tempalias.com', 'tempemail.net',
    'tempinbox.com', 'tempomail.fr', 'temporaryemail.net', 'temporaryinbox.com', 'thankyou2010.com',
    'thisisnotmyrealemail.com', 'tmailinator.com', 'tradermail.info', 'trash-mail.at',
    'trash2009.com', 'trashemail.de', 'trashymail.com', 'wegwerfmail.de', 'wegwerfmail.net',
    'wh4f.org', 'willhackforfood.biz', 'zoemail.org', 'mail.tm', 'mail.gw', 'internxt.com',
]);

const FREE_PROVIDERS = new Set([
    'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.uk', 'outlook.com', 'hotmail.com',
    'live.com', 'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me',
    'protonmail.com', 'zoho.com', 'yandex.com', 'yandex.ru', 'mail.com', 'gmx.com', 'gmx.net',
    'fastmail.com', 'tutanota.com', 'hey.com', 'pm.me', 'qq.com', '163.com',
]);

const ROLE_PREFIXES = new Set([
    'admin', 'administrator', 'billing', 'careers', 'contact', 'enquiries', 'feedback',
    'finance', 'hello', 'help', 'hr', 'info', 'jobs', 'legal', 'mail', 'marketing',
    'media', 'news', 'no-reply', 'noreply', 'office', 'ops', 'orders', 'partners',
    'postmaster', 'press', 'privacy', 'recruiting', 'sales', 'security', 'service',
    'support', 'team', 'webmaster',
]);

const TYPO_MAP = {
    'gmial.com': 'gmail.com',
    'gmal.com': 'gmail.com',
    'gmai.com': 'gmail.com',
    'gmail.co': 'gmail.com',
    'gmail.con': 'gmail.com',
    'gamil.com': 'gmail.com',
    'hotmial.com': 'hotmail.com',
    'hotmal.com': 'hotmail.com',
    'outlok.com': 'outlook.com',
    'outllok.com': 'outlook.com',
    'yaho.com': 'yahoo.com',
    'yahooo.com': 'yahoo.com',
    'iclud.com': 'icloud.com',
    'protomail.com': 'protonmail.com',
};

function detectMailProvider(mxHosts) {
    const joined = mxHosts.join(' ').toLowerCase();
    if (!joined) return 'None';
    if (/google\.com|googlemail\.com|aspmx\.l\.google/.test(joined)) return 'Google Workspace';
    if (/protection\.outlook\.com|mail\.eo\.outlook/.test(joined)) return 'Microsoft 365';
    if (/pphosted\.com|proofpoint/.test(joined)) return 'Proofpoint';
    if (/mimecast/.test(joined)) return 'Mimecast';
    if (/protonmail\.ch/.test(joined)) return 'Proton Mail';
    if (/zoho\.(com|eu|in)/.test(joined)) return 'Zoho Mail';
    if (/messagingengine\.com/.test(joined)) return 'Fastmail';
    if (/amazonses\.com/.test(joined)) return 'Amazon SES';
    if (/mailgun\.org/.test(joined)) return 'Mailgun';
    if (/mx\.cloudflare\.net/.test(joined)) return 'Cloudflare Email';
    if (/yahoodns\.net/.test(joined)) return 'Yahoo Mail';
    if (/icloud\.com|me\.com/.test(joined)) return 'Apple iCloud';
    if (/barracudanetworks/.test(joined)) return 'Barracuda';
    return 'Custom / Self-Hosted';
}

function createResolver() {
    const r = new dns.Resolver({ timeout: 5000, tries: 2 });
    try {
        r.setServers(['1.1.1.1', '8.8.8.8', '9.9.9.9']);
    } catch {}
    return r;
}

async function resolveDomainDns(domain, resolver) {
    const out = {
        hasMx: false,
        mxRecords: [],
        primaryMx: null,
        mailProvider: 'None',
        hasSpf: false,
        hasDmarc: false,
        dmarcPolicy: null,
        dnsError: null,
    };

    try {
        let mx = [];
        try {
            mx = await resolver.resolveMx(domain);
        } catch (err) {
            if (err?.code === 'ENODATA' || err?.code === 'ENOTFOUND') {
                mx = [];
            } else {
                // Fallback to default system resolver if custom UDP is restricted
                mx = await dns.resolveMx(domain).catch(() => []);
            }
        }
        mx.sort((a, b) => a.priority - b.priority);
        out.mxRecords = mx.map((m) => m.exchange.toLowerCase());
        out.hasMx = out.mxRecords.length > 0;
        out.primaryMx = out.mxRecords[0] || null;
        out.mailProvider = detectMailProvider(out.mxRecords);
    } catch (err) {
        out.dnsError = err?.code || err?.message || 'dns_error';
    }

    // Parallel SPF + DMARC TXT checks (best-effort)
    const [txtRes, dmarcRes] = await Promise.all([
        resolver.resolveTxt(domain).catch(() => []),
        resolver.resolveTxt(`_dmarc.${domain}`).catch(() => []),
    ]);
    const txtFlat = txtRes.map((chunks) => chunks.join(''));
    const dmarcFlat = dmarcRes.map((chunks) => chunks.join(''));
    out.hasSpf = txtFlat.some((s) => /^v=spf1\b/i.test(s));
    const dmarcRec = dmarcFlat.find((s) => /^v=DMARC1\b/i.test(s));
    if (dmarcRec) {
        out.hasDmarc = true;
        const pm = dmarcRec.match(/\bp=(none|quarantine|reject)\b/i);
        out.dmarcPolicy = pm ? pm[1].toLowerCase() : 'present';
    }

    return out;
}

export async function verifyEmails({
    emails = ['press@stripe.com', 'info@anthropic.com', 'test@mailinator.com', 'typo@gmial.com', 'nobody@nonexistent-domain-998877.xyz'],
    concurrency = 10,
} = {}) {
    const cleaned = [...new Set((emails || []).map((e) => String(e || '').trim().toLowerCase()).filter(Boolean))];
    const scrapedAt = new Date().toISOString();
    const resolver = createResolver();

    // Pre-resolve unique valid domains concurrently (massive speed boost!)
    const uniqueDomains = [...new Set(
        cleaned
            .filter((e) => EMAIL_SYNTAX_RE.test(e))
            .map((e) => e.split('@')[1])
            .filter(Boolean)
    )];

    const domainCache = new Map();
    await mapWithConcurrency(uniqueDomains, Math.min(concurrency, 12), async (domain) => {
        const info = await resolveDomainDns(domain, resolver);
        domainCache.set(domain, info);
    });

    return cleaned.map((email) => {
        const syntaxValid = EMAIL_SYNTAX_RE.test(email);
        const [localPart = '', domain = ''] = email.split('@');
        const didYouMean = TYPO_MAP[domain] ? `${localPart}@${TYPO_MAP[domain]}` : null;
        const isDisposable = DISPOSABLE_DOMAINS.has(domain);
        const isFreeProvider = FREE_PROVIDERS.has(domain);
        const isRoleBased = ROLE_PREFIXES.has(localPart.split('+')[0]);
        const dnsInfo = domainCache.get(domain) || {
            hasMx: false,
            mxRecords: [],
            primaryMx: null,
            mailProvider: 'None',
            hasSpf: false,
            hasDmarc: false,
            dmarcPolicy: null,
        };

        const reasons = [];
        let score = 0;

        if (!syntaxValid) {
            reasons.push('invalid_syntax');
        } else {
            score += 20;
            if (dnsInfo.hasMx) {
                score += 45;
            } else {
                reasons.push('no_mx_records');
            }
            if (dnsInfo.hasSpf) score += 15;
            if (dnsInfo.hasDmarc) score += 10;
            if (!isDisposable) score += 10;

            if (isDisposable) {
                score = Math.min(score, 15);
                reasons.push('disposable_domain');
            }
            if (didYouMean) {
                score = Math.min(score, 20);
                reasons.push('possible_domain_typo');
            }
            if (isRoleBased) {
                score = Math.max(0, score - 12);
                reasons.push('role_based_address');
            }
            if (isFreeProvider) {
                reasons.push('free_webmail_provider');
            }
        }

        let status = 'invalid';
        if (syntaxValid && dnsInfo.hasMx && !isDisposable && !didYouMean) {
            status = isRoleBased || (!dnsInfo.hasSpf && !dnsInfo.hasDmarc) ? 'risky' : 'valid';
        } else if (syntaxValid && dnsInfo.hasMx && isDisposable) {
            status = 'risky';
        }

        return {
            email,
            status,
            deliverabilityScore: score,
            syntaxValid,
            domain: domain || null,
            hasMx: dnsInfo.hasMx,
            primaryMx: dnsInfo.primaryMx,
            mxCount: dnsInfo.mxRecords.length,
            mailProvider: dnsInfo.mailProvider,
            hasSpf: dnsInfo.hasSpf,
            hasDmarc: dnsInfo.hasDmarc,
            dmarcPolicy: dnsInfo.dmarcPolicy,
            isDisposable,
            isFreeProvider,
            isRoleBased,
            didYouMean,
            reasons,
            verifiedAt: scrapedAt,
        };
    });
}
