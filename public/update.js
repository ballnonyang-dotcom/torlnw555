// ===== อัปเดตทุกเฟรม: เคลื่อนที่ นำทาง AI ออโต้เพลย์ =====
const NAV = [[20, 55], [45, 55], [60, 40], [76, 34], [90, 22], [130, 25], [130, 62], [72, 58], [90, 60], [90, 90], [130, 88]].map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
const NAV_E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 7], [7, 8], [8, 9], [9, 10], [10, 6]];
function lineClear(a, b) { const n = Math.ceil(dist(a, b) / 14); for (let i = 1; i < n; i++) if (blocked(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; }
function nearestNode(pt) { let best = 0, bd = 1e9; NAV.forEach((n, i) => { const d = dist(n, pt) + (lineClear(n, pt) ? 0 : 3000); if (d < bd) { bd = d; best = i; } }); return best; }
function planPath(from, to) {
  if (lineClear(from, to)) return [to];
  const s = nearestNode(from), e = nearestNode(to), prev = { [s]: -1 }, q = [s];
  while (q.length) { const c = q.shift(); if (c === e) break; for (const [a, b] of NAV_E) { const nb = a === c ? b : b === c ? a : -1; if (nb >= 0 && !(nb in prev)) { prev[nb] = c; q.push(nb); } } }
  const route = []; for (let c = e; c !== -1 && c !== undefined; c = prev[c]) route.unshift(NAV[c]);
  return [...route, to];
}
// ดันเจี้ยนแยกจากแผนที่หลัก: เดินไปประตูมิติก่อนเสมอ
function routeVia(t) {
  const zp = zoneAt((G.p.x / TILE) | 0, (G.p.y / TILE) | 0), zt = zoneAt((t.x / TILE) | 0, (t.y / TILE) | 0);
  if (zp && zp.dungeon && zt !== zp) { const e = PORTALS[PORTAL_OF[zp.id][1]]; return { x: e.x * TILE, y: e.y * TILE }; }
  if (zt && zt.dungeon && zt !== zp) { const e = PORTALS[PORTAL_OF[zt.id][0]]; return { x: e.x * TILE, y: e.y * TILE }; }
  return t;
}
function portalTick(dt) {
  const p = G.p; G.tpCd = Math.max(0, (G.tpCd || 0) - dt); if (G.tpCd > 0 || p.dead) return;
  for (const pt of PORTALS) if (Math.hypot(p.x - pt.x * TILE, p.y - pt.y * TILE) < 26) {
    if (pt.lv && p.lv < pt.lv) { note('ประตูนี้ต้องการเลเวล ' + pt.lv, '#c44'); G.tpCd = 2.5; return; }
    playFx('pillar', 'arcane', p.x, p.y + 4, { s: .6 }); p.x = pt.to[0] * TILE; p.y = pt.to[1] * TILE; G.moveTo = null; G.path = []; G.target = null; G.tpCd = 1.2;
    playFx('pillar', 'arcane', p.x, p.y + 4, { s: .6, shake: 4 }); note('เข้าสู่ ' + (pt.lv ? pt.name : 'หมู่บ้าน'), '#c8a8ff'); return; }
}
function goTo(x, y) { const t = routeVia({ x, y }); x = t.x; y = t.y; if (G.moveTo && dist(G.moveTo, t) < 24) return; G.moveTo = t; G.path = planPath(G.p, t); }
function stepMove(e, tx, ty, spd, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 2) return true;
  const s = Math.min(d, spd * dt), nx = e.x + dx / d * s, ny = e.y + dy / d * s;
  if (!blocked(nx, ny)) { e.x = nx; e.y = ny; } else if (!blocked(nx, e.y)) e.x = nx; else if (!blocked(e.x, ny)) e.y = ny; else return true;
  if (Math.abs(dx) > 2) e.dir = dx < 0 ? -1 : 1; return false;
}

function update(dt) {
  const p = G.p; G.t += dt; ST = stats(p);
  // บัฟ/คูลดาวน์/ฟื้นฟู
  for (const k in p.cds) p.cds[k] = Math.max(0, p.cds[k] - dt);
  p.buffs = p.buffs.filter(b => (b.t -= dt) > 0);
  if (p.dead) { p.dead -= dt; if (p.dead <= 0) { p.dead = 0; p.x = 20 * TILE; p.y = 55 * TILE; p.hp = ST.maxHp; p.mp = ST.maxMp; note('ฟื้นคืนชีพที่หมู่บ้าน', '#ccc'); } return tickWorld(dt); }
  p.hp = Math.min(ST.maxHp, p.hp + ST.maxHp * .008 * (1 + ST.vit / 100) * dt * (inTown() ? 6 : 1)); p.mp = Math.min(ST.maxMp, p.mp + ST.maxMp * .02 * (1 + ST.int / 100) * dt * (inTown() ? 4 : 1));
  p.atkAnim = Math.max(0, (p.atkAnim || 0) - dt); p.castAnim = Math.max(0, (p.castAnim || 0) - dt); portalTick(dt); p.hurt = Math.max(0, (p.hurt || 0) - dt);
  // โซนปัจจุบัน
  const z = zoneAt((p.x / TILE) | 0, (p.y / TILE) | 0); if (z && z !== G.zone) { G.zone = z; UI.zoneBanner(z); questEvent('reach', z.id); }
  // ควบคุมด้วยคีย์บอร์ด
  let kx = (KEYS.d || KEYS.arrowright ? 1 : 0) - (KEYS.a || KEYS.arrowleft ? 1 : 0), ky = (KEYS.s || KEYS.arrowdown ? 1 : 0) - (KEYS.w || KEYS.arrowup ? 1 : 0);
  p.moving = false;
  if (kx || ky) { if (p.casting) cancelCast(); const l = Math.hypot(kx, ky); stepMove(p, p.x + kx / l * 50, p.y + ky / l * 50, ST.moveSpd, dt); G.moveTo = null; G.target = null; p.moving = true; p.manualT = 1.5; }
  else if (p.casting) { p.manualT = Math.max(0, (p.manualT || 0) - dt); tickCast(dt); } // ระหว่างร่ายเวทยืนนิ่ง
  else {
    p.manualT = Math.max(0, (p.manualT || 0) - dt);
    if (p.auto.on && !p.manualT && G.dialog) G.autoState = 'หยุดชั่วคราว: ปิดหน้าต่างคุย/ร้านก่อน';
    if (p.auto.on && !p.manualT && !G.dialog) { autoPlay(dt); stuckCheck(dt); }
    if (G.target && G.target.alive) { const tg = G.target, rng = atkRange(tg);
      if (dist(p, tg) > rng || (ST.ranged && !lineClear(p, tg))) { goTo(tg.x, tg.y); } else { G.moveTo = null; G.path = []; if (!p.auto.on) basicAttack(tg.x, tg.y - 10); } }
    else if (G.target) G.target = null;
    if (G.moveTo && G.path.length) { const wp = G.path[0]; if (stepMove(p, wp.x, wp.y, ST.moveSpd, dt) || dist(p, wp) < 10) G.path.shift(); p.moving = true; if (!G.path.length) G.moveTo = null; }
  }
  // auto potion (ทำงานแม้ไม่เปิดออโต้ถ้าตั้งค่า)
  if (p.auto.on || p.autoPot) { if (p.hp < ST.maxHp * p.auto.potHp / 100) usePotion('hp'); if (p.mp < ST.maxMp * p.auto.potMp / 100) usePotion('mp'); }
  // สมุนไพร
  for (const h of MAP.herbs) { h.t = Math.max(0, h.t - dt); }
  tickWorld(dt);
}
function inTown() { return G.zone && G.zone.safe; }
function gatherHerb(h) { if (h.t > 0) return; const p = G.p; h.t = 40; if (addItem(p, { kind: 'mat', id: h.k, n: 1 })) { note('เก็บ ' + MATS[h.k].name, '#7aff7a'); questEvent('herb'); if (h.mat && Math.random() < .5) addItem(p, { kind: 'mat', id: h.mat, n: 1 }); if (Math.random() < .3) addItem(p, { kind: 'mat', id: 'fiber', n: 1 }); fxBurst(h.x, h.y, '#7aff7a', 8); } }
function nearHerb(r) { let b = null, bd = r; for (const h of MAP.herbs) if (h.t <= 0) { const d = dist(h, G.p); if (d < bd) { bd = d; b = h; } } return b; }
function nearNpc(r) { let b = null, bd = r; for (const n of NPCS) { const d = Math.hypot(n.tx * TILE - G.p.x, n.ty * TILE - G.p.y); if (d < bd) { bd = d; b = n; } } return b; }

function tickWorld(dt) {
  tickSfx(dt); for (let i = G.corpses.length - 1; i >= 0; i--) { const c = G.corpses[i]; c.t += dt; c.m.dying = c.t; if (c.t > .8) G.corpses.splice(i, 1); }
  const p = G.p;
  // มอนสเตอร์ AI
  for (const m of G.mons) {
    if (!m.alive) continue; m.anim += dt * (m.state === 'chase' ? 8 : 3); m.hit = Math.max(0, m.hit - dt); m.cd -= dt; m.skA = Math.max(0, (m.skA || 0) - dt);
    if (m.dot > 0) { m.dot -= dt; m.dotT = (m.dotT || 0) - dt; if (m.dotT <= 0) { m.dotT = .5; dmgToMon(m, ST.power * .12, 'poison', { noMiss: 1 }); if (!m.alive) continue; } }
    const spd = m.spd * (m.slow > 0 ? .5 : 1); if (m.slow > 0) m.slow -= dt;
    const dp = dist(m, p), dh = dist(m, m.home);
    if (m.state === 'idle') { if (!p.dead && dp < (m.boss ? 260 : 200) && !inTown()) m.state = 'chase';
      m.wt -= dt; if (m.wt <= 0) { m.wt = rnd(2, 5); m.wx = m.home.x + rnd(-90, 90); m.wy = m.home.y + rnd(-90, 90); } stepMove(m, m.wx, m.wy, spd * .35, dt); }
    else if (m.state === 'chase') {
      if (p.dead || dh > 520 || inTown()) { m.state = 'return'; continue; }
      if (dp > m.range) stepMove(m, p.x, p.y, spd, dt);
      else if (m.cd <= 0) { m.cd = m.boss ? 1.1 : 1.4; m.atkA = .25;
        const M = MON[m.type];
        if (M.dboss && Math.random() < .35) bossSpecial(m, M);
        else if (m.ranged) { if (M.art) { m.skA = .6; m.atkA = 0; } shoot(m.x, m.y - 30, p.x, p.y - 16, m.atk, M.shot || (m.type === 'abyss_ray' ? 'cold' : 'arcane'), { spd: 320, life: 1.2, enemy: 1, r: 9 }); }
        else { hurtPlayer(m.atk, m); if (M.art) playFx('hit', M.fx || 'blood', p.x, p.y - 14, { s: .55 }); }
        if (M.dboss) continue;
        if (m.boss && Math.random() < .3) { m.skA = .6; G.fx.push({ k: 'mark', x: p.x, y: p.y, r: 90, t: 0, life: .9, c: '#ff3a2a', then: () => { G.fx.push({ k: 'boom', x: p.x, y: p.y, r: 90, t: 0, life: .3, c: '#ff3a2a' }); playFx('burst', 'blood', p.x, p.y + 6, { s: 1, shake: 7 }); } , hurt: { x: p.x, y: p.y, r: 90, d: m.atk * 1.6 } }); } }
      m.atkA = Math.max(0, (m.atkA || 0) - dt);
    } else if (m.state === 'return') { if (stepMove(m, m.home.x, m.home.y, spd * 1.4, dt) || dh < 20) { m.state = 'idle'; if (!(m.boss && bossShared())) m.hp = m.maxHp; } }
  }
  respawnTick(dt);
  // กระสุน
  for (let i = G.proj.length - 1; i >= 0; i--) { const b = G.proj[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; let dead = b.life <= 0 || blocked(b.x, b.y + 20);
    if (b.ghost) { } else if (b.enemy) { if (!p.dead && Math.hypot(b.x - p.x, b.y - (p.y - 16)) < 22) { hurtPlayer(b.dmg); dead = true; } }
    else for (const m of G.mons) if (m.alive && !b.hitSet.has(m) && Math.hypot(b.x - m.x, b.y - (m.y - (MON[m.type].dboss ? 50 : 16))) < (MON[m.type].dboss ? 70 : m.boss ? 40 : 24)) { b.hitSet.add(m); dmgToMon(m, b.dmg, b.el, b); if (b.pierce-- <= 0) { dead = true; break; } }
    if (dead) { G.proj.splice(i, 1); fxBurst(b.x, b.y, EL_COLOR[b.el] || '#c8f', 3); playFx('hit', b.el, b.x, b.y + 8, { s: .6 }); } }
  // เอฟเฟกต์
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; }
    if (f.t >= f.life) { if (f.then) f.then(); if (f.hurt && !p.dead && Math.hypot(p.x - f.hurt.x, p.y - f.hurt.y) < f.hurt.r) hurtPlayer(f.hurt.d, 'aoe'); G.fx.splice(i, 1); } }
  tickVFX(dt);
  for (let i = G.texts.length - 1; i >= 0; i--) { const t = G.texts[i]; t.life -= dt; t.y -= 40 * dt; if (t.life <= 0) G.texts.splice(i, 1); }
  for (const m of G.msg) m.life -= dt; G.msg = G.msg.filter(m => m.life > 0);
  for (let i = G.delay.length - 1; i >= 0; i--) { const d = G.delay[i]; d.t -= dt; if (d.t <= 0) { G.delay.splice(i, 1); d.f(); } }
  pickupTick(dt);
  G.marketT -= dt; if (G.marketT <= 0) { refreshMarket(); note('ราคาวัตถุดิบในตลาดเปลี่ยนแล้ว', '#c8a860'); }
  G.shopT -= dt; if (G.shopT <= 0) refreshShop();
}

