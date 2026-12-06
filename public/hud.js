// ===== Phase 5 · HUD กรอบดำ-ทอง =====
// กรอบ/ลวดลายทุกชิ้นอบเป็นภาพแคชตามขนาด · ส่วนที่ขยับ (ของเหลวในลูกแก้ว คูลดาวน์ แถบเลือด) วาดสดทุกเฟรม
const HUD = { slot: [], mmZoom: 1, mmZooms: [1, 2.2, 4.5], lastPos: null, dirA: -Math.PI / 2 };
const GOLD = ['#fff0b0', '#e8c25a', '#b8862a', '#6a4a18', '#2a1a08'];

// ---------- กรอบทองแบบอบแคช ----------
const _frames = new Map();
function cached(key, w, h, paint) { let c = _frames.get(key); if (c) return c; c = mkCanvas(w, h); paint(c.getContext('2d'), w, h); _frames.set(key, c); return c; }
function goldBorder(g, x, y, w, h, t) { // ขอบทองนูน: สว่างซ้ายบน มืดขวาล่าง
  g.fillStyle = '#050302'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
  const gr = g.createLinearGradient(x, y, x + w * .3, y + h); gr.addColorStop(0, GOLD[1]); gr.addColorStop(.5, GOLD[2]); gr.addColorStop(1, GOLD[3]);
  g.fillStyle = gr; g.fillRect(x, y, w, t); g.fillRect(x, y, t, h); g.fillRect(x, y + h - t, w, t); g.fillRect(x + w - t, y, t, h);
  g.fillStyle = 'rgba(255,240,180,.55)'; g.fillRect(x, y, w, 1); g.fillRect(x, y, 1, h); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x + t, y + t, w - t * 2, 1); g.fillRect(x + t, y + t, 1, h - t * 2);
}
function gem(g, x, y, r, col) { g.fillStyle = GOLD[3]; g.beginPath(); g.moveTo(x, y - r - 2); g.lineTo(x + r + 2, y); g.lineTo(x, y + r + 2); g.lineTo(x - r - 2, y); g.fill();
  const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, shadeHex(col, .5)); gr.addColorStop(1, shadeHex(col, -.5)); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 1, y - r * .5, 2, 2); }
function panelFrame(w, h, o = {}) { // แผงดำ + ขอบทอง + มุมลวดลาย
  return cached('pf' + w + 'x' + h + (o.gem || '') + (o.a || ''), w, h, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, `rgba(30,24,20,${o.a || .92})`); bg.addColorStop(1, `rgba(10,8,8,${o.a || .92})`); g.fillStyle = bg; g.fillRect(3, 3, w - 6, h - 6);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.015)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    goldBorder(g, 1, 1, w - 2, h - 2, 2); g.strokeStyle = 'rgba(184,134,42,.35)'; g.strokeRect(5.5, 5.5, w - 11, h - 11);
    for (const [cx, cy] of [[4, 4], [w - 4, 4], [4, h - 4], [w - 4, h - 4]]) { g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(cx, cy - 5); g.lineTo(cx + 5, cy); g.lineTo(cx, cy + 5); g.lineTo(cx - 5, cy); g.fill(); g.fillStyle = GOLD[0]; g.fillRect(cx - 1, cy - 1, 2, 2); }
    if (o.gem) gem(g, w / 2, 3, 4, o.gem);
  });
}
function slotFrame(s, accent) { return cached('sl' + s + (accent || ''), s + 8, s + 8, (g) => {
  g.fillStyle = '#060404'; g.fillRect(0, 0, s + 8, s + 8); goldBorder(g, 1, 1, s + 6, s + 6, 2);
  const ig = g.createRadialGradient(s / 2 + 4, s / 2 + 4, s * .2, s / 2 + 4, s / 2 + 4, s * .75); ig.addColorStop(0, '#1e1814'); ig.addColorStop(1, '#080606'); g.fillStyle = ig; g.fillRect(4, 4, s, s);
  if (accent) { g.strokeStyle = accent; g.strokeRect(4.5, 4.5, s - 1, s - 1); } }); }

// ---------- แถบเลือด/มานาแบบมีมิติ ----------
function glossBar(x, y, w, h, k, pal, lagK) {
  ctx.fillStyle = '#060303'; ctx.fillRect(x, y, w, h);
  if (lagK != null && lagK > k) { ctx.fillStyle = 'rgba(255,235,200,.55)'; ctx.fillRect(x, y, w * lagK, h); }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, pal[2]); g.addColorStop(.45, pal[1]); g.addColorStop(1, pal[0]); ctx.fillStyle = g; ctx.fillRect(x, y, w * k, h);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x, y + 1, w * k, Math.max(1, h * .28)); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + h - 2, w * k, 2);
  if (k > 0 && k < 1) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x + w * k - 1, y, 2, h); }
}
function barFrame(w, h) { return cached('bf' + w + 'x' + h, w + 8, h + 8, (g) => { goldBorder(g, 1, 1, w + 6, h + 6, 2); g.clearRect(4, 4, w, h); }); }

