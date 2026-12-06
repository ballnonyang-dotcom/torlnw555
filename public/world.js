// ---------- คบเพลิง (เสาหิน + เปลวไฟ 2D 3 ชั้น + สะเก็ดไฟลอย) ----------
const TORCH_SPR = (() => {
  const c = mkCanvas(20, 40), g = c.getContext('2d'); g.translate(10, 38);
  pell(g, 3, 0, 8, 2, 'rgba(0,0,0,.45)');
  prect(g, -4, -4, 8, 4, '#1c1a20'); prect(g, -2, -26, 4, 24, '#1c1a20'); prect(g, -2, -26, 1, 24, '#4a4552');
  prect(g, -6, -31, 12, 5, '#1c1a20'); prect(g, -5, -30, 10, 3, '#3a2a22'); prect(g, -5, -30, 10, 1, '#6a5244');
  return c;
})();

function drawTorch(t) {
  const x = Math.round(t.x - cam.x), y = Math.round(t.y - cam.y);
  ctx.drawImage(TORCH_SPR, x - 20, y - 76, 40, 80);
  const f = Math.sin(G.t * 15 + t.x) * 2.2, sway = Math.cos(G.t * 11 + t.y) * 1.4;
  const c0 = t.eerie ? '#2088ff' : '#ff4810', c1 = t.eerie ? '#5ce4ff' : '#ff8c20', c2 = t.eerie ? '#f0ffff' : '#fff4a8';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, c1, x, y - 66, 32 + f, .55);
  // เปลวไฟ 3 ชั้น
  ctx.fillStyle = c0; ctx.beginPath(); ctx.ellipse(x + sway * .5, y - 69 - f * .4, 7.5, 13 + f, 0, 0, 7); ctx.fill();
  ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(x + sway * .3, y - 67 - f * .3, 5, 9.5 + f * .6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(x, y - 65, 2.6, 5.2, 0, 0, 7); ctx.fill();
  // สะเก็ดไฟลอยขึ้น
  if (VIS.q >= 1) {
    for (let i = 0; i < 3; i++) {
      const k = (G.t * 1.4 + i * .33 + t.x * .01) % 1;
      ctx.globalAlpha = (1 - k) * .85;
      ctx.fillStyle = c2;
      ctx.fillRect(x + Math.sin(k * 9 + i * 3) * 6, y - 72 - k * 28, 2, 2);
    }
  }
  ctx.restore();
}

// ---------- น้ำ/ลาวาเคลื่อนไหว (คลื่นสะท้อนแสงจันทร์ + ลาวาปะทุเรืองแสง) ----------
function drawWaterAnim() {
  if (VIS.q < 1) return;
  const x0 = Math.max(0, (cam.x / TILE) | 0), y0 = Math.max(0, (cam.y / TILE) | 0);
  const x1 = Math.min(MW - 1, ((cam.x + W) / TILE) | 0), y1 = Math.min(MH - 1, ((cam.y + H) / TILE) | 0), t = G.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const w = MAP.wat[ty * MW + tx]; if (w !== 1 && w !== 3) continue;
    const X = tx * TILE - cam.x, Y = ty * TILE - cam.y, h = hash2(tx, ty);
    if (w === 1) {
      const k = (t * .55 + h) % 1, a = Math.sin(k * Math.PI) * .28;
      ctx.fillStyle = `rgba(165,220,255,${a})`;
      ctx.fillRect(Math.round(X + h * 14 + k * 10), Math.round(Y + 6 + h * 18), 10, 2);
      if (h > .6) {
        ctx.fillStyle = `rgba(220,245,255,${a * .7})`;
        ctx.fillRect(Math.round(X + (1 - h) * 18 + k * 6), Math.round(Y + 18 + h * 10), 5, 1.5);
      }
    } else {
      const p = .5 + .5 * Math.sin(t * 2.8 + h * 9);
      ctx.fillStyle = `rgba(255,105,20,${.08 + p * .14})`; ctx.fillRect(X, Y, TILE, TILE);
      if (p > .7 && h > .5) {
        ctx.fillStyle = `rgba(255,220,90,${(p - .7) * 1.4})`;
        ctx.fillRect(Math.round(X + h * 20), Math.round(Y + (1 - h) * 20), 4, 4);
      }
    }
  }
  ctx.restore();
}

