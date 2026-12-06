// ===== เอนจินเกม: สถานะ ต่อสู้ ดรอป AI ออโต้ =====
const W = 1280, H = 720;
let G = null, UID = 1;
const rnd = (a, b) => a + Math.random() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[(Math.random() * a.length) | 0];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.floor(n).toLocaleString('en-US');

function newPlayer(name, look) {
  const t = ZONES[0];
  return { name, look, cls: 'novice', lv: 1, xp: 0, x: 20 * TILE, y: 55 * TILE, dir: 1, str: 6, dex: 5, agi: 5, int: 5, vit: 6, statPts: 0, skillPts: 1,
    skills: { n1: 1 }, rand: [], hotbar: ['n1', null, null, null, null, null], equip: {}, inv: [], gold: 100, shards: 0, diamond: 0, bagSize: 48,
    quest: { idx: 0, prog: 0, done: [] }, kills: {}, buffs: [], cds: {}, hp: 1, mp: 1, auto: { on: false, mode: 'quest', potHp: 35, potMp: 20, range: 0, anchor: null, autoStat: false }, potSlot: ['hp1', 'mp1'] };
}
function newGame(name, look) {
  const p = newPlayer(name, look);
  addItem(p, { kind: 'potion', id: 'hp1', n: 5 }); addItem(p, { kind: 'potion', id: 'mp1', n: 3 });
  const sw = makeGear('sword', 0, 0, 1); sw.aff = {}; p.equip.weapon = sw;
  G = { p, mons: [], proj: [], fx: [], drops: [], texts: [], t: 0, msg: [], market: {}, marketT: 0, shop: [], shopT: 0, dialog: null, delay: [], sfx: [], corpses: [], shake: 0, others: new Map(), target: null, moveTo: null, path: [] };
  refreshMarket(); spawnAll(); const s = stats(p); p.hp = s.hp; p.mp = s.mp; refreshShop();
}