// ---------- ลูกแก้ว HP/MP แบบ 3 มิติ ----------
function orbFrame(r, side) { return cached('of' + r + side, r * 2 + 110, r * 2 + 70, (g, w, h) => {
  const cx = w / 2, cy = h / 2 + 6; g.translate(cx, cy);
  // ปีกค้างคาว/มังกรด้านนอก
  const dir = side === 'L' ? -1 : 1;
  for (let i = 0; i < 4; i++) { const a0 = -1.9 + i * .32; g.fillStyle = i % 2 ? '#3a0c10' : '#4a1216'; g.beginPath(); g.moveTo(dir * (r + 6) * Math.cos(a0 + .3), (r + 6) * Math.sin(a0 + .3) * .9 - 6);
    g.quadraticCurveTo(dir * (r + 40 + i * 4), -r * .9 + i * 18, dir * (r + 46 - i * 3), -r * .35 + i * 22); g.lineTo(dir * (r + 8), r * .1 + i * 10); g.fill();
    g.strokeStyle = GOLD[3]; g.lineWidth = 1.5; g.stroke(); }
  // ฐานมืด + หนามทอง
  g.fillStyle = '#0a0705'; g.beginPath(); g.arc(0, 0, r + 15, 0, 7); g.fill();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .2, L = i % 2 ? r + 22 : r + 30; const gr = g.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); gr.addColorStop(.7, GOLD[2]); gr.addColorStop(1, GOLD[3]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(Math.cos(a - .1) * (r + 12), Math.sin(a - .1) * (r + 12)); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + .1) * (r + 12), Math.sin(a + .1) * (r + 12)); g.fill(); }
  // วงแหวนทองนูน
  const rg = g.createLinearGradient(-r, -r, r, r); rg.addColorStop(0, GOLD[0]); rg.addColorStop(.3, GOLD[1]); rg.addColorStop(.7, GOLD[2]); rg.addColorStop(1, GOLD[4]);
  g.strokeStyle = rg; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r + 6, 0, 7); g.stroke(); g.strokeStyle = '#050302'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 1.5, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r + 10.5, 0, 7); g.stroke();
  for (let i = 0; i < 4; i++) gem(g, Math.cos(i * Math.PI / 2 - Math.PI / 2) * (r + 6), Math.sin(i * Math.PI / 2 - Math.PI / 2) * (r + 6), 4, side === 'L' ? '#ff3a3a' : '#4a7aff');
}); }
function orbGlass(r) { return cached('og' + r, r * 2, r * 2, (g) => { g.translate(r, r);
  const sh = g.createRadialGradient(0, 0, r * .55, 0, 0, r); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  const hl = g.createRadialGradient(-r * .3, -r * .45, 0, -r * .3, -r * .45, r * .6); hl.addColorStop(0, 'rgba(255,255,255,.65)'); hl.addColorStop(.5, 'rgba(255,255,255,.12)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.ellipse(-r * .22, -r * .42, r * .58, r * .4, -.4, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * .36, -r * .52, r * .1, r * .06, -.5, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * .88, .5, 2.2); g.stroke(); }); }
function drawOrb(cx, cy, r, frac, pal, side, txt, warn) {
  const F = orbFrame(r, side); ctx.drawImage(F, cx - F.width / 2, cy - F.height / 2 - 6);
  if (warn) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ff2020', cx, cy, r * 1.7, .35 + Math.sin(G.t * 6) * .2); ctx.globalCompositeOperation = 'source-over'; }
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#050308'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const top = cy + r - frac * r * 2, t = G.t;
  const lg = ctx.createRadialGradient(cx - r * .3, cy - r * .1, r * .1, cx, cy + r * .2, r * 1.15); lg.addColorStop(0, pal[2]); lg.addColorStop(.55, pal[1]); lg.addColorStop(1, pal[0]); ctx.fillStyle = lg;
  ctx.beginPath(); ctx.moveTo(cx - r, top); for (let x = -r; x <= r; x += 4) ctx.lineTo(cx + x, top + Math.sin(x * .07 + t * 2.6) * 2.5 + Math.sin(x * .13 - t * 1.7) * 1.5); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r); ctx.fill();
  // ผิวของเหลว + วนภายใน + ฟอง
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -r; x <= r; x += 4) ctx[x === -r ? 'moveTo' : 'lineTo'](cx + x, top + Math.sin(x * .07 + t * 2.6) * 2.5 + Math.sin(x * .13 - t * 1.7) * 1.5); ctx.stroke();
  if (VIS.q >= 1) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(pal[2], .18); ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy + r * .3, r * (.3 + i * .22), t * (.6 + i * .3) + i, t * (.6 + i * .3) + i + 1.6); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 6; i++) { const by = cy + r - ((t * 18 + i * 23) % (frac * r * 2 + 1)); ctx.beginPath(); ctx.arc(cx - r * .55 + i * r * .22, by, 1.5 + (i % 2), 0, 7); ctx.fill(); }
  ctx.restore(); ctx.drawImage(orbGlass(r), cx - r, cy - r);
  label(txt, cx, cy + 6, '#fff4e0', 'bold 14px "Cinzel", Pridi, serif');
}