// ---------- ออโต้เพลย์ ----------
function bestZoneFor(lv) { let z = ZONES[1]; for (const zz of ZONES) if (!zz.safe && !zz.dungeon && zz.lv[0] <= lv) z = zz; return z; }
function nearestMon(filter, r) { let b = null, bd = r; for (const m of G.mons) if (m.alive && !(m.ign > G.t) && (!filter || filter(m))) { const d = dist(m, G.p); if (d < bd) { bd = d; b = m; } } return b; }
function zoneCenter(z) { return { x: (z.x + z.w / 2) * TILE, y: (z.y + z.h / 2) * TILE }; }
// วงล่า: คืนค่า true ถ้ามอนอยู่ในรัศมีที่ตั้งไว้ (หรือไม่ได้จำกัดวง)
function rangeOn() { const a = G.p.auto; return a.mode === 'fight' && a.range > 0 && a.anchor && !inTown(); }
function inRange(m) { const a = G.p.auto; return !rangeOn() || dist(m, a.anchor) <= a.range * TILE; }
function atkRange(m) { return ST.ranged ? 330 + (ST.rangeBonus || 0) : 58 + (m && m.boss ? 26 : 0); }
function autoFight(filter0) {
  if (G.p.casting) return true; // กำลังร่ายเวทอยู่
  const filter = rangeOn() ? (m => (inRange(m) || m.state === 'chase') && (!filter0 || filter0(m))) : filter0;
  const p = G.p; let m = G.target && G.target.alive && !(G.target.ign > G.t) && (!filter || filter(G.target)) ? G.target : nearestMon(filter, 700);
  if (!m) return false; G.target = m;
  const rng = atkRange(m);
  if (dist(p, m) <= rng + 30) { // หมุนสกิลในฮอตบาร์
    for (const id of p.hotbar) { if (!id) continue; const sk = getSkill(id); if (!sk || !p.skills[id] || p.cds[id] > 0 || p.mp < sk.mp) continue;
      if (sk.t === 'heal' && p.hp > ST.maxHp * .6) continue; if (sk.t === 'buff' && p.buffs.some(b => b.id === id)) continue; if (sk.t === 'dash') continue;
      if ((sk.t === 'melee' || sk.t === 'nova') && dist(p, m) > (sk.r || 85)) continue;
      if (castSkill(id, m.x, m.y - 10)) return true; }
    basicAttack(m.x, m.y - 10);
  }
  return true;
}
// ตัวกันออโต้ค้าง: ถ้ายืนเฉยไม่ตีไม่เดินเกิน 3 วินาที ให้ไปหามอนใกล้ตัวเอง
function autoPlay(dt) {
  autoPlayCore(dt);
  const p = G.p, idleOk = G.resting || (inTown() && p.hp < ST.maxHp * .8) || rangeOn() || G.dialog || p.dead;
  if (G.moveTo || (G.target && G.target.alive) || p.casting || p.atkAnim > 0 || idleOk) { G.autoIdle = 0; return; }
  G.autoIdle = (G.autoIdle || 0) + dt;
  if (G.autoIdle > 3) { G.autoIdle = 0; const bz = bestZoneFor(p.lv); G.autoState = 'ว่างอยู่ → ไปหามอนใกล้ตัว';
    if (!autoFight(m => (m.grp.zone === bz.id && !m.boss) || m.state === 'chase')) goTo(...Object.values(nearGroup(bz))); }
}
function autoPlayCore(dt) {
  if (G.p.statPts > 0 && G.p.auto.autoStat) { const ms = CLASSES[G.p.cls].stat; while (G.p.statPts > 0) { G.p[G.p.statPts % 5 < 2 ? 'vit' : ms]++; G.p.statPts--; } }
  const p = G.p, mode = p.auto.mode, noPot = !POTIONS.some(x => x.hp && countItem(p, 'potion', x.id));
  if (G.resting && p.hp >= ST.maxHp * .8) G.resting = false; // พักจนเลือดเกือบเต็ม ไม่ใช่แค่ 25%
  if (!G.resting && p.hp < ST.maxHp * .25 && noPot) G.resting = true;
  const lowHp = G.resting && noPot;
  if (lowHp && !inTown()) { G.target = null; goTo(20 * TILE, 55 * TILE); G.autoState = 'หนีกลับหมู่บ้าน (ยาหมด)'; return; }
  if (lowHp) { G.autoState = 'พักฟื้นในหมู่บ้าน'; return; }
  // มอนที่ไล่เรามาอยู่แล้ว ต้องสู้ก่อน
  const aggro = nearestMon(m => m.state === 'chase', 260); if (aggro && !(G.target && G.target.alive)) G.target = aggro;
  if (aggro && autoFight(m => m.state === 'chase')) { G.autoState = 'สู้กลับมอนที่ไล่มา'; return; } // เดิม: ภารกิจเดินทาง/เก็บสมุนไพรไม่ตอบโต้ ทำให้ดูเหมือนไม่ตี
  if (mode === 'fight' && p.auto.range > 0 && !p.auto.anchor && !inTown()) p.auto.anchor = { x: p.x, y: p.y }; // ปักจุดอัตโนมัติเมื่อออกนอกเมือง
  if (mode === 'fight' && rangeOn()) { const z = bestZoneFor(p.lv), an = p.auto.anchor; G.autoState = 'ล่าในวง ' + p.auto.range + ' ช่อง';
    if (!autoFight(m => m.grp.zone === z.id && !m.boss)) { if (dist(p, an) > 60) goTo(an.x, an.y); else { G.moveTo = null; G.path = []; G.autoState = 'รอมอนเกิดในวง'; } }
    return; }
  if (mode === 'fight') { const z = bestZoneFor(p.lv); G.autoState = 'ต่อสู้ใน ' + z.name;
    if (!autoFight(m => m.grp.zone === z.id && !m.boss || m.state === 'chase')) goTo(...Object.values(nearGroup(z)));
    return; }
  if (mode === 'explore') { G.autoState = 'สำรวจ';
    const h = nearHerb(260); if (h && !(G.target && G.target.alive)) { if (dist(h, p) < 30) gatherHerb(h); else goTo(h.x, h.y); return; }
    if (G.target && G.target.alive) { autoFight(); return; }
    if (!G.moveTo || !G.path.length) { const zs = ZONES.filter(z => !z.safe && !z.dungeon && z.lv[0] <= p.lv + 4); const z = pick(zs); goTo((z.x + z.w * rnd(.15, .85)) * TILE, (z.y + z.h * rnd(.15, .85)) * TILE); }
    autoFight(m => dist(m, p) < 180); return; }
  // ภารกิจ
  const q = curQuest();
  if (!q) { p.auto.mode = 'fight'; return; }
  if (questDone()) { const n = NPCS.find(x => x.id === q.giver); G.autoState = 'ส่งภารกิจที่ ' + n.name;
    if (Math.hypot(n.tx * TILE - p.x, n.ty * TILE - p.y) < 60) { turnInQuest(); UI.refresh(); } else { G.target = null; goTo(n.tx * TILE, n.ty * TILE + 30); } return; }
  const z = ZONES[q.zone]; G.autoState = 'ภารกิจ: ' + q.name;
  if (q.type === 'gear') { const bz = bestZoneFor(p.lv); G.autoState = 'ใส่รูนที่มะลิเพื่อส่งภารกิจ · ระหว่างนี้ล่าใน ' + bz.name; if (!autoFight(m => m.grp.zone === bz.id && !m.boss || m.state === 'chase')) goTo(...Object.values(nearGroup(bz))); return; }
  if (q.type === 'reach') { goTo(...Object.values(zoneCenter(z))); return; }
  if (q.type === 'level') { const bz = bestZoneFor(p.lv); if (!autoFight(m => m.grp.zone === bz.id && !m.boss || m.state === 'chase')) goTo(...Object.values(nearGroup(bz))); return; }
  if (q.type === 'herb') { if (G.target && G.target.alive) { autoFight(); return; } const h = nearHerbIn(z); if (h) { if (dist(h, p) < 30) gatherHerb(h); else goTo(h.x, h.y); } else { G.autoState = 'ไม่มีสมุนไพรให้เก็บตอนนี้ · ล่ามอนรอ'; if (!autoFight(m => m.grp.zone === z.id && !m.boss)) goTo(...Object.values(zoneCenter(z))); } return; }
  if (q.type === 'boss') { const b = G.mons.find(m => m.boss && m.grp.zone === z.id); const need = Math.min(MAX_LV, z.lv[1] + 2); if (p.lv < need) { G.autoState = 'เก็บเวลก่อนสู้บอส (แนะนำ Lv' + need + ')'; const bz = bestZoneFor(p.lv); if (!autoFight(m => m.grp.zone === bz.id && !m.boss || m.state === 'chase')) goTo(...Object.values(nearGroup(bz))); return; }
    if (b && b.alive) { if (!autoFight(m => m === b || m.state === 'chase')) goTo(b.x, b.y); } else { G.autoState = 'รอบอสเกิดใหม่'; autoFight(m => m.grp.zone === z.id); } return; }
  const want = q.type === 'kill' ? (m => m.type === q.mob && m.grp.zone === q.zone || m.state === 'chase') : (m => m.grp.zone === q.zone && MON[m.type].drops.some(d => d[0] === q.item) || m.state === 'chase');
  if (!autoFight(want)) { const tm = G.mons.filter(m => m.alive && want(m)); if (tm.length) { const t = tm.sort((a, b) => dist(a, p) - dist(b, p))[0]; goTo(t.x, t.y); } else goTo(...Object.values(zoneCenter(z))); }
}
function nearGroup(z) { const ms = G.mons.filter(m => m.alive && m.grp.zone === z.id && !m.boss); if (!ms.length) return zoneCenter(z); const t = ms.sort((a, b) => dist(a, G.p) - dist(b, G.p))[0]; return { x: t.x, y: t.y }; }
function nearHerbIn(z) { let b = null, bd = 1e9; for (const h of MAP.herbs) if (h.t <= 0 && h.zone === z.id) { const d = dist(h, G.p); if (d < bd) { bd = d; b = h; } } return b; }