// ---------- ไอเทม ----------
function makeGear(baseKey, tier, rar, lv) {
  const B = BASES[baseKey], R = RARITY[rar];
  const it = { uid: UID++, kind: 'gear', base: baseKey, slot: B.slot, tier, lv, rar, name: B.names[tier], plus: 0, aff: {}, runes: [], sockets: 0 };
  const sc = 1 + tier * 1.25 + lv * .06;
  if (B.dmg) it.dmg = Math.round(B.dmg * sc * (1 + rar * .15));
  if (B.def) it.def = Math.round(B.def * sc * (1 + rar * .15));
  if (B.str) it.aff.str = Math.round(B.str * (1 + tier)); // ดาบเพิ่ม STR
  if (B.int) it.aff.int = Math.round(B.int * (1 + tier));
  if (B.dex) it.aff.dex = Math.round(B.dex * (1 + tier));
  const n = irnd(R.affix[0], R.affix[1]);
  for (let i = 0; i < n; i++) { const a = pick(AFFIX); const v = rnd(a.v[0], a.v[1]) * (1 + lv / 8); it.aff[a.k] = +((it.aff[a.k] || 0) + (a.pct ? v : Math.round(v))).toFixed(1); }
  if (B.sockets) { const r = Math.random(); it.sockets = r < .45 ? 0 : Math.min(B.sockets, 1 + ((Math.random() * B.sockets) | 0)); }
  if (rar === 3) it.name = pick(['พิโรธ', 'คำสาป', 'ราชันย์', 'วิญญาณ', 'โลหิต']) + '·' + it.name;
  return it;
}
function randomGear(lv, rarBoost) {
  const tier = clamp(Math.floor((lv - 1) / 10 + (Math.random() < .2 ? 1 : 0)), 0, 4);
  let r = Math.random() - (rarBoost || 0), rar = r < .02 ? 3 : r < .12 ? 2 : r < .45 ? 1 : 0;
  const keys = Object.keys(BASES); let k = pick(keys);
  return makeGear(k, tier, rar, lv);
}
function itemValue(it) {
  if (it.kind === 'gear') return Math.round((25 + Math.pow(it.lv, 1.6) * 6) * RARITY[it.rar].mul * (1 + it.sockets * .2 + it.runes.length * .4 + it.plus * .15));
  if (it.kind === 'potion') return POTIONS.find(p => p.id === it.id).price;
  if (it.kind === 'rune') return RUNES.find(r => r.id === it.id).price;
  if (it.kind === 'mat') return Math.round(MATS[it.id].price * (G.market[it.id] || 1));
  return 1;
}
function itemName(it) {
  if (it.kind === 'gear') { const rw = runeword(it); return (rw ? '『' + rw.name + '』 ' : '') + it.name + (it.plus ? ' +' + it.plus : ''); }
  if (it.kind === 'potion') return POTIONS.find(p => p.id === it.id).name;
  if (it.kind === 'rune') return RUNES.find(r => r.id === it.id).name;
  if (it.kind === 'mat') return MATS[it.id].name;
}
function itemColor(it) { return it.kind === 'gear' ? (runeword(it) ? '#c8a860' : RARITY[it.rar].color) : it.kind === 'rune' ? '#e8a040' : it.kind === 'potion' ? POTIONS.find(p => p.id === it.id).color : MATS[it.id].rare ? '#6f8dff' : '#cfc8b8'; }
const BAG = 48;
const bagCap = p => Math.min(BAG_MAX, Math.max(BAG, (p.bagSize | 0) || BAG));
function bagExpandInfo(p) { const cap = bagCap(p); if (cap >= BAG_MAX) return null; return { cost: BAG_EXP_COST((cap - BAG) / BAG_STEP), to: Math.min(BAG_MAX, cap + BAG_STEP) }; }
// ไอเทมเควสต์ = วัตถุดิบที่ภารกิจหลักตอนนี้ต้องใช้ (ขาย/ทิ้งไม่ได้จนกว่าจะส่งเควสต์)
function isQuestItem(it) { const q = typeof curQuest === 'function' ? curQuest() : null; return !!(q && q.item && it && it.kind === 'mat' && it.id === q.item); }
// จัดไอเทมเข้า 8 หมวด: weapon armor accessory consumable material quest enhancement misc
function itemCat(it) {
  if (!it) return 'misc';
  if (it.kind === 'gear') return it.slot === 'weapon' ? 'weapon' : (it.slot === 'amulet' || it.slot === 'ring1' || it.slot === 'ring2') ? 'accessory' : 'armor';
  if (it.kind === 'potion') return 'consumable';
  if (it.kind === 'rune') return 'enhancement';
  if (it.kind === 'mat') { const M = MATS[it.id] || {};
    if (isQuestItem(it)) return 'quest';
    if (it.id === 'ore' || it.id === 'core') return 'enhancement'; // แร่/แก่นมอนสเตอร์ ใช้เจาะรู + ตีบวก
    if (M.heal || M.mana) return 'consumable'; // สมุนไพรกินได้
    if (M.rare) return 'misc'; // ของสะสมหายาก
    return 'material'; }
  return 'misc';
}
function combatPower() { const s = ST || stats(G.p); return Math.round(Math.max(s.ppower, s.mpower) * 6 + s.armor * 3 + s.maxHp * .5 + s.maxMp * .2); }
function addItem(p, it) {
  const cap = bagCap(p);
  if (it.kind !== 'gear') { const ex = p.inv.find(x => x.kind === it.kind && x.id === it.id); if (ex) { ex.n += it.n || 1; return true; } }
  if (p.inv.length >= cap && p.auto.on && autoSellJunk(p)) { }
  if (p.inv.length >= cap) { note('กระเป๋าเต็ม!', '#ff5a5a'); return false; }
  if (it.kind !== 'gear') it.n = it.n || 1;
  p.inv.push(it); return true;
}
function autoSellJunk(p) { let t = 0, n0 = p.inv.length; p.inv = p.inv.filter(it => { const q = curQuest(); const junk = (it.kind === 'gear' && it.rar <= 2 && !it.runes.length && gearScore(p, it) <= gearScore(p, p.equip[it.slot === 'ring1' ? 'ring1' : it.slot])) || (it.kind === 'mat' && !MATS[it.id].heal && !MATS[it.id].mana && !['ore', 'core'].includes(it.id) && !(q && q.item === it.id)); if (junk) t += Math.round(sellPrice(it) * (it.n || 1) * .6); return !junk; }); if (p.inv.length < n0) { p.gold += t; note('กระเป๋าเต็ม: ขายของทั่วไปอัตโนมัติ +' + fmt(t) + ' ทอง (60%)', '#f2d24b'); return true; } return false; }
function gearScore(p, it) { if (!it) return -1; let s = (it.dmg || 0) * 3 * (1 + it.plus * .08) + (it.def || 0) * 1.5 * (1 + it.plus * .08) + it.runes.length * 8; for (const k in it.aff) s += (['atkP', 'crit', 'leech', 'speed', 'gold'].includes(k) ? 3 : 1) * it.aff[k] * (k === CLASSES[p.cls].stat ? 2 : 1);
  if (it.slot === 'weapon') { const want = CLASSES[p.cls].base || 'sword'; if (it.base !== want) s *= .4; } return s; }
function autoEquip(p, it) { if (it.lv > p.lv + 3) return; let slot = it.slot; if (slot === 'ring1') slot = !p.equip.ring1 ? 'ring1' : !p.equip.ring2 ? 'ring2' : (gearScore(p, p.equip.ring1) < gearScore(p, p.equip.ring2) ? 'ring1' : 'ring2');
  if (slot === 'offhand' && p.equip.weapon && p.equip.weapon.base === 'bow') return; if (it.base === 'bow' && p.equip.offhand) return;
  if (gearScore(p, it) > gearScore(p, p.equip[slot]) * 1.05) { const old = p.equip[slot]; p.equip[slot] = it; p.inv.splice(p.inv.indexOf(it), 1); if (old) p.inv.push(old); note('ออโต้สวมใส่ ' + itemName(it), itemColor(it)); } }
