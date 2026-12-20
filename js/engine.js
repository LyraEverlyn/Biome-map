/**
 * Biome engine — Mira / Horas biome generator for Mini World: CREATA.
 * Original work: "Bản Đồ Biome Hành Tinh Miras/Horas" © 2026 Tamon-Nhung, MIT License (see LICENSE).
 * Kept as in the original; only biome / group names were changed to English (Vietnamese lives in lang/vi.json).
 * This file runs in two ways: as a Web Worker (it answers postMessage jobs), and as a normal <script>
 * on the page, where app.js uses BIOMES / createEngine() directly when the browser blocks Workers.
 */
// =========================================================================
// 1. BIOME DEFINITIONS
// =========================================================================
const BIOMES = {
  0:  { name: 'Shallow Ocean', color: '#2b6cb0', group: 'Ocean' },
  49: { name: 'Deep Ocean', color: '#1e40af', group: 'Ocean' },
  9:  { name: 'Frozen Ocean', color: '#60a5fa', group: 'Snow & Ice' },
  19: { name: 'Beach', color: '#e9d8a6', group: 'Coast' },
  18: { name: 'River', color: '#38bdf8', group: 'Water' },
  10: { name: 'Frozen River', color: '#93c5fd', group: 'Snow & Ice' },
  1:  { name: 'Grassland', color: '#65a30d', group: 'Land' },
  3:  { name: 'Forest', color: '#15803d', group: 'Forest' },
  14: { name: 'Forest Hills', color: '#166534', group: 'Forest' },
  6:  { name: 'Conifer Forest', color: '#3f6212', group: 'Forest' },
  15: { name: 'Conifer Forest Hills', color: '#4d7c0f', group: 'Forest' },
  7:  { name: 'Jungle', color: '#14532d', group: 'Forest' },
  17: { name: 'Jungle Hills', color: '#064e3b', group: 'Forest' },
  39: { name: 'Rainforest', color: '#065f46', group: 'Forest' },
  2:  { name: 'Desert', color: '#eab308', group: 'Desert' },
  13: { name: 'Desert Hills', color: '#ca8a04', group: 'Desert' },
  47: { name: 'Desert Oasis', color: '#84cc16', group: 'Desert' },
  48: { name: 'Desert Lake', color: '#22d3ee', group: 'Desert' },
  4:  { name: 'Cliffs', color: '#78716c', group: 'Mountains' },
  20: { name: 'Cliff Edge', color: '#a8a29e', group: 'Mountains' },
  5:  { name: 'Swamp', color: '#475569', group: 'Wetland' },
  11: { name: 'Red Earth', color: '#ea580c', group: 'Special' },
  12: { name: 'Red Earth Shore', color: '#fb923c', group: 'Special' },
  23: { name: 'Valley', color: '#0d9488', group: 'Valley' },
  24: { name: 'Valley Edge', color: '#2dd4bf', group: 'Valley' },
  25: { name: 'Bamboo Valley', color: '#10b981', group: 'Valley' },
  26: { name: 'Peach Blossom Basin', color: '#f472b6', group: 'Valley' },
  40: { name: 'Wild Island Plains', color: '#4ade80', group: 'Islands' },
  50: { name: 'Wild Island Shore', color: '#86efac', group: 'Islands' },
  51: { name: 'Wild Island Center', color: '#22c55e', group: 'Islands' },
  52: { name: 'Red Earth Island Shore', color: '#f97316', group: 'Islands' },
  53: { name: 'Red Earth Island Center', color: '#c2410c', group: 'Islands' },
  54: { name: 'Coral Island Shore', color: '#c084fc', group: 'Islands' },
  55: { name: 'Coral Island Center', color: '#9333ea', group: 'Islands' },
  8:  { name: 'Snowfield', color: '#e2e8f0', group: 'Snow & Ice' },
  16: { name: 'Ice Mountains', color: '#cbd5e1', group: 'Snow & Ice' },
  56: { name: 'Snowy Conifer Forest', color: '#94a3b8', group: 'Snow & Ice' },
  63: { name: 'Frozen Lake', color: '#bae6fd', group: 'Snow & Ice' },
  57: { name: 'Snow Mountain Main Peak', color: '#ffffff', group: 'Snow Mountain' },
  58: { name: 'Snow Mountain Side Peak', color: '#f1f5f9', group: 'Snow Mountain' },
  59: { name: 'Snow Mountain Range', color: '#e0f2fe', group: 'Snow Mountain' },
  60: { name: 'Snow Mountain Midslope', color: '#cbd5e1', group: 'Snow Mountain' },
  61: { name: 'Snow Mountain Foot', color: '#64748b', group: 'Snow Mountain' },
  62: { name: 'Side Peak Midslope', color: '#94a3b8', group: 'Snow Mountain' },
  42: { name: 'Volcano', color: '#991b1b', group: 'Volcano' },
  43: { name: 'Volcano Foot', color: '#7c2d12', group: 'Volcano' },
  44: { name: 'Volcano Fissure', color: '#ea580c', group: 'Volcano' },
  45: { name: 'Volcano Rim', color: '#57534e', group: 'Volcano' },
  46: { name: 'Volcano Crater (Altar)', color: '#f97316', group: 'Volcano' },
  64: { name: 'Canyon', color: '#b45309', group: 'Canyon' },
  65: { name: 'Canyon Edge', color: '#d97706', group: 'Canyon' },
  // Horas
  27: { name: 'Planet Surface (Horas)', color: '#3b0764', group: 'Horas', dim: 'horas' },
  28: { name: 'Surface Hills (Horas)', color: '#581c87', group: 'Horas', dim: 'horas' },
  29: { name: 'Altar Plains (Horas)', color: '#4c1d95', group: 'Horas', dim: 'horas' },
  31: { name: 'Hills (Horas)', color: '#7c3aed', group: 'Horas', dim: 'horas' },
  30: { name: 'High Mountains (Horas)', color: '#6d28d9', group: 'Horas', dim: 'horas' },
  32: { name: 'Sky Island Placeholder (Horas)', color: '#1e1b4b', group: 'Horas', dim: 'horas' },
  33: { name: 'Sky Island (Horas)', color: '#c026d3', group: 'Horas', dim: 'horas' },
  34: { name: 'Sky Island Terrain 1 (Horas)', color: '#e879f9', group: 'Horas', dim: 'horas' },
  35: { name: 'Sky Island Terrain 2 (Horas)', color: '#38bdf8', group: 'Horas', dim: 'horas' },
  36: { name: 'Sky Island Terrain 3 (Horas)', color: '#2dd4bf', group: 'Horas', dim: 'horas' },
  37: { name: 'Sky Island Terrain 4 (Horas)', color: '#f472b6', group: 'Horas', dim: 'horas' },
  38: { name: 'Sky Island Edge (Horas)', color: '#fbbf24', group: 'Horas', dim: 'horas' }
};

const BIOME_RGB = {};
for (const [idStr, info] of Object.entries(BIOMES)) {
  const hex = info.color.replace('#', '');
  BIOME_RGB[Number(idStr)] = [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16)
  ];
}

// =========================================================================
// 2. SEED & BIOME ENGINE
// =========================================================================
const MASK64 = 0xFFFFFFFFFFFFFFFFn;
const MASK48 = 0xFFFFFFFFFFFFn;
const MASK32 = 0xFFFFFFFFn;
const LCG_A = 0x5851F42D4C957F2Dn;
const LCG_C = 0x14057B7EF767814Fn;

function cDivTrunc(a, b) {
  return Math.trunc(a / b);
}

function cMod(a, b) {
  const r = a % b;
  return r === 0 ? 0 : r;
}

const CRYPT_TABLE = (() => {
  const table = new Uint32Array(5 * 0x100);
  let seed = 0x100001;
  for (let index1 = 0; index1 < 0x100; index1++) {
    let index2 = index1;
    for (let k = 0; k < 5; k++) {
      seed = (seed * 125 + 3) % 0x2AAAAB;
      const temp1 = (seed & 0xFFFF) << 16;
      seed = (seed * 125 + 3) % 0x2AAAAB;
      const temp2 = seed & 0xFFFF;
      table[index2] = (temp1 | temp2) >>> 0;
      index2 += 0x100;
    }
  }
  return table;
})();

const textEncoder = new TextEncoder();

function stringUtilHash(str, hashType) {
  let seed1 = 0x7FED7FED >>> 0;
  let seed2 = 0xEEEEEEEE >>> 0;
  const bytes = textEncoder.encode(str);
  const offset = hashType * 0x100;
  for (let i = 0; i < bytes.length; i++) {
    const ch = bytes[i];
    seed1 = (((seed1 + seed2) >>> 0) ^ CRYPT_TABLE[offset + ch]) >>> 0;
    seed2 = (ch + seed1 + seed2 + ((seed2 << 5) >>> 0) + 3) >>> 0;
  }
  return seed1 >>> 0;
}

function seedFromString(str) {
  const h0 = stringUtilHash(str, 0);
  const h1 = stringUtilHash(str, 1);
  const h2 = stringUtilHash(str, 2);
  const h3 = stringUtilHash(str, 3);
  const h4 = stringUtilHash(str, 4);
  const low = ((Math.imul(h0, h1) >>> 0) ^ h4) >>> 0;
  const high = ((Math.imul(h2, h3) >>> 0) ^ h4) >>> 0;
  return ((BigInt(high) << 32n) | BigInt(low)) & MASK64;
}

function wsXform(worldSeed64) {
  const lo = worldSeed64 & MASK32;
  const hi = (worldSeed64 >> 32n) & MASK32;
  return ((lo << 16n) ^ hi) & MASK64;
}

function mulhi32(a, b) {
  const al = a & 0xFFFF, ah = a >>> 16, bl = b & 0xFFFF, bh = b >>> 16;
  const t = ah * bl + ((al * bl) >>> 16);
  const u = al * bh + (t & 0xFFFF);
  return (ah * bh + (t >>> 16) + (u >>> 16)) >>> 0;
}

class GenLayer {
  constructor(baseSeedIn, parent = null) {
    const s = BigInt(baseSeedIn) & MASK64;
    let bs = s;
    for (let i = 0; i < 3; i++) {
      bs = (bs * ((bs * LCG_A + LCG_C) & MASK64) + s) & MASK64;
    }
    this.baseSeed = bs;
    this.wl = 0;
    this.wh = 0;
    this.parent = parent;
    this.cl = 0;
    this.ch = 0;
  }

  initWorldGenSeed(seed64) {
    const s = seed64 & MASK64;
    if (this.parent !== null) {
      this.parent.initWorldGenSeed(s);
    }
    let wgs = s;
    for (let i = 0; i < 3; i++) {
      wgs = (wgs * ((wgs * LCG_A + LCG_C) & MASK64) + this.baseSeed) & MASK64;
    }
    this.wl = Number(wgs & MASK32) | 0;
    this.wh = Number(wgs >> 32n) | 0;
  }

