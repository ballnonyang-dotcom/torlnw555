// ===== Phase 3 + 4 · ตัวละคร มอนสเตอร์ และเอฟเฟกต์การต่อสู้ =====
// ระบบอนุภาคแบบพูล (จำกัดจำนวนตามระดับคุณภาพ) · วงเวทใต้เท้า · ตัวเลขดาเมจแบบเด้ง · คลื่นกระแทก

const VFX = { parts: [], pool: [], cap: [160, 380, 700] };
function vpart(o) {
  const P = VFX.parts; if (P.length >= VFX.cap[VIS.q]) return null;
  const p = VFX.pool.pop() || {}; p.x = o.x; p.y = o.y; p.vx = o.vx || 0; p.vy = o.vy || 0; p.g = o.g || 0; p.drag = o.drag || 0; p.t = 0; p.life = o.life || .5;
  p.s = o.s || 2; p.c = o.c || '#fff'; p.k = o.k || 'glow'; p.floor = o.floor; p.spin = o.spin || 0; P.push(p); return p;
}
VFX.burst = (x, y, c, n, o = {}) => { // ประกายพุ่งออก + เศษพิกเซลตกพื้น
  const k = [.4, .7, 1][VIS.q]; n = Math.max(2, Math.round(n * k));
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * (o.speed || 220);
    vpart({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - 40, g: 260, drag: 2.2, life: .25 + Math.random() * .4, s: 1.5 + Math.random() * 2, c }); }
  if (VIS.q >= 1) for (let i = 0; i < n * .5; i++) { const a = -Math.random() * 3.14, s = 50 + Math.random() * 120;
    vpart({ k: 'debris', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 520, drag: .5, life: .6 + Math.random() * .5, s: 2 + (Math.random() * 2 | 0), c: shadeHex(c, -.35), floor: y + 14 + Math.random() * 14 }); }
};
VFX.hit = (x, y, c, n) => { vpart({ k: 'flash', x, y, life: .12, s: 26, c }); VFX.burst(x, y, c, n || 6, { speed: 160 }); };
VFX.explode = (x, y, c, r) => { // แสงวาบ + คลื่นกระแทก + ควัน + ประกาย
  vpart({ k: 'flash', x, y, life: .2, s: r * 1.3, c }); vpart({ k: 'ring', x, y, life: .45, s: r, c }); if (VIS.q >= 1) vpart({ k: 'ring', x, y, life: .3, s: r * .6, c: '#ffffff' });
  VFX.burst(x, y - 6, c, 14 + r / 8, { speed: 200 + r });
  if (VIS.q >= 1) for (let i = 0; i < 6 + r / 20; i++) { const a = Math.random() * 6.28, d = Math.random() * r * .5;
    vpart({ k: 'smoke', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .5, vx: Math.cos(a) * 20, vy: -20 - Math.random() * 30, drag: 1, life: .8 + Math.random() * .6, s: 14 + Math.random() * 16, c: '#141018' }); }
};
VFX.soul = (x, y, c) => { for (let i = 0; i < [2, 4, 7][VIS.q]; i++) vpart({ k: 'glow', x: x + (Math.random() - .5) * 20, y: y - Math.random() * 20, vx: (Math.random() - .5) * 20, vy: -40 - Math.random() * 50, drag: .6, life: .8 + Math.random() * .6, s: 6 + Math.random() * 5, c: c || '#b48cff' });
  if (VIS.q >= 1) for (let i = 0; i < 5; i++) vpart({ k: 'smoke', x: x + (Math.random() - .5) * 26, y: y + 4, vx: (Math.random() - .5) * 30, vy: -10 - Math.random() * 20, drag: 1, life: .7 + Math.random() * .4, s: 10 + Math.random() * 10, c: '#0c0a10' }); };