function countItem(p, kind, id) { const x = p.inv.find(i => i.kind === kind && i.id === id); return x ? x.n : 0; }
function takeItem(p, kind, id, n) { const x = p.inv.find(i => i.kind === kind && i.id === id); if (!x || x.n < n) return false; x.n -= n; if (x.n <= 0) p.inv.splice(p.inv.indexOf(x), 1); return true; }
function runeword(it) {
  if (!it.runes.length || it.runes.length !== it.sockets) return null;
  const type = it.slot === 'weapon' ? 'weapon' : 'armor';
  return RUNEWORDS.find(w => w.type === type && w.seq.length === it.runes.length && w.seq.every((r, i) => r === it.runes[i])) || null;
}

// ---------- สเตตัส ----------
function stats(p) {
  if (p.agi == null) p.agi = 5;
  const s = { str: p.str, dex: p.dex, agi: p.agi, int: p.int, vit: p.vit, hp: 0, mp: 0, atk: 0, atkP: 0, def: 0, crit: 5, leech: 0, gold: 0, speed: 0, fire: 0, cold: 0, wdmg: 3 };
  const add = o => { for (const k in o) s[k] = (s[k] || 0) + o[k]; };
  for (const sl of SLOTS) { const it = p.equip[sl]; if (!it) continue;
    const pm = 1 + it.plus * .08; if (it.dmg) s.wdmg = it.dmg * pm; if (it.def) s.def += it.def * pm; add(it.aff);
    for (const r of it.runes) { const R = RUNES.find(x => x.id === r); add(sl === 'weapon' ? R.weapon : R.armor); }
    const rw = runeword(it); if (rw) add(rw.bonus); }
  for (const b of p.buffs) add(b.s);
  const main = CLASSES[p.cls].stat;
  s.maxHp = Math.round(70 + p.lv * 12 + s.vit * 11 + s.hp); s.maxMp = Math.round(25 + p.lv * 3 + s.int * 5 + s.mp);
  // STR = กายภาพ · INT = เวท · DEX = ตีไกล/แม่นยำ/ลดเวลาร่าย · AGI = ตีไว/หลบ · VIT = HP/เกราะ
  const base = s.wdmg + s.atk + p.lv, mul = 1 + s.atkP / 100;
  s.ppower = (base + s.str * (main === 'str' ? 1.4 : .8) + s.dex * (main === 'dex' ? 1.4 : .3) + (main === 'int' ? s.int * .6 : 0)) * mul;
  s.mpower = (base + s.int * (main === 'int' ? 1.4 : .9) + (main !== 'int' ? s[main] * .6 : 0)) * mul;
  s.power = main === 'int' ? s.mpower : s.ppower;
  s.armor = s.def + s.dex * .3 + p.lv + s.vit * .25; s.moveSpd = 190 * (1 + s.speed / 100);
  s.ranged = p.equip.weapon && (p.equip.weapon.base === 'bow' || p.equip.weapon.base === 'staff');
  s.aspd = s.agi * .8; s.dodge = Math.min(45, s.agi * .35 + s.dex * .05); s.acc = 70 + s.dex * 1.2 + p.lv;
  s.castMul = clamp(1 - s.dex * .006, .35, 1); s.rangeBonus = s.ranged ? Math.min(170, s.dex * 2.5) : 0;
  s.hp = s.maxHp; s.mp = s.maxMp; return s;
}
let ST = null; // cache ต่อเฟรม

// ---------- มอนสเตอร์ ----------
function spawnAll() {
  // ทุกเครื่องใช้ seed เดียวกัน → มอนสเตอร์/บอสอยู่ตำแหน่งเดียวกันในโลกออนไลน์
  const R0 = Math.random; Math.random = mulberry(424242);
  try { spawnAllInner(); } finally { Math.random = R0; }
}
function spawnAllInner() {
  G.mons = []; let gid = 0;
  for (const z of ZONES) { if (z.safe) continue;
    for (let g = 0; g < z.groups; g++) { const home = findSpot(z, .1, .9); const lv = Math.round(z.lv[0] + (z.lv[1] - z.lv[0]) * (g / (z.groups - 1)) * .9);
      const grp = { id: gid++, zone: z.id, home, lv, dead: 0, respawn: 0 };
      for (let k = 0; k < 4; k++) G.mons.push(makeMon(pick(z.mobs), lv + irnd(0, 1), home, grp, false)); }
    const bh = findSpot(z, .75, .95); G.mons.push(makeMon(z.boss, z.lv[1] + 1, bh, { id: gid++, zone: z.id, home: bh, boss: 1 }, true));
  }
}
function findSpot(z, a, b) { const c = { x: (z.x + z.w / 2) * TILE, y: (z.y + z.h / 2) * TILE }; for (let i = 0; i < 300; i++) { const x = (z.x + z.w * rnd(a, b)) * TILE, y = (z.y + z.h * rnd(.1, .9)) * TILE; if (!blocked(x, y) && !blocked(x + 40, y) && !blocked(x - 40, y) && (i > 250 || blocked(c.x, c.y) || lineClear({ x, y }, c))) return { x, y }; } return { x: (z.x + z.w / 2) * TILE, y: (z.y + z.h / 2) * TILE }; }
function makeMon(type, lv, home, grp, boss) {
  const M = MON[type], elite = !boss && Math.random() < .06, mult = boss ? (M.dboss ? 8 : 5) : elite ? 2.4 : 1;
  const hp = Math.round((28 + lv * 20 + lv * lv * 1.1) * M.hp * mult);
  return { type, lv, boss, elite, x: home.x + rnd(-50, 50), y: home.y + rnd(-50, 50), home, grp, hp, maxHp: hp, atk: (3 + lv * 2.2 + lv * lv * .03) * M.atk * (boss ? (M.dboss ? 1.3 : 1.15) : elite ? 1.3 : 1),
    def: lv * 1.6, spd: M.spd * (elite ? 1.15 : 1), range: M.range * (boss ? 1.3 : 1), ranged: M.ranged, cd: 0, state: 'idle', wt: 0, wx: home.x, wy: home.y, anim: Math.random() * 4, slow: 0, dot: 0, hit: 0, alive: true,
    name: boss ? BOSS_TITLE[type] : (elite ? 'สุดยอด' : '') + M.name };
}
function respawnTick(dt) {
  for (const m of G.mons) if (!m.alive && !(m.boss && bossShared())) { m.rt -= dt; if (m.rt <= 0) { const nm = makeMon(m.type, m.lv, m.home, m.grp, m.boss); Object.assign(m, nm); } }
}

