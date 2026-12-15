#!/usr/bin/env node
/**
 * FastData Studio — Cohesive 256x256 Apify Store Icon Generator
 * Pure Node.js (zero external dependencies) SDF + 2x2 SSAA vector rasterizer.
 * Generates 13 high-CTR 256x256 24-bit RGB PNG icons into assets/icons/.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'icons');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Color & Math Helpers
// ---------------------------------------------------------------------------
function hex(h) {
  const s = h.replace('#', '');
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
  ];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  const k = clamp(t, 0, 1);
  return [
    c1[0] + (c2[0] - c1[0]) * k,
    c1[1] + (c2[1] - c1[1]) * k,
    c1[2] + (c2[2] - c1[2]) * k,
  ];
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function rotPt(x, y, cx, cy, rad) {
  const dx = x - cx;
  const dy = y - cy;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [dx * c + dy * s, -dx * s + dy * c];
}

// ---------------------------------------------------------------------------
// 2D Signed Distance Functions (normalized canvas [-1, 1] x [-1, 1])
// ---------------------------------------------------------------------------
function sdCircle(x, y, cx, cy, r) {
  return Math.hypot(x - cx, y - cy) - r;
}

function sdEllipseApprox(x, y, cx, cy, rx, ry, rot = 0) {
  const [px, py] = rot ? rotPt(x, y, cx, cy, rot) : [x - cx, y - cy];
  const k0 = Math.hypot(px / rx, py / ry);
  if (k0 === 0) return -Math.min(rx, ry);
  const k1 = Math.hypot(px / (rx * rx), py / (ry * ry));
  return (k0 * (k0 - 1)) / k1;
}

function sdRoundRect(x, y, cx, cy, hw, hh, r, rot = 0) {
  const [px, py] = rot ? rotPt(x, y, cx, cy, rot) : [x - cx, y - cy];
  const qx = Math.abs(px) - hw + r;
  const qy = Math.abs(py) - hh + r;
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
}

function sdSegment(x, y, ax, ay, bx, by) {
  const pax = x - ax;
  const pay = y - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay + 1e-12), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sdCapsule(x, y, ax, ay, bx, by, r) {
  return sdSegment(x, y, ax, ay, bx, by) - r;
}

function sdRing(x, y, cx, cy, r, halfW) {
  return Math.abs(Math.hypot(x - cx, y - cy) - r) - halfW;
}

function sdArc(x, y, cx, cy, r, startRad, endRad, halfW) {
  const dx = x - cx;
  const dy = y - cy;
  let ang = Math.atan2(dy, dx);
  // Normalize relative to midpoint of arc
  const mid = 0.5 * (startRad + endRad);
  const halfSpan = 0.5 * (endRad - startRad);
  let diff = ang - mid;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) <= halfSpan) {
    return Math.abs(Math.hypot(dx, dy) - r) - halfW;
  }
  const ex1 = cx + Math.cos(startRad) * r;
  const ey1 = cy + Math.sin(startRad) * r;
  const ex2 = cx + Math.cos(endRad) * r;
  const ey2 = cy + Math.sin(endRad) * r;
  return Math.min(Math.hypot(x - ex1, y - ey1), Math.hypot(x - ex2, y - ey2)) - halfW;
}

function sdPolygon(x, y, pts) {
  const n = pts.length;
  let d2 = Infinity;
  let s = 1;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const ex = xj - xi;
    const ey = yj - yi;
    const wx = x - xi;
    const wy = y - yi;
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12), 0, 1);
    const bx = wx - ex * t;
    const by = wy - ey * t;
    const cur = bx * bx + by * by;
    if (cur < d2) d2 = cur;
    const c1 = y >= yi;
    const c2 = y < yj;
    const c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d2);
}

function sdPolyline(x, y, pts, r) {
  let d = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const cur = sdSegment(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (cur < d) d = cur;
  }
  return d - r;
}

function sdHexagon(x, y, cx, cy, r, rot = 0) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return sdPolygon(x, y, pts);
}

function sdLeaf(x, y, cx, cy, length, bulge, rot = 0) {
  const [px, py] = rotPt(x, y, cx, cy, rot);
  // Vesica piscis: intersection of two offset circles
  const r = (length * length + bulge * bulge) / (2 * bulge);
  const off = r - bulge;
  const d1 = Math.hypot(px, py - off) - r;
  const d2 = Math.hypot(px, py + off) - r;
  return Math.max(d1, d2);
}

function sdFourStar(x, y, cx, cy, rOuter, pinch = 0.24) {
  // Exact Euclidean SDF for a silky 4-point concave sparkle star (zero axis streak artifacts!)
  const px = Math.abs(x - cx);
  const py = Math.abs(y - cy);
  const k = clamp(1 - pinch, 0.55, 0.96);
  // Circle centered at (rOuter, rOuter) carving each quadrant's concave curve
  const cDist = rOuter * 1.01;
  const cRad = rOuter * k;
  const dCarve = Math.hypot(px - cDist, py - cDist) - cRad;
  // Soft inner diamond bound so points remain crisp without extending past rOuter
  const dDiamond = (px + py - rOuter * 1.08) * 0.70710678;
  const dBox = Math.max(px - rOuter, py - rOuter);
  return Math.max(Math.max(dBox, dDiamond), -dCarve);
}

function smin(a, b, k) {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return lerp(b, a, h) - k * h * (1 - h);
}

// ---------------------------------------------------------------------------
// Minimal Pure-Node PNG Encoder (24-bit RGB, Paeth filter, zlib level 9)
// ---------------------------------------------------------------------------
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function encodePngRgb(width, height, rgb) {
  const stride = width * 3;
  const filtered = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    const outOff = y * (stride + 1);
    filtered[outOff] = 4; // Paeth filter
    for (let i = 0; i < stride; i++) {
      const x = rgb[rowOff + i];
      const a = i >= 3 ? rgb[rowOff + i - 3] : 0;
      const b = y > 0 ? rgb[rowOff - stride + i] : 0;
      const c = y > 0 && i >= 3 ? rgb[rowOff - stride + i - 3] : 0;
      filtered[outOff + 1 + i] = (x - paeth(a, b, c)) & 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 2; // 24-bit RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(filtered, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Unified FastData Studio Canvas Renderer (2x2 SSAA + Analytic AA + Dithering)
// ---------------------------------------------------------------------------
function blendOver(dst, src, alpha) {
  const a = clamp(alpha, 0, 1);
  if (a <= 0) return dst;
  return [
    dst[0] * (1 - a) + src[0] * a,
    dst[1] * (1 - a) + src[1] * a,
    dst[2] * (1 - a) + src[2] * a,
  ];
}

function addGlow(dst, src, alpha) {
  const a = clamp(alpha, 0, 1);
  if (a <= 0) return dst;
  return [
    clamp(dst[0] + src[0] * a, 0, 255),
    clamp(dst[1] + src[1] * a, 0, 255),
    clamp(dst[2] + src[2] * a, 0, 255),
  ];
}

function renderIcon(spec, size = 256) {
  const rgb = new Uint8Array(size * size * 3);
  const bgTop = hex(spec.bgTop);
  const bgBot = hex(spec.bgBot);
  const glowA = hex(spec.glowA);
  const glowB = hex(spec.glowB);
  const rimCol = hex(spec.rim);
  const aa = 2.0 / size; // analytic 1px transition width in [-1, 1] coords
  const sub = [-0.25, 0.25];

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;

      for (let sy = 0; sy < 2; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          const x = ((px + 0.5 + sub[sx]) / size) * 2 - 1;
          const y = ((py + 0.5 + sub[sy]) / size) * 2 - 1;

          // 1. Rich deep studio diagonal backdrop
          const diagT = clamp(0.5 + 0.42 * x + 0.58 * y, 0, 1);
          let col = lerpRgb(bgTop, bgBot, diagT);

          // 2. Dual atmospheric ambient glow spotlights
          const dG1 = Math.hypot((x + 0.18) * 1.05, (y + 0.22) * 1.05);
          const g1 = Math.exp(-dG1 * dG1 * 2.2) * (spec.glowAStrength ?? 0.34);
          col = addGlow(col, glowA, g1);

          const dG2 = Math.hypot((x - 0.45) * 0.95, (y - 0.48) * 0.95);
          const g2 = Math.exp(-dG2 * dG2 * 2.6) * (spec.glowBStrength ?? 0.2);
          col = addGlow(col, glowB, g2);

          // 3. Subtle developer dot-matrix / radial vignette
          const rDist = Math.hypot(x, y);
          const gridSpacing = 0.14;
          const gx = ((x + 2) % gridSpacing) - gridSpacing * 0.5;
          const gy = ((y + 2) % gridSpacing) - gridSpacing * 0.5;
          const dotD = Math.hypot(gx, gy) - 0.009;
          const dotAlpha =
            smoothstep(aa, -aa, dotD) *
            smoothstep(1.02, 0.22, rDist) *
            0.09;
          col = addGlow(col, [255, 255, 255], dotAlpha);

          // 4. Subtle dark edge vignette so foreground emblem pops
          const vig = smoothstep(0.62, 1.38, rDist) * 0.28;
          col = blendOver(col, [3, 6, 12], vig);

          // 5. Crisp inner glass specular frame (circular for avatar, rounded-square for Actor tiles)
          const dFrame = spec.circularRim
            ? Math.abs(sdCircle(x, y, 0, 0, 0.91)) - 0.009
            : Math.abs(sdRoundRect(x, y, 0, 0, 0.92, 0.92, 0.26)) - 0.008;
          const frameMask = smoothstep(aa, -aa, dFrame);
          const topSheen = clamp(0.65 - 0.45 * y - 0.2 * x, 0.12, 0.9);
          col = addGlow(col, rimCol, frameMask * 0.22 * topSheen);

          // 6. Subtle top-left glass reflection wash
          const sheenT = smoothstep(0.45, -1.15, x * 0.45 + y * 0.95);
          col = addGlow(col, [255, 255, 255], sheenT * 0.055);

          // 7. Render Actor-specific precision foreground emblem
          col = spec.draw(x, y, col, aa);

          rAcc += col[0];
          gAcc += col[1];
          bAcc += col[2];
        }
      }

      // Deterministic tiny triangular dither to eliminate gradient banding
      const h = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
      const dither = (h - Math.floor(h) - 0.5) * 0.7;
      const idx = (py * size + px) * 3;
      rgb[idx] = clamp(Math.round(rAcc * 0.25 + dither), 0, 255);
      rgb[idx + 1] = clamp(Math.round(gAcc * 0.25 + dither), 0, 255);
      rgb[idx + 2] = clamp(Math.round(bAcc * 0.25 + dither), 0, 255);
    }
  }
  return rgb;
}

// Helper to draw shadow + colored glow + gradient fill + crisp inner edge highlight
function paintShape(col, d, opts, aa) {
  const { fill, shadowD, shadowAlpha = 0.42, glowCol, glowRad = 0.14, glowAlpha = 0.24, rimAlpha = 0.28 } = opts;
  let out = col;
  if (shadowD !== undefined && shadowAlpha > 0) {
    const sh = Math.exp(-Math.max(shadowD, 0) * Math.max(shadowD, 0) * 95) * shadowAlpha;
    out = blendOver(out, [2, 5, 11], sh);
  }
  if (glowCol && glowAlpha > 0) {
    const gl = Math.exp(-Math.max(d, 0) / glowRad) * glowAlpha;
    out = addGlow(out, glowCol, gl);
  }
  const mask = smoothstep(aa, -aa, d);
  if (mask > 0) {
    let fCol = fill;
    // Crisp specular inner top-edge highlight inside the shape
    if (rimAlpha > 0 && d > -0.032) {
      const innerEdge = smoothstep(-0.032, -0.004, d);
      fCol = addGlow(fCol, [255, 255, 255], innerEdge * rimAlpha);
    }
    out = blendOver(out, fCol, mask);
  }
  return out;
}

// ---------------------------------------------------------------------------
// The 13 Cohesive FastData Studio Icon Specs (00 Studio Avatar + 01..12 Actors)
// ---------------------------------------------------------------------------
const ICONS = [
  // 00 — Studio Brand Avatar (Geometric FastData Prism + Lightning Node)
  {
    file: '00-studio-avatar.png',
    label: '00 Studio Avatar',
    circularRim: true,
    bgTop: '#0E172A',
    bgBot: '#060A14',
    glowA: '#38BDF8',
    glowB: '#818CF8',
    rim: '#7DD3FC',
    draw(x, y, col, aa) {
      // Outer hexagonal glass shield ring
      const hexRing = Math.abs(sdHexagon(x, y, 0, 0, 0.56, Math.PI / 6)) - 0.042;
      const hexRingSh = Math.abs(sdHexagon(x, y - 0.045, 0, 0, 0.56, Math.PI / 6)) - 0.042;
      const ringGrad = lerpRgb(hex('#67E8F9'), hex('#6366F1'), clamp((x + y + 1) * 0.52, 0, 1));
      col = paintShape(col, hexRing, {
        fill: ringGrad,
        shadowD: hexRingSh,
        glowCol: hex('#38BDF8'),
        glowAlpha: 0.25,
        rimAlpha: 0.35,
      }, aa);

      // Sleek high-speed data lightning bolt inside hex
      const boltPts = [
        [0.06, -0.37],
        [-0.24, 0.05],
        [-0.01, 0.05],
        [-0.08, 0.37],
        [0.24, -0.05],
        [0.01, -0.05],
      ];
      const dBolt = sdPolygon(x, y, boltPts) - 0.012;
      const dBoltSh = sdPolygon(x, y - 0.045, boltPts) - 0.012;
      const boltGrad = lerpRgb(hex('#FFFFFF'), hex('#BAE6FD'), clamp((y + 0.38) / 0.76, 0, 1));
      col = paintShape(col, dBolt, {
        fill: boltGrad,
        shadowD: dBoltSh,
        shadowAlpha: 0.5,
        glowCol: hex('#38BDF8'),
        glowRad: 0.16,
        glowAlpha: 0.38,
        rimAlpha: 0.2,
      }, aa);

      // Two orbiting micro data nodes
      for (const [nx, ny, c] of [[-0.48, -0.28, '#34D399'], [0.48, 0.28, '#A78BFA']]) {
        const dN = sdCircle(x, y, nx, ny, 0.068);
        col = paintShape(col, dN, {
          fill: hex(c),
          glowCol: hex(c),
          glowRad: 0.1,
          glowAlpha: 0.4,
          rimAlpha: 0.4,
        }, aa);
      }
      return col;
    },
  },

  // 01 — Greenhouse Jobs API (Emerald Botanical Sprout + Floating Mint Spark)
  {
    file: '01-greenhouse-jobs-api.png',
    label: '01 Greenhouse',
    bgTop: '#071F1A',
    bgBot: '#050D12',
    glowA: '#10B981',
    glowB: '#34D399',
    rim: '#6EE7B7',
    draw(x, y, col, aa) {
      // Ground soil / pedestal bar
      const dBase = sdRoundRect(x, y, 0, 0.42, 0.28, 0.045, 0.042);
      col = paintShape(col, dBase, {
        fill: lerpRgb(hex('#34D399'), hex('#059669'), clamp((x + 0.35) / 0.7, 0, 1)),
        shadowD: sdRoundRect(x, y - 0.04, 0, 0.42, 0.28, 0.045, 0.042),
        glowCol: hex('#10B981'),
        glowAlpha: 0.2,
        rimAlpha: 0.28,
      }, aa);

      // Central stem rising into graceful V-junction
      const dStem = sdCapsule(x, y, 0, 0.38, 0, 0.05, 0.042);
      col = paintShape(col, dStem, {
        fill: lerpRgb(hex('#6EE7B7'), hex('#059669'), clamp((y - 0.02) / 0.42, 0, 1)),
        shadowD: sdCapsule(x, y - 0.04, 0, 0.38, 0, 0.05, 0.042),
        rimAlpha: 0.22,
      }, aa);

      // Left upward-cupped emerald leaf (sprouting from stem at 0, 0.08)
      const dLeafL = sdLeaf(x, y, -0.23, -0.05, 0.34, 0.145, 0.68);
      const dLeafLSh = sdLeaf(x, y - 0.05, -0.23, -0.05, 0.34, 0.145, 0.68);
      col = paintShape(col, dLeafL, {
        fill: lerpRgb(hex('#6EE7B7'), hex('#059669'), clamp((y + 0.3) / 0.55, 0, 1)),
        shadowD: dLeafLSh,
        glowCol: hex('#10B981'),
        glowAlpha: 0.25,
        rimAlpha: 0.3,
      }, aa);

      // Right taller upward-cupped lush mint-emerald leaf
      const dLeafR = sdLeaf(x, y, 0.22, -0.10, 0.38, 0.155, -0.74);
      const dLeafRSh = sdLeaf(x, y - 0.05, 0.22, -0.10, 0.38, 0.155, -0.74);
      col = paintShape(col, dLeafR, {
        fill: lerpRgb(hex('#D1FAE5'), hex('#10B981'), clamp((y + 0.42) / 0.65, 0, 1)),
        shadowD: dLeafRSh,
        glowCol: hex('#34D399'),
        glowAlpha: 0.3,
        rimAlpha: 0.34,
      }, aa);

      // Subtle clean leaf vein accents
      const dVeinL = sdCapsule(x, y, -0.06, 0.06, -0.32, -0.13, 0.011);
      const dVeinR = sdCapsule(x, y, 0.05, 0.03, 0.31, -0.20, 0.011);
      col = blendOver(col, hex('#ECFDF5'), smoothstep(aa, -aa, Math.min(dVeinL, dVeinR)) * 0.42);

      // Crisp floating sprout spark well separated above leaves
      const dBud = sdFourStar(x, y, 0, -0.46, 0.125, 0.26);
      col = paintShape(col, dBud, {
        fill: hex('#FFFFFF'),
        glowCol: hex('#6EE7B7'),
        glowRad: 0.14,
        glowAlpha: 0.44,
        rimAlpha: 0.15,
      }, aa);

      return col;
    },
  },

  // 02 — Ashby Jobs & Compensation API (Indigo Apex 'A' + Rising Salary Bars)
  {
    file: '02-ashby-jobs-api.png',
    label: '02 Ashby',
    bgTop: '#161436',
    bgBot: '#070815',
    glowA: '#6366F1',
    glowB: '#A78BFA',
    rim: '#A5B4FC',
    draw(x, y, col, aa) {
      // Sleek geometric 'A' chevron pillars
      const dLeft = sdCapsule(x, y, -0.41, 0.42, 0.0, -0.44, 0.068);
      const dRight = sdCapsule(x, y, 0.41, 0.42, 0.0, -0.44, 0.068);
      const dA = smin(dLeft, dRight, 0.035);
      const dASh = smin(
        sdCapsule(x, y - 0.05, -0.41, 0.42, 0.0, -0.44, 0.068),
        sdCapsule(x, y - 0.05, 0.41, 0.42, 0.0, -0.44, 0.068),
        0.035
      );
      const aGrad = lerpRgb(hex('#C7D2FE'), hex('#6366F1'), clamp((y + 0.48) / 0.92, 0, 1));
      col = paintShape(col, dA, {
        fill: aGrad,
        shadowD: dASh,
        glowCol: hex('#6366F1'),
        glowRad: 0.14,
        glowAlpha: 0.24,
        rimAlpha: 0.28,
      }, aa);

      // Ascending 3-bar compensation chart neatly tucked inside the 'A'
      const bars = [
        [-0.14, 0.34, 0.044, 0.10, '#818CF8', '#6366F1'],
        [0.0, 0.28, 0.044, 0.16, '#C7D2FE', '#818CF8'],
        [0.14, 0.21, 0.044, 0.23, '#FEF08A', '#F59E0B'], // Gold top comp bar!
      ];
      for (const [bx, by, hw, hh, c1, c2] of bars) {
        const dB = sdRoundRect(x, y, bx, by, hw, hh, 0.025);
        const dBSh = sdRoundRect(x, y - 0.035, bx, by, hw, hh, 0.025);
        const bCol = lerpRgb(hex(c1), hex(c2), clamp((y - (by - hh)) / (2 * hh), 0, 1));
        col = paintShape(col, dB, {
          fill: bCol,
          shadowD: dBSh,
          glowCol: hex(c2),
          glowRad: 0.09,
          glowAlpha: 0.24,
          rimAlpha: 0.28,
        }, aa);
      }

      // Crisp clean apex diamond highlight (no blurry blow-out)
      const dTop = sdCircle(x, y, 0, -0.44, 0.048);
      col = paintShape(col, dTop, {
        fill: hex('#FFFFFF'),
        glowCol: hex('#A5B4FC'),
        glowRad: 0.09,
        glowAlpha: 0.3,
        rimAlpha: 0.1,
      }, aa);
      return col;
    },
  },

  // 03 — Lever Jobs API (Sky Cyan Fulcrum + Tilted Precision Lever Beam & Lift Orb)
  {
    file: '03-lever-jobs-api.png',
    label: '03 Lever',
    bgTop: '#081D2E',
    bgBot: '#050B14',
    glowA: '#0EA5E9',
    glowB: '#38BDF8',
    rim: '#7DD3FC',
    draw(x, y, col, aa) {
      // Precision triangular fulcrum base
      const tri = [
        [0.0, 0.06],
        [-0.22, 0.42],
        [0.22, 0.42],
      ];
      const dFulcrum = sdPolygon(x, y, tri) - 0.035;
      const dFulcrumSh = sdPolygon(x, y - 0.045, tri) - 0.035;
      col = paintShape(col, dFulcrum, {
        fill: lerpRgb(hex('#38BDF8'), hex('#0369A1'), clamp((y - 0.02) / 0.45, 0, 1)),
        shadowD: dFulcrumSh,
        glowCol: hex('#0EA5E9'),
        glowAlpha: 0.24,
        rimAlpha: 0.35,
      }, aa);

      // Tilted precision lever beam resting cleanly on fulcrum
      const dBeam = sdCapsule(x, y, -0.46, 0.18, 0.46, -0.22, 0.062);
      const dBeamSh = sdCapsule(x, y - 0.05, -0.46, 0.18, 0.46, -0.22, 0.062);
      col = paintShape(col, dBeam, {
        fill: lerpRgb(hex('#E0F2FE'), hex('#0EA5E9'), clamp((x + 0.5) / 1.0, 0, 1)),
        shadowD: dBeamSh,
        glowCol: hex('#38BDF8'),
        glowAlpha: 0.28,
        rimAlpha: 0.35,
      }, aa);

      // Luminous lifted talent orb floating above high end of lever
      const dOrb = sdCircle(x, y, 0.32, -0.42, 0.145);
      const dOrbSh = sdCircle(x, y - 0.05, 0.32, -0.42, 0.145);
      col = paintShape(col, dOrb, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#38BDF8'), clamp((y + 0.58) / 0.32, 0, 1)),
        shadowD: dOrbSh,
        glowCol: hex('#7DD3FC'),
        glowRad: 0.18,
        glowAlpha: 0.45,
        rimAlpha: 0.25,
      }, aa);

      // Counterweight small anchor dot on low left side
      const dLeft = sdCircle(x, y, -0.38, -0.02, 0.075);
      col = paintShape(col, dLeft, {
        fill: lerpRgb(hex('#BAE6FD'), hex('#0284C7'), clamp((y + 0.1) / 0.18, 0, 1)),
        shadowD: sdCircle(x, y - 0.035, -0.38, -0.02, 0.075),
        glowCol: hex('#0EA5E9'),
        glowAlpha: 0.25,
        rimAlpha: 0.3,
      }, aa);

      return col;
    },
  },

  // 04 — SmartRecruiters Jobs API (Teal Talent Radar + Faceted Center Lock)
  {
    file: '04-smartrecruiters-jobs-api.png',
    label: '04 SmartRecruiters',
    bgTop: '#062122',
    bgBot: '#050C12',
    glowA: '#14B8A6',
    glowB: '#2DD4BF',
    rim: '#5EEAD4',
    draw(x, y, col, aa) {
      // Outer 285-degree radar arc
      const dOuter = sdArc(x, y, 0, 0, 0.49, -Math.PI * 0.2, Math.PI * 1.38, 0.044);
      col = paintShape(col, dOuter, {
        fill: lerpRgb(hex('#5EEAD4'), hex('#0D9488'), clamp((y + 0.5) / 1.0, 0, 1)),
        shadowD: sdArc(x, y - 0.04, 0, 0, 0.49, -Math.PI * 0.2, Math.PI * 1.38, 0.044),
        glowCol: hex('#14B8A6'),
        glowAlpha: 0.25,
        rimAlpha: 0.3,
      }, aa);

      // Inner 250-degree radar arc (opposite gap)
      const dInner = sdArc(x, y, 0, 0, 0.29, Math.PI * 0.35, Math.PI * 1.72, 0.036);
      col = paintShape(col, dInner, {
        fill: lerpRgb(hex('#99F6E4'), hex('#14B8A6'), clamp((x + 0.35) / 0.7, 0, 1)),
        shadowD: sdArc(x, y - 0.035, 0, 0, 0.29, Math.PI * 0.35, Math.PI * 1.72, 0.036),
        glowCol: hex('#2DD4BF'),
        glowAlpha: 0.24,
        rimAlpha: 0.28,
      }, aa);

      // Radar sweep needle pointing to top-right lock target
      const dNeedle = sdCapsule(x, y, 0, 0, 0.34, -0.34, 0.032);
      col = paintShape(col, dNeedle, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#5EEAD4'), clamp((y + 0.35) / 0.4, 0, 1)),
        glowCol: hex('#5EEAD4'),
        glowAlpha: 0.32,
        rimAlpha: 0.2,
      }, aa);

      // Center precision diamond lock
      const dCore = sdRoundRect(x, y, 0, 0, 0.115, 0.115, 0.03, Math.PI / 4);
      col = paintShape(col, dCore, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#5EEAD4'), clamp((y + 0.15) / 0.3, 0, 1)),
        shadowD: sdRoundRect(x, y - 0.04, 0, 0, 0.115, 0.115, 0.03, Math.PI / 4),
        glowCol: hex('#2DD4BF'),
        glowRad: 0.16,
        glowAlpha: 0.45,
        rimAlpha: 0.25,
      }, aa);

      // Locked candidate dot at top-right target
      const dPing = sdCircle(x, y, 0.36, -0.36, 0.085);
      col = paintShape(col, dPing, {
        fill: hex('#FFFFFF'),
        glowCol: hex('#5EEAD4'),
        glowRad: 0.14,
        glowAlpha: 0.5,
        rimAlpha: 0.2,
      }, aa);

      return col;
    },
  },

  // 05 — Multi-ATS Jobs Aggregator (4 ATS Color Nodes Converging into Radiant Hub)
  {
    file: '05-multi-ats-jobs-aggregator.png',
    label: '05 Multi-ATS',
    bgTop: '#131638',
    bgBot: '#070916',
    glowA: '#3B82F6',
    glowB: '#8B5CF6',
    rim: '#93C5FD',
    draw(x, y, col, aa) {
      const nodes = [
        [-0.41, -0.41, '#34D399', '#059669'], // Greenhouse Emerald
        [0.41, -0.41, '#A5B4FC', '#6366F1'],  // Ashby Indigo
        [-0.41, 0.41, '#7DD3FC', '#0EA5E9'],  // Lever Sky
        [0.41, 0.41, '#5EEAD4', '#14B8A6'],   // SmartRecruiters Teal
      ];

      // 4 glowing data conduits into center
      for (const [nx, ny, c1, c2] of nodes) {
        const dLine = sdCapsule(x, y, nx * 0.88, ny * 0.88, 0, 0, 0.032);
        const t = clamp(Math.hypot(x, y) / 0.55, 0, 1);
        col = paintShape(col, dLine, {
          fill: lerpRgb(hex('#E0E7FF'), hex(c2), t),
          glowCol: hex(c1),
          glowRad: 0.09,
          glowAlpha: 0.22,
          rimAlpha: 0.15,
        }, aa);
      }

      // 4 distinct ATS satellite nodes
      for (const [nx, ny, c1, c2] of nodes) {
        const dN = sdCircle(x, y, nx, ny, 0.13);
        const dNSh = sdCircle(x, y - 0.04, nx, ny, 0.13);
        col = paintShape(col, dN, {
          fill: lerpRgb(hex(c1), hex(c2), clamp((y - (ny - 0.13)) / 0.26, 0, 1)),
          shadowD: dNSh,
          glowCol: hex(c1),
          glowRad: 0.13,
          glowAlpha: 0.34,
          rimAlpha: 0.35,
        }, aa);
      }

      // Central unified hexagonal aggregator hub
      const dHub = sdHexagon(x, y, 0, 0, 0.255, Math.PI / 6) - 0.025;
      const dHubSh = sdHexagon(x, y - 0.05, 0, 0, 0.255, Math.PI / 6) - 0.025;
      col = paintShape(col, dHub, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#60A5FA'), clamp((y + 0.28) / 0.56, 0, 1)),
        shadowD: dHubSh,
        shadowAlpha: 0.52,
        glowCol: hex('#60A5FA'),
        glowRad: 0.2,
        glowAlpha: 0.45,
        rimAlpha: 0.3,
      }, aa);

      // Inner luminous violet-blue jewel core
      const dCore = sdCircle(x, y, 0, 0, 0.095);
      col = paintShape(col, dCore, {
        fill: lerpRgb(hex('#8B5CF6'), hex('#2563EB'), clamp((y + 0.1) / 0.2, 0, 1)),
        rimAlpha: 0.2,
      }, aa);

      return col;
    },
  },

  // 06 — Kalshi Prediction Markets API (Neon Emerald Live Probability Curve + Pulse)
  {
    file: '06-kalshi-prediction-markets-api.png',
    label: '06 Kalshi',
    bgTop: '#062018',
    bgBot: '#040B0E',
    glowA: '#00D285',
    glowB: '#10B981',
    rim: '#6EE7B7',
    draw(x, y, col, aa) {
      // Subtle 50% horizontal probability reference dashes
      for (const bx of [-0.42, -0.22, -0.02, 0.18, 0.38]) {
        const dDash = sdCapsule(x, y, bx - 0.045, 0.05, bx + 0.045, 0.05, 0.011);
        const m = smoothstep(aa * 1.3, -aa * 1.3, dDash);
        if (m > 0) col = blendOver(col, hex('#34D399'), m * 0.36);
      }

      // Probability curve area fill (subtle neon glass fade below line)
      const curvePts = [
        [-0.50, 0.34],
        [-0.26, 0.26],
        [-0.08, 0.31],
        [0.12, -0.06],
        [0.27, 0.03],
        [0.44, -0.34],
      ];
      const polyArea = [
        ...curvePts,
        [0.44, 0.46],
        [-0.50, 0.46],
      ];
      const dArea = sdPolygon(x, y, polyArea);
      const areaMask = smoothstep(aa, -aa, dArea);
      if (areaMask > 0) {
        const fade = clamp(1 - (y + 0.36) / 0.88, 0.05, 0.52);
        col = blendOver(col, hex('#00D285'), areaMask * fade * 0.42);
      }

      // Crisp thick ascending probability curve
      const dCurve = sdPolyline(x, y, curvePts, 0.052);
      const dCurveSh = sdPolyline(x, y - 0.05, curvePts, 0.052);
      col = paintShape(col, dCurve, {
        fill: lerpRgb(hex('#A7F3D0'), hex('#00D285'), clamp((0.45 - x) / 0.95, 0, 1)),
        shadowD: dCurveSh,
        glowCol: hex('#00D285'),
        glowRad: 0.16,
        glowAlpha: 0.38,
        rimAlpha: 0.3,
      }, aa);

      // Live pulsing market odds halo + bright white dot at top-right peak
      const dHalo = sdRing(x, y, 0.44, -0.34, 0.165, 0.022);
      col = paintShape(col, dHalo, {
        fill: hex('#6EE7B7'),
        glowCol: hex('#00D285'),
        glowRad: 0.12,
        glowAlpha: 0.38,
        rimAlpha: 0,
      }, aa);

      const dDot = sdCircle(x, y, 0.44, -0.34, 0.095);
      col = paintShape(col, dDot, {
        fill: hex('#FFFFFF'),
        shadowD: sdCircle(x, y - 0.035, 0.44, -0.34, 0.095),
        glowCol: hex('#00D285'),
        glowRad: 0.18,
        glowAlpha: 0.55,
        rimAlpha: 0.15,
      }, aa);

      return col;
    },
  },

  // 07 — Polymarket Prediction Markets API (Electric Royal Blue Geometric Faceted Ribbon-P)
  {
    file: '07-polymarket-markets-api.png',
    label: '07 Polymarket',
    bgTop: '#0B183C',
    bgBot: '#050918',
    glowA: '#2563EB',
    glowB: '#38BDF8',
    rim: '#93C5FD',
    draw(x, y, col, aa) {
      // Sculpted geometric origami ribbon forming an unmistakable Polymarket 'P' + dual odds wing
      // Back lower stem pillar (deep royal sapphire)
      const stemPts = [
        [-0.36, -0.44],
        [-0.14, -0.44],
        [-0.14, 0.48],
        [-0.36, 0.36],
      ];
      const dStem = sdPolygon(x, y, stemPts) - 0.022;
      const dStemSh = sdPolygon(x, y - 0.055, stemPts) - 0.022;
      col = paintShape(col, dStem, {
        fill: lerpRgb(hex('#60A5FA'), hex('#1D4ED8'), clamp((y + 0.45) / 0.95, 0, 1)),
        shadowD: dStemSh,
        glowCol: hex('#2563EB'),
        glowRad: 0.16,
        glowAlpha: 0.32,
        rimAlpha: 0.28,
      }, aa);

      // Lower-right diagonal return wing (mid cobalt blue, creating 3D folded ribbon depth)
      const midWingPts = [
        [-0.14, 0.10],
        [0.36, -0.14],
        [0.14, 0.16],
        [-0.14, 0.24],
      ];
      const dMid = sdPolygon(x, y, midWingPts) - 0.018;
      const dMidSh = sdPolygon(x, y - 0.05, midWingPts) - 0.018;
      col = paintShape(col, dMid, {
        fill: lerpRgb(hex('#3B82F6'), hex('#1E40AF'), clamp((x + 0.2) / 0.6, 0, 1)),
        shadowD: dMidSh,
        glowCol: hex('#3B82F6'),
        glowAlpha: 0.24,
        rimAlpha: 0.2,
      }, aa);

      // Top sweeping faceted crown wing (bright luminous ice-cyan to electric blue)
      const topWingPts = [
        [-0.36, -0.44],
        [0.44, -0.16],
        [0.36, -0.14],
        [-0.14, -0.22],
      ];
      const dCrown = sdPolygon(x, y, [
        [-0.36, -0.46],
        [0.44, -0.18],
        [0.44, -0.02],
        [-0.14, 0.16],
        [-0.14, -0.04],
        [0.18, -0.13],
        [-0.36, -0.27],
      ]) - 0.018;
      const dCrownSh = sdPolygon(x, y - 0.05, [
        [-0.36, -0.46],
        [0.44, -0.18],
        [0.44, -0.02],
        [-0.14, 0.16],
        [-0.14, -0.04],
        [0.18, -0.13],
        [-0.36, -0.27],
      ]) - 0.018;
      void topWingPts;
      col = paintShape(col, dCrown, {
        fill: lerpRgb(hex('#E0F2FE'), hex('#38BDF8'), clamp((y + 0.46) / 0.62, 0, 1)),
        shadowD: dCrownSh,
        shadowAlpha: 0.48,
        glowCol: hex('#38BDF8'),
        glowRad: 0.18,
        glowAlpha: 0.42,
        rimAlpha: 0.35,
      }, aa);

      // Floating live YES/NO probability spark dot at lower-right balance corner
      const dOrb = sdCircle(x, y, 0.28, 0.34, 0.095);
      col = paintShape(col, dOrb, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#7DD3FC'), clamp((y - 0.24) / 0.2, 0, 1)),
        shadowD: sdCircle(x, y - 0.04, 0.28, 0.34, 0.095),
        glowCol: hex('#38BDF8'),
        glowRad: 0.14,
        glowAlpha: 0.45,
        rimAlpha: 0.2,
      }, aa);

      return col;
    },
  },

  // 08 — Kalshi vs Polymarket Odds Diff & Arbitrage (Gold Delta + Dual Exchange Arrows)
  {
    file: '08-prediction-markets-odds-diff.png',
    label: '08 Odds Diff',
    bgTop: '#241809',
    bgBot: '#090910',
    glowA: '#F59E0B',
    glowB: '#10B981',
    rim: '#FCD34D',
    draw(x, y, col, aa) {
      // Left Emerald UP arrow (Kalshi bid — wider breathing room from central delta)
      const dLStem = sdCapsule(x, y, -0.40, 0.36, -0.40, -0.16, 0.052);
      const lHead = [[-0.40, -0.44], [-0.56, -0.14], [-0.24, -0.14]];
      const dLeft = Math.min(dLStem, sdPolygon(x, y, lHead) - 0.015);
      const dLeftSh = Math.min(
        sdCapsule(x, y - 0.045, -0.40, 0.36, -0.40, -0.16, 0.052),
        sdPolygon(x, y - 0.045, lHead) - 0.015
      );
      col = paintShape(col, dLeft, {
        fill: lerpRgb(hex('#6EE7B7'), hex('#059669'), clamp((y + 0.44) / 0.85, 0, 1)),
        shadowD: dLeftSh,
        glowCol: hex('#10B981'),
        glowAlpha: 0.3,
        rimAlpha: 0.3,
      }, aa);

      // Right Electric Blue DOWN arrow (Polymarket ask — crisp separation)
      const dRStem = sdCapsule(x, y, 0.40, -0.36, 0.40, 0.16, 0.052);
      const rHead = [[0.40, 0.44], [0.56, 0.14], [0.24, 0.14]];
      const dRight = Math.min(dRStem, sdPolygon(x, y, rHead) - 0.015);
      const dRightSh = Math.min(
        sdCapsule(x, y - 0.045, 0.40, -0.36, 0.40, 0.16, 0.052),
        sdPolygon(x, y - 0.045, rHead) - 0.015
      );
      col = paintShape(col, dRight, {
        fill: lerpRgb(hex('#93C5FD'), hex('#2563EB'), clamp((y + 0.44) / 0.85, 0, 1)),
        shadowD: dRightSh,
        glowCol: hex('#3B82F6'),
        glowAlpha: 0.3,
        rimAlpha: 0.3,
      }, aa);

      // Central Radiant Gold Arbitrage Delta (Δ) Badge
      const triOut = [[0, -0.26], [0.23, 0.21], [-0.23, 0.21]];
      const triIn = [[0, -0.07], [0.10, 0.11], [-0.10, 0.11]];
      const dDelta = Math.max(sdPolygon(x, y, triOut) - 0.025, -(sdPolygon(x, y, triIn) - 0.01));
      const dDeltaSh = Math.max(
        sdPolygon(x, y - 0.05, triOut) - 0.025,
        -(sdPolygon(x, y - 0.05, triIn) - 0.01)
      );
      col = paintShape(col, dDelta, {
        fill: lerpRgb(hex('#FEF08A'), hex('#F59E0B'), clamp((y + 0.28) / 0.52, 0, 1)),
        shadowD: dDeltaSh,
        shadowAlpha: 0.55,
        glowCol: hex('#F59E0B'),
        glowRad: 0.17,
        glowAlpha: 0.48,
        rimAlpha: 0.35,
      }, aa);

      return col;
    },
  },

  // 09 — Luma Events & Meetups API (Coral-Magenta Radiant 4-Point Luma Spark + Halo)
  {
    file: '09-luma-events-api.png',
    label: '09 Luma Events',
    bgTop: '#2B0D24',
    bgBot: '#0B0614',
    glowA: '#EC4899',
    glowB: '#FB7185',
    rim: '#F9A8D4',
    draw(x, y, col, aa) {
      // Soft ambient event aura ring
      const dAura = sdRing(x, y, 0, 0, 0.46, 0.026);
      col = paintShape(col, dAura, {
        fill: lerpRgb(hex('#FBCFE8'), hex('#EC4899'), clamp((x + y + 0.8) / 1.6, 0, 1)),
        shadowAlpha: 0,
        glowCol: hex('#EC4899'),
        glowRad: 0.14,
        glowAlpha: 0.32,
        rimAlpha: 0.15,
      }, aa);

      // Signature silky 4-point Luma starlight spark
      const dStar = sdFourStar(x, y, 0, 0, 0.49, 0.07);
      const dStarSh = sdFourStar(x, y - 0.05, 0, 0, 0.49, 0.07);
      const starCol = lerpRgb(
        hex('#FFF1F2'),
        lerpRgb(hex('#F472B6'), hex('#FB7185'), clamp((x + 0.5) / 1.0, 0, 1)),
        clamp(Math.hypot(x, y) / 0.42, 0, 1)
      );
      col = paintShape(col, dStar, {
        fill: starCol,
        shadowD: dStarSh,
        shadowAlpha: 0.48,
        glowCol: hex('#F472B6'),
        glowRad: 0.2,
        glowAlpha: 0.48,
        rimAlpha: 0.25,
      }, aa);

      // Two crisp orbiting satellite event sparkles
      for (const [sx, sy, sr] of [[0.36, -0.35, 0.14], [-0.37, 0.35, 0.11]]) {
        const dMini = sdFourStar(x, y, sx, sy, sr, 0.1);
        col = paintShape(col, dMini, {
          fill: hex('#FFFFFF'),
          glowCol: hex('#FDA4AF'),
          glowRad: 0.1,
          glowAlpha: 0.45,
          rimAlpha: 0.15,
        }, aa);
      }
      return col;
    },
  },

  // 10 — Substack Insights API (Warm Tangerine Stacked Newsletter Bookmark + Trend Spark)
  {
    file: '10-substack-insights-api.png',
    label: '10 Substack',
    bgTop: '#2B1307',
    bgBot: '#0D0809',
    glowA: '#FF6719',
    glowB: '#F59E0B',
    rim: '#FDBA74',
    draw(x, y, col, aa) {
      // Top editorial newsletter bar #1
      const dBar1 = sdRoundRect(x, y, 0, -0.38, 0.37, 0.056, 0.03);
      col = paintShape(col, dBar1, {
        fill: lerpRgb(hex('#FFEDD5'), hex('#FF6719'), clamp((x + 0.4) / 0.8, 0, 1)),
        shadowD: sdRoundRect(x, y - 0.04, 0, -0.38, 0.37, 0.056, 0.03),
        glowCol: hex('#FF6719'),
        glowAlpha: 0.26,
        rimAlpha: 0.3,
      }, aa);

      // Top editorial newsletter bar #2
      const dBar2 = sdRoundRect(x, y, 0, -0.20, 0.37, 0.056, 0.03);
      col = paintShape(col, dBar2, {
        fill: lerpRgb(hex('#FED7AA'), hex('#EA580C'), clamp((x + 0.4) / 0.8, 0, 1)),
        shadowD: sdRoundRect(x, y - 0.04, 0, -0.20, 0.37, 0.056, 0.03),
        glowCol: hex('#FF6719'),
        glowAlpha: 0.24,
        rimAlpha: 0.28,
      }, aa);

      // Folded ribbon bookmark body with crisp V-notch bottom
      const ribbonPts = [
        [-0.37, -0.07],
        [0.37, -0.07],
        [0.37, 0.45],
        [0.0, 0.24],
        [-0.37, 0.45],
      ];
      const dRib = sdPolygon(x, y, ribbonPts) - 0.015;
      const dRibSh = sdPolygon(x, y - 0.05, ribbonPts) - 0.015;
      col = paintShape(col, dRib, {
        fill: lerpRgb(hex('#FB923C'), hex('#EA580C'), clamp((y + 0.08) / 0.55, 0, 1)),
        shadowD: dRibSh,
        shadowAlpha: 0.5,
        glowCol: hex('#FF6719'),
        glowRad: 0.18,
        glowAlpha: 0.38,
        rimAlpha: 0.32,
      }, aa);

      // Subtle bright leaderboard crown/spark dot inside ribbon center
      const dSpark = sdFourStar(x, y, 0, 0.08, 0.13, 0.28);
      col = paintShape(col, dSpark, {
        fill: hex('#FFFFFF'),
        glowCol: hex('#FDE68A'),
        glowRad: 0.12,
        glowAlpha: 0.45,
        rimAlpha: 0.15,
      }, aa);

      return col;
    },
  },

  // 11 — Y Combinator Companies & Startup Jobs API (Startup Orange Tile + Bold Launch Y)
  {
    file: '11-ycombinator-companies-jobs-api.png',
    label: '11 Y Combinator',
    bgTop: '#2C1208',
    bgBot: '#0E070A',
    glowA: '#F97316',
    glowB: '#EF4444',
    rim: '#FDBA74',
    draw(x, y, col, aa) {
      // Iconic luminous orange rounded startup frame tile
      const dTile = sdRoundRect(x, y, 0, 0, 0.48, 0.48, 0.14);
      const dTileSh = sdRoundRect(x, y - 0.055, 0, 0, 0.48, 0.48, 0.14);
      col = paintShape(col, dTile, {
        fill: lerpRgb(hex('#FB923C'), hex('#DC2626'), clamp((x * 0.35 + y * 0.85 + 0.55), 0, 1)),
        shadowD: dTileSh,
        shadowAlpha: 0.52,
        glowCol: hex('#F97316'),
        glowRad: 0.22,
        glowAlpha: 0.42,
        rimAlpha: 0.38,
      }, aa);

      // Bold razor-sharp white geometric 'Y' fork centered inside tile
      const dArmL = sdCapsule(x, y, -0.22, -0.24, 0.0, 0.02, 0.068);
      const dArmR = sdCapsule(x, y, 0.22, -0.24, 0.0, 0.02, 0.068);
      const dStem = sdCapsule(x, y, 0.0, 0.02, 0.0, 0.29, 0.068);
      const dY = Math.min(smin(dArmL, dArmR, 0.025), dStem);
      const dYSh = Math.min(
        smin(
          sdCapsule(x, y - 0.035, -0.22, -0.24, 0.0, 0.02, 0.068),
          sdCapsule(x, y - 0.035, 0.22, -0.24, 0.0, 0.02, 0.068),
          0.025
        ),
        sdCapsule(x, y - 0.035, 0.0, 0.02, 0.0, 0.29, 0.068)
      );
      col = paintShape(col, dY, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#FFEDD5'), clamp((y + 0.28) / 0.6, 0, 1)),
        shadowD: dYSh,
        shadowAlpha: 0.32,
        glowCol: hex('#FFFFFF'),
        glowRad: 0.1,
        glowAlpha: 0.22,
        rimAlpha: 0.1,
      }, aa);

      // Tiny golden startup launch spark at top-right corner of tile
      const dSpark = sdCircle(x, y, 0.33, -0.33, 0.055);
      col = paintShape(col, dSpark, {
        fill: hex('#FEF08A'),
        glowCol: hex('#FDE047'),
        glowRad: 0.1,
        glowAlpha: 0.5,
        rimAlpha: 0.15,
      }, aa);

      return col;
    },
  },

  // 12 — Remote Jobs Feed API (5 Sources Unified: Wireframe Globe + 5 Orbiting Feed Nodes)
  {
    file: '12-remote-jobs-feed-api.png',
    label: '12 Remote Jobs',
    bgTop: '#061F2B',
    bgBot: '#050B14',
    glowA: '#06B6D4',
    glowB: '#0284C7',
    rim: '#67E8F9',
    draw(x, y, col, aa) {
      // Subtle translucent cyan globe sphere fill
      const dSphere = sdCircle(x, y, 0, 0, 0.42);
      const spMask = smoothstep(aa, -aa, dSphere);
      if (spMask > 0) {
        const spCol = lerpRgb(hex('#22D3EE'), hex('#0369A1'), clamp((x + y + 0.65) / 1.3, 0, 1));
        col = blendOver(col, spCol, spMask * 0.22);
      }

      // Globe wireframe: outer circle + vertical meridian ellipse + equator ellipse
      const dOuter = sdRing(x, y, 0, 0, 0.42, 0.028);
      const dMerid = Math.abs(sdEllipseApprox(x, y, 0, 0, 0.20, 0.42)) - 0.022;
      const dEquat = Math.abs(sdEllipseApprox(x, y, 0, 0, 0.42, 0.15)) - 0.022;
      const dGlobe = Math.min(dOuter, Math.min(dMerid, dEquat));
      const dGlobeSh = sdRing(x, y - 0.045, 0, 0, 0.42, 0.028);
      col = paintShape(col, dGlobe, {
        fill: lerpRgb(hex('#CFFAFE'), hex('#06B6D4'), clamp((y + 0.45) / 0.9, 0, 1)),
        shadowD: dGlobeSh,
        glowCol: hex('#06B6D4'),
        glowRad: 0.16,
        glowAlpha: 0.34,
        rimAlpha: 0.25,
      }, aa);

      // 5 glowing source nodes orbiting the globe (5 remote job boards!)
      const sources = [
        [0.0, -0.49, '#FFFFFF', '#22D3EE'],
        [0.47, -0.15, '#6EE7B7', '#10B981'],
        [0.29, 0.40, '#FDE68A', '#F59E0B'],
        [-0.29, 0.40, '#C4B5FD', '#8B5CF6'],
        [-0.47, -0.15, '#7DD3FC', '#0EA5E9'],
      ];
      for (const [sx, sy, c1, c2] of sources) {
        const dN = sdCircle(x, y, sx, sy, 0.088);
        const dNSh = sdCircle(x, y - 0.035, sx, sy, 0.088);
        col = paintShape(col, dN, {
          fill: lerpRgb(hex(c1), hex(c2), clamp((y - (sy - 0.09)) / 0.18, 0, 1)),
          shadowD: dNSh,
          glowCol: hex(c2),
          glowRad: 0.12,
          glowAlpha: 0.45,
          rimAlpha: 0.3,
        }, aa);
      }

      // Bright central unified feed hub core
      const dHub = sdCircle(x, y, 0, 0, 0.095);
      col = paintShape(col, dHub, {
        fill: hex('#FFFFFF'),
        glowCol: hex('#67E8F9'),
        glowRad: 0.16,
        glowAlpha: 0.52,
        rimAlpha: 0.15,
      }, aa);

      return col;
    },
  },

  // 13 — Web-to-Markdown & AI Reader API (Electric Violet-Cyan Markdown Card + AI Spark)
  {
    file: '13-web-to-markdown-ai-api.png',
    label: '13 Web-to-Markdown',
    bgTop: '#191038',
    bgBot: '#070816',
    glowA: '#8B5CF6',
    glowB: '#22D3EE',
    rim: '#C4B5FD',
    draw(x, y, col, aa) {
      // Crisp frosted glass document card
      const dCard = sdRoundRect(x, y, -0.04, 0.04, 0.40, 0.47, 0.11);
      const dCardSh = sdRoundRect(x, y - 0.055, -0.04, 0.04, 0.40, 0.47, 0.11);
      col = paintShape(col, dCard, {
        fill: lerpRgb(hex('#4C1D95'), hex('#1E1B4B'), clamp((y + 0.5) / 1.0, 0, 1)),
        shadowD: dCardSh,
        shadowAlpha: 0.5,
        glowCol: hex('#8B5CF6'),
        glowRad: 0.2,
        glowAlpha: 0.36,
        rimAlpha: 0.34,
      }, aa);

      // Luminous Markdown '#' heading lines + clean text rows inside card
      const rows = [
        [-0.27, -0.20, 0.12, -0.20, 0.048, '#FFFFFF', '#A5F3FC'],
        [-0.27, -0.01, 0.20, -0.01, 0.036, '#E0E7FF', '#A78BFA'],
        [-0.27, 0.16, 0.14, 0.16, 0.036, '#C4B5FD', '#8B5CF6'],
        [-0.27, 0.32, 0.04, 0.32, 0.036, '#A78BFA', '#6366F1'],
      ];
      for (const [ax, ay, bx, by, r, c1, c2] of rows) {
        const dLine = sdCapsule(x, y, ax, ay, bx, by, r);
        col = paintShape(col, dLine, {
          fill: lerpRgb(hex(c1), hex(c2), clamp((x + 0.3) / 0.6, 0, 1)),
          shadowD: sdCapsule(x, y - 0.025, ax, ay, bx, by, r),
          shadowAlpha: 0.25,
          glowCol: hex(c1),
          glowRad: 0.08,
          glowAlpha: 0.22,
          rimAlpha: 0.2,
        }, aa);
      }

      // Radiant Cyan AI 4-point star badge perched on top-right corner
      const dSpark = sdFourStar(x, y, 0.33, -0.34, 0.24, 0.08);
      col = paintShape(col, dSpark, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#22D3EE'), clamp(Math.hypot(x - 0.33, y + 0.34) / 0.22, 0, 1)),
        shadowD: sdFourStar(x, y - 0.04, 0.33, -0.34, 0.24, 0.08),
        glowCol: hex('#22D3EE'),
        glowRad: 0.18,
        glowAlpha: 0.55,
        rimAlpha: 0.2,
      }, aa);

      return col;
    },
  },

  // 14 — Website Email, Phone & Social Contact API (Sapphire Envelope + Connected Lead Nodes)
  {
    file: '14-website-contact-extractor-api.png',
    label: '14 Contact API',
    bgTop: '#0B1E3B',
    bgBot: '#050A16',
    glowA: '#3B82F6',
    glowB: '#2DD4BF',
    rim: '#93C5FD',
    draw(x, y, col, aa) {
      // Sleek beveled business mail envelope
      const dEnv = sdRoundRect(x, y, 0, 0.08, 0.49, 0.34, 0.09);
      const dEnvSh = sdRoundRect(x, y - 0.055, 0, 0.08, 0.49, 0.34, 0.09);
      col = paintShape(col, dEnv, {
        fill: lerpRgb(hex('#60A5FA'), hex('#1D4ED8'), clamp((y + 0.3) / 0.72, 0, 1)),
        shadowD: dEnvSh,
        shadowAlpha: 0.52,
        glowCol: hex('#3B82F6'),
        glowRad: 0.2,
        glowAlpha: 0.38,
        rimAlpha: 0.34,
      }, aa);

      // Crisp white luminous envelope V-flap chevron
      const dFlapL = sdCapsule(x, y, -0.40, -0.15, 0.0, 0.13, 0.042);
      const dFlapR = sdCapsule(x, y, 0.40, -0.15, 0.0, 0.13, 0.042);
      const dFlap = smin(dFlapL, dFlapR, 0.02);
      col = paintShape(col, dFlap, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#BAE6FD'), clamp((y + 0.16) / 0.35, 0, 1)),
        shadowD: smin(
          sdCapsule(x, y - 0.03, -0.40, -0.15, 0.0, 0.13, 0.042),
          sdCapsule(x, y - 0.03, 0.40, -0.15, 0.0, 0.13, 0.042),
          0.02
        ),
        shadowAlpha: 0.3,
        glowCol: hex('#BAE6FD'),
        glowRad: 0.09,
        glowAlpha: 0.25,
        rimAlpha: 0.15,
      }, aa);

      // 3 glowing connected contact satellite nodes above envelope (Email · Phone · Social)
      for (const [nx, ny, c1, c2] of [
        [-0.30, -0.40, '#6EE7B7', '#10B981'],
        [0.0, -0.46, '#FFFFFF', '#38BDF8'],
        [0.30, -0.40, '#FDE68A', '#F59E0B'],
      ]) {
        const dN = sdCircle(x, y, nx, ny, 0.092);
        col = paintShape(col, dN, {
          fill: lerpRgb(hex(c1), hex(c2), clamp((y - (ny - 0.09)) / 0.18, 0, 1)),
          shadowD: sdCircle(x, y - 0.035, nx, ny, 0.092),
          glowCol: hex(c2),
          glowRad: 0.12,
          glowAlpha: 0.42,
          rimAlpha: 0.25,
        }, aa);
      }
      return col;
    },
  },

  // 15 — Bulk Email & Domain Deliverability Verifier (Emerald Security Shield + White Check)
  {
    file: '15-email-deliverability-verifier-api.png',
    label: '15 Email Verifier',
    bgTop: '#062319',
    bgBot: '#040C10',
    glowA: '#10B981',
    glowB: '#34D399',
    rim: '#6EE7B7',
    draw(x, y, col, aa) {
      // Sculpted verification shield polygon with rounded corners
      const shieldPts = [
        [0.0, -0.50],
        [0.44, -0.34],
        [0.40, 0.12],
        [0.0, 0.50],
        [-0.40, 0.12],
        [-0.44, -0.34],
      ];
      const dShield = sdPolygon(x, y, shieldPts) - 0.045;
      const dShieldSh = sdPolygon(x, y - 0.055, shieldPts) - 0.045;
      col = paintShape(col, dShield, {
        fill: lerpRgb(hex('#34D399'), hex('#047857'), clamp((y + 0.52) / 1.05, 0, 1)),
        shadowD: dShieldSh,
        shadowAlpha: 0.52,
        glowCol: hex('#10B981'),
        glowRad: 0.22,
        glowAlpha: 0.42,
        rimAlpha: 0.36,
      }, aa);

      // Bold razor-sharp luminous white checkmark (✓) inside shield
      const dChk1 = sdCapsule(x, y, -0.21, 0.02, -0.04, 0.19, 0.068);
      const dChk2 = sdCapsule(x, y, -0.04, 0.19, 0.24, -0.15, 0.068);
      const dChk = smin(dChk1, dChk2, 0.02);
      const dChkSh = smin(
        sdCapsule(x, y - 0.035, -0.21, 0.02, -0.04, 0.19, 0.068),
        sdCapsule(x, y - 0.035, -0.04, 0.19, 0.24, -0.15, 0.068),
        0.02
      );
      col = paintShape(col, dChk, {
        fill: hex('#FFFFFF'),
        shadowD: dChkSh,
        shadowAlpha: 0.34,
        glowCol: hex('#A7F3D0'),
        glowRad: 0.12,
        glowAlpha: 0.34,
        rimAlpha: 0.12,
      }, aa);

      return col;
    },
  },

  // 16 — Google News Real-Time Headlines API (Crimson Broadcast Card + Live Red Signal)
  {
    file: '16-google-news-headlines-api.png',
    label: '16 Google News',
    bgTop: '#2B0D14',
    bgBot: '#0B060D',
    glowA: '#EF4444',
    glowB: '#FB7185',
    rim: '#FCA5A5',
    draw(x, y, col, aa) {
      // Sleek editorial news card
      const dCard = sdRoundRect(x, y, -0.02, 0.04, 0.46, 0.42, 0.10);
      const dCardSh = sdRoundRect(x, y - 0.055, -0.02, 0.04, 0.46, 0.42, 0.10);
      col = paintShape(col, dCard, {
        fill: lerpRgb(hex('#331520'), hex('#1A0B14'), clamp((y + 0.42) / 0.88, 0, 1)),
        shadowD: dCardSh,
        shadowAlpha: 0.52,
        glowCol: hex('#EF4444'),
        glowRad: 0.2,
        glowAlpha: 0.34,
        rimAlpha: 0.32,
      }, aa);

      // Glowing crimson breaking-news banner across top of card
      const dBanner = sdRoundRect(x, y, -0.02, -0.20, 0.35, 0.09, 0.045);
      col = paintShape(col, dBanner, {
        fill: lerpRgb(hex('#FB7185'), hex('#DC2626'), clamp((x + 0.38) / 0.76, 0, 1)),
        shadowD: sdRoundRect(x, y - 0.03, -0.02, -0.20, 0.35, 0.09, 0.045),
        glowCol: hex('#EF4444'),
        glowRad: 0.14,
        glowAlpha: 0.4,
        rimAlpha: 0.3,
      }, aa);

      // Clean white headline text lines + thumbnail square
      const dThumb = sdRoundRect(x, y, -0.23, 0.14, 0.13, 0.15, 0.045);
      col = paintShape(col, dThumb, {
        fill: lerpRgb(hex('#FECDD3'), hex('#F43F5E'), clamp((y - 0.0) / 0.32, 0, 1)),
        rimAlpha: 0.25,
      }, aa);

      for (const [ay, len] of [[0.04, 0.33], [0.16, 0.33], [0.28, 0.22]]) {
        const dRow = sdCapsule(x, y, -0.02, ay, -0.02 + len, ay, 0.03);
        col = paintShape(col, dRow, {
          fill: hex('#FFF1F2'),
          shadowAlpha: 0.2,
          rimAlpha: 0.1,
        }, aa);
      }

      // Live pulsing red broadcast dot + outer ring at top-right corner
      const dRing = sdRing(x, y, 0.39, -0.35, 0.155, 0.022);
      col = paintShape(col, dRing, {
        fill: hex('#FCA5A5'),
        glowCol: hex('#EF4444'),
        glowRad: 0.1,
        glowAlpha: 0.42,
        rimAlpha: 0,
      }, aa);
      const dDot = sdCircle(x, y, 0.39, -0.35, 0.088);
      col = paintShape(col, dDot, {
        fill: hex('#FFFFFF'),
        glowCol: hex('#EF4444'),
        glowRad: 0.16,
        glowAlpha: 0.6,
        rimAlpha: 0.1,
      }, aa);

      return col;
    },
  },

  // 17 — Shopify Store Products & Pricing API (Emerald-Lime Shopping Bag + Gold Price Tag)
  {
    file: '17-shopify-store-products-api.png',
    label: '17 Shopify API',
    bgTop: '#0E240E',
    bgBot: '#050C09',
    glowA: '#22C55E',
    glowB: '#84CC16',
    rim: '#86EFAC',
    draw(x, y, col, aa) {
      // Arched top shopping bag handle
      const dHandle = sdArc(x, y, 0, -0.22, 0.20, Math.PI, Math.PI * 2, 0.048);
      col = paintShape(col, dHandle, {
        fill: lerpRgb(hex('#DCFCE7'), hex('#4ADE80'), clamp((y + 0.44) / 0.26, 0, 1)),
        shadowD: sdArc(x, y - 0.035, 0, -0.22, 0.20, Math.PI, Math.PI * 2, 0.048),
        glowCol: hex('#4ADE80'),
        glowAlpha: 0.28,
        rimAlpha: 0.25,
      }, aa);

      // Sculpted trapezoidal Shopify-style shopping bag body
      const bagPts = [
        [-0.36, -0.22],
        [0.36, -0.22],
        [0.44, 0.46],
        [-0.44, 0.46],
      ];
      const dBag = sdPolygon(x, y, bagPts) - 0.05;
      const dBagSh = sdPolygon(x, y - 0.055, bagPts) - 0.05;
      col = paintShape(col, dBag, {
        fill: lerpRgb(hex('#84CC16'), hex('#15803D'), clamp((y + 0.24) / 0.74, 0, 1)),
        shadowD: dBagSh,
        shadowAlpha: 0.52,
        glowCol: hex('#22C55E'),
        glowRad: 0.22,
        glowAlpha: 0.42,
        rimAlpha: 0.36,
      }, aa);

      // Bright gold-white price tag diamond emblem centered on bag
      const dTag = sdRoundRect(x, y, 0, 0.13, 0.16, 0.16, 0.04, Math.PI / 4);
      col = paintShape(col, dTag, {
        fill: lerpRgb(hex('#FEF9C3'), hex('#FACC15'), clamp((y - 0.02) / 0.3, 0, 1)),
        shadowD: sdRoundRect(x, y - 0.035, 0, 0.13, 0.16, 0.16, 0.04, Math.PI / 4),
        shadowAlpha: 0.32,
        glowCol: hex('#FDE047'),
        glowRad: 0.14,
        glowAlpha: 0.38,
        rimAlpha: 0.2,
      }, aa);

      // Inner crisp dark eyelet dot inside tag
      const dHole = sdCircle(x, y, 0, 0.13, 0.045);
      col = blendOver(col, hex('#14532D'), smoothstep(aa, -aa, dHole));

      return col;
    },
  },

  // 18 — Podcast Directory, Episodes & Host Email API (Purple-Fuchsia Studio Mic + Waves)
  {
    file: '18-podcast-directory-episodes-api.png',
    label: '18 Podcasts API',
    bgTop: '#240E38',
    bgBot: '#090615',
    glowA: '#A855F7',
    glowB: '#EC4899',
    rim: '#D8B4FE',
    draw(x, y, col, aa) {
      // Symmetrical radio broadcast wave arcs on left & right
      const dWaveL = sdArc(x, y, -0.02, -0.10, 0.44, Math.PI * 0.76, Math.PI * 1.24, 0.034);
      const dWaveR = sdArc(x, y, 0.02, -0.10, 0.44, -Math.PI * 0.24, Math.PI * 0.24, 0.034);
      const dWaves = Math.min(dWaveL, dWaveR);
      col = paintShape(col, dWaves, {
        fill: lerpRgb(hex('#F9A8D4'), hex('#A855F7'), clamp((y + 0.42) / 0.65, 0, 1)),
        glowCol: hex('#EC4899'),
        glowRad: 0.14,
        glowAlpha: 0.34,
        rimAlpha: 0.2,
      }, aa);

      // U-shaped studio microphone cradle arc + stand + base
      const dCradle = sdArc(x, y, 0, -0.04, 0.27, 0, Math.PI, 0.038);
      const dStand = sdCapsule(x, y, 0, 0.23, 0, 0.42, 0.038);
      const dFoot = sdCapsule(x, y, -0.18, 0.43, 0.18, 0.43, 0.038);
      const dRig = Math.min(dCradle, Math.min(dStand, dFoot));
      col = paintShape(col, dRig, {
        fill: lerpRgb(hex('#E9D5FF'), hex('#9333EA'), clamp((y + 0.05) / 0.52, 0, 1)),
        shadowD: sdArc(x, y - 0.04, 0, -0.04, 0.27, 0, Math.PI, 0.038),
        glowCol: hex('#A855F7'),
        glowAlpha: 0.3,
        rimAlpha: 0.25,
      }, aa);

      // Luminous rounded microphone capsule core
      const dMic = sdRoundRect(x, y, 0, -0.15, 0.155, 0.26, 0.15);
      const dMicSh = sdRoundRect(x, y - 0.05, 0, -0.15, 0.155, 0.26, 0.15);
      col = paintShape(col, dMic, {
        fill: lerpRgb(hex('#FFFFFF'), hex('#D946EF'), clamp((y + 0.42) / 0.56, 0, 1)),
        shadowD: dMicSh,
        shadowAlpha: 0.5,
        glowCol: hex('#E879F9'),
        glowRad: 0.18,
        glowAlpha: 0.45,
        rimAlpha: 0.3,
      }, aa);

      return col;
    },
  },
];

// ---------------------------------------------------------------------------
// Main: Render all icons + optional contact sheet if --preview <path>
// ---------------------------------------------------------------------------
const t0 = Date.now();
const rendered = [];

for (const spec of ICONS) {
  const rgb = renderIcon(spec, 256);
  const png = encodePngRgb(256, 256, rgb);
  const outPath = path.join(OUT_DIR, spec.file);
  fs.writeFileSync(outPath, png);
  rendered.push({ spec, rgb, bytes: png.length });
  console.log(`OK  ${spec.file.padEnd(42)} 256x256  ${(png.length / 1024).toFixed(1)} KB`);
}

// Optional visual audit contact sheet (--preview <file>)
const previewIdx = process.argv.indexOf('--preview');
if (previewIdx !== -1 && process.argv[previewIdx + 1]) {
  const previewPath = path.resolve(process.argv[previewIdx + 1]);
  fs.mkdirSync(path.dirname(previewPath), { recursive: true });
  const batchOnly = process.argv.includes('--batch3');
  const shown = batchOnly ? rendered.slice(13) : rendered;
  const cols = batchOnly ? 3 : 5;
  const rows = Math.ceil(shown.length / cols);
  const tile = 160;
  const pad = 24;
  const sheetW = cols * tile + (cols + 1) * pad;
  const sheetH = rows * tile + (rows + 1) * pad + 110;
  const sheet = new Uint8Array(sheetW * sheetH * 3);

  for (let i = 0; i < sheetW * sheetH; i++) {
    sheet[i * 3] = 17;
    sheet[i * 3 + 1] = 19;
    sheet[i * 3 + 2] = 24;
  }

  const lightStartY = sheetH - 55;
  for (let y = lightStartY; y < sheetH; y++) {
    for (let x = 0; x < sheetW; x++) {
      const idx = (y * sheetW + x) * 3;
      sheet[idx] = 248;
      sheet[idx + 1] = 250;
      sheet[idx + 2] = 252;
    }
  }

  function blitRounded(srcRgb, srcSize, dx, dy, dstSize, radius) {
    const scale = srcSize / dstSize;
    for (let y = 0; y < dstSize; y++) {
      for (let x = 0; x < dstSize; x++) {
        const rx = Math.abs(x + 0.5 - dstSize / 2) - (dstSize / 2 - radius);
        const ry = Math.abs(y + 0.5 - dstSize / 2) - (dstSize / 2 - radius);
        const d = Math.hypot(Math.max(rx, 0), Math.max(ry, 0)) + Math.min(Math.max(rx, ry), 0) - radius;
        const a = smoothstep(0.7, -0.7, d);
        if (a <= 0) continue;

        const sx0 = Math.floor(x * scale);
        const sy0 = Math.floor(y * scale);
        const sx1 = Math.min(srcSize, Math.max(sx0 + 1, Math.ceil((x + 1) * scale)));
        const sy1 = Math.min(srcSize, Math.max(sy0 + 1, Math.ceil((y + 1) * scale)));
        let r = 0, g = 0, b = 0, n = 0;
        for (let sy = sy0; sy < sy1; sy++) {
          for (let sx = sx0; sx < sx1; sx++) {
            const si = (sy * srcSize + sx) * 3;
            r += srcRgb[si];
            g += srcRgb[si + 1];
            b += srcRgb[si + 2];
            n++;
          }
        }
        const di = ((dy + y) * sheetW + (dx + x)) * 3;
        sheet[di] = Math.round(sheet[di] * (1 - a) + (r / n) * a);
        sheet[di + 1] = Math.round(sheet[di + 1] * (1 - a) + (g / n) * a);
        sheet[di + 2] = Math.round(sheet[di + 2] * (1 - a) + (b / n) * a);
      }
    }
  }

  const thumbStep = Math.min(68, Math.floor((sheetW - pad * 2) / Math.max(1, shown.length)));
  shown.forEach((item, i) => {
    const colIdx = i % cols;
    const rowIdx = Math.floor(i / cols);
    const ox = pad + colIdx * (tile + pad);
    const oy = pad + rowIdx * (tile + pad);
    const isAvatar = item.spec.file.startsWith('00-');
    const rad = isAvatar ? tile / 2 : Math.round(tile * 0.22);
    blitRounded(item.rgb, 256, ox, oy, tile, rad);

    const tx = pad + i * thumbStep;
    const tRad = isAvatar ? 20 : 9;
    blitRounded(item.rgb, 256, tx, sheetH - 102, 40, tRad);
    blitRounded(item.rgb, 256, tx, sheetH - 47, 40, tRad);
  });

  fs.writeFileSync(previewPath, encodePngRgb(sheetW, sheetH, sheet));
  console.log(`PREVIEW ${previewPath} (${sheetW}x${sheetH})`);
}

console.log(`DONE ${rendered.length} icons in ${Date.now() - t0}ms`);