// ตรวจออโต้ติด: ถ้าไม่ขยับและไม่ได้ตีอะไรนาน ให้ข้ามเป้าหมาย/เส้นทางนั้น
function stuckCheck(dt) { const p = G.p; G.sk = G.sk || { t: 0, x: p.x, y: p.y }; G.sk.t += dt; if (G.sk.t < 4) return;
  const moved = Math.hypot(p.x - G.sk.x, p.y - G.sk.y), idle = G.t - (G.lastHit || 0) > 6;
  if (moved < 30 && idle && (G.moveTo || G.target)) { if (G.target) G.target.ign = G.t + 45; G.target = null; G.moveTo = null; G.path = [];
    const a = rnd(0, 6.28); for (let d = 120; d > 0; d -= 20) { const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!blocked(x, y) && lineClear(p, { x, y })) { G.moveTo = { x, y }; G.path = [{ x, y }]; break; } } }
  G.sk = { t: 0, x: p.x, y: p.y }; }

// ท่าพิเศษของบอสดันเจี้ยน
function bossSpecial(m, M) {
  const p = G.p; m.skA = .6; m.atkA = 0;
  if (m.type === 'ruin_golem') { m.special = 1; const tx = p.x, ty = p.y;
    G.fx.push({ k: 'mark', x: tx, y: ty, r: 120, t: 0, life: .7, c: '#4ab4ff', then: () => { playFx('nova', 'cold', tx, ty + 4, { s: 1.1, shake: 12 }); playFx('burst', 'phys', tx, ty, { s: .9 }); }, hurt: { x: tx, y: ty, r: 120, d: m.atk * 1.7 } });
  } else { m.special = Math.random() < .5 ? 1 : 0;
    if (m.special) { const tx = p.x, ty = p.y; G.fx.push({ k: 'mark', x: tx, y: ty, r: 130, t: 0, life: .8, c: '#c050ff', then: () => { playFx('pillar', 'shadow', tx, ty + 4, { s: 1, shake: 10 }); playFx('nova', 'arcane', tx, ty, { s: 1.2 }); }, hurt: { x: tx, y: ty, r: 130, d: m.atk * 1.8 } }); }
    else for (let i = -2; i <= 2; i++) shoot(m.x + m.dir * 60, m.y - 60, p.x, p.y - 16, m.atk * .8, 'fire', { spd: 360, life: 1.4, enemy: 1, r: 14, off: i * .14 });
  }
}