// ---------- ต่อสู้ ----------
function dmgToMon(m, raw, el, opt) {
  if (!m.alive) return;
  if (!(opt && opt.noMiss)) { const eva = 30 + m.lv * 2 + (m.boss ? 15 : 0), hc = clamp(.8 + (ST.acc - eva) / 250, .55, .97); // ความแม่นยำ (DEX)
    if (Math.random() > hc) { floatText(m.x, m.y - 40, 'พลาด', '#9a9a9a'); if (m.state === 'idle') m.state = 'chase'; return; } }
  const s = ST; let crit = Math.random() * 100 < s.crit; let d = raw * (crit ? 1.9 : 1);
  if (el === 'fire') d += s.fire; if (el === 'cold') d += s.cold;
  d = Math.max(1, Math.round(d * 100 / (100 + m.def) * rnd(.9, 1.1)));
  m.hp -= d; m.hit = .12; if (m.boss && bossShared()) netBossHit(m, d); VFX.hit(m.x, m.y - (m.boss ? 40 : 20), crit ? '#ffd84a' : EL_COLOR[el] || '#fff', crit ? 12 : 5); if (crit) G.shake = Math.max(G.shake || 0, 4); G.lastHit = G.t; if (m.state === 'idle') m.state = 'chase';
  if (opt && opt.slow) m.slow = 2.5; if (opt && opt.dot) m.dot = 4;
  if (s.leech) G.p.hp = Math.min(s.maxHp, G.p.hp + d * s.leech / 100);
  floatText(m.x, m.y - 40, fmt(d), crit ? '#ffd84a' : EL_COLOR[el] || '#fff', crit);
  for (const n of G.mons) if (n.alive && n.grp === m.grp && n.state === 'idle') n.state = 'chase'; // ฝูงช่วยกัน
  if (m.hp <= 0) { if (m.boss && bossShared()) m.hp = 1; else killMon(m); }
}
function killMon(m) {
  m.alive = false; m.rt = m.boss ? 90 : 25; const p = G.p;
  G.corpses.push({ m: { ...m, dying: 0 }, t: 0 }); VFX.soul(m.x, m.y - 14, m.boss ? '#ff4a3a' : m.elite ? '#7aa8ff' : '#b48cff'); playFx(m.boss ? 'burst' : 'hit', m.boss ? 'blood' : 'shadow', m.x, m.y - 20, { s: m.boss ? 1.4 : .8, shake: m.boss ? 10 : 0 });
  const xp = Math.round((10 + Math.pow(m.lv, 1.6) * 4) * (m.boss ? 15 : m.elite ? 3 : 1) * (p.lv > m.lv + 8 ? .2 : 1));
  gainXp(xp); netKill(xp, m); floatText(m.x, m.y - 60, '+' + fmt(xp) + ' XP', '#c8a8ff');
  p.kills[m.type] = (p.kills[m.type] || 0) + 1; questEvent('kill', m);
  if (m.boss) questEvent('boss', m);
  fxBurst(m.x, m.y - 10, m.boss ? '#ff3a2a' : '#8a1a1a', m.boss ? 40 : 14);
  // ดรอป: ทุกตัวดรอปเหรียญ + ยา (โอกาส) + วัตถุดิบ
  const L = m.lv, k = m.boss ? 4 : m.elite ? 2 : 1;
  drop(m, { kind: 'gold', n: Math.round((5 + L * 3.2) * rnd(.7, 1.3) * k * (1 + ST.gold / 100)) });
  const potLv = POTIONS.filter(x => x.lv <= L + 2);
  if (Math.random() < .42 || m.boss) drop(m, { kind: 'potion', id: pick(potLv.slice(-3)).id, n: 1 });
  if (Math.random() < .2) drop(m, { kind: 'mat', id: 'wood', n: irnd(1, 2) });
  if (Math.random() < .18) drop(m, { kind: 'mat', id: 'ore', n: irnd(1, 2) });
  if (Math.random() < .18) drop(m, { kind: 'mat', id: 'fiber', n: irnd(1, 2) });
  if (Math.random() < (m.boss ? 1 : m.elite ? .4 : .06)) drop(m, { kind: 'mat', id: 'core', n: m.boss ? 3 : 1 });
  for (const d of MON[m.type].drops) if (Math.random() < d[2] * (m.elite ? 1.6 : 1)) drop(m, { kind: 'mat', id: d[0], n: 1 });
  for (let i = 0; i < k; i++) if (Math.random() < (m.boss ? 1 : m.elite ? .5 : .1)) drop(m, randomGear(L, m.boss ? .3 : m.elite ? .1 : 0));
  if (Math.random() < (m.boss ? .7 : m.elite ? .15 : .025)) { const mx = clamp(Math.floor(L / 2.5) + (m.boss ? 1 : 0), 0, 19); drop(m, { kind: 'rune', id: 'r' + irnd(Math.max(0, mx - 4), mx), n: 1 }); }
  if (m.boss || m.elite) drop(m, { kind: 'shard', n: m.boss ? irnd(5, 10) : irnd(1, 3) });
  if (m.boss) drop(m, { kind: 'diamond', n: MON[m.type].dboss ? irnd(5, 8) : irnd(2, 4) }); else if (m.elite && Math.random() < .3) drop(m, { kind: 'diamond', n: 1 });
  if (G.target === m) G.target = null;
}
function drop(m, it) { G.drops.push({ x: m.x + rnd(-36, 36), y: m.y + rnd(-26, 26), it, t: 0, life: 90 }); }
function pickupTick(dt) {
  const p = G.p, rad = p.auto.on ? 150 : 46;
  for (let i = G.drops.length - 1; i >= 0; i--) { const d = G.drops[i]; d.t += dt; d.life -= dt;
    if (d.life <= 0) { G.drops.splice(i, 1); continue; }
    const dd = dist(d, p); if (dd < rad) { if (dd > 30) { d.x += (p.x - d.x) * dt * 6; d.y += (p.y - d.y) * dt * 6; continue; }
      const it = d.it; let ok = true;
      if (it.kind === 'gold') { p.gold += it.n; floatText(p.x, p.y - 70, '+' + fmt(it.n) + ' ทอง', '#f2d24b'); }
      else if (it.kind === 'diamond') { p.diamond = (p.diamond | 0) + it.n; floatText(p.x, p.y - 70, '+' + it.n + ' เพชร', '#7ad8ff'); }
      else if (it.kind === 'shard') { p.shards += it.n; floatText(p.x, p.y - 70, '+' + it.n + ' เศษวิญญาณ', '#b48cff'); }
      else { ok = addItem(p, it); if (ok && it.kind === 'gear' && p.auto.on) autoEquip(p, it); if (ok) note('ได้รับ ' + itemName(it) + (it.n > 1 ? ' ×' + it.n : ''), itemColor(it)); questEvent('collect'); }
      if (ok) G.drops.splice(i, 1); } }
}
function hurtPlayer(raw, from) {
  const p = G.p; if (p.dead) return; if (from !== 'aoe' && Math.random() * 100 < ST.dodge) { floatText(p.x, p.y - 50, 'หลบ!', '#9fe0ff'); return; } // หลบหลีก (AGI)
  const d = Math.max(1, Math.round(raw * 100 / (100 + ST.armor) * rnd(.85, 1.15)));
  p.hp -= d; p.hurt = .15; VFX.hit(p.x, p.y - 34, '#ff3a3a', 6); floatText(p.x, p.y - 50, '-' + d, '#ff4a4a'); if (d > ST.maxHp * .12) G.shake = Math.max(G.shake || 0, 5);
  if (p.hp <= 0) die();
}
function die() {
  const p = G.p; p.dead = 3; p.casting = null; G.deaths = (G.deaths || []); G.deaths.push((G.zone ? G.zone.id : -1) + ':' + (G.target ? G.target.type + (G.target.boss ? 'B' : '') : '-') + ':L' + p.lv); const loss = Math.floor(p.gold * .1); p.gold -= loss; note('คุณล้มลง… เสียทอง ' + fmt(loss), '#ff4a4a');
  G.target = null; G.moveTo = null; G.path = [];
}
function gainXp(x) {
  const p = G.p; if (p.lv >= MAX_LV) return; p.xp += x;
  while (p.lv < MAX_LV && p.xp >= xpNeed(p.lv)) { p.xp -= xpNeed(p.lv); p.lv++; p.statPts += 5; p.skillPts += 1;
    ST = stats(p); p.hp = ST.maxHp; p.mp = ST.maxMp; playFx('pillar', 'holy', p.x, p.y + 4, { net: 1, s: .8, follow: p, dur: 1.1 }); note('เลเวลอัป! เลเวล ' + p.lv, '#ffd84a'); UI.levelUp && UI.levelUp();
    if (p.lv === CLASS_PICK_LV && p.cls === 'novice') UI.chooseClass();
    if (p.lv === SUB_PICK_LV && p.cls !== 'novice' && !p.sub) UI.chooseSub();
    if ((p.lv === 25 || p.lv === 40) && p.cls !== 'novice') grantRandomSkill();
    questEvent('level'); }
  if (p.lv >= MAX_LV) p.xp = 0;
}
function grantRandomSkill() {
  const p = G.p, sk = randomSkill(p.lv); p.rand.push(sk); p.skills[sk.id] = 1; const i = p.hotbar.indexOf(null); if (i >= 0) p.hotbar[i] = sk.id;
  note('สุ่มได้สกิลใหม่: ' + sk.name, '#ff9a3a'); UI.toast('สกิลลับปลดล็อก: ' + sk.name);
}
function allSkills(p) { return [...CLASSES.novice.skills, ...(p.cls !== 'novice' ? CLASSES[p.cls].skills : []), ...p.rand]; }
function getSkill(id) { return allSkills(G.p).find(s => s.id === id); }