// ---------- บรรยากาศ: หมอก ลำแสงจันทร์ ฝุ่นลอย ----------
const FOG_TEX = (() => {
  const S = 256, c = mkCanvas(S, S), g = c.getContext('2d'), R = mulberry(77);
  for (let i = 0; i < 46; i++) {
    const x = R() * S, y = R() * S, r = 22 + R() * 48;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, 'rgba(205,218,245,.17)'); gr.addColorStop(1, 'rgba(205,218,245,0)');
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    }
  }
  return c;
})();

const RAY_SPR = (() => {
  const c = mkCanvas(64, 512), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(190,210,255,0)'); gr.addColorStop(.5, 'rgba(190,210,255,1)'); gr.addColorStop(1, 'rgba(190,210,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  g.globalCompositeOperation = 'destination-in';
  const v = g.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.72, 'rgba(0,0,0,.35)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 64, 512);
  return c;
})();

let _fogPat = null;
function drawAtmosphere() {
  const Z = VIS.ZONE[G.zone ? G.zone.ground : 'field'] || VIS.ZONE.field, t = G.t;
  if (VIS.q >= 1 && Z.rays > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 331 - cam.x * .25 + Math.sin(t * .25 + i) * 24) % (W + 500) + W + 500) % (W + 500) - 250;
      const a = (.05 + Math.sin(t * .45 + i * 1.7) * .022) * Z.rays;
      ctx.globalAlpha = a; ctx.setTransform(1, 0, -.42, 1, bx, -40);
      ctx.drawImage(RAY_SPR, 0, 0, 74 + (i % 3) * 42, H * .98);
    }
    ctx.restore();
  }
  if (Z.fog > 0) {
    if (!_fogPat) _fogPat = ctx.createPattern(FOG_TEX, 'repeat');
    const layers = VIS.q >= 2 ? 2 : VIS.q >= 1 ? 1 : 0;
    for (let l = 0; l < layers; l++) {
      const sp = l ? 15 : 8, par = l ? .9 : .6, ox = -(cam.x * par + t * sp) % 256, oy = -(cam.y * par + t * sp * .3) % 256;
      ctx.save(); ctx.globalAlpha = Math.min(.9, Z.fog * (l ? .42 : .52));
      ctx.translate(ox - 256, oy - 256); ctx.scale(l ? 2.2 : 1.6, l ? 2.2 : 1.6);
      ctx.fillStyle = _fogPat; ctx.fillRect(0, 0, (W + 512) / 1.6, (H + 512) / 1.6); ctx.restore();
    }
    const g = ctx.createLinearGradient(0, H * .55, 0, H);
    g.addColorStop(0, 'rgba(150,165,200,0)'); g.addColorStop(1, `rgba(150,165,200,${.09 * Z.fog})`);
    ctx.fillStyle = g; ctx.fillRect(0, H * .55, W, H * .45);
  }
  drawMotes(Z, t);
}

const MOTES = [];
function drawMotes(Z, t) {
  const n = [0, 24, 52][VIS.q];
  while (MOTES.length < n) MOTES.push({ x: Math.random() * W, y: Math.random() * H, p: Math.random() * 9, s: .5 + Math.random() });
  MOTES.length = Math.min(MOTES.length, n);
  const C = { firefly: ['#dcff70', 1.1], spore: ['#8affcc', .9], wisp: ['#b8d0ff', 1.25], ember: ['#ff8a2a', 1.1] }[Z.mote] || ['#dcff70', 1];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const m of MOTES) {
    const rise = Z.mote === 'ember' ? 32 : 7;
    m.x += Math.sin(t * .75 + m.p) * .35 * m.s; m.y -= rise * m.s / 60;
    if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
    const sx = ((m.x - cam.x * .15 * m.s) % W + W) % W;
    const blink = Z.mote === 'firefly' ? Math.max(0, Math.sin(t * 2.1 * m.s + m.p)) : .75;
    if (blink < .05) continue;
    glow(ctx, C[0], sx, m.y, 8 * C[1] * m.s, .58 * blink);
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = blink * .9;
    ctx.beginPath(); ctx.arc(sx, m.y, 1.3 * m.s, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}