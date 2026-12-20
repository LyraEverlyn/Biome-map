/**
 * Biome map — Everlyn Studio tool (template 1.1.0).
 * Based on "Bản Đồ Biome Hành Tinh Miras/Horas" © 2026 Tamon-Nhung, MIT License (see LICENSE).
 * The biome engine (js/engine.js) is the original author's work; this file is the rebuilt interface:
 * map tiles + workers, drawing, panels, legend, pin, find nearest.
 *
 * Blocks marked "DO NOT CHANGE" connect this page to Studio: leave them as they are.
 */

// ==================== DO NOT CHANGE ====================
(function(S, tool){
  'use strict';
  var t = tool.t;                                                  // translate: t('Text {0}', value)
  var PREF = 'tool.' + tool.id;                                    // your settings key (unique per tool)
  var $ = function(sel){ return document.querySelector(sel); };   // shortcut for querySelector
  var actions = {};                                                // buttons with data-act="name" call actions.name()
  var render = function(){};                                       // redraw what JS wrote
// ================= END OF DO NOT CHANGE =================


  // ==================== YOUR CODE IS HERE ====================

  //#region [State] settings (saved) + map state
  var DEF = {
    seed: 'A5ARGPBN6', mode: 'survival', size: 1, planet: 'mira', horasLayer: 'air',
    showSpawn: true, showSnowyMtn: true, showVolcano: true, showOasis: true,
    showRngZones: false, showAirIsland: false,
    showChunkGrid: true, showRegionGrid: false, useVoronoi: true,
    foldLeft: false, foldRight: false, closed: {}, openGroups: ['Ocean', 'Land', 'Forest', 'Desert']
  };
  var saved = S.prefs.get(PREF, {}) || {};
  var cfg = Object.assign({}, DEF, saved);
  function save(){ S.prefs.set(PREF, cfg); }

  var TILE_BLOCKS = 256, TILE_CELLS = 64;
  var lowEnd = (navigator.hardwareConcurrency || 2) <= 4 || (navigator.deviceMemory || 8) <= 4;
  var map = {
    rawSeed64: 0n, gen: 0, spawn: null,
    centerX: 0, centerZ: 0, pxPerBlock: 0.75,
    highlightBiome: null, pin: null, pinBiome: null,
    tiles: new Map(), markers: { key: '', snowy: [], volcano: [] }, oasisCount: 0,
    vw: 800, vh: 600
  };
  var nf = new Intl.NumberFormat(tool.lang() === 'vi' ? 'vi-VN' : 'en-US');
  var esc = S.ui.esc;
  function biome(bid){ return BIOMES[bid] || { name: 'Biome #' + bid, color: '#94a3b8', group: 'Other' }; }
  function bname(bid){ return BIOMES[bid] ? t(BIOMES[bid].name) : 'Biome #' + bid; }
  function setText(el, v){ var s = String(v); if (el.textContent !== s) el.textContent = s; }
  //#endregion

  //#region [Workers] the engine runs in Web Workers so the page never freezes
  var canvas = $('#canvas'), ctx = canvas.getContext('2d', { alpha: false }), mapEl = $('#map');
  var workers = [], qworker = null, nextId = 1, pending = new Map();
  var tileQueue = [], markerJob = null, markerBusy = false;

  /** Stand-in worker when the browser blocks Workers (for example a page opened from file://). */
  function localWorker(){
    var handle = createEngine();
    var w = { busy: false, onmessage: null, terminate: function(){} };
    w.postMessage = function(m){ setTimeout(function(){ var res = handle(m); if (res) w.onmessage({ data: res }); }, 0); };
    return w;
  }
  function allWorkers(){ return workers.indexOf(qworker) >= 0 ? workers : workers.concat(qworker); }
  function startWorkers(forceLocal){
    allWorkers().forEach(function(w){ if (w) w.terminate(); });
    workers = []; qworker = null;
    try {
      if (forceLocal || location.protocol === 'file:') throw new Error('local');
      var url = tool.url('js/engine.js');
      var count = lowEnd ? 1 : Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 4) - 2));
      var fail = function(){ startWorkers(true); rebuildWorld(); };
      for (var i = 0; i < count; i++) { var w = new Worker(url); w.onerror = fail; workers.push(w); }
      qworker = new Worker(url); qworker.onerror = fail;
    } catch (e) {
      workers = [localWorker()]; qworker = workers[0];
    }
    allWorkers().forEach(function(w){ w.busy = false; w.onmessage = function(e){ onResult(w, e.data); }; });
  }
  function onResult(w, res){
    if (res.type === 'tile' || res.type === 'markers') w.busy = false;
    if (res.type === 'markers') markerBusy = false;
    if (res.gen === map.gen) {
      if (res.type === 'tile') {
        map.tiles.set(res.key, { cells: res.cells, oasis: res.oasis, air: res.air || null, canvas: null, colorKey: '' });
        scheduleDraw();
      } else if (res.type === 'markers') {
        map.markers = res; scheduleDraw();
      } else {
        var cb = pending.get(res.id); pending.delete(res.id);
        if (cb) cb(res.type === 'exact' ? res.bid : res);
      }
    }
    pump();
  }
  /** One job per worker at a time, so panning away never wastes work. */
  function pump(){
    for (var i = 0; i < workers.length; i++) {
      var w = workers[i];
      if (w.busy) continue;
      if (markerJob && !markerBusy) { w.busy = true; markerBusy = true; w.postMessage(markerJob); markerJob = null; continue; }
      var job = tileQueue.shift();
      while (job && (map.tiles.has(job.key) || workers.some(function(o){ return o.busy && o.key === job.key; }))) job = tileQueue.shift();
      if (!job) break;
      w.busy = true; w.key = job.key; w.postMessage(job);
    }
  }
  function ask(msg, cb){ var id = nextId++; pending.set(id, cb); msg.id = id; msg.gen = map.gen; qworker.postMessage(msg); }
  function queryBiome(bx, bz, cb){
    ask({ type: 'exact', bx: bx, bz: bz, snow: cfg.showSnowyMtn, volc: cfg.showVolcano, voronoi: cfg.useVoronoi }, cb);
  }
  function querySpawn(center){
    var gen = map.gen;
    ask({ type: 'spawn', rawSeed: map.rawSeed64.toString(), mode: cfg.mode }, function(res){
      if (gen !== map.gen) return;
      map.spawn = res && res.found ? res : null;
      if (center && map.spawn) { map.centerX = map.spawn.bx; map.centerZ = map.spawn.bz; }
      if (map.pin) showPin();
      scheduleDraw();
    });
  }
  function rebuildWorld(){
    cfg.seed = $('#seed').value.trim() || '1';
    save();
    map.rawSeed64 = seedFromString(cfg.seed);
    var xform = wsXform(map.rawSeed64);
    map.gen++;
    map.spawn = null; map.tiles.clear(); map.markers = { key: '', snowy: [], volcano: [] };
    pending.clear(); hoverBusy = false; tileQueue = []; markerJob = null; markerBusy = false;
    $('#result').hidden = true; $('#findBtn').disabled = false;
    allWorkers().forEach(function(w){
      w.key = ''; w.busy = false;
      w.postMessage({ type: 'init', seed: xform.toString(), param4: cfg.size, planet: cfg.planet, horasLayer: cfg.horasLayer });
    });
    if (cfg.planet === 'mira') querySpawn(true);
    else { map.centerX = 0; map.centerZ = 0; }
    if (map.pin) pinAt(map.pin.bx, map.pin.bz);
    render();
  }
  //#endregion

  //#region [Draw] tiles, grids, markers on the canvas
  var pageColor = '#14162E';
  function readTheme(){ pageColor = getComputedStyle(document.documentElement).getPropertyValue('--page').trim() || '#14162E'; }
  var sharedImg = null, shared32 = null, palKey = '', palCache = null;
  /** Colors per biome id; filtering / zone mode only repaints, it never regenerates the map. */
  function getPalette(colorKey, hl, rngMode){
    if (palKey === colorKey) return palCache;
    var pal = new Uint32Array(256), px = new Uint8ClampedArray(4), px32 = new Uint32Array(px.buffer);
    for (var bid = 0; bid < 256; bid++) {
      var rgb = BIOME_RGB[bid] || [255, 0, 255];
      var eligible = bid === 19 || bid === 49 || (bid >= 50 && bid <= 55) || (bid >= 57 && bid <= 62);
      var f = hl !== null ? (bid === hl ? 1 : 0.22) : (rngMode && !eligible ? 0.24 : 1);
      px[0] = rgb[0] * f; px[1] = rgb[1] * f; px[2] = rgb[2] * f; px[3] = 255;
      pal[bid] = px32[0];
    }
    palKey = colorKey; palCache = pal;
    return pal;
  }
  function paintTile(tile){
    var hl = map.highlightBiome, rngMode = cfg.showRngZones && hl === null;
    var colorKey = hl !== null ? 'h' + hl : (rngMode ? 'rng' : 'all');
    if (tile.colorKey === colorKey) return tile.canvas;
    if (!tile.canvas) { tile.canvas = document.createElement('canvas'); tile.canvas.width = tile.canvas.height = TILE_CELLS; }
    var octx = tile.canvas.getContext('2d'), pal = getPalette(colorKey, hl, rngMode);
    if (!sharedImg) { sharedImg = octx.createImageData(TILE_CELLS, TILE_CELLS); shared32 = new Uint32Array(sharedImg.data.buffer); }
    for (var i = 0; i < tile.cells.length; i++) shared32[i] = pal[tile.cells[i]];
    octx.putImageData(sharedImg, 0, 0);
    tile.colorKey = colorKey;
    return tile.canvas;
  }
  function resizeCanvas(){
    var r = mapEl.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : 1.5);
    map.vw = r.width; map.vh = r.height;
    canvas.width = Math.max(1, Math.floor(r.width * dpr));
    canvas.height = Math.max(1, Math.floor(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scheduleDraw();
  }
  var rafId = 0;
  function scheduleDraw(){ if (!rafId) rafId = requestAnimationFrame(function(){ rafId = 0; draw(); }); }
  function drawGrid(step, style, width, left, right, top, bottom){
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.beginPath();
    for (var x = Math.floor(left / step) * step; x <= right; x += step) {
      var px = Math.round((x - map.centerX) * map.pxPerBlock + map.vw / 2) + 0.5;
      ctx.moveTo(px, 0); ctx.lineTo(px, map.vh);
    }
    for (var z = Math.floor(top / step) * step; z <= bottom; z += step) {
      var py = Math.round((z - map.centerZ) * map.pxPerBlock + map.vh / 2) + 0.5;
      ctx.moveTo(0, py); ctx.lineTo(map.vw, py);
    }
    ctx.stroke();
  }
  function drawMarker(bx, bz, fill, stroke, symbol, radius){
    radius = radius || 10;
    var px = (bx - map.centerX) * map.pxPerBlock + map.vw / 2, py = (bz - map.centerZ) * map.pxPerBlock + map.vh / 2;
    if (px < -24 || px > map.vw + 24 || py < -24 || py > map.vh + 24) return;
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(px, py, radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
    if (!symbol) return;
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(symbol, px, py + 0.5);
  }
  function drawLabel(text, x, y, color, border){
    ctx.save();
    ctx.font = '600 11px system-ui, sans-serif';
    var tw = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(15, 17, 40, 0.88)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - tw / 2 - 7, y - 9, tw + 14, 18, 9) : ctx.rect(x - tw / 2 - 7, y - 9, tw + 14, 18); ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }
  function paintAir(g, air, ppb, cw){
    for (var kz = 0; kz < 16; kz++) for (var kx = 0; kx < 16; kx++) {
      var v = air[kz * 16 + kx]; if (!v) continue;
      var rx = Math.floor(kx * 16 * ppb), rz = Math.floor(kz * 16 * ppb), tt = v / 255;
      g.fillStyle = 'rgba(' + Math.round(192 + 58 * tt) + ',' + Math.round(132 + 108 * tt) + ',255,0.90)';
      g.fillRect(rx, rz, cw, cw);
      g.fillStyle = '#4c1d95';
      var ew = Math.max(1, Math.min(2, Math.floor(cw * 0.22)));
      if (kz === 0 || !air[(kz - 1) * 16 + kx]) g.fillRect(rx, rz, cw, ew);
      if (kz === 15 || !air[(kz + 1) * 16 + kx]) g.fillRect(rx, rz + cw - ew, cw, ew);
      if (kx === 0 || !air[kz * 16 + kx - 1]) g.fillRect(rx, rz, ew, cw);
      if (kx === 15 || !air[kz * 16 + kx + 1]) g.fillRect(rx + cw - ew, rz, ew, cw);
    }
  }
  function drawAir(tile, dx, dz, ppb){
    var cw = Math.max(2, Math.ceil(16 * ppb)), W = Math.floor(15 * 16 * ppb) + cw;
    if (W > 1100) { ctx.save(); ctx.translate(dx, dz); paintAir(ctx, tile.air, ppb, cw); ctx.restore(); return; }
    if (tile.airPpb !== ppb) {
      if (!tile.airCanvas) tile.airCanvas = document.createElement('canvas');
      tile.airCanvas.width = tile.airCanvas.height = W;
      paintAir(tile.airCanvas.getContext('2d'), tile.air, ppb, cw);
      tile.airPpb = ppb;
    }
    ctx.drawImage(tile.airCanvas, dx, dz);
  }
  function mergeOasis(list){
    var merged = [], buckets = new Map();   // oases closer than 64 blocks count as one
    list.forEach(function(p){
      var gx = Math.floor(p.bx / 64), gz = Math.floor(p.bz / 64), near = false;
      for (var i = gx - 1; i <= gx + 1 && !near; i++) for (var j = gz - 1; j <= gz + 1 && !near; j++)
        near = (buckets.get(i + ',' + j) || []).some(function(q){ return (q.bx - p.bx) * (q.bx - p.bx) + (q.bz - p.bz) * (q.bz - p.bz) < 4096; });
      if (near) return;
      var k = gx + ',' + gz;
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(p); merged.push(p);
    });
    return merged;
  }
  function draw(){
    if (!map.gen) return;
    var vw = map.vw, vh = map.vh, ppb = map.pxPerBlock, cx = map.centerX, cz = map.centerZ, mira = cfg.planet === 'mira';
    ctx.fillStyle = pageColor; ctx.fillRect(0, 0, vw, vh);
    ctx.imageSmoothingEnabled = false;
    var left = cx - vw / (2 * ppb), right = cx + vw / (2 * ppb), top = cz - vh / (2 * ppb), bottom = cz + vh / (2 * ppb);
    var tx0 = Math.floor(left / TILE_BLOCKS), tx1 = Math.floor(right / TILE_BLOCKS);
    var tz0 = Math.floor(top / TILE_BLOCKS), tz1 = Math.floor(bottom / TILE_BLOCKS);
    var flags = cfg.planet + '|' + cfg.horasLayer + '|' + (cfg.showSnowyMtn ? 1 : 0) + (cfg.showVolcano ? 1 : 0) + (cfg.showAirIsland ? 1 : 0);
    var size = Math.ceil(TILE_BLOCKS * ppb), missing = [], oasis = [], total = 0;
    for (var tz = tz0; tz <= tz1; tz++) for (var tx = tx0; tx <= tx1; tx++) {
      total++;
      var key = tx + ',' + tz + ',' + flags, tile = map.tiles.get(key);
      if (!tile) {
        var d = Math.pow((tx + 0.5) * TILE_BLOCKS - cx, 2) + Math.pow((tz + 0.5) * TILE_BLOCKS - cz, 2);
        missing.push({ type: 'tile', key: key, tx: tx, tz: tz, d: d, gen: map.gen, snow: mira && cfg.showSnowyMtn, volc: mira && cfg.showVolcano, air: mira && cfg.showAirIsland });
        continue;
      }
      map.tiles.delete(key); map.tiles.set(key, tile);   // keep tiles in view at the end of the cache
      var dx = Math.floor((tx * TILE_BLOCKS - cx) * ppb + vw / 2), dz = Math.floor((tz * TILE_BLOCKS - cz) * ppb + vh / 2);
      ctx.drawImage(paintTile(tile), dx, dz, size, size);
      if (mira && cfg.showAirIsland && tile.air) drawAir(tile, dx, dz, ppb);
      for (var k = 0; k < tile.oasis.length; k++) oasis.push(tile.oasis[k]);
    }
    var limit = Math.max(lowEnd ? 600 : 1500, Math.ceil(total * 1.3));
    while (map.tiles.size > limit) map.tiles.delete(map.tiles.keys().next().value);
    tileQueue = missing.sort(function(a, b){ return a.d - b.d; });
    var lc = $('#loadChip');
    lc.hidden = !missing.length;
    if (missing.length) setText(lc, t('Loading {0}/{1} tiles…', total - missing.length, total));

    if (cfg.showChunkGrid && ppb >= 0.35) drawGrid(16, 'rgba(15, 23, 42, 0.28)', 1, left, right, top, bottom);
    if (cfg.showRegionGrid) drawGrid(512, 'rgba(248, 250, 252, 0.35)', 1.5, left, right, top, bottom);

    var ox = -cx * ppb + vw / 2, oz = -cz * ppb + vh / 2;   // (0, 0) cross
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(ox - 8, oz); ctx.lineTo(ox + 8, oz); ctx.moveTo(ox, oz - 8); ctx.lineTo(ox, oz + 8); ctx.stroke();

    // markers: only asked again when the view moves to another 256-block area
    var rect = [
      Math.floor(Math.floor(left / 16) / 16) * 16 - 16, Math.floor(Math.floor(top / 16) / 16) * 16 - 16,
      Math.ceil(Math.ceil(right / 16) / 16) * 16 + 16, Math.ceil(Math.ceil(bottom / 16) / 16) * 16 + 16
    ];
    var mKey = rect + '|' + cfg.showSnowyMtn + '|' + cfg.showVolcano;
    if (map.markers.key !== mKey) markerJob = { type: 'markers', key: mKey, gen: map.gen, rect: rect, snow: cfg.showSnowyMtn, volc: cfg.showVolcano };
    var m = map.markers;
    if (cfg.showSnowyMtn) m.snowy.forEach(function(p){ drawMarker((p.sx + 16) * 16, (p.sz + 16) * 16, '#0f172a', '#38bdf8', '▲'); });
    if (cfg.showVolcano) m.volcano.forEach(function(r){ drawMarker(r.centerBx, r.centerBz, '#450a0a', r.hasAltar ? '#f97316' : '#ef4444', r.hasAltar ? '🔥' : '⛰'); });
    var merged = cfg.showOasis ? mergeOasis(oasis) : [];
    merged.forEach(function(p){ drawMarker(p.bx, p.bz, '#1a2e05', '#84cc16', '🌴', 9); });
    setCount('#cntSnowy', cfg.showSnowyMtn, m.snowy.length);
    setCount('#cntVolcano', cfg.showVolcano, m.volcano.length);
    setCount('#cntOasis', cfg.showOasis, merged.length);

    if (cfg.showSpawn && map.spawn && map.spawn.found) {
      var sp = map.spawn, sx = (sp.bx - cx) * ppb + vw / 2, sz = (sp.bz - cz) * ppb + vh / 2;
      drawMarker(sp.bx, sp.bz, '#451a03', '#fbbf24', '⚑', 11);
      drawLabel('Spawn (' + modeName() + '): ' + sp.bx + ', ' + sp.bz, sx, sz - 22, '#fde68a', 'rgba(251, 191, 36, 0.7)');
    }
    if (cfg.showRngZones && mira) {
      var rPx = 400 * ppb;
      ctx.save(); ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(ox, oz, rPx, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (rPx >= 45) drawLabel(t('25-chunk no-spawn ring (400 blocks from 0,0): Fishing village / Treasure / Coral reef'), ox, oz - rPx - 10, '#67e8f9', 'rgba(34, 211, 238, 0.5)');
    }
    if (map.pin) {
      drawMarker(map.pin.bx, map.pin.bz, '#FF8A9A', '#ffffff', '', 7);
      drawLabel(map.pin.bx + ', ' + map.pin.bz, (map.pin.bx - cx) * ppb + vw / 2, (map.pin.bz - cz) * ppb + vh / 2 - 22, '#ffffff', 'rgba(255, 138, 154, 0.9)');
    }
    var chosen = 32, best = Infinity;
    [4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048].forEach(function(b){
      var px = b * ppb;
      if (px >= 32 && px <= 128 && Math.abs(px - 76) < best) { best = Math.abs(px - 76); chosen = b; }
    });
    var barW = Math.max(24, Math.min(132, Math.round(chosen * ppb))) + 'px';
    if ($('#scaleLine').style.width !== barW) $('#scaleLine').style.width = barW;
    setText($('#scaleText'), chosen + ' block');
    setText($('#zoomLabel'), ppb.toFixed(2) + '×');
    setText($('#fromLabel'), map.pin ? t('from the pin') : t('from center ({0}, {1})', Math.round(cx), Math.round(cz)));
    pump();
  }
  function setCount(sel, on, n){ var el = $(sel); setText(el, on ? n : '–'); el.classList.toggle('hot', on && n > 0); }
  function modeName(){ return cfg.mode === 'creative' ? 'Dev' : t('Survival'); }
  //#endregion

  //#region [View] panels, legend, pin card, status bar
  function renderLegend(){
    var q = $('#bsearch').value.trim().toLowerCase(), horas = cfg.planet === 'horas', groups = {}, order = [];
    Object.keys(BIOMES).map(Number).sort(function(a, b){ return a - b; }).forEach(function(id){
      var b = BIOMES[id];
      if (horas ? b.dim !== 'horas' : b.dim === 'horas') return;
      var name = t(b.name), group = t(b.group);
      if (q && name.toLowerCase().indexOf(q) < 0 && b.name.toLowerCase().indexOf(q) < 0 && String(id).indexOf(q) < 0 && group.toLowerCase().indexOf(q) < 0) return;
      if (!groups[b.group]) { groups[b.group] = []; order.push(b.group); }
      groups[b.group].push({ id: id, name: name, color: b.color });
    });
    var h = '';
    order.forEach(function(g){
      var open = q || horas || cfg.openGroups.indexOf(g) >= 0 || groups[g].some(function(b){ return b.id === map.highlightBiome; });
      h += '<div class="bgrp' + (open ? ' open' : '') + '" data-g="' + esc(g) + '"><button type="button" class="bgrp-h"><i class="fa-solid fa-chevron-down chev"></i>' + esc(t(g)) + '<em>' + groups[g].length + '</em></button>';
      groups[g].forEach(function(b){
        h += '<button type="button" class="brow' + (b.id === map.highlightBiome ? ' on' : '') + '" data-bid="' + b.id + '"><span class="sq" style="background:' + b.color + '"></span>' + esc(b.name) + '<span class="id">#' + b.id + '</span></button>';
      });
      h += '</div>';
    });
    var el = $('#legend');
    el.innerHTML = h || '<div class="empty-list">' + esc(t('No biome matches.')) + '</div>';
    el.classList.toggle('filtering', map.highlightBiome !== null);
  }
  function renderFilter(){
    var on = map.highlightBiome !== null;
    $('#filterChip').hidden = !on; $('#clearFilterBtn').hidden = !on;
    if (on) { $('#filterName').textContent = bname(map.highlightBiome); $('#filterSq').style.background = biome(map.highlightBiome).color; }
  }
  /** Hints for structures that can spawn in the pinned biome (from the original tool). */
  function structHint(bid, bx, bz){
    var out = Math.hypot(bx, bz) >= 400;
    var ring = out ? t('Outside the 400-block (25 chunk) no-spawn ring around (0, 0)') : t('Inside the 400-block (25 chunk) no-spawn ring around (0, 0)');
    if (bid === 19) return t('Fishing village') + ' — ' + ring + (out ? '; ' + t('needs a Beach cluster next to the Ocean') : ', ' + t('no fishing village here'));
    if (bid === 61) return t('Snow village') + ' — ' + t('all 12 sample points around must be Snow Mountain Foot; two villages are at least 512 blocks (32 chunks) apart');
    if (bid === 50 || bid === 51) return t('Wild island treasure') + ' — ' + ring + ' · ' + t('Island temples can appear');
    if (bid === 52 || bid === 53) return t('Pirate ship') + ' — ' + ring;
    if (bid === 54 || bid === 55) return t('Pirate hut') + ' — ' + ring;
    if (bid === 49) return t('Coral reef') + ' — ' + ring + (out ? '; ' + t('two structures are at least 512 blocks (32 chunks) apart') : '');
    if ((bid >= 57 && bid <= 60) || bid === 62) return t('Ice altar') + ' — ' + t('all 12 sample points around must be Snow Mountain; two altars are at least 320 blocks (20 chunks) apart');
    if (bid === 47 || bid === 48) return t('Oasis structure') + ' — ' + t('two structures are at least 160 blocks (10 chunks) apart');
    return '';
  }
  function showPin(){
    var card = $('#pinCard');
    $('#unpinBtn').hidden = !map.pin;
    if (!map.pin) { card.innerHTML = '<div class="empty">' + esc(t('Click the map to pin a point. Drag to move, scroll to zoom.')) + '</div>'; return; }
    var p = map.pin, bid = map.pinBiome, h = '<div class="kv">';
    h += '<span>' + esc(t('Coords')) + '</span><b>X ' + p.bx + ' · Z ' + p.bz + '</b>';
    h += '<span>Chunk</span><b>(' + (p.bx >> 4) + ', ' + (p.bz >> 4) + ')</b>';
    h += '<span>' + esc(t('Biome')) + '</span><b class="txt">' + (bid == null ? '…' : '<i class="sq" style="background:' + biome(bid).color + '"></i>' + esc(bname(bid))) + '</b>';
    if (map.spawn) h += '<span>' + esc(t('From Spawn')) + '</span><b>' + nf.format(Math.round(Math.hypot(p.bx - map.spawn.bx, p.bz - map.spawn.bz))) + ' block</b>';
    h += '</div>';
    var hint = bid == null ? '' : structHint(bid, p.bx, p.bz);
    if (hint) h += '<div class="hint">' + esc(hint) + '</div>';
    h += '<div class="pinbtns"><button type="button" class="btn btn-sm pill" data-act="copyPin">' + esc(t('Copy')) + '</button>' +
      '<button type="button" class="btn btn-sm pill" data-act="copyLua">' + esc(t('Copy Lua')) + '</button>' +
      '<button type="button" class="btn btn-sm pill" data-act="centerPin">' + esc(t('Center')) + '</button></div>';
    card.innerHTML = h;
  }
  function pinAt(bx, bz){
    map.pin = { bx: bx, bz: bz }; map.pinBiome = null;
    showPin(); scheduleDraw();
    queryBiome(bx, bz, function(bid){
      if (map.pin && map.pin.bx === bx && map.pin.bz === bz) { map.pinBiome = bid; showPin(); }
    });
  }
  function renderStatus(){
    setText($('#stSeed'), cfg.seed);
    setText($('#stMode'), cfg.planet === 'mira' ? modeName() + ' · ' + (cfg.size === 3 ? t('Large') : t('Default')) : 'Horas · ' + (cfg.horasLayer === 'surface' ? t('Surface') : t('Sky islands')));
  }
  function initTargets(){
    var structs = [
      ['struct:snowy', 'Snow mountain'], ['struct:volcano', 'Volcano'], ['struct:volcano_altar', 'Volcano altar'], ['struct:oasis', 'Desert oasis']
    ];
    var zones = [
      ['zone:fishing_village', 'Fishing village zone (Beach, ≥400 blocks from center)'],
      ['zone:treasure', 'Treasure zone (Wild island, ≥400 blocks from center)'],
      ['zone:pirate_ship', 'Pirate ship zone (Red earth island, ≥400 blocks from center)'],
      ['zone:pirate_hut', 'Pirate hut zone (Coral island, ≥400 blocks from center)'],
      ['zone:ocean_monument', 'Coral reef zone (≥400 blocks from center)'],
      ['zone:snow_village', 'Snow village zone (Snow Mountain Foot, ≥32 chunks apart)'],
      ['zone:ice_altar', 'Ice altar zone (Snow Mountain, ≥20 chunks apart)'],
      ['zone:oasis_struct', 'Oasis structure zone'],
      ['zone:island_temple', 'Island temple zone (Wild island)'],
      ['zone:shipwreck', 'Shipwreck zone (Deep Ocean, ≥32 chunks apart)'],
      ['zone:desert_village', 'Desert village zone (Desert / Oasis, ≥10 chunks apart)'],
      ['zone:air_island', 'Sky island (approx.)']
    ];
    var biomes = Object.keys(BIOMES).map(Number).sort(function(a, b){ return a - b; }).map(function(id){ return ['biome:' + id, BIOMES[id].name]; });
    var h = '';
    [['Structures (exact)', structs], ['Structure spawn zones', zones], ['Biomes', biomes]].forEach(function(g){
      h += '<optgroup label="' + esc(t(g[0])) + '">' + g[1].map(function(o){ return '<option value="' + o[0] + '">' + esc(t(o[1])) + '</option>'; }).join('') + '</optgroup>';
    });
    $('#target').innerHTML = h;
  }
  render = function(){
    document.body.classList.toggle('horas', cfg.planet === 'horas');
    $('#planetMira').classList.toggle('on', cfg.planet === 'mira');
    $('#planetHoras').classList.toggle('on', cfg.planet === 'horas');
    $('#horasLayer').hidden = cfg.planet !== 'horas';
    $('#horasAir').classList.toggle('on', cfg.horasLayer !== 'surface');
    $('#horasSurf').classList.toggle('on', cfg.horasLayer === 'surface');
    $('#goSpawnBtn').hidden = cfg.planet !== 'mira';
    $('#subtitle').textContent = cfg.planet === 'mira' ? 'Mini World: CREATA · Mira 1.7.15' : 'Mini World: CREATA · Horas · ' + (cfg.horasLayer === 'surface' ? t('Surface') : t('Sky islands'));
    document.querySelectorAll('#modeSeg button').forEach(function(b){ b.classList.toggle('on', b.dataset.v === cfg.mode); });
    document.querySelectorAll('#sizeSeg button').forEach(function(b){ b.classList.toggle('on', +b.dataset.v === cfg.size); });
    document.querySelectorAll('[data-layer]').forEach(function(c){ c.checked = !!cfg[c.dataset.layer]; });
    $('#left').classList.toggle('folded', !!cfg.foldLeft);
    $('#right').classList.toggle('folded', !!cfg.foldRight);
    document.querySelectorAll('.sec[data-sec]').forEach(function(s){ s.classList.toggle('closed', !!cfg.closed[s.dataset.sec]); });
    renderLegend(); renderFilter(); showPin(); renderStatus();
    scheduleDraw();
  };
  //#endregion

  //#region [Actions]
  var lastAct = null;   // the button that was clicked (actions get no arguments)
  document.addEventListener('click', function(e){ lastAct = e.target.closest('[data-act]'); }, true);

  function setPlanet(p, layer){
    if (cfg.planet === p && (!layer || cfg.horasLayer === layer)) return;
    cfg.planet = p; if (layer) cfg.horasLayer = layer;
    map.highlightBiome = null; map.pin = null;
    save(); rebuildWorld();
  }
  actions.planetMira = function(){ setPlanet('mira'); };
  actions.planetHoras = function(){ setPlanet('horas'); };
  actions.horasAir = function(){ setPlanet('horas', 'air'); };
  actions.horasSurf = function(){ setPlanet('horas', 'surface'); };
  actions.generate = rebuildWorld;
  actions.randomSeed = function(){
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', s = '';
    for (var i = 0; i < 9; i++) s += chars[Math.floor(Math.random() * chars.length)];
    $('#seed').value = s; rebuildWorld();
  };
  function setMode(v){ if (cfg.mode === v) return; cfg.mode = v; save(); render(); if (cfg.planet === 'mira') querySpawn(false); }
  actions.modeSurvival = function(){ setMode('survival'); };
  actions.modeCreative = function(){ setMode('creative'); };
  function setSize(v){ if (cfg.size === v) return; cfg.size = v; save(); rebuildWorld(); }
  actions.sizeDefault = function(){ setSize(1); };
  actions.sizeLarge = function(){ setSize(3); };
  actions['goto'] = function(){
    var x = Math.round(Number($('#gx').value) || 0), z = Math.round(Number($('#gz').value) || 0);
    map.centerX = x; map.centerZ = z; pinAt(x, z);
  };
  actions.home = function(){ map.centerX = 0; map.centerZ = 0; $('#gx').value = 0; $('#gz').value = 0; scheduleDraw(); };
  actions.goSpawn = function(){
    if (map.spawn) { map.centerX = map.spawn.bx; map.centerZ = map.spawn.bz; scheduleDraw(); } else querySpawn(true);
  };
  actions.zoomIn = function(){ map.pxPerBlock = Math.min(8, map.pxPerBlock * 1.35); scheduleDraw(); };
  actions.zoomOut = function(){ map.pxPerBlock = Math.max(0.15, map.pxPerBlock / 1.35); scheduleDraw(); };
  actions.exportPng = function(){
    try {
      draw();
      var a = document.createElement('a');
      a.download = 'biome_' + cfg.planet + '_' + cfg.seed + '.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch (e) { S.ui.toast(t('Could not export the image.'), 'err'); }
  };
  actions.foldLeft = function(){ cfg.foldLeft = true; save(); render(); setTimeout(resizeCanvas, 200); };
  actions.unfoldLeft = function(){ cfg.foldLeft = false; save(); render(); setTimeout(resizeCanvas, 200); };
  actions.foldRight = function(){ cfg.foldRight = true; save(); render(); setTimeout(resizeCanvas, 200); };
  actions.unfoldRight = function(){ cfg.foldRight = false; save(); render(); setTimeout(resizeCanvas, 200); };
  actions.toggleSec = function(){
    var s = lastAct && lastAct.closest('.sec'); if (!s) return;
    cfg.closed[s.dataset.sec] = !cfg.closed[s.dataset.sec]; save();
    s.classList.toggle('closed', !!cfg.closed[s.dataset.sec]);
  };
  actions.clearFilter = function(){ map.highlightBiome = null; renderLegend(); renderFilter(); scheduleDraw(); };
  actions.unpin = function(){ map.pin = null; showPin(); scheduleDraw(); };
  actions.centerPin = function(){ if (map.pin) { map.centerX = map.pin.bx; map.centerZ = map.pin.bz; scheduleDraw(); } };
  async function copy(text){
    try { await navigator.clipboard.writeText(text); S.ui.toast(t('Copied.'), 'ok'); }
    catch (e) { S.ui.toast(t('Could not copy.'), 'err'); }
  }
  actions.copyPin = function(){ if (map.pin) copy(map.pin.bx + ', ' + map.pin.bz); };
  actions.copyLua = function(){ if (map.pin) copy('local x, z = ' + map.pin.bx + ', ' + map.pin.bz); };
  function compass(dx, dz){
    if (dx === 0 && dz === 0) return t('right here');
    var ang = Math.atan2(dz, dx) * 180 / Math.PI;   // 0 = East (+X), 90 = South (+Z)
    var dirs = ['East', 'South-east', 'South', 'South-west', 'West', 'North-west', 'North', 'North-east'];
    return t(dirs[Math.round(((ang + 360) % 360) / 45) % 8]);
  }
  actions.findNearest = function(){
    if (!map.gen) return;
    var target = $('#target').value, res = $('#result'), btn = $('#findBtn');
    if (target === 'zone:air_island' && !cfg.showAirIsland) { cfg.showAirIsland = true; save(); render(); }
    var ox = map.pin ? map.pin.bx : Math.round(map.centerX), oz = map.pin ? map.pin.bz : Math.round(map.centerZ);
    var label = $('#target').selectedOptions[0] ? $('#target').selectedOptions[0].textContent : '';
    btn.disabled = true; res.hidden = false; res.className = 'result miss'; res.textContent = t('Scanning the map…');
    ask({ type: 'nearest', ox: ox, oz: oz, target: target }, function(r){
      btn.disabled = false;
      if (!r || !r.found) { res.className = 'result miss'; res.textContent = t('Not found within about 5,120 blocks.'); return; }
      var dist = Math.round(Math.hypot(r.bx - ox, r.bz - oz));
      res.className = 'result';
      res.innerHTML = '<b>' + esc(label) + '</b> ' + esc(t('nearest at')) + ' <b class="mono">' + r.bx + ', ' + r.bz + '</b>' +
        '<div class="r2"><span>' + esc(t('{0} blocks away · {1}', nf.format(dist), compass(r.bx - ox, r.bz - oz))) + '</span>' +
        '<button type="button" class="btn btn-sm pill" data-act="goResult">' + esc(t('Go there')) + '</button></div>';
      res.dataset.x = r.bx; res.dataset.z = r.bz;
      actions.goResult();
    });
  };
  actions.goResult = function(){
    var res = $('#result'), x = +res.dataset.x, z = +res.dataset.z;
    map.centerX = x; map.centerZ = z; $('#gx').value = x; $('#gz').value = z; pinAt(x, z);
  };

  // layers (switches)
  document.querySelectorAll('[data-layer]').forEach(function(c){
    c.addEventListener('change', function(){
      cfg[c.dataset.layer] = c.checked; save();
      if (c.dataset.layer === 'useVoronoi' && map.pin) pinAt(map.pin.bx, map.pin.bz);
      scheduleDraw();
    });
  });
  // legend: open/close groups, click a biome to filter
  $('#legend').addEventListener('click', function(e){
    var row = e.target.closest('.brow'), gh = e.target.closest('.bgrp-h');
    if (row) {
      var id = +row.dataset.bid;
      map.highlightBiome = map.highlightBiome === id ? null : id;
      renderLegend(); renderFilter(); scheduleDraw();
    } else if (gh) {
      var g = gh.parentNode, name = g.dataset.g, i = cfg.openGroups.indexOf(name);
      g.classList.toggle('open');
      if (g.classList.contains('open') && i < 0) cfg.openGroups.push(name);
      if (!g.classList.contains('open') && i >= 0) cfg.openGroups.splice(i, 1);
      save();
    }
  });
  $('#bsearch').addEventListener('input', renderLegend);
  $('#seed').addEventListener('keydown', function(e){ if (e.key === 'Enter') rebuildWorld(); });
  ['#gx', '#gz'].forEach(function(s){ $(s).addEventListener('keydown', function(e){ if (e.key === 'Enter') actions['goto'](); }); });
  //#endregion

  //#region [Pointer] drag to pan, wheel / pinch to zoom, click to pin, hover = status bar
  function screenToWorld(x, y){
    var r = mapEl.getBoundingClientRect();
    return { bx: Math.floor((x - r.left - r.width / 2) / map.pxPerBlock + map.centerX), bz: Math.floor((y - r.top - r.height / 2) / map.pxPerBlock + map.centerZ) };
  }
  function zoomAt(x, y, next){
    var c = Math.min(8, Math.max(0.15, next)), r = mapEl.getBoundingClientRect();
    var sx = x - r.left - r.width / 2, sy = y - r.top - r.height / 2;
    var wx = sx / map.pxPerBlock + map.centerX, wz = sy / map.pxPerBlock + map.centerZ;
    map.pxPerBlock = c; map.centerX = wx - sx / c; map.centerZ = wz - sy / c;
    scheduleDraw();
  }
  var pointers = new Map(), dragging = false, moved = false, lastX = 0, lastY = 0, pinchDist = 0, pinchPpb = 1;
  var lastTap = 0, tapX = 0, tapY = 0;
  function pinch(){
    var p = Array.from(pointers.values());
    return { dist: Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y) || 1, cx: (p[0].x + p[1].x) / 2, cy: (p[0].y + p[1].y) / 2 };
  }
  canvas.addEventListener('pointerdown', function(e){
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (pointers.size === 1) { dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY; }
    else if (pointers.size === 2) { dragging = false; moved = true; var p = pinch(); pinchDist = p.dist; pinchPpb = map.pxPerBlock; lastX = p.cx; lastY = p.cy; }
  });
  canvas.addEventListener('pointermove', function(e){
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) {
      var p = pinch();
      map.centerX -= (p.cx - lastX) / map.pxPerBlock; map.centerZ -= (p.cy - lastY) / map.pxPerBlock;
      lastX = p.cx; lastY = p.cy;
      zoomAt(p.cx, p.cy, pinchPpb * p.dist / (pinchDist || 1));
      return;
    }
    if (dragging && pointers.size === 1) {
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      map.centerX -= dx / map.pxPerBlock; map.centerZ -= dy / map.pxPerBlock;
      lastX = e.clientX; lastY = e.clientY;
      scheduleDraw();
      return;
    }
    if (e.pointerType === 'mouse') { hoverAt = screenToWorld(e.clientX, e.clientY); showHover(); }
  });
  var hoverAt = null, hoverBusy = false;
  function showHover(){
    if (hoverBusy || !hoverAt || !map.gen) return;
    var bx = hoverAt.bx, bz = hoverAt.bz;
    hoverAt = null; hoverBusy = true;
    queryBiome(bx, bz, function(bid){
      hoverBusy = false;
      setText($('#stXZ'), 'X ' + bx + ' · Z ' + bz);
      setText($('#stChunk'), '(' + (bx >> 4) + ', ' + (bz >> 4) + ')');
      $('#stBiome').innerHTML = '<span class="sq" style="background:' + biome(bid).color + '"></span>' + esc(bname(bid));
      showHover();
    });
  }
  function endPointer(e, isTap){
    var was = pointers.size;
    pointers.delete(e.pointerId);
    if (pointers.size === 1) { var rem = Array.from(pointers.values())[0]; lastX = rem.x; lastY = rem.y; dragging = true; moved = true; return; }
    if (pointers.size) return;
    if (isTap && was === 1 && dragging && !moved) {
      var now = Date.now();
      if (e.pointerType !== 'mouse' && now - lastTap < 280 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 24) {
        zoomAt(e.clientX, e.clientY, map.pxPerBlock * 1.6); lastTap = 0;
      } else {
        lastTap = now; tapX = e.clientX; tapY = e.clientY;
        var w = screenToWorld(e.clientX, e.clientY);
        hoverAt = w; showHover(); pinAt(w.bx, w.bz);
      }
    }
    dragging = false;
  }
  canvas.addEventListener('pointercancel', function(e){ endPointer(e, false); });
  canvas.addEventListener('pointerup', function(e){ endPointer(e, true); });
  canvas.addEventListener('wheel', function(e){ e.preventDefault(); zoomAt(e.clientX, e.clientY, map.pxPerBlock * (e.deltaY < 0 ? 1.2 : 1 / 1.2)); }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(resizeCanvas).observe(mapEl); else window.addEventListener('resize', resizeCanvas);
  //#endregion

  //#region [Start]
  $('#seed').value = cfg.seed;
  if (!saved.foldLeft && !saved.foldRight && window.innerWidth < 760) { cfg.foldLeft = true; cfg.foldRight = true; }
  readTheme();
  tool.onTheme(function(){ readTheme(); scheduleDraw(); });
  initTargets();
  startWorkers();
  resizeCanvas();
  rebuildWorld();
  //#endregion

  // ==================== END OF YOUR CODE ====================


// ==================== DO NOT CHANGE ====================
  // One listener for every button with data-act
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-act]');
    if (b && actions[b.dataset.act]) actions[b.dataset.act]();
  });
  // Language change: Studio reloads the page, so every [[text]] and t('…') is translated again (settings stay in prefs).
  render();
})(window.Studio, window.tool);
// ================= END OF DO NOT CHANGE =================