// ---------- ร่ายสกิล ----------
function basicAttack(tx, ty) {
  const p = G.p; if (p.casting || p.cds._atk > 0) return; p.cds._atk = .55 / (1 + ST.speed / 200 + ST.aspd / 100); p.atkAnim = .2; p.dir = tx < p.x ? -1 : 1;
  const el = CLASSES[p.cls].stat === 'int' ? 'arcane' : 'phys';
  if (ST.ranged) shoot(p.x, p.y - 20, tx, ty, powerOf(el), el, { spd: 560, life: .7 + ST.rangeBonus / 560 });
  else meleeArc(tx, ty, powerOf(el), 1, el, 70);
}
function meleeArc(tx, ty, dmg, hits, el, rng, opt) {
  const p = G.p, a = Math.atan2(ty - p.y, tx - p.x);
  playFx('slash', el, p.x + Math.cos(a) * 14, p.y - 22 + Math.sin(a) * 8, { net: 1, rot: (Math.cos(a) < 0 ? ((a - Math.PI + 9 * Math.PI) % (2 * Math.PI)) - Math.PI : a) * .5, flip: Math.cos(a) < 0, s: rng > 75 ? .85 : .7, dur: .24 });
  for (const m of G.mons) if (m.alive) { const d = dist(m, p); if (d < rng + (m.boss ? 30 : 0)) { const da = Math.abs(((Math.atan2(m.y - p.y, m.x - p.x) - a + 9.42) % 6.283) - 3.14); if (da < 1.2 || d < 30) for (let h = 0; h < hits; h++) G.delay.push({ t: h * .11, f: () => dmgToMon(m, dmg, el, opt) }); } }
}
function shoot(x, y, tx, ty, dmg, el, o) {
  const a = Math.atan2(ty - y, tx - x) + (o.off || 0); G.proj.push({ x, y, vx: Math.cos(a) * o.spd, vy: Math.sin(a) * o.spd, dmg, el, life: o.life || 1, pierce: o.pierce || 0, hitSet: new Set(), slow: o.slow, dot: o.dot, enemy: o.enemy, r: o.r || 8 });
  if (!o.enemy) netProj(G.proj[G.proj.length - 1]);
}
function castSkill(id, tx, ty) {
  const p = G.p, sk = getSkill(id); if (!sk || p.dead) return false; const lv = p.skills[id] || 0;
  if (lv < 1) { note('ยังไม่ได้เรียนสกิลนี้', '#aaa'); return false; }
  if (p.casting) return false;
  if (p.cds[id] > 0) return false; if (p.mp < sk.mp) { note('มานาไม่พอ', '#5a8aff'); return false; }
  const ct = castTimeOf(sk);
  if (ct > .05) { p.casting = { id, t: 0, dur: ct, tx, ty, tgt: G.target && G.target.alive ? G.target : null, name: sk.name }; p.dir = tx < p.x ? -1 : 1; p.castAnim = ct; return true; } // เริ่มร่าย: แสดงหลอดร่ายเวท
  return releaseSkill(id, tx, ty);
}
// เวลาร่ายพื้นฐานตามประเภทสกิล (DEX ช่วยลดเวลา)
const CAST = { melee: 0, dash: 0, buff: .6, heal: .9, proj: .5, multi: .75, aoe: 1, nova: .8 };
const MAGIC_EL = ['fire', 'cold', 'arcane', 'bolt', 'shadow', 'holy'];
function powerOf(el) { return MAGIC_EL.includes(el) ? ST.mpower : ST.ppower; }
function castBase(sk) { return sk.ct != null ? sk.ct : (CAST[sk.t] || 0); }
function castTimeOf(sk) { return castBase(sk) * ST.castMul; }
function cancelCast() { const p = G.p; if (p.casting) { p.casting = null; p.castAnim = 0; note('ยกเลิกการร่าย', '#aaa'); } }
function tickCast(dt) {
  const p = G.p, c = p.casting; if (!c) return; c.t += dt; p.castAnim = .3; p.moving = false;
  if (c.tgt && c.tgt.alive) { c.tx = c.tgt.x; c.ty = c.tgt.y - 10; } p.dir = c.tx < p.x ? -1 : 1;
  if (c.t >= c.dur) { p.casting = null; const sk = getSkill(c.id); if (!sk || p.dead) return; if (p.mp < sk.mp) { note('มานาไม่พอ', '#5a8aff'); return; } releaseSkill(c.id, c.tx, c.ty); }
}
function releaseSkill(id, tx, ty) {
  const p = G.p, sk = getSkill(id); if (!sk || p.dead) return false; const lv = p.skills[id] || 0;
  p.mp -= sk.mp; p.cds[id] = sk.cd; p.atkAnim = .22; p.dir = tx < p.x ? -1 : 1; if (sk.t !== 'melee') { p.castAnim = .4; p.atkAnim = 0; }
  const dmg = powerOf(sk.el) * (sk.m + sk.ml * (lv - 1)), o = { slow: sk.slow, dot: sk.dot };
  switch (sk.t) {
    case 'melee': meleeArc(tx, ty, dmg, sk.hits || 1, sk.el, 80, o); break;
    case 'proj': shoot(p.x, p.y - 20, tx, ty, dmg, sk.el, { spd: 600, life: .9 + ST.rangeBonus / 600, pierce: sk.pierce || 0, r: 10, ...o }); break;
    case 'multi': for (let i = 0; i < sk.n; i++) shoot(p.x, p.y - 20, tx, ty, dmg, sk.el, { spd: 600, life: .8 + ST.rangeBonus / 600, off: (i - (sk.n - 1) / 2) * .17, ...o }); break;
    case 'aoe': G.fx.push({ k: 'mark', x: tx, y: ty, r: sk.r, t: 0, life: .5, c: EL_COLOR[sk.el], then: () => { fxBurst(tx, ty, EL_COLOR[sk.el], 14); playFx('burst', sk.el, tx, ty + 8, { net: 1, s: sk.r / 72, shake: 6 }); G.fx.push({ k: 'boom', x: tx, y: ty, r: sk.r, t: 0, life: .35, c: EL_COLOR[sk.el] }); for (const m of G.mons) if (m.alive && dist(m, { x: tx, y: ty }) < sk.r) dmgToMon(m, dmg, sk.el, o); } }); break;
    case 'nova': playFx('nova', sk.el, p.x, p.y + 4, { net: 1, s: sk.r / 105, shake: 5 }); G.fx.push({ k: 'boom', x: p.x, y: p.y, r: sk.r, t: 0, life: .35, c: EL_COLOR[sk.el] }); for (const m of G.mons) if (m.alive && dist(m, p) < sk.r) dmgToMon(m, dmg, sk.el, o); break;
    case 'buff': { const s = {}; for (const k in sk.buff) s[k] = sk.buff[k] + (sk.bl || 0) * (lv - 1); p.buffs = p.buffs.filter(b => b.id !== id); p.buffs.push({ id, s, t: sk.dur, name: sk.name }); playFx('buff', sk.el, p.x, p.y + 6, { net: 1, s: .5, follow: p }); break; }
    case 'heal': { const h = Math.round(ST.maxHp * (sk.m + sk.ml * (lv - 1))); p.hp = Math.min(ST.maxHp, p.hp + h); floatText(p.x, p.y - 60, '+' + h, '#7aff7a'); playFx('heal', sk.el === 'holy' || sk.el === 'blood' || sk.el === 'poison' ? sk.el : 'holy', p.x, p.y + 4, { net: 1, s: .75, follow: p }); break; }
    case 'dash': { const a = Math.atan2(ty - p.y, tx - p.x), L2 = Math.min(240, Math.hypot(tx - p.x, ty - p.y)); let nx = p.x, ny = p.y;
      for (let d = 0; d < L2; d += 8) { const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (blocked(x, y)) break; nx = x; ny = y; }
      playFx('hit', sk.el, p.x, p.y - 16, { net: 1 }); fxBurst(p.x, p.y, EL_COLOR[sk.el], 8); p.x = nx; p.y = ny; playFx('burst', sk.el, nx, ny, { net: 1, s: .55, shake: 3 });
      if (sk.m > 0) for (const m of G.mons) if (m.alive && dist(m, p) < 80) dmgToMon(m, dmg, sk.el); break; }
  }
  return true;
}
function usePotion(kind) {
  const p = G.p; if (p.cds._pot > 0) return false;
  const list = POTIONS.filter(x => (kind === 'hp' ? (x.hp || x.hpP) : (x.mp || x.mpP)) && countItem(p, 'potion', x.id) > 0);
  if (!list.length) return false; const best = list.sort((a, b) => (b.hp || b.mp || 0) - (a.hp || a.mp || 0))[0];
  return useItemId(best.id);
}
function useItemId(id) {
  const p = G.p, P0 = POTIONS.find(x => x.id === id); if (!P0 || !takeItem(p, 'potion', id, 1)) return false;
  p.cds._pot = .8; const hp = P0.hp || (P0.hpP ? ST.maxHp * P0.hpP : 0), mp = P0.mp || (P0.mpP ? ST.maxMp * P0.mpP : 0);
  if (hp) { p.hp = Math.min(ST.maxHp, p.hp + hp); floatText(p.x, p.y - 64, '+' + Math.round(hp) + ' HP', '#ff5a6a'); }
  if (mp) { p.mp = Math.min(ST.maxMp, p.mp + mp); floatText(p.x, p.y - 80, '+' + Math.round(mp) + ' MP', '#6a9aff'); }
  return true;
}

