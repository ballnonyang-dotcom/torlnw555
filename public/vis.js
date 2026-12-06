// ===== Phase 1 · มาตรฐานภาพ (Upgraded 2D Dark Fantasy Visual Foundation) =====
const VIS = {
  q: 2,            // 0 = ต่ำ · 1 = กลาง · 2 = สูง
  mode: 'auto',    // 'auto' ปรับตาม FPS · หรือ 'high' | 'med' | 'low'
  debug: false,    // F3 เปิดแผงวัดประสิทธิภาพ
  PAL: {
    ink: '#e8dcc0', mut: '#9a8a6a', gold: '#e8c25a', gold2: '#b8862a', gold3: '#6a4a18', goldHi: '#fff0b0',
    frame: '#0d0a08', frame2: '#1a1410', moon: '#a8c0ff', torch: '#ff9a3a', arcane: '#b46bff',
    hp: ['#3a0306', '#a3101a', '#ff3a3a'], mp: ['#030a3a', '#1a3ad0', '#5a8aff'], xp: ['#5a3a08', '#d89a20', '#ffe08a'],
  },
  ZONE: {
    town:   { amb: .32, tint: [14, 16, 40], fog: .45, rays: .75, mote: 'firefly' },
    field:  { amb: .35, tint: [16, 20, 44], fog: .55, rays: .85, mote: 'firefly' },
    forest: { amb: .43, tint: [10, 22, 40], fog: .85, rays: 1.0, mote: 'firefly' },
    swamp:  { amb: .45, tint: [12, 26, 30], fog: 1.15, rays: .5, mote: 'spore' },
    grave:  { amb: .50, tint: [18, 14, 40], fog: 1.05, rays: .65, mote: 'wisp' },
    ash:    { amb: .46, tint: [36, 12, 8],  fog: .5,  rays: .2,  mote: 'ember' },
    abyss:  { amb: .50, tint: [6, 16, 44],  fog: .85, rays: .55, mote: 'spore' },
    ruin:   { amb: .52, tint: [20, 14, 40], fog: .8,  rays: .65, mote: 'wisp' },
    chasm:  { amb: .58, tint: [24, 8, 36],  fog: .7,  rays: .25, mote: 'ember' },
  },
  MOON: { x: -.55, y: -.83 },
  perf: { fps: 60, ms: 16, acc: 0, n: 0, low: 0, high: 0, frames: 0, last: 0, drawn: 0 },
};
const QUALITY_NAMES = ['ต่ำ', 'กลาง', 'สูง'];