  // chunkSeed = chunkSeed * (chunkSeed * LCG_A + LCG_C) + add  (mod 2^64), giữ 2 nửa 32-bit
  step(addHi, addLo) {
    const sl = this.cl, sh = this.ch;
    const lo = (Math.imul(sl, 0x4C957F2D) >>> 0) + 0xF767814F;
    const tl = lo >>> 0;
    const th = (mulhi32(sl, 0x4C957F2D) + Math.imul(sl, 0x5851F42D) + Math.imul(sh, 0x4C957F2D) +
                0x14057B7E + (lo > 0xFFFFFFFF ? 1 : 0)) | 0;
    const pl = (Math.imul(sl, tl) >>> 0) + (addLo >>> 0);
    this.cl = pl | 0;
    this.ch = (mulhi32(sl, tl) + Math.imul(sl, th) + Math.imul(sh, tl) + addHi + (pl > 0xFFFFFFFF ? 1 : 0)) | 0;
  }

  initChunkSeed(x, y) {
    const xl = x >>> 0, xh = x < 0 ? 0xFFFFFFFF : 0;
    const yl = y >>> 0, yh = y < 0 ? 0xFFFFFFFF : 0;
    let sl = this.wl, sh = this.wh;
    for (let i = 0; i < 4; i++) {
      const odd = i & 1;
      const lo = (Math.imul(sl, 0x4C957F2D) >>> 0) + 0xF767814F;
      const tl = lo >>> 0;
      const th = (mulhi32(sl, 0x4C957F2D) + Math.imul(sl, 0x5851F42D) + Math.imul(sh, 0x4C957F2D) +
                  0x14057B7E + (lo > 0xFFFFFFFF ? 1 : 0)) | 0;
      const pl = (Math.imul(sl, tl) >>> 0) + (odd ? yl : xl);
      const nh = (mulhi32(sl, tl) + Math.imul(sl, th) + Math.imul(sh, tl) + (odd ? yh : xh) + (pl > 0xFFFFFFFF ? 1 : 0)) | 0;
      sl = pl | 0;
      sh = nh;
    }
    this.cl = sl;
    this.ch = sh;
  }

  // lấy 32 bit bắt đầu từ bit 24
  peek() {
    return ((this.cl >>> 24) | (this.ch << 8)) >>> 0;
  }

  nextInt(n) {
    const r = this.peek() % n;
    this.step(this.wh, this.wl);
    return r;
  }

  selectRandom2(a, b) {
    return this.nextInt(2) === 0 ? a : b;
  }

  selectRandom4(a, b, c, d) {
    const idx = this.nextInt(4);
    if (idx === 0) return a;
    if (idx === 1) return b;
    if (idx === 2) return c;
    return d;
  }

  selectModeOrRandom(a, b, c, d) {
    if (b === c && c === d) return b;
    if (a === b && a === c) return a;
    if (a === b && a === d) return a;
    if (a === c && a === d) return a;
    if (a === b && c !== d) return a;
    if (a === c && b !== d) return a;
    if (a === d && b !== c) return a;
    if (b === c && a !== d) return b;
    if (b === d && a !== c) return b;
    if (c === d && a !== b) return c;
    return this.selectRandom4(a, b, c, d);
  }
}

class LayerIsland extends GenLayer {
  getInts(x, y, w, h) {
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        this.initChunkSeed(x + ix, y + iy);
        out[iy * w + ix] = this.nextInt(10) === 0 ? 1 : 0;
      }
    }
    if (x <= 0 && x > -w && y <= 0 && y > -h) {
      out[(-y) * w + (-x)] = 1;
    }
    return out;
  }
}

class LayerFuzzyZoom extends GenLayer {
  getInts(x, y, w, h) {
    const px = x >> 1, py = y >> 1;
    const pw = (w >> 1) + 2, ph = (h >> 1) + 2;
    const p = this.parent.getInts(px, py, pw, ph);
    const tw = (pw - 1) << 1, th = (ph - 1) << 1;
    const tmp = new Int32Array(tw * th);
    for (let iy = 0; iy < ph - 1; iy++) {
      let a = p[iy * pw];
      let b = p[(iy + 1) * pw];
      for (let ix = 0; ix < pw - 1; ix++) {
        const c = p[iy * pw + ix + 1];
        const d = p[(iy + 1) * pw + ix + 1];
        const row0 = (iy << 1) * tw + (ix << 1);
        const row1 = ((iy << 1) + 1) * tw + (ix << 1);
        if (a === b && a === c && a === d) {
          tmp[row0] = tmp[row0 + 1] = tmp[row1] = tmp[row1 + 1] = a;
          a = c;
          b = d;
          continue;
        }
        this.initChunkSeed((ix + px) << 1, (iy + py) << 1);
        tmp[row0] = a;
        tmp[row1] = this.selectRandom2(a, b);
        tmp[row0 + 1] = this.selectRandom2(a, c);
        tmp[row1 + 1] = this.selectRandom4(a, c, b, d);
        a = c;
        b = d;
      }
    }
    const out = new Int32Array(w * h);
    const ox = x & 1, oy = y & 1;
    for (let iy = 0; iy < h; iy++) {
      const src = (iy + oy) * tw + ox;
      out.set(tmp.subarray(src, src + w), iy * w);
    }
    return out;
  }
}

class LayerZoom extends GenLayer {
  getInts(x, y, w, h) {
    const px = x >> 1, py = y >> 1;
    const pw = (w >> 1) + 2, ph = (h >> 1) + 2;
    const p = this.parent.getInts(px, py, pw, ph);
    const tw = (pw - 1) << 1, th = (ph - 1) << 1;
    const tmp = new Int32Array(tw * th);
    for (let iy = 0; iy < ph - 1; iy++) {
      let a = p[iy * pw];
      let b = p[(iy + 1) * pw];
      for (let ix = 0; ix < pw - 1; ix++) {
        const c = p[iy * pw + ix + 1];
        const d = p[(iy + 1) * pw + ix + 1];
        const row0 = (iy << 1) * tw + (ix << 1);
        const row1 = ((iy << 1) + 1) * tw + (ix << 1);
        if (a === b && a === c && a === d) {
          tmp[row0] = tmp[row0 + 1] = tmp[row1] = tmp[row1 + 1] = a;
          a = c;
          b = d;
          continue;
        }
        this.initChunkSeed((ix + px) << 1, (iy + py) << 1);
        tmp[row0] = a;
        tmp[row1] = this.selectRandom2(a, b);
        tmp[row0 + 1] = this.selectRandom2(a, c);
        tmp[row1 + 1] = this.selectModeOrRandom(a, c, b, d);
        a = c;
        b = d;
      }
    }
    const out = new Int32Array(w * h);
    const ox = x & 1, oy = y & 1;
    for (let iy = 0; iy < h; iy++) {
      const src = (iy + oy) * tw + ox;
      out.set(tmp.subarray(src, src + w), iy * w);
    }
    return out;
  }

  static magnify(seed, parent, count) {
    let cur = parent;
    for (let i = 0; i < count; i++) {
      cur = new LayerZoom(seed + i, cur);
    }
    return cur;
  }
}

class LayerZoomPriority extends GenLayer {
  constructor(baseSeed, parent, priorityList) {
    super(baseSeed, parent);
    this.prioritySet = new Set(priorityList);
  }

  getInts(x, y, w, h) {
    const px = x >> 1, py = y >> 1;
    const pw = (w >> 1) + 2, ph = (h >> 1) + 2;
    const p = this.parent.getInts(px, py, pw, ph);
    const tw = (pw - 1) << 1, th = (ph - 1) << 1;
    const tmp = new Int32Array(tw * th);
    for (let iy = 0; iy < ph - 1; iy++) {
      let a = p[iy * pw];
      let b = p[(iy + 1) * pw];
      for (let ix = 0; ix < pw - 1; ix++) {
        const c = p[iy * pw + ix + 1];
        const d = p[(iy + 1) * pw + ix + 1];
        const row0 = (iy << 1) * tw + (ix << 1);
        const row1 = ((iy << 1) + 1) * tw + (ix << 1);
        if (a === b && a === c && a === d) {
          tmp[row0] = tmp[row0 + 1] = tmp[row1] = tmp[row1 + 1] = a;
          a = c;
          b = d;
          continue;
        }
        this.initChunkSeed((ix + px) << 1, (iy + py) << 1);
        if (this.prioritySet.has(a)) {
          tmp[row0] = a;
          tmp[row1] = a;
          tmp[row0 + 1] = a;
          tmp[row1 + 1] = a;
        } else {
          const bEff = this.prioritySet.has(b) ? a : b;
          const cEff = this.prioritySet.has(c) ? a : c;
          const dEff = this.prioritySet.has(d) ? a : d;
          tmp[row0] = a;
          tmp[row1] = this.selectRandom2(a, bEff);
          tmp[row0 + 1] = this.selectRandom2(a, cEff);
          tmp[row1 + 1] = this.selectModeOrRandom(a, cEff, bEff, dEff);
        }
        a = c;
        b = d;
      }
    }
    const out = new Int32Array(w * h);
    const ox = x & 1, oy = y & 1;
    for (let iy = 0; iy < h; iy++) {
      const src = (iy + oy) * tw + ox;
      out.set(tmp.subarray(src, src + w), iy * w);
    }
    return out;
  }
}

class LayerAddIsland extends GenLayer {
  constructor(baseSeed, parent, iceOceanFlag = 0) {
    super(baseSeed, parent);
    this.iceOceanFlag = iceOceanFlag;
  }

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const tl = p[iy * pw + ix];
        const tr = p[iy * pw + ix + 2];
        const bl = p[(iy + 2) * pw + ix];
        const br = p[(iy + 2) * pw + ix + 2];
        const c = p[(iy + 1) * pw + ix + 1];
        if (c === 0 && (tl !== 0 || tr !== 0 || bl !== 0 || br !== 0)) {
          this.initChunkSeed(x + ix, y + iy);
          let cnt = 1, k = 1;
          if (tl !== 0) { if (this.nextInt(cnt) === 0) k = tl; cnt++; }
          if (tr !== 0) { if (this.nextInt(cnt) === 0) k = tr; cnt++; }
          if (bl !== 0) { if (this.nextInt(cnt) === 0) k = bl; cnt++; }
          if (br !== 0) { if (this.nextInt(cnt) === 0) k = br; }
          if (this.nextInt(3) === 0) {
            out[iy * w + ix] = k;
          } else {
            out[iy * w + ix] = k === 8 ? 9 : 0;
          }
        } else if (c > 0 && (tl === 0 || tr === 0 || bl === 0 || br === 0)) {
          this.initChunkSeed(x + ix, y + iy);
          if (this.nextInt(5) === 0) {
            if (c === 8) {
              out[iy * w + ix] = this.iceOceanFlag !== 0 ? 9 : 8;
            } else {
              out[iy * w + ix] = 0;
            }
          } else {
            out[iy * w + ix] = c;
          }
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerAddSnowIce extends GenLayer {
  constructor(baseSeed, parent, iceGenProb = 3) {
    super(baseSeed, parent);
    this.iceGenProb = iceGenProb;
  }

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + ix + 1];
        if (c === 0) {
          out[iy * w + ix] = 0;
        } else {
          this.initChunkSeed(x + ix, y + iy);
          const r = this.nextInt(this.iceGenProb);
          if (r === 0 && cMod(x + ix, 3) === 0 && cMod(y + iy, 3) === 0) {
            out[iy * w + ix] = 8;
          } else {
            out[iy * w + ix] = 1;
          }
        }
      }
    }
    return out;
  }
}