// ---------- ภารกิจ ----------
function curQuest() { return QUESTS[G.p.quest.idx] || null; }
function questDone() { const q = curQuest(), pr = G.p.quest; if (!q) return false;
  if (q.type === 'collect') return countItem(G.p, 'mat', q.item) >= q.n;
  if (q.type === 'level') return G.p.lv >= q.n;
  if (q.type === 'gear') return Object.values(G.p.equip).some(e => e && e.runes.length >= q.n);
  if (q.type === 'reach' || q.type === 'boss') return pr.prog >= 1;
  return pr.prog >= q.n; }
function questEvent(ev, m) {
  const q = curQuest(); if (!q) return; const pr = G.p.quest;
  if (ev === 'kill' && q.type === 'kill' && m.type === q.mob) pr.prog = Math.min(q.n, pr.prog + 1);
  if (ev === 'boss' && q.type === 'boss' && m.grp.zone === q.zone) pr.prog = 1;
  if (ev === 'herb' && q.type === 'herb') pr.prog = Math.min(q.n, pr.prog + 1);
  if (ev === 'reach' && q.type === 'reach' && m === q.zone) pr.prog = 1;
  if (questDone() && !pr.ready) { pr.ready = 1; note('ภารกิจสำเร็จ! กลับไปหา ' + NPCS.find(n => n.id === q.giver).name, '#7aff7a'); UI.toast('ภารกิจ「' + q.name + '」สำเร็จ'); }
}
function turnInQuest() {
  const q = curQuest(), p = G.p; if (!q || !questDone()) return false;
  if (q.type === 'collect') takeItem(p, 'mat', q.item, q.n);
  const r = q.rew; gainXp(r.xp || 0); p.gold += r.gold || 0; p.skillPts += r.sp || 0; p.shards += r.shards || 0;
  (r.items || []).forEach(id => addItem(p, { kind: 'potion', id, n: 1 }));
  if (r.rune) addItem(p, { kind: 'rune', id: r.rune, n: 1 });
  for (let i = 0; i < (r.gear || 0); i++) addItem(p, randomGear(p.lv, .25));
  p.quest.done.push(q.id); p.quest.idx++; p.quest.prog = 0; p.quest.ready = 0;
  UI.toast('รับรางวัล: ' + [r.xp && fmt(r.xp) + ' XP', r.gold && fmt(r.gold) + ' ทอง', r.sp && r.sp + ' แต้มสกิล', r.rune && RUNES.find(x => x.id === r.rune).name, r.gear && 'อุปกรณ์ ' + r.gear + ' ชิ้น', r.shards && r.shards + ' เศษวิญญาณ'].filter(Boolean).join(' · '));
  questEvent('level'); return true;
}