VFX.dust = (x, y) => { if (VIS.q < 1) return; vpart({ k: 'smoke', x: x + (Math.random() - .5) * 10, y: y - 2, vx: (Math.random() - .5) * 26, vy: -8 - Math.random() * 10, drag: 2, life: .45, s: 5 + Math.random() * 4, c: '#6a6050' }); };
function tickVFX(dt) {
  const P = VFX.parts;
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P[i] = P[P.length - 1]; P.pop(); VFX.pool.push(p); continue; }
    const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.floor != null && p.y > p.floor) { p.y = p.floor; p.vy *= -.35; p.vx *= .6; } }
  // หางกระสุน
  if (VIS.q >= 1) for (const b of G.proj) { const c = EL_COLOR[b.el] || '#c8f'; vpart({ k: 'glow', x: b.x - b.vx * .012, y: b.y - b.vy * .012, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, drag: 3, life: .28, s: (b.r || 8) * .7, c });
    if (VIS.q >= 2 && Math.random() < .5) vpart({ k: 'spark', x: b.x, y: b.y, vx: -b.vx * .15 + (Math.random() - .5) * 60, vy: -b.vy * .15 + (Math.random() - .5) * 60, drag: 3, life: .3, s: 1.5, c }); }
  // ฝุ่นตอนเดิน
  const p = G.p; if (p.moving && !p.dead) { p._dust = (p._dust || 0) - dt; if (p._dust <= 0) { p._dust = .12; VFX.dust(p.x, p.y); } }
}
function drawVFX(add) {
  const c = ctx; c.save();
  for (const p of VFX.parts) { const isAdd = p.k !== 'smoke' && p.k !== 'debris'; if (isAdd !== add) continue;
    const k = p.t / p.life, x = p.x - cam.x, y = p.y - cam.y; if (x < -80 || y < -80 || x > W + 80 || y > H + 80) continue;
    switch (p.k) {
      case 'spark': { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = p.s; c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.vx * .035, y - p.vy * .035); c.stroke(); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, 2, 2); break; }
      case 'glow': glow(c, p.c, x, y, p.s * (1 - k * .5), (1 - k) * .9); c.globalAlpha = 1 - k; c.fillStyle = '#fff'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); break;
      case 'flash': glow(c, p.c, x, y, p.s * (1 + k), (1 - k) * 1.2); glow(c, '#ffffff', x, y, p.s * .5, (1 - k) * .8); break;
      case 'ring': { const r = p.s * (.25 + k * .9); c.globalAlpha = (1 - k) * .9; c.strokeStyle = p.c; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.ellipse(x, y, r, r * .45, 0, 0, 7); c.stroke(); c.globalAlpha = (1 - k) * .4; c.lineWidth = 14 * (1 - k); c.stroke(); break; }
      case 'smoke': c.globalAlpha = (1 - k) * .45; c.fillStyle = p.c; c.beginPath(); c.arc(x, y, p.s * (.6 + k * .8), 0, 7); c.fill(); break;
      case 'debris': c.globalAlpha = Math.min(1, (1 - k) * 2); c.fillStyle = p.c; c.fillRect(Math.round(x), Math.round(y), p.s, p.s); break;
    } }
  c.restore();
}

// ---------- วงเวทใต้เท้า (อบเป็นภาพต่อสี) ----------
const _circ = new Map();
function runeCircle(col) {
  let c = _circ.get(col); if (c) return c; c = mkCanvas(256, 256); const g = c.getContext('2d'); g.translate(128, 128); g.strokeStyle = col; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 10;
  g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 60, 0, 7); g.stroke();
  for (let i = 0; i < 2; i++) { g.beginPath(); for (let k = 0; k < 3; k++) { const a = i * Math.PI / 3 + k * Math.PI * 2 / 3 - Math.PI / 2; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 104, Math.sin(a) * 104); } g.closePath(); g.stroke(); }
  g.font = 'bold 13px serif'; g.textAlign = 'center'; const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒ';
  for (let i = 0; i < 18; i++) { g.save(); g.rotate(i * Math.PI / 9); g.fillText(runes[i], 0, -108); g.restore(); }
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(Math.cos(a) * 60, Math.sin(a) * 60, 6, 0, 7); g.fill(); }
  _circ.set(col, c); return c;
}
function drawRuneCircle(x, y, r, col, a, rot) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(1, .42); ctx.rotate(rot); ctx.drawImage(runeCircle(col), -r, -r, r * 2, r * 2); ctx.restore();
  glow(ctx, col, x, y, r * .9, a * .35);
}