class LayerPassThrough extends GenLayer {
  getInts(x, y, w, h) {
    return this.parent.getInts(x, y, w, h);
  }
}

class LayerAddMushroom extends GenLayer {
  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const tl = p[iy * pw + ix];
        const tr = p[iy * pw + ix + 2];
        const bl = p[(iy + 2) * pw + ix];
        const br = p[(iy + 2) * pw + ix + 2];
        const c = p[(iy + 1) * pw + ix + 1];
        if (c === 0 && tl === 0 && tr === 0 && bl === 0 && br === 0 &&
            (this.initChunkSeed(x + ix, y + iy), this.nextInt(100) === 0)) {
          out[iy * w + ix] = 11;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerBiome extends GenLayer {
  static TABLE = [
    [2, 100], [3, 100], [4, 100], [5, 100], [1, 100],
    [6, 100], [7, 100], [39, 100], [40, 65]
  ];
  static TOTAL_WEIGHT = 865;
  static KEEP_SET = new Set([11, 27, 32, 42, 8, 9]);

  pickBiome() {
    let r = this.nextInt(LayerBiome.TOTAL_WEIGHT);
    for (let i = 0; i < LayerBiome.TABLE.length; i++) {
      const [bid, weight] = LayerBiome.TABLE[i];
      r -= weight;
      if (r < 0) {
        if (bid === 4) {
          return ((this.ch >>> 0) * 4 + (this.cl >>> 30)) % 3 === 0 ? 23 : 4;
        }
        return bid;
      }
    }
    return 0;
  }

  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        this.initChunkSeed(x + ix, y + iy);
        const c = p[iy * w + ix];
        if (c === 0) {
          out[iy * w + ix] = 0;
        } else if (LayerBiome.KEEP_SET.has(c)) {
          out[iy * w + ix] = c;
        } else {
          out[iy * w + ix] = this.pickBiome();
        }
      }
    }
    return out;
  }
}

class LayerHills extends GenLayer {
  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + ix + 1];
        let r3 = 1;
        if (c === 1 || c === 3 || c === 6 || c === 7) {
          this.initChunkSeed(x + ix, y + iy);
          r3 = this.nextInt(3);
        }
        let sub = c;
        if (r3 === 0 && c !== 2) {
          if (c === 3) sub = 14;
          else if (c === 6) sub = 15;
          else if (c === 1) sub = 3;
          else if (c === 7) sub = 17;
        }
        if (sub !== c) {
          const u = p[iy * pw + ix + 1];
          const l = p[(iy + 1) * pw + ix];
          const r = p[(iy + 1) * pw + ix + 2];
          const d = p[(iy + 2) * pw + ix + 1];
          out[iy * w + ix] = (u === c && l === c && r === c && d === c) ? sub : c;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerGridPlace extends GenLayer {
  constructor(baseSeed, parent, target, replacement, interval, thickness, rate) {
    super(baseSeed, parent);
    this.target = target;
    this.replacement = replacement;
    this.interval = interval;
    this.thickness = thickness;
    this.rate = rate;
  }

  getInts(x, y, w, h) {
    const t = this.thickness;
    const pad = 2 * t;
    const pw = w + 2 * pad, ph = h + 2 * pad;
    const p = this.parent.getInts(x - pad, y - pad, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        out[iy * w + ix] = p[(iy + pad) * pw + (ix + pad)];
      }
    }
    const cands = [];
    for (let gy = y - t; gy < y + h + t; gy++) {
      for (let gx = x - t; gx < x + w + t; gx++) {
        const c = p[(gy - (y - pad)) * pw + (gx - (x - pad))];
        if (c === this.target && cMod(gx, this.interval) === 0 && cMod(gy, this.interval) === 0) {
          cands.push([gx, gy]);
        }
      }
    }
    const thresh = Math.trunc(this.rate * 100);
    for (let i = 0; i < cands.length; i++) {
      const [gx, gy] = cands[i];
      this.initChunkSeed(gx, gy);
      const r = this.peek() % 100;
      if (r >= thresh) continue;
      let placed = false;
      for (let sx = gx - t; sx <= gx + t && !placed; sx++) {
        for (let sy = gy - t; sy <= gy + t; sy++) {
          if (sx < x || sx >= x + w || sy < y || sy >= y + h) continue;
          let ok = true;
          for (let dx = -t; dx <= t && ok; dx++) {
            for (let dy = -t; dy <= t; dy++) {
              if (p[(sy + dy - (y - pad)) * pw + (sx + dx - (x - pad))] !== this.target) {
                ok = false;
                break;
              }
            }
          }
          if (ok) {
            out[(sy - y) * w + (sx - x)] = this.replacement;
            placed = true;
            break;
          }
        }
      }
    }
    return out;
  }
}

class LayerExpandBorder extends GenLayer {
  constructor(baseSeed, parent, target, mode) {
    super(baseSeed, parent);
    this.target = target;
    this.mode = mode;
  }

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        out[iy * w + ix] = p[(iy + 1) * pw + (ix + 1)];
      }
    }
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + (ix + 1)];
        if (c === this.target) continue;
        if (this.mode === 1) {
          if (p[(iy + 1) * pw + ix] === this.target ||
              p[iy * pw + (ix + 1)] === this.target ||
              p[iy * pw + ix] === this.target) {
            out[iy * w + ix] = this.target;
          }
        } else if (this.mode === -1) {
          if (p[(iy + 1) * pw + (ix + 2)] === this.target ||
              p[(iy + 2) * pw + (ix + 1)] === this.target ||
              p[(iy + 2) * pw + (ix + 2)] === this.target) {
            out[iy * w + ix] = this.target;
          }
        } else {
          let hit = false;
          for (let dy = -1; dy <= 1 && !hit; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              if (p[(iy + 1 + dy) * pw + (ix + 1 + dx)] === this.target) {
                hit = true;
                break;
              }
            }
          }
          if (hit) out[iy * w + ix] = this.target;
        }
      }
    }
    return out;
  }
}

class LayerShore extends GenLayer {
  static OCEAN_SET = new Set([0, 49, 50, 51, 52, 53, 54, 55]);
  static SKIP_SET = new Set([0, 49, 50, 51, 52, 53, 54, 55, 18, 5, 4, 23]);

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + ix + 1];
        if (!LayerShore.SKIP_SET.has(c)) {
          const u = p[iy * pw + ix + 1];
          const d = p[(iy + 2) * pw + ix + 1];
          const l = p[(iy + 1) * pw + ix];
          const r = p[(iy + 1) * pw + ix + 2];
          if (LayerShore.OCEAN_SET.has(u) || LayerShore.OCEAN_SET.has(d) ||
              LayerShore.OCEAN_SET.has(l) || LayerShore.OCEAN_SET.has(r)) {
            out[iy * w + ix] = 19;
          } else {
            out[iy * w + ix] = c;
          }
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerShoreVariants extends GenLayer {
  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + ix + 1];
        const u = p[iy * pw + ix + 1];
        const d = p[(iy + 2) * pw + ix + 1];
        const l = p[(iy + 1) * pw + ix];
        const r = p[(iy + 1) * pw + ix + 2];
        if (c === 11) {
          out[iy * w + ix] = (u && d && l && r) ? 11 : 12;
        } else if (c === 4) {
          out[iy * w + ix] = (u === 4 && d === 4 && l === 4 && r === 4) ? 4 : 20;
        } else if (c === 23) {
          const ul = p[iy * pw + ix];
          const ur = p[iy * pw + ix + 2];
          const dl = p[(iy + 2) * pw + ix];
          const dr = p[(iy + 2) * pw + ix + 2];
          out[iy * w + ix] = (u === 23 && d === 23 && l === 23 && r === 23 &&
            ul === 23 && ur === 23 && dl === 23 && dr === 23) ? 23 : 24;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerSwampJungleRiver extends GenLayer {
  static SKIP = new Set([0, 49, 50, 51, 52, 53, 54, 55]);

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + ix + 1];
        if (c === 5 || c === 7 || c === 17) this.initChunkSeed(x + ix, y + iy);
        if (LayerSwampJungleRiver.SKIP.has(c)) {
          out[iy * w + ix] = c;
        } else if (c === 5 && this.peek() % 6 === 0) {
          out[iy * w + ix] = 18;
        } else if ((c === 7 || c === 17) && (this.peek() & 7) === 0) {
          out[iy * w + ix] = 18;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerIslands extends GenLayer {
  constructor(baseSeed, parent, target, replacements, thickness, interval, rate) {
    super(baseSeed, parent);
    this.target = target;
    this.replacements = replacements;
    this.thickness = thickness;
    this.interval = interval;
    this.rate = rate;
  }

  getInts(x, y, w, h) {
    const t = this.thickness;
    const pad = 2 * t;
    const pw = w + 2 * pad, ph = h + 2 * pad;
    const p = this.parent.getInts(x - pad, y - pad, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        out[iy * w + ix] = p[(iy + pad) * pw + (ix + pad)];
      }
    }
    const cands = [];
    for (let gy = y - t; gy < y + h + t; gy++) {
      for (let gx = x - t; gx < x + w + t; gx++) {
        const c = p[(gy - (y - pad)) * pw + (gx - (x - pad))];
        if (c === this.target && cMod(gx, this.interval) === 0 && cMod(gy, this.interval) === 0) {
          cands.push([gx, gy]);
        }
      }
    }
    const thresh = Math.trunc(this.rate * 100);
    for (let i = 0; i < cands.length; i++) {
      const [gx, gy] = cands[i];
      this.initChunkSeed(gx, gy);
      const r = this.peek() % 100;
      if (r >= thresh) continue;
      let placed = false;
      for (let sx = gx - t; sx <= gx + t && !placed; sx++) {
        for (let sy = gy - t; sy <= gy + t; sy++) {
          if (sx < x || sx >= x + w || sy < y || sy >= y + h) continue;
          let ok = true;
          for (let d = -t; d <= t; d++) {
            if (p[(sy + d - (y - pad)) * pw + (sx - (x - pad))] !== this.target ||
                p[(sy - (y - pad)) * pw + (sx + d - (x - pad))] !== this.target) {
              ok = false;
              break;
            }
          }
          if (ok) {
            const idx = this.nextInt(this.replacements.length);
            out[(sy - y) * w + (sx - x)] = this.replacements[idx];
            placed = true;
            break;
          }
        }
      }
    }
    return out;
  }
}

class LayerExpandVector extends GenLayer {
  constructor(baseSeed, parent, targets, mode) {
    super(baseSeed, parent);
    this.targets = new Set(targets);
    this.mode = mode;
  }

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        out[iy * w + ix] = p[(iy + 1) * pw + (ix + 1)];
      }
    }
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + (ix + 1)];
        if (this.targets.has(c)) continue;
        let found = false;
        for (let dy = -1; dy <= 1 && !found; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const n = p[(iy + 1 + dy) * pw + (ix + 1 + dx)];
            if (this.targets.has(n)) {
              out[iy * w + ix] = n;
              found = true;
              break;
            }
          }
        }
      }
    }
    return out;
  }
}

