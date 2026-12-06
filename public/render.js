// ===== วาดโลก แสงเงา และลำดับชั้นภาพ (Upgraded 2D Dark Fantasy Renderer) =====
// ลำดับ: พื้น → น้ำเคลื่อนไหว → ของบนพื้น → วัตถุเรียงตาม y → ชั้นแสง → เอฟเฟกต์เรืองแสง → ละอองบรรยากาศ → หมอก/แสงจันทร์ → เกรดสี → ตัวเลข → HUD
let cv, ctx, light, lctx, cam = { x: 0, y: 0 }, MOUSE = { x: 0, y: 0, wx: 0, wy: 0 }, HUD_R = [];
const HUD_H = 118;
let _camF = { x: 0, y: 0, init: false };
let _ambCur = { r: 10, g: 12, b: 22, a: 0.55 };

function initRender() {
  cv = document.getElementById('cv');
  ctx = cv.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  light = document.createElement('canvas');
  light.width = Math.max(1, W / 2);
  light.height = Math.max(1, H / 2);
  lctx = light.getContext('2d');
}

// ช่วยวาดสี่เหลี่ยมขอบมนรองรับทุกเบราว์เซอร์
function rRect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function _hexRgb(hex) {
  if (!hex || hex[0] !== '#') return [12, 14, 24];
  const n = parseInt(hex.length === 4 ? hex.replace(/([^#])/g, '$1$1').slice(1) : hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ป้ายข้อความมีขอบและเงาตกกระทบ (คมชัด อ่านง่ายบนพื้นทุกสี)
function label(text, x, y, col, font, c) {
  c = c || ctx;
  c.save();
  c.font = font || '13px Pridi, serif';
  c.textAlign = 'center';
  c.lineJoin = 'round';
  c.lineWidth = 3.5;
  c.strokeStyle = 'rgba(4,3,8,.92)';
  c.strokeText(text, x, y + 1);
  c.fillStyle = col;
  c.fillText(text, x, y);
  c.restore();
}

function render() {
  const t0 = performance.now(), p = G.p; let drawn = 0;

  // กล้องตามผู้เล่นแบบนุ่มนวล (Smooth Lerp) และตัดทันทีหากวาร์ปไกล
  const tx = clamp(p.x - W / 2, 0, Math.max(0, MW * TILE - W));
  const ty = clamp(p.y - (H - HUD_H) / 2, 0, Math.max(0, MH * TILE - H + HUD_H));
  if (!_camF.init || Math.hypot(tx - _camF.x, ty - _camF.y) > 320) {
    _camF.x = tx; _camF.y = ty; _camF.init = true;
  } else {
    _camF.x += (tx - _camF.x) * 0.16;
    _camF.y += (ty - _camF.y) * 0.16;
  }
  const [shx, shy] = shakeOffset(G.t);
  cam.x = Math.round(_camF.x + shx);
  cam.y = Math.round(_camF.y + shy);
  MOUSE.wx = MOUSE.x + cam.x;
  MOUSE.wy = MOUSE.y + cam.y;

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, W, H);

  drawGround(ctx, cam.x, cam.y, W, H);
  drawWaterAnim();

  const vis = (x, y, m) => x > cam.x - m && x < cam.x + W + m && y > cam.y - m && y < cam.y + H + m;

  // สมุนไพร (พุ่มใบ 2D เคลื่อนไหวตามลม + ละอองเรืองแสง)
  for (const h of MAP.herbs) if (h.t <= 0 && vis(h.x, h.y, 34)) {
    const x = h.x - cam.x, y = h.y - cam.y;
    const sway = Math.sin(G.t * 2.6 + h.x * 0.05) * 1.8;
    const moon = h.k === 'herb_moon';
    const hcol = moon ? '#78b8ff' : '#74ff88';
    softShadow(ctx, x, y + 1, 10, 3.5, .65);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, hcol, x, y - 7, 24, .26 + Math.sin(G.t * 3 + h.x) * .09);
    ctx.restore();
    // ใบและดอก
    ctx.save();
    ctx.strokeStyle = '#0e1a0c'; ctx.lineWidth = 1.6;
    ctx.fillStyle = moon ? '#1f4552' : '#265820';
    ctx.beginPath(); ctx.ellipse(x - 4, y - 3, 6, 3.2, -0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 4, y - 3, 6, 3.2, 0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = moon ? '#2e6a7a' : '#3d8a32';
    ctx.beginPath(); ctx.ellipse(x + sway * 0.5, y - 6, 4.5, 5.5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = MATS[h.k].icon;
    ctx.beginPath(); ctx.arc(x - 3 + sway, y - 10, 3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 3.5 + sway, y - 12, 3.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.beginPath(); ctx.arc(x - 4 + sway, y - 11, 1.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 2.5 + sway, y - 13, 1.2, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ดรอป: ลอยเบาๆ + ลำแสง 2 ชั้นตามความหายาก + ป้ายชื่อขอบมน
  ctx.font = '12px Pridi, serif'; ctx.textAlign = 'center';
  for (const d of G.drops) if (vis(d.x, d.y, 48)) {
    const bob = Math.sin(G.t * 3.8 + d.x * 0.1) * 2.2;
    const x = d.x - cam.x;
    const y = d.y - cam.y - Math.max(0, .3 - d.t) * 60 + bob;
    const rar = d.it.rar | 0;
    if ((d.it.kind === 'gear' || d.it.kind === 'rune') && rar >= 1) {
      const c = RARITY[rar].color;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = .28 + rar * .1 + Math.sin(G.t * 4 + d.x) * .06;
      const beamH = 75 + rar * 16;
      const gr = ctx.createLinearGradient(0, y - beamH, 0, y + 4);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(0.75, rgba(c, 0.55));
      gr.addColorStop(1, c);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = gr;
      ctx.fillRect(x - 8, y - beamH, 16, beamH + 4);
      ctx.fillRect(x - 2, y - beamH * 0.85, 4, beamH * 0.85 + 4);
      glow(ctx, c, x, y - 4, 24 + rar * 4, .58);
      ctx.restore();
    }
    softShadow(ctx, x, d.y - cam.y + 3, 10 - bob * 0.4, 3.2, .55);
    drawDropIcon(ctx, d.it, x, y);
    if (d.it.kind === 'gear' || d.it.kind === 'rune') {
      const nm = itemName(d.it), col = itemColor(d.it);
      const w = ctx.measureText(nm).width + 14;
      ctx.save();
      rRect(ctx, x - w / 2, y - 31, w, 18, 5);
      ctx.fillStyle = 'rgba(10,8,12,.86)'; ctx.fill();
      ctx.strokeStyle = rgba(col, .75); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = col; ctx.fillText(nm, x, y - 18);
      ctx.restore();
    }
  }

  // วงล่าออโต้
  if (p.auto.on && typeof rangeOn === 'function' && rangeOn()) {
    const a = p.auto.anchor;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,216,138,.78)'; ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]); ctx.lineDashOffset = -G.t * 18;
    ctx.beginPath(); ctx.ellipse(a.x - cam.x, a.y - cam.y, p.auto.range * TILE, p.auto.range * TILE * .75, 0, 0, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,216,138,.05)'; ctx.fill();
    ctx.restore();
  }

  // เป้าหมายที่เลือก: วงรูน 2 ชั้นหมุนสวนทาง + แสงใต้เท้า
  const tg = G.target && G.target.alive ? G.target : null;
  if (tg) {
    const r = MON[tg.type].dboss ? 82 : tg.boss ? 46 : 25;
    const tx0 = tg.x - cam.x, ty0 = tg.y - cam.y;
    const tcol = tg.boss ? '#ffaa30' : '#ff4a3a';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, tcol, tx0, ty0, r * 1.15, .22 + Math.sin(G.t * 6) * .06);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = tcol; ctx.lineWidth = 2.2; ctx.globalAlpha = .88;
    ctx.setLineDash([9, 6]); ctx.lineDashOffset = G.t * 32;
    ctx.beginPath(); ctx.ellipse(tx0, ty0, r, r * .4, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffd8a0'; ctx.lineWidth = 1.2; ctx.globalAlpha = .5;
    ctx.setLineDash([4, 8]); ctx.lineDashOffset = -G.t * 22;
    ctx.beginPath(); ctx.ellipse(tx0, ty0, r * .76, r * .3, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }

  // วงเวทใต้เท้าผู้เล่นตอนร่าย
  const ccol = (CLASSES[p.cls] && CLASSES[p.cls].color) || '#b48cff';
  if (!p.dead && (p.casting || p.castAnim > 0)) {
    const k = p.casting ? clamp(p.casting.t / p.casting.dur, 0, 1) : p.castAnim / .4;
    drawRuneCircle(p.x - cam.x, p.y - cam.y + 2, 46 + (p.casting ? k * 12 : 0), shadeHex(ccol, .28), .58 + (p.casting ? k * .32 : .2), G.t * 1.5);
  }

  // วัตถุเรียงตามความลึก (y)
  const ents = [];
  for (const d of MAP.deco) if (vis(d.x, d.y, 160)) ents.push({ y: d.y, f: () => drawDeco(ctx, d, d.x - cam.x, d.y - cam.y) });
  for (const t of MAP.torches) if (vis(t.x, t.y, 60)) ents.push({ y: t.y, f: () => drawTorch(t) });
  for (const n of NPCS) {
    const x = n.tx * TILE, y = n.ty * TILE;
    if (vis(x, y, 60)) ents.push({ y, f: () => drawChar(n.look, x, y, { a: 'idle' }, false, 1, n.name, '#f2dc96', n.role) });
  }
  for (const pt of PORTALS) if (vis(pt.x * TILE, pt.y * TILE, 120)) ents.push({ y: pt.y * TILE - 2, f: () => drawPortal(pt) });
  for (const c of G.corpses) if (vis(c.m.x, c.m.y, 160)) ents.push({ y: c.m.y, f: () => drawMonSheet(c.m, monState(c.m)) });
  for (const m of G.mons) if (m.alive && vis(m.x, m.y, 220)) ents.push({ y: m.y, f: () => drawMon(m) });
  for (const [, o] of G.others) if (vis(o.x, o.y, 60)) ents.push({
    y: o.y,
    f: () => {
      const oc = CLASSES[o.cls];
      drawChar(o.look, o.x, o.y, { a: o.a || 'idle', k: o.k }, o.dir < 0, .94, (o.name || '?') + ' · Lv' + o.lv, o.party ? '#7aff9a' : '#8fd0ff', oc ? oc.name : '', false, false, oc && VIS.q >= 2 ? oc.color : null);
      otherHp(o);
    }
  });
  if (!p.dead) ents.push({ y: p.y, f: () => drawChar(p.look, p.x, p.y, heroState(p), p.dir < 0, 1, p.name, '#ffffff', null, p.atkAnim > 0, p.hurt > 0, ccol) });
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) e.f();
  drawn = ents.length;

  // แสง → เอฟเฟกต์เรืองแสง → ละอองบรรยากาศ → หมอก/เกรดสี
  drawLighting();
  drawVFX(false); drawGameFx(); drawProjectiles(); drawSfx(); drawVFX(true);
  drawAmbientMotes();
  drawAtmosphere();
  drawGrade();
  drawDamageNumbers();

  // หลอดร่ายเวทขอบมนแบบ 2D RPG
  if (p.casting) {
    const c = p.casting, bx = p.x - cam.x, by = p.y - cam.y - 100, bw = 104, k = clamp(c.t / c.dur, 0, 1);
    ctx.save();
    rRect(ctx, bx - bw / 2 - 3, by - 3, bw + 6, 15, 5);
    ctx.fillStyle = 'rgba(8,5,10,.88)'; ctx.fill();
    ctx.strokeStyle = VIS.PAL.gold2; ctx.lineWidth = 1.2; ctx.stroke();
    rRect(ctx, bx - bw / 2, by, Math.max(4, bw * k), 9, 3);
    const g = ctx.createLinearGradient(0, by, 0, by + 9);
    g.addColorStop(0, '#fff4b8'); g.addColorStop(0.5, '#f0b83a'); g.addColorStop(1, '#a86410');
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(bx - bw / 2 + 2, by + 1, Math.max(0, bw * k - 4), 2.5);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, '#ffd06a', bx - bw / 2 + bw * k, by + 4.5, 14, .85);
    ctx.globalCompositeOperation = 'source-over';
    label(c.name + '  ' + Math.max(0, c.dur - c.t).toFixed(1) + 'ว', bx, by - 7, '#ffe9b0', '12px Pridi, serif');
    ctx.restore();
  }

  // ไฮไลต์เป้าหมายใต้เมาส์
  const hov = G.mons.find(m => m.alive && Math.hypot(m.x - MOUSE.wx, m.y - (MON[m.type].dboss ? 70 : 14) - MOUSE.wy) < (MON[m.type].dboss ? 100 : m.boss ? 50 : 26));
  G.hover = hov;
  const show = hov || tg;
  if (show) drawBossBar(show);
  drawHUD();

  if (p.dead) {
    const gr = ctx.createRadialGradient(W / 2, H / 2, H * .15, W / 2, H / 2, H * .85);
    gr.addColorStop(0, 'rgba(50,0,0,.38)'); gr.addColorStop(1, 'rgba(30,0,0,.72)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    label('คุณล้มลงแล้ว', W / 2, H / 2 - 40, '#f04444', '48px "Cinzel", Pridi, serif');
  }
  VIS.perf.drawn = drawn; drawPerf();
  perfTick(Math.min(.1, G.t - (VIS.perf.last || G.t)) || 1 / 60, performance.now() - t0);
  VIS.perf.last = G.t;
}

function drawChar(look, x, y, frame, flip, alpha, name, nc, sub, act, hurt, aura) {
  const cx = x - cam.x, cy = y - cam.y;
  if (aura && VIS.q >= 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, aura, cx, cy - 6, 32, .16 + Math.sin(G.t * 3.5) * .04);
    ctx.restore();
  }
  if (typeof frame === 'object') {
    const top = drawHeroSheet(look, cx, cy, frame, flip, alpha, hurt, aura);
    if (top != null) {
      ctx.globalAlpha = 1;
      label(name, cx, top - 4, nc);
      if (sub) label(sub, cx, top - 19, '#c8b482', '11px Pridi, serif');
      return;
    }
    frame = frame.a === 'walk' || frame.a === 'run' ? ((G.t * 9) | 0) : 0;
  }
  const spr = heroSprite(look, frame % 4, act ? 1 : 0, flip ? 1 : 0);
  const sx = cx - spr.width / 2, sy = cy - spr.height + 6;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(spr, sx, sy);
  if (hurt) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .45;
    ctx.drawImage(spr, sx, sy);
  }
  ctx.restore();
  label(name, cx, sy - 4, nc);
  if (sub) label(sub, cx, sy - 19, '#c8b482', '11px Pridi, serif');
}

function drawMon(m) {
  const x0 = Math.round(m.x - cam.x), y0 = Math.round(m.y - cam.y);
  const D = MON[m.type].dboss, sw = D ? 76 : m.boss ? 46 : 23;
  softShadow(ctx, x0 + 3, y0 - 1, sw, sw * .32, .88);
  if (m.elite || m.boss) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, m.boss ? '#ff3420' : '#4a82ff', x0, y0 - 4, (D ? 118 : m.boss ? 66 : 36), .36 + Math.sin(G.t * 3.2) * .08);
    ctx.restore();
  }
  const box = drawMonSheet(m, monState(m));
  if (box) {
    if (m.slow > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glow(ctx, '#8fd8ff', x0, y0 - 20, 32, .38); ctx.restore();
    }
    if (m.hp < m.maxHp) monHpBar(m, x0, box.top);
    return;
  }
  const spr = monSprite(m.type, (m.anim | 0) % 2, m.boss);
  const sx = x0 - spr.width / 2, sy = y0 - spr.height + 8 - (m.atkA > 0 ? 4 : 0);
  ctx.drawImage(spr, sx, sy);
  if (m.hit > 0) {
    ctx.save(); ctx.globalAlpha = .55; ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(spr, sx, sy); ctx.restore();
  }
  if (m.hp < m.maxHp) monHpBar(m, x0, sy);
}

function monHpBar(m, x, top) {
  const w = m.boss ? (MON[m.type].dboss ? 124 : 84) : 44, h = m.boss ? 6 : 4;
  const y = top - 10, k = clamp(m.hp / m.maxHp, 0, 1);
  m._hpLag = m._hpLag == null ? k : Math.max(k, m._hpLag - .65 / 60);
  ctx.save();
  rRect(ctx, x - w / 2 - 2, y - 2, w + 4, h + 4, 3);
  ctx.fillStyle = 'rgba(6,3,5,.92)'; ctx.fill();
  ctx.fillStyle = 'rgba(255,240,220,.78)';
  ctx.fillRect(x - w / 2, y, w * m._hpLag, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#ff6a58'); g.addColorStop(0.55, '#d62222'); g.addColorStop(1, '#7a0a0e');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, y, w * k, h);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x - w / 2, y, w * k, 1.3);
  if (m.boss || m.elite) {
    rRect(ctx, x - w / 2 - 2, y - 2, w + 4, h + 4, 3);
    ctx.strokeStyle = m.boss ? VIS.PAL.gold2 : '#6488e8'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}

// ---------- แสงไดนามิก 2D ----------
let _vig = null, _moonTint = null;
function drawLighting() {
  const z = G.zone ? G.zone.ground : 'field', Z = VIS.ZONE[z] || VIS.ZONE.field, p = G.p, t = G.t;
  const [tr, tg, tb] = _hexRgb(Z.tint);
  const ta = Z.amb + (p.dead ? .12 : 0);
  // ไล่สีบรรยากาศระหว่างโซนอย่างนุ่มนวล
  _ambCur.r += (tr - _ambCur.r) * 0.06;
  _ambCur.g += (tg - _ambCur.g) * 0.06;
  _ambCur.b += (tb - _ambCur.b) * 0.06;
  _ambCur.a += (ta - _ambCur.a) * 0.06;

  lctx.setTransform(.5, 0, 0, .5, 0, 0);
  lctx.globalCompositeOperation = 'source-over';
  lctx.globalAlpha = 1;
  lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(${_ambCur.r | 0},${_ambCur.g | 0},${_ambCur.b | 0},${_ambCur.a.toFixed(3)})`;
  lctx.fillRect(0, 0, W, H);

  lctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => {
    if (x < -r || y < -r || x > W + r || y > H + r) return;
    lctx.globalAlpha = Math.min(1, a);
    lctx.drawImage(LIGHT_HOLE, x - r, y - r, r * 2, r * 2);
  };
  const px0 = p.x - cam.x, py0 = p.y - cam.y - 24;
  hole(px0, py0, 380 + Math.sin(t * 3.5) * 10, 1);
  for (const tc of MAP.torches) hole(tc.x - cam.x, tc.y - cam.y - 66, 210 + Math.sin(t * 9 + tc.x) * 10, .96);
  const WL = worldLights();
  for (const l of WL) hole(l.x - cam.x, l.y - cam.y, l.r * 1.9, l.a);
  for (const b of G.proj) hole(b.x - cam.x, b.y - cam.y, 105, .85);
  for (const f of G.fx) if (f.k === 'boom' || f.k === 'mark') hole(f.x - cam.x, f.y - cam.y, f.r * 1.6, f.k === 'boom' ? .98 : .45);
  for (const f of G.sfx) hole(f.x - cam.x, f.y - cam.y - 20, 145 * f.s, .85);
  for (const pt of PORTALS) hole(pt.x * TILE - cam.x, pt.y * TILE - cam.y - 40, 175, .95);
  for (const [, o] of G.others) hole(o.x - cam.x, o.y - cam.y - 20, 165, .75);

  lctx.globalAlpha = 1;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(light, 0, 0, W, H);

  // แสงสีฟุ้ง (Additive Colored Light Spill)
  ctx.globalCompositeOperation = 'lighter';
  // แสงตะเกียงอุ่นรอบตัวผู้เล่น
  glow(ctx, '#ffba66', px0, py0 + 8, 170 + Math.sin(t * 4) * 6, .11);

  for (const tc of MAP.torches) {
    const x = tc.x - cam.x, y = tc.y - cam.y - 66;
    if (x > -190 && x < W + 190 && y > -190 && y < H + 190) {
      const flick = Math.sin(t * 11 + tc.x) * 7;
      glow(ctx, tc.eerie ? '#38c8ff' : '#ff7a1e', x, y, 165 + flick, .34);
      glow(ctx, tc.eerie ? '#b8f0ff' : '#ffe08a', x, y, 48 + flick * .3, .28);
    }
  }
  for (const pt of PORTALS) {
    const x = pt.x * TILE - cam.x, y = pt.y * TILE - cam.y - 36;
    if (x > -180 && x < W + 180 && y > -180 && y < H + 180) {
      glow(ctx, '#7e66ff', x, y, 130 + Math.sin(t * 3) * 10, .24);
    }
  }
  if (VIS.q >= 1) {
    for (const b of G.proj) {
      const x = b.x - cam.x, y = b.y - cam.y;
      if (x > -80 && x < W + 80 && y > -80 && y < H + 80) glow(ctx, b.col || '#88d8ff', x, y, 52, .25);
    }
    for (const l of WL) {
      const x = l.x - cam.x, y = l.y - cam.y;
      if (x > -l.r && x < W + l.r && y > -l.r && y < H + l.r) glow(ctx, l.c, x, y, l.r * (1 + Math.sin(t * 2 + l.f) * .08), l.a * .58);
    }
  }
  ctx.restore();
}

// ละอองบรรยากาศลอยตามโซน (หิ่งห้อย / เถ้าถ่าน / ละอองแสงจันทร์)
function drawAmbientMotes() {
  if (VIS.q < 1) return;
  const z = G.zone ? G.zone.ground : 'field';
  const col = (z === 'ash' || z === 'chasm') ? '#ff7c3a' : (z === 'abyss') ? '#5ce0ff' : (z === 'grave' || z === 'swamp') ? '#8ef0b0' : '#ffe49e';
  const up = (z === 'ash' || z === 'chasm');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const n = VIS.q >= 2 ? 32 : 16, t = G.t;
  for (let i = 0; i < n; i++) {
    const s1 = Math.sin(i * 127.1) * 43758.5453;
    const s2 = Math.sin(i * 311.7) * 43758.5453;
    const rx = s1 - Math.floor(s1), ry = s2 - Math.floor(s2);
    const speed = 10 + (i % 5) * 6;
    const wx = ((rx * W * 1.4 - cam.x * 0.4 + Math.sin(t * 0.9 + i) * 28) % (W + 40) + (W + 40)) % (W + 40) - 20;
    const wy = ((ry * H * 1.4 - cam.y * 0.4 + (up ? -t * speed : Math.cos(t * 0.7 + i * 2) * 22)) % (H + 40) + (H + 40)) % (H + 40) - 20;
    const a = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7));
    const r = 1.3 + (i % 3) * 0.8;
    ctx.globalAlpha = a;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(wx, wy, r, 0, 7); ctx.fill();
    if (r > 2) {
      ctx.globalAlpha = a * 0.35;
      ctx.beginPath(); ctx.arc(wx, wy, r * 3.2, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

// เกรดสีสุดท้าย: ลำแสงจันทร์เฉียง (God Rays) + ขอบจอมืดโทนภาพยนตร์
function drawGrade() {
  if (!_vig) {
    _vig = mkCanvas(W, H);
    const g = _vig.getContext('2d');
    const v = g.createRadialGradient(W / 2, H / 2 - 40, H * .36, W / 2, H / 2, H * .96);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(0.7, 'rgba(6,4,14,.28)');
    v.addColorStop(1, 'rgba(3,2,10,.78)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);

    _moonTint = mkCanvas(W, H);
    const m = _moonTint.getContext('2d');
    const mg = m.createLinearGradient(0, 0, W * .68, H * .95);
    mg.addColorStop(0, 'rgba(130,158,245,.13)');
    mg.addColorStop(.52, 'rgba(120,145,235,0)');
    m.fillStyle = mg; m.fillRect(0, 0, W, H);
    // ลำแสงเฉียงนุ่มๆ
    m.save();
    m.translate(W * 0.1, -40);
    m.rotate(0.45);
    for (let i = 0; i < 3; i++) {
      const rx = i * (W * 0.22), rw = 70 + i * 30;
      const rg = m.createLinearGradient(rx, 0, rx, H * 1.1);
      rg.addColorStop(0, 'rgba(160,185,255,.065)');
      rg.addColorStop(1, 'rgba(160,185,255,0)');
      m.fillStyle = rg;
      m.fillRect(rx, 0, rw, H * 1.1);
    }
    m.restore();
  }
  if (VIS.q >= 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(_moonTint, 0, 0);
    ctx.restore();
  }
  ctx.drawImage(_vig, 0, 0);
}

function drawDropIcon(c, it, x, y) {
  if (it.kind !== 'gear' && drawItemSheet(c, it, x, y - 10, 26)) return;
  c.save();
  if (it.kind === 'gold') {
    for (let i = 0; i < 3; i++) {
      const g = c.createLinearGradient(x - 6, y - 4, x + 6, y + 2);
      g.addColorStop(0, '#ffe88a'); g.addColorStop(1, '#a67214');
      c.fillStyle = g; c.strokeStyle = '#3a2204'; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(x - 4 + i * 4, y - i * 2.2, 6, 3.2, 0, 0, 7); c.fill(); c.stroke();
    }
    c.restore(); return;
  }
  if (it.kind === 'diamond') {
    const g = c.createLinearGradient(x - 7, y - 13, x + 7, y + 4);
    g.addColorStop(0, '#e6fbff'); g.addColorStop(0.5, '#5ad8ff'); g.addColorStop(1, '#1c6ea8');
    c.fillStyle = g; c.strokeStyle = '#0c2a44'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x - 7, y - 8); c.lineTo(x - 3.5, y - 13.5); c.lineTo(x + 3.5, y - 13.5); c.lineTo(x + 7, y - 8); c.lineTo(x, y + 4); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)';
    c.beginPath(); c.moveTo(x - 4, y - 8); c.lineTo(x, y - 12); c.lineTo(x + 2, y - 8); c.closePath(); c.fill();
    c.restore(); return;
  }
  if (it.kind === 'shard') {
    const g = c.createLinearGradient(x - 5, y - 13, x + 5, y + 4);
    g.addColorStop(0, '#f0d8ff'); g.addColorStop(0.5, '#a872ff'); g.addColorStop(1, '#4c2088');
    c.fillStyle = g; c.strokeStyle = '#1f0b3a'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x + 5.5, y - 1); c.lineTo(x, y + 4); c.lineTo(x - 5.5, y - 1); c.closePath();
    c.fill(); c.stroke();
    c.restore(); return;
  }
  if (it.kind === 'potion') {
    const col = POTIONS.find(p => p.id === it.id).color;
    c.fillStyle = '#c8b490'; c.strokeStyle = '#18100a'; c.lineWidth = 1.3;
    c.fillRect(x - 2.2, y - 15, 4.4, 4); c.strokeRect(x - 2.2, y - 15, 4.4, 4);
    const g = c.createRadialGradient(x - 2, y - 7, 1, x, y - 4, 7);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, '#120810');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y - 4.5, 6.5, 0, 7); c.fill(); c.stroke();
    c.restore(); return;
  }
  if (it.kind === 'rune') { runeGlyph(c, +it.id.slice(1), x, y - 6, 9); c.restore(); return; }
  if (it.kind === 'mat') {
    rRect(c, x - 6, y - 11, 12, 11, 2.5);
    c.fillStyle = MATS[it.id].icon; c.fill();
    c.strokeStyle = '#120e0a'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 4, y - 9, 4, 2);
    c.restore(); return;
  }
  c.restore();
  gearIcon(c, it, x, y - 8, 14);
}

function gearIcon(c, it, x, y, s) {
  if (drawItemSheet(c, it, x, y, s * 1.75)) return;
  c.save(); c.translate(x, y);
  const col = RARITY[it.rar].color;
  const metal = ['#8c8274', '#a4b2c2', '#646878', '#b8503e', '#7866ba'][it.tier] || '#9aa4b0';
  const g = c.createLinearGradient(-s * .6, -s * .6, s * .6, s * .6);
  g.addColorStop(0, '#eef4ff'); g.addColorStop(0.45, metal); g.addColorStop(1, '#24222a');
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = rgba(col, .45); c.shadowBlur = 6;
  c.lineWidth = Math.max(2.2, s / 5.5); c.strokeStyle = g; c.fillStyle = g;
  switch (it.base) {
    case 'sword':
      c.beginPath(); c.moveTo(-s * .6, s * .6); c.lineTo(s * .62, -s * .62); c.stroke();
      c.strokeStyle = '#e0b44a'; c.beginPath(); c.moveTo(-s * .55, s * .18); c.lineTo(-s * .18, s * .55); c.stroke(); break;
    case 'staff':
      c.strokeStyle = '#8a5a2c'; c.beginPath(); c.moveTo(-s * .5, s * .7); c.lineTo(s * .4, -s * .5); c.stroke();
      c.fillStyle = '#6ad4ff'; c.beginPath(); c.arc(s * .45, -s * .55, s * .24, 0, 7); c.fill(); break;
    case 'bow':
      c.strokeStyle = '#9a6430'; c.beginPath(); c.arc(-s * .2, 0, s * .7, -1.2, 1.2); c.stroke();
      c.strokeStyle = '#f0e8d0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s * .05, -s * .65); c.lineTo(s * .05, s * .65); c.stroke(); break;
    case 'shield':
      c.beginPath(); c.moveTo(-s * .55, -s * .6); c.lineTo(s * .55, -s * .6); c.lineTo(s * .45, s * .2); c.lineTo(0, s * .72); c.lineTo(-s * .45, s * .2); c.closePath();
      c.fill(); c.strokeStyle = '#18141c'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#b41e28'; c.fillRect(-s * .1, -s * .45, s * .2, s * .8); break;
    case 'helm':
      c.beginPath(); c.arc(0, 0, s * .56, Math.PI, 0); c.lineTo(s * .56, s * .46); c.lineTo(-s * .56, s * .46); c.closePath();
      c.fill(); c.fillStyle = '#111'; c.fillRect(-s * .35, 0, s * .7, s * .14); break;
    case 'armor':
      rRect(c, -s * .5, -s * .5, s, s * 1.1, 3); c.fill();
      c.fillRect(-s * .76, -s * .5, s * .3, s * .46); c.fillRect(s * .46, -s * .5, s * .3, s * .46);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-s * .05, -s * .5, s * .1, s * 1.1); break;
    case 'gloves':
      rRect(c, -s * .4, -s * .2, s * .72, s * .7, 2); c.fill();
      for (let i = 0; i < 4; i++) c.fillRect(-s * .4 + i * s * .18, -s * .55, s * .13, s * .4); break;
    case 'belt':
      rRect(c, -s * .7, -s * .16, s * 1.4, s * .32, 2); c.fill();
      c.fillStyle = '#e0b44a'; c.fillRect(-s * .16, -s * .24, s * .32, s * .48); break;
    case 'boots':
      c.fillRect(-s * .3, -s * .6, s * .4, s * .9); c.fillRect(-s * .3, s * .2, s * .75, s * .3); break;
    case 'amulet':
      c.strokeStyle = '#e0b44a'; c.beginPath(); c.arc(0, -s * .3, s * .45, .3, 2.84); c.stroke();
      c.fillStyle = '#f2b84b'; c.beginPath(); c.arc(0, s * .25, s * .26, 0, 7); c.fill(); break;
    case 'ring':
      c.strokeStyle = '#e0b44a'; c.beginPath(); c.arc(0, s * .1, s * .38, 0, 7); c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(0, -s * .3, s * .18, 0, 7); c.fill(); break;
  }
  c.restore();
}

// ---------- HUD Skill Icon ----------
function skillIcon(c, sk, x, y, s) {
  if (drawSkillIconSheet(c, sk, x, y, s)) return;
  const col = EL_COLOR[sk.el] || '#ddd';
  c.save();
  const g = c.createRadialGradient(x + s * .5, y + s * .4, s * .08, x + s * .5, y + s * .5, s * .75);
  g.addColorStop(0, rgba(col, .28)); g.addColorStop(0.55, '#221514'); g.addColorStop(1, '#0d070a');
  c.fillStyle = g; c.fillRect(x, y, s, s);
  c.translate(x + s / 2, y + s / 2);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.8; c.lineCap = 'round';
  c.shadowColor = col; c.shadowBlur = 10;
  const r = s * .3;
  switch (sk.t) {
    case 'melee': c.beginPath(); c.arc(0, 0, r, -2.4, .3); c.stroke(); c.beginPath(); c.moveTo(-r, r); c.lineTo(r, -r); c.stroke(); break;
    case 'proj': c.beginPath(); c.moveTo(-r, r); c.lineTo(r * .6, -r * .6); c.stroke(); c.beginPath(); c.arc(r * .6, -r * .6, r * .35, 0, 7); c.fill(); break;
    case 'multi': for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-r, r * .6); c.lineTo(r, i * r * .8); c.stroke(); } break;
    case 'aoe': for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r + i * r, -r); c.lineTo(-r * .6 + i * r, r * .5); c.stroke(); } c.beginPath(); c.ellipse(0, r * .7, r, r * .3, 0, 0, 7); c.stroke(); break;
    case 'nova': c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * .785; c.beginPath(); c.moveTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1); c.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); c.stroke(); } break;
    case 'buff': c.beginPath(); c.moveTo(0, -r * 1.2); c.lineTo(r, -r * .3); c.lineTo(r * .7, r); c.lineTo(-r * .7, r); c.lineTo(-r, -r * .3); c.closePath(); c.stroke(); break;
    case 'heal': c.fillRect(-r * .25, -r, r * .5, r * 2); c.fillRect(-r, -r * .25, r * 2, r * .5); break;
    case 'dash': for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r + i * r * .7, -r * .7); c.lineTo(-r * .3 + i * r * .7, 0); c.lineTo(-r + i * r * .7, r * .7); c.stroke(); } break;
  }
  c.restore();
  if (sk.random) { c.fillStyle = '#ff9a3a'; c.fillRect(x + s - 7, y + 2, 5, 5); }
}