// ---------- ตัวเลขดาเมจ ----------
function drawDamageNumbers() {
  for (const t of G.texts) { const age = 1 - t.life, x = t.x - cam.x, y = t.y - cam.y, num = /^[-+]?[\d,.]+[kKmM]?$/.test(t.t);
    const pop = age < .1 ? 1.8 - age / .1 * .8 : 1, sz = (t.big ? 26 : num ? 18 : 15) * pop, a = Math.min(1, t.life * 3);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(Math.round(x + (t.big ? Math.sin(age * 60) * (1 - age) * 3 : 0)), Math.round(y)); ctx.textAlign = 'center';
    ctx.font = `${num ? 800 : 600} ${sz.toFixed(1)}px "Cinzel", Pridi, serif`; const txt = t.big && num ? t.t + '!' : t.t;
    if (t.big) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ff9a2a', 0, -sz * .35, sz * 1.6, .5 * a); ctx.globalCompositeOperation = 'source-over'; }
    ctx.lineJoin = 'round'; ctx.lineWidth = t.big ? 5 : 4; ctx.strokeStyle = 'rgba(10,4,6,.92)'; ctx.strokeText(txt, 0, 0);
    const gr = ctx.createLinearGradient(0, -sz, 0, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, t.c); gr.addColorStop(1, shadeHex(t.c.length === 7 ? t.c : '#ffffff', -.35)); ctx.fillStyle = gr; ctx.fillText(txt, 0, 0);
    ctx.restore(); }
}

// ---------- G.fx แบบเดิม (เครื่องหมายเตือน ระเบิด วงแหวน ฟันดาบ) วาดใหม่ ----------
function drawGameFx() {
  for (const f of G.fx) { const x = f.x - cam.x, y = f.y - cam.y, k = f.t / f.life;
    if (f.k === 'mark') { // วงเตือนก่อนสกิลลง: วงในขยายจนถึงขอบ = จังหวะที่โดน
      ctx.save(); ctx.fillStyle = f.c; ctx.globalAlpha = .1 + k * .14; ctx.beginPath(); ctx.ellipse(x, y, f.r, f.r * .45, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = .55 + k * .4; ctx.strokeStyle = f.c; ctx.lineWidth = 2; ctx.setLineDash([10, 7]); ctx.lineDashOffset = -G.t * 40; ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = .7; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, f.r * k, f.r * .45 * k, 0, 0, 7); ctx.stroke(); ctx.restore();
      if (VIS.q >= 1) drawRuneCircle(x, y, f.r * .95, f.c, .25 + k * .3, G.t * 1.5);
    } else if (f.k === 'boom') { if (!f._v) { f._v = 1; VFX.explode(f.x, f.y, f.c, f.r); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, f.c, x, y, f.r * (1 + k * .4), (1 - k) * .9); ctx.restore();
    } else if (f.k === 'ring') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 20 + k * 60, 8 + k * 26, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = (1 - k) * .35; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
    } else if (f.k === 'slash') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.c; ctx.lineCap = 'round';
      for (const [w, a] of [[12, .3], [5, 1], [2, 1]]) { ctx.globalAlpha = (1 - k) * a; ctx.lineWidth = w; if (w === 2) ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 46, f.a - 1.1 + k, f.a + 1.1 - k * .5); ctx.stroke(); } ctx.restore();
    } else if (f.k === 'spark') { ctx.fillStyle = f.c; ctx.globalAlpha = 1 - k; ctx.fillRect(x - 2, y - 2, 4, 4); ctx.globalAlpha = 1; } }
}
function drawProjectiles() {
  for (const b of G.proj) { const x = b.x - cam.x, y = b.y - cam.y, c = EL_COLOR[b.el] || '#c8f';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, c, x, y, (b.r || 8) * 3.2, .55); ctx.restore();
    if (drawProjSheet(b)) continue;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, c, x, y, (b.r || 8) * 1.4, 1); glow(ctx, '#ffffff', x, y, (b.r || 8) * .6, .9); ctx.restore(); }
}