class LayerSnowFilter extends GenLayer {
  static ICE_SET = new Set([8, 9, 56]);

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + 1) * pw + ix + 1];
        if (c === 8) {
          const u = p[iy * pw + ix + 1];
          const d = p[(iy + 2) * pw + ix + 1];
          const l = p[(iy + 1) * pw + ix];
          const r = p[(iy + 1) * pw + ix + 2];
          out[iy * w + ix] = (LayerSnowFilter.ICE_SET.has(u) && LayerSnowFilter.ICE_SET.has(d) &&
            LayerSnowFilter.ICE_SET.has(l) && LayerSnowFilter.ICE_SET.has(r)) ? 8 : 56;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerCluster extends GenLayer {
  constructor(baseSeed, parent, targetSet, maxFactor, minFactor) {
    super(baseSeed, parent);
    this.targetSet = new Set(targetSet);
    this.maxFactor = maxFactor;
    this.minFactor = minFactor;
  }

  getInts(x, y, w, h) {
    const m = this.maxFactor;
    const pw = w + 2 * m, ph = h + 2 * m;
    const p = this.parent.getInts(x - m, y - m, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        out[iy * w + ix] = p[(iy + m) * pw + (ix + m)];
      }
    }
    for (let gy = y - m; gy < y + h + m; gy++) {
      for (let gx = x - m; gx < x + w + m; gx++) {
        const c = p[(gy - (y - m)) * pw + (gx - (x - m))];
        if (!this.targetSet.has(c)) continue;
        this.initChunkSeed(gx, gy);
        const rad = (this.minFactor < this.maxFactor + 1)
          ? this.minFactor + this.nextInt(this.maxFactor + 1 - this.minFactor)
          : this.minFactor;
        const d = this.peek() % 5;
        let x0, x1, y0, y1;
        if (d === 0) { x0 = gx; x1 = gx + rad; y0 = gy; y1 = gy + rad; }
        else if (d === 1) { x0 = gx - rad; x1 = gx; y0 = gy; y1 = gy + rad; }
        else if (d === 2) { x0 = gx; x1 = gx + rad; y0 = gy - rad; y1 = gy; }
        else if (d === 3) { x0 = gx - rad; x1 = gx; y0 = gy - rad; y1 = gy; }
        else { x0 = gx - rad; x1 = gx + rad; y0 = gy - rad; y1 = gy + rad; }
        const fx0 = Math.max(x, x0), fx1 = Math.min(x + w - 1, x1);
        const fy0 = Math.max(y, y0), fy1 = Math.min(y + h - 1, y1);
        for (let fy = fy0; fy <= fy1; fy++) {
          for (let fx = fx0; fx <= fx1; fx++) {
            out[(fy - y) * w + (fx - x)] = c;
          }
        }
      }
    }
    return out;
  }
}

class LayerFrozenLakeInIce extends GenLayer {
  constructor(baseSeed, parent, target, replacement, chance) {
    super(baseSeed, parent);
    this.target = target;
    this.replacement = replacement;
    this.chance = chance;
  }

  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      const gy = y + iy;
      for (let ix = 0; ix < w; ix++) {
        const gx = x + ix;
        let c = p[(iy + 1) * pw + (ix + 1)];
        this.initChunkSeed(gx, gy);
        if ((this.peek() % 1000) <= this.chance && c === this.target) {
          let ok = true;
          for (let dy = -1; dy <= 1 && ok; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (p[(iy + 1 + dy) * pw + (ix + 1 + dx)] !== this.target) {
                ok = false;
                break;
              }
            }
          }
          if (ok) c = this.replacement;
        }
        out[iy * w + ix] = c;
      }
    }
    return out;
  }
}

class LayerShoreThickness extends GenLayer {
  constructor(baseSeed, parent, target, shoreId, thickness) {
    super(baseSeed, parent);
    this.target = target;
    this.shoreId = shoreId;
    this.thickness = thickness;
  }

  getInts(x, y, w, h) {
    const t = this.thickness;
    const pw = w + 2 * t, ph = h + 2 * t;
    const p = this.parent.getInts(x - t, y - t, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[(iy + t) * pw + (ix + t)];
        if (c !== this.target) {
          out[iy * w + ix] = c;
          continue;
        }
        let allSame = true;
        for (let dy = -t; dy <= t && allSame; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (p[(iy + t + dy) * pw + (ix + t + dx)] !== this.target) {
              allSame = false;
              break;
            }
          }
        }
        out[iy * w + ix] = allSame ? this.target : this.shoreId;
      }
    }
    return out;
  }
}

class LayerBasinVariants extends GenLayer {
  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      const gy = cDivTrunc(y + iy, 8);
      for (let ix = 0; ix < w; ix++) {
        const gx = cDivTrunc(x + ix, 8);
        const c = p[iy * w + ix];
        if (c === 23) {
          this.initChunkSeed(gx, gy);
          const r = this.nextInt(3);
          out[iy * w + ix] = r === 0 ? 25 : (r === 1 ? 26 : 23);
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerSmooth extends GenLayer {
  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const l = p[(iy + 1) * pw + ix];
        const r = p[(iy + 1) * pw + ix + 2];
        const u = p[iy * pw + ix + 1];
        const d = p[(iy + 2) * pw + ix + 1];
        const c = p[(iy + 1) * pw + ix + 1];
        if (l === r && u === d) {
          if (l === u) { out[iy * w + ix] = l; continue; }
          this.initChunkSeed(x + ix, y + iy);
          out[iy * w + ix] = this.nextInt(2) === 0 ? l : u;
        } else if (l === r) {
          out[iy * w + ix] = l;
        } else if (u === d) {
          out[iy * w + ix] = u;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerRiverInit extends GenLayer {
  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[iy * w + ix];
        if (c > 0) this.initChunkSeed(x + ix, y + iy);
        out[iy * w + ix] = c > 0 ? (this.nextInt(2) + 2) : 0;
      }
    }
    return out;
  }
}

class LayerRiver extends GenLayer {
  getInts(x, y, w, h) {
    const pw = w + 2, ph = h + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const l = p[(iy + 1) * pw + ix];
        const r = p[(iy + 1) * pw + ix + 2];
        const u = p[iy * pw + ix + 1];
        const d = p[(iy + 2) * pw + ix + 1];
        const c = p[(iy + 1) * pw + ix + 1];
        if (c !== 0 && l !== 0 && r !== 0 && u !== 0 && d !== 0 &&
            c === l && c === u && c === r && c === d) {
          out[iy * w + ix] = -1;
        } else {
          out[iy * w + ix] = 18;
        }
      }
    }
    return out;
  }
}

class LayerRiverMix extends GenLayer {
  static SKIP_BIOME = new Set([0, 49, 50, 51, 52, 53, 54, 55, 19]);
  static NO_RIVER = new Set([2, 47, 48, 13, 8, 63, 9]);

  constructor(baseSeed, biomeParent, riverParent) {
    super(baseSeed, null);
    this.biomeParent = biomeParent;
    this.riverParent = riverParent;
  }

  initWorldGenSeed(seed64) {
    this.biomeParent.initWorldGenSeed(seed64);
    this.riverParent.initWorldGenSeed(seed64);
    super.initWorldGenSeed(seed64);
  }

  getInts(x, y, w, h) {
    const b = this.biomeParent.getInts(x, y, w, h);
    const r = this.riverParent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const bi = b[i];
      if (LayerRiverMix.SKIP_BIOME.has(bi)) {
        out[i] = bi;
      } else if (r[i] >= 0) {
        if (LayerRiverMix.NO_RIVER.has(bi)) out[i] = bi;
        else if (bi === 11 || bi === 12) out[i] = 12;
        else out[i] = r[i];
      } else {
        out[i] = bi;
      }
    }
    return out;
  }
}

class LayerCanyonInit extends GenLayer {
  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const c = p[iy * w + ix];
        if (c > 0) this.initChunkSeed(x + ix, y + iy);
        out[iy * w + ix] = c > 0 ? (this.nextInt(15) + 1) : 0;
      }
    }
    return out;
  }
}

class LayerCanyon extends GenLayer {
  static CANYON_SRC = new Set([3, 4, 5]);

  getInts(x, y, w, h) {
    const pw = w + 4, ph = h + 4;
    const p = this.parent.getInts(x - 2, y - 2, pw, ph);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const l2 = p[(iy + 2) * pw + ix];
        const r2 = p[(iy + 2) * pw + ix + 4];
        const u2 = p[iy * pw + ix + 2];
        const d2 = p[(iy + 4) * pw + ix + 2];
        const c = p[(iy + 2) * pw + ix + 2];
        if (c !== 0 && l2 !== 0 && r2 !== 0 && u2 !== 0 && d2 !== 0 &&
            c === l2 && c === u2 && c === r2 && c === d2) {
          out[iy * w + ix] = -1;
        } else if (LayerCanyon.CANYON_SRC.has(l2) && LayerCanyon.CANYON_SRC.has(r2) &&
                   LayerCanyon.CANYON_SRC.has(u2) && LayerCanyon.CANYON_SRC.has(d2) &&
                   LayerCanyon.CANYON_SRC.has(c)) {
          out[iy * w + ix] = 64;
        } else {
          out[iy * w + ix] = 0;
        }
      }
    }
    return out;
  }
}