// ---------- เฮดเดอร์ผู้เล่น (มุมซ้ายบน แบบภาพอ้างอิง) ----------
function portraitFrame() { return cached('portrait', 96, 104, (g) => { g.translate(48, 46);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, L = i % 3 === 0 ? 48 : 42; g.fillStyle = i % 3 === 0 ? GOLD[2] : GOLD[3]; g.beginPath(); g.moveTo(Math.cos(a - .14) * 36, Math.sin(a - .14) * 36); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + .14) * 36, Math.sin(a + .14) * 36); g.fill(); }
  const rg = g.createLinearGradient(-36, -36, 36, 36); rg.addColorStop(0, GOLD[0]); rg.addColorStop(.4, GOLD[1]); rg.addColorStop(1, GOLD[3]); g.strokeStyle = rg; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke();
  g.strokeStyle = '#050302'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 33, 0, 7); g.stroke();
  // ธงห้อยใต้กรอบ
  g.fillStyle = '#2a0e30'; g.beginPath(); g.moveTo(-11, 34); g.lineTo(11, 34); g.lineTo(11, 54); g.lineTo(0, 48); g.lineTo(-11, 54); g.fill(); g.strokeStyle = GOLD[2]; g.lineWidth = 1.5; g.stroke(); gem(g, 0, 42, 3, '#b46bff'); }); }
function drawPlayerPlate(p) {
  const cx = 52, cy = 50, im = SPR.hero[p.look] || SPR.hero.novice;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 33, 0, 7); ctx.clip(); const bg = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy, 36); bg.addColorStop(0, '#3a2a4a'); bg.addColorStop(1, '#0a0610'); ctx.fillStyle = bg; ctx.fillRect(cx - 36, cy - 36, 72, 72);
  if (ready(im)) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 4, 0, 28, 30, cx - 42, cy - 40, 84, 90); } ctx.restore();
  const F = portraitFrame(); ctx.drawImage(F, cx - 48, cy - 46);
  // ป้ายเลเวล + ชื่อ
  const P = panelFrame(250, 62, { a: .82 }); ctx.drawImage(P, 92, 14); ctx.textAlign = 'left';
  ctx.font = '600 15px "Cinzel", Pridi, serif'; ctx.fillStyle = GOLD[1]; ctx.fillText('Lv. ' + p.lv, 104, 33); const lw = ctx.measureText('Lv. ' + p.lv).width;
  ctx.font = '13px Pridi, serif'; ctx.fillStyle = '#e8dcc0'; ctx.fillText(p.name, 112 + lw, 33);
  const hpK = clamp(p.hp / ST.maxHp, 0, 1), mpK = clamp(p.mp / ST.maxMp, 0, 1); HUD.hpLag = HUD.hpLag == null ? hpK : Math.max(hpK, HUD.hpLag - .5 / 60);
  glossBar(104, 40, 226, 12, hpK, VIS.PAL.hp, HUD.hpLag); glossBar(104, 56, 226, 9, mpK, VIS.PAL.mp);
  ctx.drawImage(barFrame(226, 12), 100, 36); ctx.drawImage(barFrame(226, 9), 100, 52);
  label(fmt(Math.max(0, p.hp)) + ' / ' + fmt(ST.maxHp), 217, 50, '#fff', 'bold 11px Pridi, serif'); label(fmt(p.mp) + ' / ' + fmt(ST.maxMp), 217, 64, '#dfe8ff', '10px Pridi, serif');
  ctx.textAlign = 'left'; ctx.font = '11px Pridi, serif'; ctx.fillStyle = '#9a8a6a'; ctx.fillText('ออนไลน์ ' + (G.others.size + 1) + ' คน', 100, 92);
}