// ---------- สี ----------
function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgba(h, a) { const [r, g, b] = Array.isArray(h) ? h : hexRgb(h); return `rgba(${r},${g},${b},${a})`; }
function shadeHex(h, k) { const c = hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

// ---------- สไปรต์แสงและเงาที่แคชไว้ (Multi-stop Cinematic Falloff) ----------
const LIGHT_HOLE = (() => {
  const c = mkCanvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,1)');
  gr.addColorStop(.28, 'rgba(0,0,0,.92)');
  gr.addColorStop(.58, 'rgba(0,0,0,.52)');
  gr.addColorStop(.82, 'rgba(0,0,0,.16)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return c;
})();

const _glow = new Map();
function glowSpr(col) {
  let c = _glow.get(col); if (c) return c;
  c = mkCanvas(128, 128); const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64), rgb = hexRgb(col);
  gr.addColorStop(0, rgba(rgb, 1));
  gr.addColorStop(.14, rgba(rgb, .78));
  gr.addColorStop(.36, rgba(rgb, .32));
  gr.addColorStop(.68, rgba(rgb, .08));
  gr.addColorStop(1, rgba(rgb, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glow.set(col, c); return c;
}
function glow(c, col, x, y, r, a) { if (a <= 0 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

const SHADOW_SPR = (() => {
  const c = mkCanvas(128, 64), g = c.getContext('2d'), gr = g.createRadialGradient(64, 32, 0, 64, 32, 64);
  gr.addColorStop(0, 'rgba(4,2,10,.78)');
  gr.addColorStop(.48, 'rgba(4,2,10,.46)');
  gr.addColorStop(.8, 'rgba(4,2,10,.14)');
  gr.addColorStop(1, 'rgba(4,2,10,0)');
  g.setTransform(1, 0, 0, .5, 0, 16); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return c;
})();
function softShadow(c, x, y, w, h, a) { c.globalAlpha = a == null ? 1 : a; c.drawImage(SHADOW_SPR, x - w, y - h, w * 2, h * 2); c.globalAlpha = 1; }

// ---------- Outline สไปรต์ชีต 8 ทิศทาง (คมและเนียนกว่าแบบ 4 ทิศ) ----------
const _outl = new Map();
function outlinedSheet(im, col, thick) {
  if (!ready(im)) return im;
  const t = thick || 1, key = im.src + '|' + col + '|' + t;
  let o = _outl.get(key); if (o) return o;
  const w = im.naturalWidth, h = im.naturalHeight, sil = mkCanvas(w, h), sg = sil.getContext('2d');
  sg.drawImage(im, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = col; sg.fillRect(0, 0, w, h);
  o = mkCanvas(w, h); const og = o.getContext('2d'), d = t * 0.72;
  for (const [dx, dy] of [[-t, 0], [t, 0], [0, -t], [0, t], [-d, -d], [d, -d], [-d, d], [d, d]]) og.drawImage(sil, dx, dy);
  og.drawImage(im, 0, 0);
  _outl.set(key, o); return o;
}

// ---------- แรเงาแสงจันทร์ + เงาฐาน 2D อบลงชีต ----------
const _lit = new Map();
function litSheet(im, fw, fh, outline) {
  if (!ready(im)) return im;
  const key = im.src + '|' + (outline || '') + '|' + fw;
  let o = _lit.get(key); if (o) return o;
  const base = outline ? outlinedSheet(im, outline) : im, w = im.naturalWidth, h = im.naturalHeight;
  o = mkCanvas(w, h); const g = o.getContext('2d');
  g.drawImage(base, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  for (let y = 0; y < h; y += fh) {
    const gr = g.createLinearGradient(0, y, 0, y + fh);
    gr.addColorStop(0, 'rgba(205,220,255,.24)');
    gr.addColorStop(.38, 'rgba(0,0,0,0)');
    gr.addColorStop(.78, 'rgba(14,6,28,.16)');
    gr.addColorStop(1, 'rgba(10,0,24,.38)');
    g.fillStyle = gr; g.fillRect(0, y, w, fh);
  }
  _lit.set(key, o); return o;
}
const _sil = new Map();
function silSheet(im, col) {
  if (!ready(im)) return null;
  const key = im.src + '|' + col; let o = _sil.get(key); if (o) return o;
  o = mkCanvas(im.naturalWidth, im.naturalHeight); const g = o.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height);
  _sil.set(key, o); return o;
}

// ---------- แรงสั่นจอ ----------
function shakeOffset(t) {
  const s = G.shake || 0; if (s <= 0) return [0, 0];
  const k = Math.min(1, s / 12) ** 1.5 * 14;
  return [(Math.sin(t * 61) + Math.sin(t * 37.3) * .6) * k * .6, (Math.cos(t * 53) + Math.sin(t * 29.7) * .6) * k * .6];
}

// ---------- ระดับคุณภาพ + วัดประสิทธิภาพ ----------
function setQuality(mode) {
  VIS.mode = mode; if (mode !== 'auto') VIS.q = { high: 2, med: 1, low: 0 }[mode];
  try { localStorage.setItem('dl_gfx', mode); } catch (e) { }
  const b = document.getElementById('gfxBtn');
  if (b) b.innerHTML = 'กราฟิก <b>' + (mode === 'auto' ? 'ออโต้' : QUALITY_NAMES[VIS.q]) + '</b>';
}
function cycleQuality() {
  const order = ['auto', 'high', 'med', 'low'];
  setQuality(order[(order.indexOf(VIS.mode) + 1) % order.length]);
  if (typeof note === 'function') note('คุณภาพกราฟิก: ' + (VIS.mode === 'auto' ? 'ออโต้ (ปรับตาม FPS)' : QUALITY_NAMES[VIS.q]), '#e8c25a');
}
function perfTick(dt, frameMs) {
  const P = VIS.perf; P.acc += dt; P.n++; P.ms = P.ms * .9 + frameMs * .1;
  if (P.acc >= .5) {
    P.fps = Math.round(P.n / P.acc); P.acc = 0; P.n = 0;
    if (VIS.mode === 'auto') {
      if (P.fps < 46) { P.low++; P.high = 0; } else if (P.fps >= 57) { P.high++; P.low = 0; } else { P.low = 0; P.high = 0; }
      if (P.low >= 4 && VIS.q > 0) { VIS.q--; P.low = 0; setQuality('auto'); }
      if (P.high >= 16 && VIS.q < 2) { VIS.q++; P.high = 0; setQuality('auto'); }
    }
  }
}
function drawPerf() {
  if (!VIS.debug) return;
  const P = VIS.perf, m = performance.memory, lines = [
    'FPS ' + P.fps + '  ·  ' + P.ms.toFixed(1) + ' ms/เฟรม', 'คุณภาพ ' + QUALITY_NAMES[VIS.q] + (VIS.mode === 'auto' ? ' (ออโต้)' : ''),
    'มอนสเตอร์ ' + G.mons.filter(m => m.alive).length + '  ผู้เล่นอื่น ' + G.others.size, 'อนุภาค ' + (typeof VFX !== 'undefined' ? VFX.parts.length : 0) + '  เอฟเฟกต์ ' + (G.sfx.length + G.fx.length),
    'วาดวัตถุ ' + P.drawn + '  ชังก์แคช ' + _chunks.size + '  ของตกแต่งแคช ' + (typeof _decoCache !== 'undefined' ? _decoCache.size : 0),
    m ? 'หน่วยความจำ JS ' + (m.usedJSHeapSize / 1048576).toFixed(0) + ' / ' + (m.jsHeapSizeLimit / 1048576).toFixed(0) + ' MB' : 'หน่วยความจำ: เบราว์เซอร์ไม่รายงาน'];
  ctx.save(); ctx.fillStyle = 'rgba(6,4,10,.78)'; ctx.fillRect(W / 2 - 170, 60, 340, 16 + lines.length * 17); ctx.strokeStyle = VIS.PAL.gold2; ctx.strokeRect(W / 2 - 169.5, 60.5, 339, 15 + lines.length * 17);
  ctx.font = '12px Pridi, monospace'; ctx.textAlign = 'left';
  lines.forEach((l, i) => { ctx.fillStyle = i === 0 ? (P.fps >= 55 ? '#7aff7a' : P.fps >= 40 ? '#ffd84a' : '#ff6a5a') : '#e8dcc0'; ctx.fillText(l, W / 2 - 160, 78 + i * 17); });
  ctx.restore();
}
(function initVisPrefs() { let m = 'auto'; try { m = localStorage.getItem('dl_gfx') || 'auto'; } catch (e) { } VIS.mode = m; if (m !== 'auto') VIS.q = { high: 2, med: 1, low: 0 }[m] ?? 2; })();