class LayerRoadCanyonMix extends GenLayer {
  static SKIP_BIOME = new Set([0, 49, 50, 51, 52, 53, 54, 55, 19, 18]);
  static NO_CANYON = new Set([63, 9, 10, 47, 48, 61]);

  constructor(baseSeed, biomeParent, canyonParent) {
    super(baseSeed, null);
    this.biomeParent = biomeParent;
    this.canyonParent = canyonParent;
  }

  initWorldGenSeed(seed64) {
    this.biomeParent.initWorldGenSeed(seed64);
    this.canyonParent.initWorldGenSeed(seed64);
    super.initWorldGenSeed(seed64);
  }

  getInts(x, y, w, h) {
    const b = this.biomeParent.getInts(x, y, w, h);
    const c = this.canyonParent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const bi = b[i];
      const ci = c[i];
      if (LayerRoadCanyonMix.SKIP_BIOME.has(bi)) {
        out[i] = bi;
      } else if (ci > 0) {
        if (LayerRoadCanyonMix.NO_CANYON.has(bi)) out[i] = bi;
        else if (bi === 11 || bi === 12) out[i] = 12;
        else out[i] = ci;
      } else {
        out[i] = bi;
      }
    }
    for (let iy = 1; iy < h - 1; iy++) {
      for (let ix = 1; ix < w - 1; ix++) {
        if (out[iy * w + ix] === 64) {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const idx = (iy + dy) * w + (ix + dx);
              if (out[idx] !== 64 && out[idx] !== 65) {
                out[idx] = 65;
              }
            }
          }
        }
      }
    }
    return out;
  }
}

class LayerVoronoiZoom extends GenLayer {
  getInts(x, y, w, h) {
    const x0 = x - 2, y0 = y - 2;
    const px = x0 >> 2, py = y0 >> 2;
    const pw = (w >> 2) + 2, ph = (h >> 2) + 2;
    const p = this.parent.getInts(px, py, pw, ph);
    const tw = (pw - 1) << 2, th = (ph - 1) << 2;
    const tmp = new Int32Array(tw * th);
    for (let iy = 0; iy < ph - 1; iy++) {
      let a = p[iy * pw];
      let b = p[(iy + 1) * pw];
      for (let ix = 0; ix < pw - 1; ix++) {
        const c = p[iy * pw + ix + 1];
        const d = p[(iy + 1) * pw + ix + 1];
        this.initChunkSeed((ix + px) << 2, (iy + py) << 2);
        const d1x = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6;
        const d1y = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6;
        this.initChunkSeed((ix + px + 1) << 2, (iy + py) << 2);
        const d2x = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6 + 4.0;
        const d2y = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6;
        this.initChunkSeed((ix + px) << 2, (iy + py + 1) << 2);
        const d3x = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6;
        const d3y = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6 + 4.0;
        this.initChunkSeed((ix + px + 1) << 2, (iy + py + 1) << 2);
        const d4x = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6 + 4.0;
        const d4y = (this.nextInt(1024) / 1024.0 - 0.5) * 3.6 + 4.0;
        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 4; dx++) {
            const dist1 = (dy - d1y) * (dy - d1y) + (dx - d1x) * (dx - d1x);
            const dist2 = (dy - d2y) * (dy - d2y) + (dx - d2x) * (dx - d2x);
            const dist3 = (dy - d3y) * (dy - d3y) + (dx - d3x) * (dx - d3x);
            const dist4 = (dy - d4y) * (dy - d4y) + (dx - d4x) * (dx - d4x);
            let val;
            if (dist1 < dist2 && dist1 < dist3 && dist1 < dist4) val = a;
            else if (dist2 < dist1 && dist2 < dist3 && dist2 < dist4) val = c;
            else if (dist3 < dist1 && dist3 < dist2 && dist3 < dist4) val = b;
            else val = d;
            tmp[((iy << 2) + dy) * tw + ((ix << 2) + dx)] = val;
          }
        }
        a = c;
        b = d;
      }
    }
    const out = new Int32Array(w * h);
    const ox = x0 & 3, oy = y0 & 3;
    for (let iy = 0; iy < h; iy++) {
      const src = (iy + oy) * tw + ox;
      out.set(tmp.subarray(src, src + w), iy * w);
    }
    return out;
  }
}

function buildOverworldLayers(worldSeed64, param4 = 1) {
  let l = new LayerIsland(1);
  l = new LayerFuzzyZoom(2000, l);
  l = new LayerAddIsland(1, l, 1);
  l = new LayerZoom(2001, l);
  l = new LayerAddIsland(2, l, 1);
  l = new LayerAddSnowIce(2, l, 3);
  l = new LayerZoomPriority(2002, l, [8]);
  const lHeatIceSrc = l;
  l = new LayerPassThrough(3, l);
  l = new LayerAddIsland(3, l, 0);
  l = new LayerZoomPriority(2003, l, [8]);
  l = new LayerAddIsland(4, l, 1);
  const lBase = new LayerAddMushroom(5, l);

  const biomeSize = param4 === 3 ? 6 : 4;
  let lBiome = LayerZoom.magnify(1000, lBase, 0);
  lBiome = new LayerBiome(200, lBiome);
  lBiome = new LayerZoomPriority(1000, lBiome, [8]);
  lBiome = new LayerZoomPriority(1001, lBiome, [8]);
  const lHills = new LayerHills(1000, lBiome);

  let lCanyon = new LayerCanyonInit(100, lBase);
  lCanyon = LayerZoom.magnify(1000, lCanyon, biomeSize + 2);
  lCanyon = new LayerCanyon(1, lCanyon);
  lCanyon = new LayerSmooth(1000, lCanyon);

  let lRiver = new LayerRiverInit(100, lBase);
  lRiver = LayerZoom.magnify(1000, lRiver, biomeSize + 2);
  lRiver = new LayerRiver(1, lRiver);
  lRiver = new LayerSmooth(1000, lRiver);

  let cur = new LayerGridPlace(1000, lHills, 0, 49, 2, 3, 0.7);
  cur = new LayerExpandBorder(1000, cur, 49, 0);
  cur = new LayerExpandBorder(1000, cur, 49, 1);
  cur = new LayerShore(1000, cur);
  cur = new LayerGridPlace(1000, cur, 2, 47, 4, 1, 0.6);

  for (let i = 0; i < biomeSize; i++) {
    if (i === 0) {
      cur = new LayerZoomPriority(1000, cur, [47, 2, 49]);
      cur = new LayerExpandBorder(1000, cur, 47, 1);
      cur = new LayerAddIsland(3, cur, 1);
      cur = new LayerIslands(1000, cur, 49, [50, 52, 54], 4, 10, 0.5);
      cur = new LayerExpandVector(1000, cur, [50, 52, 54], 0);
      cur = new LayerSnowFilter(1000, cur);
      cur = new LayerCluster(1000, cur, [56], 2, 1);
      cur = new LayerFrozenLakeInIce(1000, cur, 8, 63, 1);
      cur = new LayerCluster(1000, cur, [63], 1, 1);
    } else {
      cur = new LayerZoom(1000 + i, cur);
      if (i === 1) {
        cur = new LayerShoreVariants(1000, cur);
        cur = new LayerSwampJungleRiver(1000, cur);
        cur = new LayerIslands(1000, cur, 49, [50, 52, 54], 4, 10, 0.5);
        cur = new LayerShoreThickness(1000, cur, 50, 51, 2);
        cur = new LayerShoreThickness(1000, cur, 52, 53, 2);
        cur = new LayerShoreThickness(1000, cur, 54, 55, 2);
      } else if (i === 2) {
        cur = new LayerShoreThickness(1000, cur, 47, 48, 4);
      }
    }
  }

  cur = new LayerBasinVariants(1000, cur);
  const lRiverMix = new LayerRiverMix(100, new LayerSmooth(1000, cur), lRiver);
  const lRoadMix = new LayerRoadCanyonMix(100, new LayerSmooth(1000, lRiverMix), lCanyon);
  const lVoronoi = new LayerVoronoiZoom(10, lRoadMix);

  lHeatIceSrc.initWorldGenSeed(worldSeed64);
  lVoronoi.initWorldGenSeed(worldSeed64);
  return { lVoronoi, lRoadMix, lHeatIceSrc };
}

// =========================================================================
// HORAS
// =========================================================================
class LayerHorasBiome extends GenLayer {
  constructor(seed) { super(seed, null); }
  getInts(x, y, w, h) {
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        this.initChunkSeed(x + ix, y + iy);
        out[iy * w + ix] = this.nextInt(2) === 0 ? 32 : 33;
      }
    }
    return out;
  }
}

class LayerHorasAirLandSub extends GenLayer {
  constructor(seed, parent) { super(seed, parent); }
  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    const limit = (w - 1) * (h - 1);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const idx = iy * w + ix;
        this.initChunkSeed(x + ix, y + iy);
        const v = p[idx];
        if (v === 33) {
          out[idx] = 33;
        } else {
          out[idx] = 32;
          if (v === 32 && this.nextInt(4) === 0) {
            if (idx < limit) out[idx] = 33;
            if (idx + 1 < limit) out[idx + 1] = 33;
            if (idx + 2 < limit) out[idx + 2] = 33;
          }
        }
      }
    }
    return out;
  }
}

class LayerHorasHills extends GenLayer {
  constructor(seed, parent) { super(seed, parent); }
  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const idx = iy * w + ix;
        const c = p[idx];
        this.initChunkSeed(x + ix, y + iy);
        let res = c;
        if (c === 27) {
          if (this.nextInt(4) === 0) res = 29;
          else if (this.nextInt(2) === 0) res = 28;
          else if (this.nextInt(2) === 0) res = 30;
          else if (this.nextInt(5) === 0) res = 30;
          else if (this.nextInt(6) === 0) res = 29;
        } else if (c === 32) {
          if (this.nextInt(2) === 0) res = 30;
          else if (this.nextInt(5) === 0) res = 30;
          else if (this.nextInt(6) === 0) res = 29;
        } else if (c === 33) {
          res = 34;
          if (this.nextInt(4) === 0) res = 34;
          else if (this.nextInt(5) === 0) res = 35;
          else if (this.nextInt(5) === 0) res = 36;
          else if (this.nextInt(4) === 0) res = 37;
        }
        out[idx] = res;
      }
    }
    return out;
  }
}

class LayerHorasAirlandEdge extends GenLayer {
  constructor(seed, parent) { super(seed, parent); }
  getInts(x, y, w, h) {
    const pw = w + 2;
    const p = this.parent.getInts(x - 1, y - 1, pw, h + 2);
    const out = new Int32Array(w * h);
    const isAir = v => v >= 33 && v <= 37;
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const pi = (iy + 1) * pw + (ix + 1);
        const c = p[pi];
        if (isAir(c)) {
          const up = p[pi - pw], dn = p[pi + pw], lt = p[pi - 1], rt = p[pi + 1];
          out[iy * w + ix] = (isAir(up) && isAir(dn) && isAir(lt) && isAir(rt)) ? c : 38;
        } else {
          out[iy * w + ix] = c;
        }
      }
    }
    return out;
  }
}