// ---------- HUD หลัก ----------
function drawHUD() {
  const p = G.p; HUD_R = []; const y0 = H - HUD_H;
  drawPlayerPlate(p);
  // แผงล่าง
  const pw = W - 320, px0 = (W - pw) / 2, py0 = H - 100; ctx.drawImage(panelFrame(pw, 100, { gem: '#e8c25a' }), px0, py0);
  // EXP
  const xk = p.lv >= MAX_LV ? 1 : p.xp / xpNeed(p.lv), ex = px0 + 24, ew = pw - 48, ey = py0 + 12;
  glossBar(ex, ey, ew, 9, clamp(xk, 0, 1), VIS.PAL.xp); ctx.drawImage(barFrame(ew, 9), ex - 4, ey - 4);
  for (let i = 1; i < 10; i++) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(ex + ew * i / 10, ey, 1, 9); }
  ctx.textAlign = 'left'; ctx.font = '11px Pridi, serif'; label(p.lv >= MAX_LV ? 'เลเวลสูงสุด 50' : 'EXP ' + fmt(p.xp) + ' / ' + fmt(xpNeed(p.lv)) + '  (' + (xk * 100).toFixed(1) + '%)', W / 2, ey - 6, '#f0dca0', '11px Pridi, serif');
  // ทอง / เศษวิญญาณ / อาชีพ
  ctx.textAlign = 'left'; const ix = px0 + 22, iy = py0 + 38;
  drawItemSheet(ctx, { kind: 'gold' }, ix + 8, iy + 6, 20); ctx.font = '13px Pridi, serif'; ctx.fillStyle = '#f2d24b'; ctx.fillText(fmt(p.gold), ix + 22, iy + 11);
  drawItemSheet(ctx, { kind: 'shard' }, ix + 8, iy + 28, 20); ctx.fillStyle = '#c8a8ff'; ctx.fillText(String(p.shards), ix + 22, iy + 33);
  ctx.font = '11px Pridi, serif'; ctx.fillStyle = '#9a8a6a'; ctx.fillText(clsLabel(p), ix, iy + 54);
  // ช่องสกิล 6 ช่อง
  const ss = 50, sy = py0 + 34, sx = px0 + 130;
  for (let i = 0; i < 6; i++) { const x = sx + i * (ss + 10), id = p.hotbar[i], sk = id && getSkill(id), st = HUD.slot[i] || (HUD.slot[i] = { cd: 0, flash: 0, press: 0 });
    const cd = id ? p.cds[id] || 0 : 0; if (cd > st.cd + .05) st.press = .18; if (st.cd > 0 && cd <= 0) st.flash = .35; st.cd = cd; st.press = Math.max(0, st.press - 1 / 60); st.flash = Math.max(0, st.flash - 1 / 60);
    const hov = MOUSE.x >= x && MOUSE.x <= x + ss && MOUSE.y >= sy && MOUSE.y <= sy + ss, sc = 1 - st.press * .5;
    ctx.save(); ctx.translate(x + ss / 2, sy + ss / 2); ctx.scale(sc, sc); ctx.translate(-ss / 2, -ss / 2);
    ctx.drawImage(slotFrame(ss), -4, -4);
    if (sk) { skillIcon(ctx, sk, 0, 0, ss);
      if (cd > 0) { const k = clamp(cd / sk.cd, 0, 1); ctx.fillStyle = 'rgba(0,0,0,.68)'; ctx.beginPath(); ctx.moveTo(ss / 2, ss / 2); ctx.arc(ss / 2, ss / 2, ss * .75, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ss, ss); ctx.clip(); ctx.beginPath(); ctx.moveTo(ss / 2, ss / 2); ctx.arc(ss / 2, ss / 2, ss * .75, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.restore();
        label(cd >= 10 ? cd.toFixed(0) : cd.toFixed(1), ss / 2, ss / 2 + 6, '#fff', 'bold 16px "Cinzel", Pridi, serif'); }
      if (p.mp < sk.mp) { ctx.fillStyle = 'rgba(20,40,140,.5)'; ctx.fillRect(0, 0, ss, ss); } if (!p.skills[id]) { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 0, ss, ss); } }
    if (st.flash > 0 || st.press > 0 || hov) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = st.flash > 0 ? `rgba(255,236,160,${st.flash * 2.5})` : hov ? 'rgba(255,220,140,.7)' : `rgba(255,255,255,${st.press * 4})`; ctx.lineWidth = 2; ctx.strokeRect(-1, -1, ss + 2, ss + 2); if (st.press > 0 && sk) glow(ctx, EL_COLOR[sk.el] || '#fff', ss / 2, ss / 2, ss, st.press * 3); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = '#0a0604'; ctx.fillRect(-3, -3, 15, 15); ctx.strokeStyle = GOLD[2]; ctx.lineWidth = 1; ctx.strokeRect(-2.5, -2.5, 14, 14); ctx.font = 'bold 11px "Cinzel", Pridi'; ctx.fillStyle = GOLD[0]; ctx.textAlign = 'center'; ctx.fillText(i + 1, 4.5, 8.5);
    ctx.restore(); HUD_R.push({ x, y: sy, w: ss, h: ss, k: 'skill', i }); }
  // ปุ่มออโต้
  const ax = sx + 6 * (ss + 10) + 10; ctx.drawImage(slotFrame(ss, p.auto.on ? '#ffd86a' : null), ax - 4, sy - 4);
  ctx.save(); ctx.translate(ax + ss / 2, sy + ss / 2 - 5); ctx.rotate(p.auto.on ? G.t * 2 : 0); ctx.strokeStyle = p.auto.on ? '#ffd86a' : '#a08a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 12, .3, 2.8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 12, 3.44, 5.94); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle; for (const a of [2.8, 5.94]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12 - 4, Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 12 + 4, Math.sin(a) * 12); ctx.lineTo(Math.cos(a + .5) * 12, Math.sin(a + .5) * 12); ctx.fill(); } ctx.restore();
  label(p.auto.on ? 'ออโต้' : 'T', ax + ss / 2, sy + ss - 4, p.auto.on ? '#ffe9a0' : '#c8b890', '10px Pridi, serif');
  if (p.auto.on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffc84a', ax + ss / 2, sy + ss / 2, 40, .25 + Math.sin(G.t * 5) * .12); ctx.globalCompositeOperation = 'source-over'; }
  HUD_R.push({ x: ax, y: sy, w: ss, h: ss, k: 'auto' });
  // เข็มขัดยา Q E R F (ใช้ไอคอนจาก items.png)
  const belt = [p.potSlot[0], p.potSlot[1], 'rv1', 'herb'], keys = ['Q', 'E', 'R', 'F'], bx = ax + ss + 22;
  for (let i = 0; i < 4; i++) { const x = bx + i * (ss + 8), id = belt[i]; ctx.drawImage(slotFrame(ss), x - 4, sy - 4); let n = 0;
    if (id === 'herb') { n = countItem(p, 'mat', 'herb_red'); if (!drawItemSheet(ctx, { kind: 'mat', id: 'herb_red' }, x + ss / 2, sy + ss / 2, 42)) { ctx.fillStyle = '#c4303a'; ctx.beginPath(); ctx.arc(x + 20, sy + 22, 6, 0, 7); ctx.fill(); } }
    else { const P0 = POTIONS.find(q => q.id === id); n = POTIONS.filter(q => (P0.hp ? q.hp : P0.mp ? q.mp : q.hpP)).reduce((a, q) => a + countItem(p, 'potion', q.id), 0);
      if (!drawItemSheet(ctx, { kind: 'potion', id }, x + ss / 2, sy + ss / 2, 44)) { ctx.fillStyle = P0.color; ctx.beginPath(); ctx.arc(x + ss / 2, sy + ss / 2, 12, 0, 7); ctx.fill(); } }
    if (!n) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, sy, ss, ss); }
    ctx.textAlign = 'right'; ctx.font = 'bold 12px Pridi, serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(String(n), x + ss - 3, sy + ss - 4); ctx.fillStyle = n ? '#fff' : '#a05050'; ctx.fillText(String(n), x + ss - 3, sy + ss - 4);
    ctx.fillStyle = '#0a0604'; ctx.fillRect(x - 3, sy - 3, 15, 15); ctx.strokeStyle = GOLD[2]; ctx.lineWidth = 1; ctx.strokeRect(x - 2.5, sy - 2.5, 14, 14); ctx.textAlign = 'center'; ctx.font = 'bold 11px "Cinzel", Pridi'; ctx.fillStyle = GOLD[0]; ctx.fillText(keys[i], x + 4.5, sy + 8.5);
    HUD_R.push({ x, y: sy, w: ss, h: ss, k: 'belt', i }); }
  // ลูกแก้ว
  const hpK = clamp(p.hp / ST.maxHp, 0, 1);
  drawOrb(92, H - 84, 52, hpK, VIS.PAL.hp, 'L', fmt(Math.max(0, p.hp)) + '/' + fmt(ST.maxHp), hpK < .3 && !p.dead);
  drawOrb(W - 92, H - 84, 52, clamp(p.mp / ST.maxMp, 0, 1), VIS.PAL.mp, 'R', fmt(p.mp) + '/' + fmt(ST.maxMp));
  // แต้มที่ยังไม่ใช้
  if (p.statPts || p.skillPts) { const t = (p.statPts ? 'แต้มสเตตัส ' + p.statPts + ' (C)  ' : '') + (p.skillPts ? 'แต้มสกิล ' + p.skillPts + ' (K)' : ''); ctx.font = '12px Pridi'; const w = ctx.measureText(t).width + 26, bx2 = px0 + 20, by2 = py0 - 26;
    ctx.drawImage(panelFrame(Math.ceil(w), 22, { a: .9 }), bx2, by2); ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffd84a', bx2 + 10, by2 + 11, 14, .5 + Math.sin(G.t * 4) * .3); ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd84a'; ctx.fillText(t, bx2 + 18, by2 + 15); HUD_R.push({ x: bx2, y: by2, w, h: 22, k: 'pts' }); }
  // บัฟ
  p.buffs.forEach((b, i) => { const x = 100 + i * 112, y = 100; ctx.drawImage(panelFrame(106, 22, { a: .8 }), x, y); ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffe07a', x + 12, y + 11, 10, .6); ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'left'; ctx.font = '11px Pridi'; ctx.fillStyle = '#ffe9a0'; ctx.fillText(b.name.slice(0, 9) + ' ' + b.t.toFixed(0) + 'ว', x + 22, y + 15); });
  // ข้อความระบบ
  ctx.textAlign = 'left'; G.msg.forEach((m, i) => { ctx.globalAlpha = Math.min(1, m.life); ctx.font = '14px Pridi'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(m.t, 20, 236 + i * 20); ctx.fillStyle = m.c; ctx.fillText(m.t, 20, 236 + i * 20); }); ctx.globalAlpha = 1;
  if (p.auto.on && G.autoState) { ctx.drawImage(panelFrame(320, 24, { a: .8 }), W / 2 - 160, py0 - 34); label('⟳ ' + G.autoState, W / 2, py0 - 17, '#ffd88a', '13px Pridi'); }
  drawPartyHud(); drawMinimap(); drawQuestTracker();
}

// ---------- มินิแมพ (กรอบทอง เข็มทิศ ซูม สัญลักษณ์) ----------
let _mmBase = null;
function minimapBase() {
  if (_mmBase) return _mmBase; const c = mkCanvas(MW, MH), g = c.getContext('2d'), id = g.createImageData(MW, MH), d = id.data;
  for (let i = 0; i < MW * MH; i++) { const w = MAP.wat[i]; let col;
    if (w === 2) col = [6, 5, 10]; else if (w === 1) col = MAP.g[i] === 'swamp' ? [30, 60, 44] : [26, 64, 110]; else if (w === 3) col = [200, 70, 20]; else if (MAP.road[i]) col = [150, 126, 90];
    else { col = hexRgb((GX[MAP.g[i]] || GX.void).base[2]).map(v => Math.min(255, v * 1.5 + 8)); }
    const n = (hash2(i, 7) - .5) * 10; d[i * 4] = col[0] + n; d[i * 4 + 1] = col[1] + n; d[i * 4 + 2] = col[2] + n; d[i * 4 + 3] = 255; }
  g.putImageData(id, 0, 0);
  for (const dc of MAP.deco) if (dc.k === 'tree' || dc.k === 'pine') { g.fillStyle = 'rgba(10,30,20,.8)'; g.fillRect(dc.x / TILE | 0, dc.y / TILE | 0, 1, 1); }
  return (_mmBase = c);
}
function mmFrame(s) { return cached('mm' + s, s + 28, s + 40, (g) => { goldBorder(g, 8, 14, s + 12, s + 12, 4); g.clearRect(14, 20, s, s);
  // เข็มทิศ N ด้านบน
  g.fillStyle = '#0a0705'; g.beginPath(); g.arc((s + 28) / 2, 14, 12, 0, 7); g.fill(); g.strokeStyle = GOLD[1]; g.lineWidth = 2; g.stroke(); g.font = 'bold 13px "Cinzel", serif'; g.textAlign = 'center'; g.fillStyle = GOLD[0]; g.fillText('N', (s + 28) / 2, 19);
  for (const [x, y] of [[8, 14], [s + 20, 14], [8, s + 26], [s + 20, s + 26]]) gem(g, x, y, 4, '#b46bff'); }); }
function drawSkull(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - s * .2, s * .55, 0, 7); ctx.fill(); ctx.fillRect(x - s * .3, y, s * .6, s * .4); ctx.fillStyle = '#000'; ctx.fillRect(x - s * .3, y - s * .3, s * .22, s * .22); ctx.fillRect(x + s * .08, y - s * .3, s * .22, s * .22); }
function drawMinimap() {
  const S = 180, fx = W - S - 26, fy = 6, mx = fx + 14, my = fy + 20, p = G.p, z = HUD.mmZooms[HUD.mmZoom];
  // ทิศทางผู้เล่นจากการเคลื่อนที่จริง
  if (HUD.lastPos) { const dx = p.x - HUD.lastPos.x, dy = p.y - HUD.lastPos.y; if (dx * dx + dy * dy > 1) HUD.dirA = Math.atan2(dy, dx); } HUD.lastPos = { x: p.x, y: p.y };
  const base = minimapBase(), sc = S / Math.max(MW, MH) * z, vw = S / sc, vh = S / sc; // ช่องต่อพิกเซล
  const ox = vw >= MW ? -(vw - MW) / 2 : clamp(p.x / TILE - vw / 2, 0, MW - vw), oy = vh >= MH ? -(vh - MH) / 2 : clamp(p.y / TILE - vh / 2, 0, MH - vh);
  const P2 = (wx, wy) => [mx + (wx / TILE - ox) * sc, my + (wy / TILE - oy) * sc];
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, S, S); ctx.clip(); ctx.fillStyle = '#05040a'; ctx.fillRect(mx, my, S, S); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, mx - ox * sc, my - oy * sc, MW * sc, MH * sc);
  const q = curQuest(); if (q) { const Z = ZONES[q.zone], [a, b] = P2(Z.x * TILE, Z.y * TILE); ctx.strokeStyle = '#ffd84a'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.strokeRect(a, b, Z.w * sc, Z.h * sc); ctx.setLineDash([]);
    const [qx, qy] = P2((Z.x + Z.w / 2) * TILE, (Z.y + Z.h / 2) * TILE); ctx.fillStyle = '#ffd84a'; ctx.font = 'bold 13px Pridi'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText('!', qx, qy + 5); ctx.fillText('!', qx, qy + 5); }
  for (const pt of PORTALS) { const [a, b] = P2(pt.x * TILE, pt.y * TILE); ctx.fillStyle = pt.color || '#9a5cff'; ctx.beginPath(); ctx.moveTo(a, b - 4); ctx.lineTo(a + 3, b); ctx.lineTo(a, b + 4); ctx.lineTo(a - 3, b); ctx.fill(); }
  for (const n of NPCS) { const [a, b] = P2(n.tx * TILE, n.ty * TILE); ctx.fillStyle = '#ffe08a'; ctx.fillRect(a - 1.5, b - 1.5, 3, 3); }
  if (z > 1) for (const m of G.mons) if (m.alive && !m.boss) { const [a, b] = P2(m.x, m.y); ctx.fillStyle = m.elite ? '#7aa8ff' : '#d03a2a'; ctx.fillRect(a - 1, b - 1, 2, 2); }
  for (const m of G.mons) if (m.alive && m.boss) { const [a, b] = P2(m.x, m.y); drawSkull(a, b, 7, '#ff5a4a'); }
  for (const [, o] of G.others) { const [a, b] = P2(o.x, o.y); ctx.fillStyle = o.party ? '#5aff8a' : '#5ab8ff'; ctx.beginPath(); ctx.arc(a, b, 2.5, 0, 7); ctx.fill(); }
  const [pa, pb] = P2(p.x, p.y); ctx.save(); ctx.translate(pa, pb); ctx.rotate(HUD.dirA + Math.PI / 2); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(0, 2.5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.drawImage(mmFrame(S), fx, fy);
  // ปุ่มซูม
  for (const [k, yy, t] of [['mm+', my + S - 50, '+'], ['mm-', my + S - 24, '−']]) { const bx = mx + S - 24; ctx.fillStyle = 'rgba(8,6,4,.85)'; ctx.fillRect(bx, yy, 20, 20); ctx.strokeStyle = GOLD[2]; ctx.lineWidth = 1; ctx.strokeRect(bx + .5, yy + .5, 19, 19); label(t, bx + 10, yy + 15, GOLD[0], 'bold 15px Pridi'); HUD_R.push({ x: bx, y: yy, w: 20, h: 20, k }); }
  // ชื่อโซน
  if (G.zone) { const t = G.zone.name + (G.zone.safe ? '' : '  ·  Lv ' + G.zone.lv[0] + '–' + G.zone.lv[1]); ctx.font = '13px "Cinzel", Pridi, serif'; const w = Math.min(S + 20, ctx.measureText(t).width + 24);
    ctx.drawImage(panelFrame(Math.ceil(w), 22, { a: .85 }), fx + (S + 28 - w) / 2, my + S + 8); label(t, fx + (S + 28) / 2, my + S + 24, '#e8d4a0', '13px "Cinzel", Pridi, serif'); }
}
function drawQuestTracker() {
  const q = curQuest(); if (!q) return; const w = 222, x = W - w - 14, y = 248, pr = G.p.quest, done = questDone();
  ctx.drawImage(panelFrame(w, 70, { a: .85 }), x, y);
  // ไอคอน ! สีทอง
  ctx.fillStyle = '#e8b020'; ctx.beginPath(); ctx.moveTo(x + 20, y + 10); ctx.lineTo(x + 31, y + 30); ctx.lineTo(x + 9, y + 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#2a1a04'; ctx.fillRect(x + 19, y + 16, 2, 8); ctx.fillRect(x + 19, y + 26, 2, 2);
  ctx.textAlign = 'left'; ctx.font = '13px Pridi'; ctx.fillStyle = '#ffd84a'; ctx.fillText(q.name.slice(0, 22), x + 38, y + 24);
  let cur = 0, need = 1, txt = '';
  if (q.type === 'kill' || q.type === 'herb') { cur = pr.prog; need = q.n; txt = (q.type === 'kill' ? MON[q.mob].name + ' ' : 'สมุนไพร ') + cur + ' / ' + need; }
  else if (q.type === 'collect') { cur = Math.min(q.n, countItem(G.p, 'mat', q.item)); need = q.n; txt = MATS[q.item].name + ' ' + cur + ' / ' + need; }
  else if (q.type === 'level') { cur = G.p.lv; need = q.n; txt = 'Lv ' + cur + ' / ' + need; } else { cur = done ? 1 : 0; txt = done ? 'สำเร็จ' : 'ยังไม่สำเร็จ'; }
  glossBar(x + 38, y + 33, w - 52, 6, clamp(cur / need, 0, 1), VIS.PAL.xp); ctx.strokeStyle = GOLD[3]; ctx.lineWidth = 1; ctx.strokeRect(x + 37.5, y + 32.5, w - 51, 7);
  ctx.font = '12px Pridi'; ctx.fillStyle = '#d8ccb0'; ctx.fillText(txt, x + 38, y + 53); ctx.fillStyle = done ? '#7aff7a' : '#8a7a5a'; ctx.textAlign = 'right'; ctx.fillText(done ? 'กลับไปส่งภารกิจ' : ZONES[q.zone].name.slice(0, 12), x + w - 12, y + 53);
}
// ---------- แถบเป้าหมาย/บอสด้านบน ----------
function drawBossBar(m) {
  const w = 380, x = W / 2 - w / 2 + 20, y = 18, k = clamp(Math.max(0, m.hp) / m.maxHp, 0, 1);
  if (HUD.tgt !== m) { HUD.tgt = m; HUD.tgtLag = k; } HUD.tgtLag = Math.max(k, HUD.tgtLag - .4 / 60);
  ctx.drawImage(panelFrame(w + 20, 34, { a: .9 }), x - 10, y - 8); glossBar(x, y, w, 18, k, ['#3a0306', m.boss ? '#b01018' : '#8a1414', m.boss ? '#ff4a3a' : '#e04a40'], HUD.tgtLag);
  // ตราหัวกะโหลก + เลเวล
  const ex = x - 34, ey = y + 9; ctx.fillStyle = '#0a0604'; ctx.beginPath(); ctx.arc(ex, ey, 22, 0, 7); ctx.fill(); ctx.strokeStyle = m.boss ? GOLD[1] : m.elite ? '#6a9aff' : GOLD[2]; ctx.lineWidth = 3; ctx.stroke();
  drawSkull(ex, ey - 2, 16, m.boss ? '#ffcf8a' : '#d8d0c0'); label('Lv' + m.lv, ex, ey + 18, '#ffe9a0', 'bold 10px Pridi');
  label(m.name + (m.boss ? '  ·  บอส' : m.elite ? '  ·  อีลีท' : ''), x + w / 2, y + 14, m.boss ? '#ffd08a' : m.elite ? '#a8c8ff' : '#f0e4c8', '14px "Cinzel", Pridi, serif');
}