// ---------- เศรษฐกิจ ----------
function refreshMarket() { for (const k in MATS) { const o = G.market[k] || 1; G.market[k] = +clamp(o + rnd(-.18, .18), .6, 1.6).toFixed(2); } G.marketT = 180; }
function refreshShop() {
  const p = G.p, lv = p.lv; G.shop = [];
  for (const P0 of POTIONS) if (P0.lv <= lv + 3) G.shop.push({ kind: 'potion', id: P0.id, n: 1, inf: 1 });
  for (const k of ['wood', 'ore', 'fiber']) G.shop.push({ kind: 'mat', id: k, n: 1, inf: 1 });
  const rmax = clamp(Math.floor(lv / 4), 1, 8); for (let i = 0; i < 3; i++) G.shop.push({ kind: 'rune', id: 'r' + irnd(0, rmax), n: 1 });
  for (let i = 0; i < 8; i++) { const g = randomGear(lv, 0); if (g.rar > 1) g.rar = 1; G.shop.push(g); }
  G.shopT = 300;
}
function buyPrice(it) { const v = itemValue(it); return Math.round(it.kind === 'mat' ? v * 1.6 : it.kind === 'gear' ? v * 3 : v); }
function sellPrice(it) { const v = itemValue(it); return Math.max(1, Math.round(it.kind === 'mat' ? v : it.kind === 'gear' ? v * .9 : v * .35)); }

// ---------- โน้ต/เอฟเฟกต์ ----------
function note(t, c) { G.msg.push({ t, c: c || '#ddd', life: 6 }); if (G.msg.length > 7) G.msg.shift(); }
function floatText(x, y, t, c, big) { G.texts.push({ x: x + rnd(-10, 10), y, t, c, life: 1, big }); }
function fxBurst(x, y, c, n) { VFX.burst(x, y, c, n); }
function fxRing(x, y, c) { G.fx.push({ k: 'ring', x, y, t: 0, life: .6, c }); }