class LayerHorasSurfaceBiome extends GenLayer {
  constructor(seed, parent) { super(seed, parent); }
  getInts(x, y, w, h) {
    const p = this.parent.getInts(x, y, w, h);
    const out = new Int32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      out[i] = 27;
    }
    return out;
  }
}

function buildHorasSurfaceLayers(worldSeed64) {
  let l = new LayerIsland(1);
  l = new LayerFuzzyZoom(2000, l);
  l = new LayerAddIsland(1, l, 0);
  l = new LayerZoom(2001, l);
  l = new LayerAddIsland(2, l, 0);
  l = new LayerZoom(2002, l);
  l = new LayerAddIsland(3, l, 0);
  l = new LayerZoom(2003, l);
  l = new LayerAddIsland(4, l, 0);
  l = LayerZoom.magnify(1000, l, 2);
  l = new LayerHorasSurfaceBiome(200, l);
  l = LayerZoom.magnify(1000, l, 2);
  l = new LayerHorasHills(1000, l);
  l = new LayerZoom(1000, l);
  const lRoadMix = new LayerSmooth(1000, l);
  const lVoronoi = new LayerVoronoiZoom(10, lRoadMix);
  lVoronoi.initWorldGenSeed(worldSeed64);
  return { lVoronoi, lRoadMix, lHeatIceSrc: null };
}

function buildHorasLayers(worldSeed64) {
  let l = new LayerHorasBiome(200);
  for (let i = 0; i < 4; i++) {
    l = new LayerZoom(1000 + i, l);
  }
  l = new LayerHorasAirLandSub(1000, l);
  l = LayerZoom.magnify(1000, l, 4);
  l = new LayerHorasHills(1000, l);
  const lRoadMix = new LayerHorasAirlandEdge(1000, l);
  const lVoronoi = new LayerVoronoiZoom(10, new LayerZoom(1000, lRoadMix));
  lVoronoi.initWorldGenSeed(worldSeed64);
  return { lVoronoi, lRoadMix, lHeatIceSrc: null };
}

// Snowy Mountain
const ICE_TRIGGER_SET = new Set([8, 56, 63, 9]);

function getHeatIceChunks(lHeatIceSrc, cxMin, czMin, cxMax, czMax) {
  const hx0 = Math.floor((cxMin * 4) / 128) - 2;
  const hz0 = Math.floor((czMin * 4) / 128) - 2;
  const hx1 = Math.floor((cxMax * 4) / 128) + 2;
  const hz1 = Math.floor((czMax * 4) / 128) + 2;
  const w = hx1 - hx0 + 1;
  const h = hz1 - hz0 + 1;
  const p = lHeatIceSrc.getInts(hx0, hz0, w, h);
  const pts = [];
  for (let iy = 0; iy < h - 1; iy++) {
    for (let ix = 0; ix < w - 1; ix++) {
      if (p[iy * w + ix] === 8 && p[iy * w + ix + 1] === 8 &&
          p[(iy + 1) * w + ix] === 8 && p[(iy + 1) * w + ix + 1] === 8) {
        const ptx = (hx0 + ix + 0.5) * 128.0;
        const ptz = (hz0 + iy + 0.5) * 128.0;
        pts.push({
          sx: Math.trunc(ptx / 4.0),
          sz: Math.trunc(ptz / 4.0)
        });
      }
    }
  }
  return pts;
}

function sampleIceBregCell(sx, sz, cellX, cellZ) {
  const scale = 4;
  const wCells = 32 * scale;
  const hCells = 32 * scale;
  const lx = cellX - sx * scale;
  const lz = cellZ - sz * scale;
  if (lx < 0 || lx >= wCells || lz < 0 || lz >= hCells) return 66;
  const cx = wCells * 0.5;
  const cz = hCells * 0.5;
  const dx = lx - cx;
  const dz = lz - cz;
  return (dx * dx + dz * dz <= 64.0) ? 57 : 61;
}

// =========================================================================
// 2B. OVERLAYS & LANDMARKS
// =========================================================================
const OCEAN_AND_OASIS_SET = new Set([0, 9, 47, 48, 49]);

function getVolcanoRegions(worldSeed64, cxMin, czMin, cxMax, czMax, lHeatIceSrc = null) {
  const gx0 = Math.floor(cxMin / 32) - 1;
  const gz0 = Math.floor(czMin / 32) - 1;
  const gx1 = Math.floor(cxMax / 32) + 1;
  const gz1 = Math.floor(czMax / 32) + 1;
  const excludedByIce = new Set();
  if (lHeatIceSrc) {
    const hx0 = gx0 - 4, hz0 = gz0 - 4;
    const hx1 = gx1 + 4, hz1 = gz1 + 4;
    const hw = hx1 - hx0 + 2, hh = hz1 - hz0 + 2;
    const hp = lHeatIceSrc.getInts(hx0, hz0, hw, hh);
    for (let iy = 0; iy < hh - 1; iy++) {
      for (let ix = 0; ix < hw - 1; ix++) {
        if (hp[iy * hw + ix] === 8 && hp[iy * hw + ix + 1] === 8 &&
            hp[(iy + 1) * hw + ix] === 8 && hp[(iy + 1) * hw + ix + 1] === 8) {
          const ptx = (hx0 + ix + 0.5) * 128.0;
          const ptz = (hz0 + iy + 0.5) * 128.0;
          const minGx = (Math.floor(Math.floor((ptx / 4) / 32) / 2) - 1) * 2;
          const minGz = (Math.floor(Math.floor((ptz / 4) / 32) / 2) - 1) * 2;
          const maxGx = (Math.trunc(Math.floor((ptx / 4 + 32) / 32) / 2) + 1 + 1) * 2;
          const maxGz = (Math.trunc(Math.floor((ptz / 4 + 32) / 32) / 2) + 1 + 1) * 2;
          for (let egZ = minGz; egZ < maxGz; egZ += 2) {
            for (let egX = minGx; egX < maxGx; egX += 2) {
              excludedByIce.add(`${egX},${egZ}`);
            }
          }
        }
      }
    }
  }
  const rng = new GenLayer(2048);
  rng.initWorldGenSeed(worldSeed64);
  const regions = [];
  for (let gz = gz0; gz <= gz1; gz++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      if ((gx & 1) !== 0 || (gz & 1) !== 0) continue; // step = 2
      if (excludedByIce.has(`${gx},${gz}`)) continue; // Pre-check 1 (spawnPoints / IceBreg)
      const cx0 = gx * 32, cz0 = gz * 32;
      if ((cx0 >= -288 && cx0 < 288 && cz0 >= -288 && cz0 < 288) ||
          (cx0 >= 1760 && cx0 < 2336 && cz0 >= -288 && cz0 < 288) ||
          (cx0 >= -2336 && cx0 < -1760 && cz0 >= -288 && cz0 < 288) ||
          (cx0 >= -288 && cx0 < 288 && cz0 >= 1760 && cz0 < 2336) ||
          (cx0 >= -288 && cx0 < 288 && cz0 >= -2336 && cz0 < -1760)) continue;
      let hit = false;
      for (let dy = 0; dy < 2 && !hit; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          rng.initChunkSeed(gx + dx, gz + dy);
          if (rng.nextInt(10) === 0) { hit = true; break; }
        }
      }
      if (hit) {
        rng.initChunkSeed(gx, gz);
        const centerBx = gx * 512 + 256;
        const centerBz = gz * 512 + 256;
        const hasAltar = rng.nextInt(100) < 75;
        const startAng = rng.nextInt(360);
        const fissures = [];
        let ang = startAng;
        while (ang - startAng < 320) {
          fissures.push((ang % 360) * Math.PI / 180);
          ang += 45 + rng.nextInt(55);
        }
        regions.push({
          gx, gz,
          sx: gx * 32,
          sz: gz * 32,
          centerBx,
          centerBz,
          hasAltar,
          fissures
        });
      }
    }
  }
  return regions;
}

function sampleVolcanoCell(reg, cellX, cellZ, worldSeed64) {
  const scale = 4;
  const half = 64; // edi = 64 cells (256 blocks)
  const cxCell = reg.sx * scale + half;
  const czCell = reg.sz * scale + half;
  const dx = cellX - cxCell;
  const dz = cellZ - czCell;
  const r2 = dx * dx + dz * dz;
  if (r2 > half * half) return 66;
  const r = Math.sqrt(r2);
  const h = Math.sin(dx * 0.21 + reg.gx * 1.7) * Math.cos(dz * 0.21 + reg.gz * 2.3) * 4.5;
  const rn = r + h;

  // Crater / Altar (46) at center
  if (rn <= 10.5) {
    return reg.hasAltar ? 46 : 42;
  }
  if (rn > 10.5 && rn < 52) {
    const theta = Math.atan2(dz, dx);
    for (let i = 0; i < reg.fissures.length; i++) {
      let dTheta = Math.abs(theta - reg.fissures[i]);
      if (dTheta > Math.PI) dTheta = Math.PI * 2 - dTheta;
      if (dTheta * r < 2.2) return 44;
    }
  }
  // Main Volcano cone (42)
  if (rn <= 34.0) return 42;
  // Rim / Outer slope (45)
  if (rn <= 48.0) return 45;
  // Foothills (43)
  if (rn <= 60.0) return 43;
  return 66;
}

function splitmixInit(seed64) {
  let z = (BigInt(seed64) + 0x9E3779B97F4A7C15n) & MASK64;
  z = ((z ^ (BigInt.asIntN(64, z) >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK64;
  z = ((z ^ (BigInt.asIntN(64, z) >> 27n)) * 0x94D049BB133111EBn) & MASK64;
  return (z ^ (BigInt.asIntN(64, z) >> 31n)) & MASK48;
}

class RandomGen {
  constructor(seed64) {
    const s = splitmixInit(seed64);          // 48 bit, tách thành 2 nửa 24 bit
    this.hi = Number(s >> 24n);
    this.lo = Number(s & 0xFFFFFFn);
  }
  get(n) {
    // s = (s * 0x5DEECE66D + 0xB) mod 2^48, a = 1502 * 2^24 + 15525485
    const p0 = this.lo * 15525485 + 11;
    const lo = p0 % 16777216;
    const hi = (this.hi * 15525485 + this.lo * 1502 + Math.floor(p0 / 16777216)) % 16777216;
    this.lo = lo;
    this.hi = hi;
    return (hi * 256 + (lo >>> 16)) % n;     // (s >> 16) & 0xFFFFFFFF
  }
}

function findSpawnPoint(lRoadMix, rngSeed64, validSet) {
  const rng = new RandomGen(rngSeed64);
  const half = 800;
  const x0 = -half >> 2, z0 = -half >> 2;
  const x1 = half >> 2, z1 = half >> 2;
  const w = x1 - x0 + 1, h = z1 - z0 + 1;
  const p = lRoadMix.getInts(x0, z0, w, h);
  let count = 0, rx = 0, rz = 0, found = false;
  for (let dz = 0; dz < h; dz++) {
    for (let dx = 0; dx < w; dx++) {
      if (validSet.has(p[dz * w + dx])) {
        if (rng.get(count + 1) === 0) {
          rx = (x0 + dx) << 2;
          rz = (z0 + dz) << 2;
          found = true;
          count++;
        }
      }
    }
  }
  if (!found) return { found: false, bx: 0, bz: 0, bid: 0 };
  const bid = lRoadMix.getInts(rx >> 2, rz >> 2, 1, 1)[0];
  return { found: true, bx: rx, bz: rz, bid };
}

function createEngine() {
  let layers = null, seed = 0n, planet = 'mira', horasLayer = 'air';

  function makeTile(tx, tz, snow, volc) {
    const N = 64, cellX0 = tx * N, cellZ0 = tz * N;
    const cells = layers.lRoadMix.getInts(cellX0, cellZ0, N, N);
    if (planet === 'horas') {
      return { cells: Uint8Array.from(cells), oasis: [] };
    }

    // Ốc đảo: lấy luôn từ dữ liệu ô, khỏi sinh lại cả vùng lần thứ hai
    const oasis = [];
    for (let lz = 0; lz < N; lz += 2) {
      for (let lx = 0; lx < N; lx += 2) {
        const b = cells[lz * N + lx];
        if (b !== 47 && b !== 48) continue;
        const bx = (cellX0 + lx) * 4 + 2, bz = (cellZ0 + lz) * 4 + 2;
        if (!oasis.some(p => (p.bx - bx) ** 2 + (p.bz - bz) ** 2 < 4096)) oasis.push({ bx, bz });
      }
    }

    const cxMin = tx * 16, czMin = tz * 16, cxMax = cxMin + 15, czMax = czMin + 15;
    const overlay = (reg, sample) => {
      if (reg.sx + 32 <= cxMin || reg.sx > cxMax || reg.sz + 32 <= czMin || reg.sz > czMax) return;
      const xStart = Math.max(0, reg.sx * 4 - cellX0), xEnd = Math.min(N, (reg.sx + 32) * 4 - cellX0);
      const zStart = Math.max(0, reg.sz * 4 - cellZ0), zEnd = Math.min(N, (reg.sz + 32) * 4 - cellZ0);
      for (let lz = zStart; lz < zEnd; lz++) {
        for (let lx = xStart; lx < xEnd; lx++) {
          const v = sample(lx, lz);
          if (v !== 66) cells[lz * N + lx] = v;
        }
      }
    };

    if (snow) {
      const snowRegs = getHeatIceChunks(layers.lHeatIceSrc, cxMin, czMin, cxMax, czMax);
      if (snowRegs.length > 0) {
        const pad = 4, pw = N + pad * 2;
        const basePadded = layers.lRoadMix.getInts(cellX0 - pad, cellZ0 - pad, pw, pw);
        for (const reg of snowRegs) {
          overlay(reg, (lx, lz) => {
            for (let dz = -pad; dz <= pad; dz++) {
              const row = (lz + pad + dz) * pw + (lx + pad);
              for (let dx = -pad; dx <= pad; dx++) {
                if (ICE_TRIGGER_SET.has(basePadded[row + dx])) {
                  return sampleIceBregCell(reg.sx, reg.sz, cellX0 + lx, cellZ0 + lz);
                }
              }
            }
            return 66;
          });
        }
      }
    }
    if (volc) {
      for (const reg of getVolcanoRegions(seed, cxMin, czMin, cxMax, czMax, layers.lHeatIceSrc)) {
        overlay(reg, (lx, lz) => sampleVolcanoCell(reg, cellX0 + lx, cellZ0 + lz, seed));
      }
    }
    return { cells: Uint8Array.from(cells), oasis };
  }


  // ---------- Đảo Bay (xấp xỉ) ----------
  function makePerlin3D(rngState) {
    let s = rngState & 0xFFFFFFFFFFFFn;
    const nextRand = () => {
      s = (s * 0x5DEECE66Dn + 0xBn) & 0xFFFFFFFFFFFFn;
      return Number((s >> 17n) & 0x7FFFFFFFn) / 2147483648.0;
    };
    const p = new Uint8Array(512);
    const perm = new Uint8Array(256);
    for (let i = 0; i < 256; i++) perm[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
    }
    for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
    const ox = nextRand() * 256, oy = nextRand() * 256, oz = nextRand() * 256;
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    const lerp = (a, b, t) => a + t * (b - a);
    const grad = (hash, x, y, z) => {
      const h = hash & 15;
      const u = h < 8 ? x : y;
      const v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
      return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    };
    return (x, y, z) => {
      x += ox; y += oy; z += oz;
      const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255, zi = Math.floor(z) & 255;
      const xf = x - Math.floor(x), yf = y - Math.floor(y), zf = z - Math.floor(z);
      const u = fade(xf), v = fade(yf), w = fade(zf);
      const a = p[xi] + yi, aa = p[a] + zi, ab = p[a + 1] + zi;
      const b = p[xi + 1] + yi, ba = p[b] + zi, bb = p[b + 1] + zi;
      return lerp(
        lerp(
          lerp(grad(p[aa], xf, yf, zf), grad(p[ba], xf - 1, yf, zf), u),
          lerp(grad(p[ab], xf, yf - 1, zf), grad(p[bb], xf - 1, yf - 1, zf), u),
          v
        ),
        lerp(
          lerp(grad(p[aa + 1], xf, yf, zf - 1), grad(p[ba + 1], xf - 1, yf, zf - 1), u),
          lerp(grad(p[ab + 1], xf, yf - 1, zf - 1), grad(p[bb + 1], xf - 1, yf - 1, zf - 1), u),
          v
        ),
        w
      );
    };
  }

  function makeOctaves3D(baseSeed, count) {
    const octs = [];
    for (let i = 0; i < count; i++) {
      octs.push(makePerlin3D(baseSeed ^ BigInt((i + 1) * 0x9E3779B1)));
    }
    return (x, y, z, sx, sy, sz) => {
      let total = 0, freq = 1;
      for (let i = 0; i < octs.length; i++) {
        total += octs[i](x * sx * freq, y * sy * freq, z * sz * freq) / freq;
        freq *= 0.5;
      }
      return total;
    };
  }

  const AIR_YCURVE = new Float32Array(17);
  for (let y = 0; y < 17; y++) {
    let yc = 2.0 * Math.sin(y * 180.0 * 6.0 / 17.0 * 0.01745329);
    const dist = y > 8 ? (16 - y) : y;
    if (dist < 4) {
      const f = 4 - dist;
      yc -= f * f * f * 10.0;
    }
    AIR_YCURVE[y] = yc;
  }

  let airNoise = null;
  function ensureAirNoise() {
    if (airNoise && airNoise.seed === seed) return airNoise;
    const s0 = splitmixInit(seed);
    airNoise = {
      seed,
      nA: makeOctaves3D(s0 ^ 0x1111n, 3),
      nB: makeOctaves3D(s0 ^ 0x2222n, 3),
      nM: makeOctaves3D(s0 ^ 0x3333n, 2)
    };
    return airNoise;
  }

  function sampleAirTile(tx, tz) {
    const an = ensureAirNoise();
    const out = new Uint8Array(256); // 16x16 chunk trong tile
    const sA_x = 0.025, sA_y = 0.075, sM_x = 0.008, sM_y = 0.032;
    for (let kz = 0; kz < 16; kz++) {
      const gz = tz * 16 + kz;
      for (let kx = 0; kx < 16; kx++) {
        const gx = tx * 16 + kx;
        let minD = 999;
        for (let y = 4; y <= 12; y++) {
          const a = an.nA(gx, y, gz, sA_x, sA_y, sA_x) * 8.0;
          const b = an.nB(gx, y, gz, sA_x, sA_y, sA_x) * 8.0;
          const m = an.nM(gx, y, gz, sM_x, sM_y, sM_x) * 10.0;
          const t = (m / 10.0 + 1.0) * 0.5;
          let d = t < 0 ? a : (t > 1 ? b : a + (b - a) * t);
          d -= AIR_YCURVE[y];
          if (y > 13) {
            const f = (y - 13) / 3.0;
            d = d * (1 - f) - 10.0 * f;
          }
          if (d < minD) minD = d;
        }
        if (minD <= -5.0) {
          out[kz * 16 + kx] = Math.min(255, Math.max(1, Math.round((-minD - 5.0) * 28 + 80)));
        }
      }
    }
    return out;
  }

  function exactBiome(m) {
    const { bx, bz } = m;
    if (planet === 'horas') {
      if (m.voronoi) return layers.lVoronoi.getInts(bx, bz, 1, 1)[0];
      return layers.lRoadMix.getInts(bx >> 2, bz >> 2, 1, 1)[0];
    }
    const cx = bx >> 4, cz = bz >> 4;
    const inside = r => cx >= r.sx && cx < r.sx + 32 && cz >= r.sz && cz < r.sz + 32;
    if (m.snow) {
      for (const r of getHeatIceChunks(layers.lHeatIceSrc, cx, cz, cx, cz)) {
        if (!inside(r)) continue;
        const g = layers.lRoadMix.getInts((bx >> 2) - 4, (bz >> 2) - 4, 9, 9);
        if (g.some(v => ICE_TRIGGER_SET.has(v))) {
          const v = sampleIceBregCell(r.sx, r.sz, bx >> 2, bz >> 2);
          if (v !== 66) return v;
        }
      }
    }
    if (m.volc) {
      for (const r of getVolcanoRegions(seed, cx, cz, cx, cz, layers.lHeatIceSrc)) {
        if (!inside(r)) continue;
        const v = sampleVolcanoCell(r, bx >> 2, bz >> 2, seed);
        if (v !== 66) return v;
      }
    }
    if (m.voronoi) return layers.lVoronoi.getInts(bx, bz, 1, 1)[0];
    return layers.lRoadMix.getInts(bx >> 2, bz >> 2, 1, 1)[0];
  }

  function findNearest(m) {
    const { ox, oz, target } = m;
    if (target === 'struct:god_temple') {
      return { found: true, bx: -10, bz: 0, d2: (-10 - ox) ** 2 + (0 - oz) ** 2 };
    }
    if (target === 'zone:air_island') {
      const tx0 = Math.floor(ox / 256), tz0 = Math.floor(oz / 256);
      let best = null;
      const checkAirTile = (tx, tz) => {
        const xMin = tx * 256, xMax = xMin + 255;
        const zMin = tz * 256, zMax = zMin + 255;
        const dxMin = ox < xMin ? xMin - ox : (ox > xMax ? ox - xMax : 0);
        const dzMin = oz < zMin ? zMin - oz : (oz > zMax ? oz - zMax : 0);
        if (best && (dxMin * dxMin + dzMin * dzMin) >= best.d2) return;
        const air = sampleAirTile(tx, tz);
        for (let kz = 0; kz < 16; kz++) {
          for (let kx = 0; kx < 16; kx++) {
            if (!air[kz * 16 + kx]) continue;
            const bx = xMin + kx * 16 + 8;
            const bz = zMin + kz * 16 + 8;
            const d2 = (bx - ox) ** 2 + (bz - oz) ** 2;
            if (!best || d2 < best.d2) best = { found: true, bx, bz, d2 };
          }
        }
      };
      checkAirTile(tx0, tz0);
      for (let ring = 1; ring <= 16; ring++) {
        for (let d = -ring; d <= ring; d++) {
          checkAirTile(tx0 + d, tz0 - ring);
          checkAirTile(tx0 + d, tz0 + ring);
        }
        for (let d = -ring + 1; d <= ring - 1; d++) {
          checkAirTile(tx0 - ring, tz0 + d);
          checkAirTile(tx0 + ring, tz0 + d);
        }
        if (best) {
          const ringMinDist = (ring - 1) * 256;
          if (ringMinDist * ringMinDist >= best.d2) return best;
        }
      }
      return best || { found: false };
    }
    const cx0 = ox >> 4, cz0 = oz >> 4;
    if (target === 'struct:snowy') {
      for (const rad of [256, 512]) {
        const pts = getHeatIceChunks(layers.lHeatIceSrc, cx0 - rad, cz0 - rad, cx0 + rad, cz0 + rad);
        let best = null;
        for (const p of pts) {
          const bx = (p.sx + 16) * 16, bz = (p.sz + 16) * 16;
          const d2 = (bx - ox) ** 2 + (bz - oz) ** 2;
          if (!best || d2 < best.d2) best = { found: true, bx, bz, d2 };
        }
        if (best) return best;
      }
      return { found: false };
    }
    if (target === 'struct:volcano' || target === 'struct:volcano_altar') {
      const needAltar = target === 'struct:volcano_altar';
      for (const rad of [256, 512]) {
        const regs = getVolcanoRegions(seed, cx0 - rad, cz0 - rad, cx0 + rad, cz0 + rad, layers.lHeatIceSrc);
        let best = null;
        for (const r of regs) {
          if (needAltar && !r.hasAltar) continue;
          const d2 = (r.centerBx - ox) ** 2 + (r.centerBz - oz) ** 2;
          if (!best || d2 < best.d2) best = { found: true, bx: r.centerBx, bz: r.centerBz, d2 };
        }
        if (best) return best;
      }
      return { found: false };
    }

    // Tile-based spiral search for biomes, oasis, and RNG structure zones
    let matchFn = null, needSnow = false, needVolc = false, needOut400 = false;
    if (target === 'struct:oasis') {
      matchFn = (b) => b === 47 || b === 48;
    } else if (target === 'zone:fishing_village') {
      matchFn = (b) => b === 19; needOut400 = true;
    } else if (target === 'zone:treasure') {
      matchFn = (b) => b === 50 || b === 51; needOut400 = true;
    } else if (target === 'zone:pirate_ship') {
      matchFn = (b) => b === 52 || b === 53; needOut400 = true;
    } else if (target === 'zone:pirate_hut') {
      matchFn = (b) => b === 54 || b === 55; needOut400 = true;
    } else if (target === 'zone:ocean_monument') {
      matchFn = (b) => b === 49; needOut400 = true;
    } else if (target === 'zone:snow_village') {
      matchFn = (b) => b === 61; needSnow = true;
    } else if (target === 'zone:ice_altar') {
      matchFn = (b) => (b >= 57 && b <= 60) || b === 62; needSnow = true;
    } else if (target === 'zone:oasis_struct') {
      matchFn = (b) => b === 47 || b === 48;
    } else if (target === 'zone:island_temple') {
      matchFn = (b) => b === 50 || b === 51; needOut400 = true;
    } else if (target === 'zone:shipwreck') {
      matchFn = (b) => b === 49;
    } else if (target === 'zone:desert_village') {
      matchFn = (b) => b === 2 || b === 18 || b === 47 || b === 48;
    } else if (target.startsWith('biome:')) {
      const bid = Number(target.slice(6));
      matchFn = (b) => b === bid;
      needSnow = bid >= 57 && bid <= 62;
      needVolc = bid >= 42 && bid <= 46;
    }
    if (!matchFn) return { found: false };

    const tx0 = Math.floor(ox / 256), tz0 = Math.floor(oz / 256);
    let best = null;
    const maxRing = 20; // +/- 5120 blocks
    // Các biome 42–46 và 57–62 chỉ do lớp phủ Núi Lửa / Núi Tuyết tạo ra,
    // nên chỉ cần quét những ô nằm trong vùng của chúng.
    let onlyTiles = null;
    const bidT = target.startsWith('biome:') ? Number(target.slice(6)) : -1;
    const overlayOnly = needVolc && bidT >= 42 && bidT <= 46 ? 'volc'
      : (needSnow && ((bidT >= 57 && bidT <= 62) || target === 'zone:snow_village' || target === 'zone:ice_altar') ? 'snow' : null);
    if (overlayOnly) {
      onlyTiles = new Set();
      const R = (maxRing + 2) * 16;
      const rx0 = tx0 * 16 - R, rz0 = tz0 * 16 - R, rx1 = tx0 * 16 + R, rz1 = tz0 * 16 + R;
      const regs = overlayOnly === 'volc'
        ? getVolcanoRegions(seed, rx0, rz0, rx1, rz1, layers.lHeatIceSrc)
        : getHeatIceChunks(layers.lHeatIceSrc, rx0, rz0, rx1, rz1);
      for (const r of regs) {
        for (let a = Math.floor(r.sx / 16); a <= Math.floor((r.sx + 31) / 16); a++) {
          for (let b = Math.floor(r.sz / 16); b <= Math.floor((r.sz + 31) / 16); b++) onlyTiles.add(a + ',' + b);
        }
      }
    }
    const checkTile = (tx, tz) => {
      if (onlyTiles && !onlyTiles.has(tx + ',' + tz)) return;
      const xMin = tx * 256, xMax = xMin + 255;
      const zMin = tz * 256, zMax = zMin + 255;
      const dxMin = ox < xMin ? xMin - ox : (ox > xMax ? ox - xMax : 0);
      const dzMin = oz < zMin ? zMin - oz : (oz > zMax ? oz - zMax : 0);
      if (best && (dxMin * dxMin + dzMin * dzMin) >= best.d2) return;
      const { cells } = makeTile(tx, tz, needSnow, needVolc);
      const cellX0 = tx * 64, cellZ0 = tz * 64;
      for (let lz = 0; lz < 64; lz++) {
        for (let lx = 0; lx < 64; lx++) {
          const b = cells[lz * 64 + lx];
          if (!matchFn(b)) continue;
          const bx = (cellX0 + lx) * 4 + 2;
          const bz = (cellZ0 + lz) * 4 + 2;
          if (needOut400 && (bx * bx + bz * bz < 160000)) continue;
          const d2 = (bx - ox) * (bx - ox) + (bz - oz) * (bz - oz);
          if (!best || d2 < best.d2) best = { found: true, bx, bz, d2, bid: b };
        }
      }
    };

    for (let ring = 0; ring <= maxRing; ring++) {
      if (ring === 0) {
        checkTile(tx0, tz0);
      } else {
        for (let tx = tx0 - ring; tx <= tx0 + ring; tx++) {
          checkTile(tx, tz0 - ring);
          checkTile(tx, tz0 + ring);
        }
        for (let tz = tz0 - ring + 1; tz <= tz0 + ring - 1; tz++) {
          checkTile(tx0 - ring, tz);
          checkTile(tx0 + ring, tz);
        }
      }
      if (best && best.d2 <= (ring * 256) * (ring * 256)) break;
    }
    return best || { found: false };
  }

  return function handle(m) {
    if (m.type === 'init') {
      seed = BigInt(m.seed);
      planet = m.planet === 'horas' ? 'horas' : 'mira';
      horasLayer = m.horasLayer === 'surface' ? 'surface' : 'air';
      layers = planet === 'horas'
        ? (horasLayer === 'surface' ? buildHorasSurfaceLayers(seed) : buildHorasLayers(seed))
        : buildOverworldLayers(seed, m.param4);
      return null;
    }
    const res = { type: m.type, gen: m.gen, id: m.id };
    if (m.type === 'tile') {
      Object.assign(res, { key: m.key }, makeTile(m.tx, m.tz, m.snow, m.volc));
      if (m.air && planet === 'mira') res.air = sampleAirTile(m.tx, m.tz);
    } else if (m.type === 'exact') {
      res.bid = exactBiome(m);
    } else if (m.type === 'nearest') {
      Object.assign(res, findNearest(m));
    } else if (m.type === 'spawn') {
      if (planet === 'horas') {
        Object.assign(res, { found: false });
        return res;
      }
      const raw = BigInt(m.rawSeed);
      const rawLo = raw & 0xFFFFFFFFn;
      const rawHi = (raw >> 32n) & 0xFFFFFFFFn;
      const rngSeed = ((rawHi << 12n) ^ rawLo) & MASK64;
      const valid = m.mode === 'creative'
        ? new Set([1, 3, 6, 23, 8, 56])
        : new Set([1, 3, 6, 23]);
      Object.assign(res, findSpawnPoint(layers.lRoadMix, rngSeed, valid));
    } else if (m.type === 'markers') {
      const [x0, z0, x1, z1] = m.rect;
      res.key = m.key;
      res.snowy = (planet === 'mira' && m.snow) ? getHeatIceChunks(layers.lHeatIceSrc, x0 - 32, z0 - 32, x1 + 32, z1 + 32) : [];
      res.volcano = (planet === 'mira' && m.volc) ? getVolcanoRegions(seed, x0 - 32, z0 - 32, x1 + 32, z1 + 32, layers.lHeatIceSrc) : [];
    }
    return res;
  };
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const handle = createEngine();
  self.onmessage = (e) => {
    const res = handle(e.data);
    if (res) self.postMessage(res);
  };
}
