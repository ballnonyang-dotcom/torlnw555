// ===== หน้าจอ Skill Tree: เลือกสาย (ซ้าย) · ต้นไม้โหนด (กลาง) · รายละเอียด + พรีวิว (ขวา) =====
// ตำแหน่งโหนด r = แถว (0 บนสุด), c = คอลัมน์ (-1 ซ้าย, 0 กลาง, 1 ขวา) · pre = [[สกิลก่อนหน้า, เลเวลสกิลที่ต้องมี]]
const SKILL_TREE = {
  n1: { r: .6, c: 0 }, n2: { r: 1.9, c: -1, pre: [['n1', 1]] }, n3: { r: 1.9, c: 1, pre: [['n1', 2]] },
  m1: { r: 0, c: 0 }, m2: { r: 1, c: -1, pre: [['m1', 1]] }, m4: { r: 1, c: 0, pre: [['m1', 2]] }, m3: { r: 1, c: 1, pre: [['m1', 1]] },
  m5: { r: 2, c: -1, pre: [['m2', 3]] }, m7: { r: 2, c: 0, pre: [['m4', 1]] }, m6: { r: 2, c: 1, pre: [['m3', 3]] }, m8: { r: 3, c: 0, pre: [['m5', 5], ['m6', 5]] },
  r1: { r: 0, c: 0 }, r2: { r: 1, c: -1, pre: [['r1', 1]] }, r3: { r: 1, c: 0, pre: [['r1', 2]] }, r4: { r: 1, c: 1, pre: [['r1', 1]] },
  r5: { r: 2, c: -1, pre: [['r2', 3]] }, r7: { r: 2, c: 0, pre: [['r3', 1]] }, r6: { r: 2, c: 1, pre: [['r4', 3]] }, r8: { r: 3, c: 0, pre: [['r5', 5], ['r6', 5]] },
  k1: { r: 0, c: 0 }, k2: { r: 1, c: -1, pre: [['k1', 1]] }, k4: { r: 1, c: 0, pre: [['k1', 2]] }, k3: { r: 1, c: 1, pre: [['k1', 1]] },
  k5: { r: 2, c: -1, pre: [['k2', 3]] }, k6: { r: 2, c: 0, pre: [['k4', 1]] }, k7: { r: 2, c: 1, pre: [['k3', 3]] }, k8: { r: 3, c: 0, pre: [['k5', 5], ['k7', 5]] },
  a1: { r: 0, c: 0 }, a2: { r: 1, c: -1, pre: [['a1', 1]] }, a4: { r: 1, c: 0, pre: [['a1', 2]] }, a3: { r: 1, c: 1, pre: [['a1', 1]] },
  a5: { r: 2, c: -1, pre: [['a2', 3]] }, a7: { r: 2, c: 0, pre: [['a4', 1]] }, a6: { r: 2, c: 1, pre: [['a3', 3]] }, a8: { r: 3, c: 0, pre: [['a5', 5], ['a6', 5]] },
};
const ST_PATHS = ['novice', 'knight', 'ranger', 'mage', 'acolyte', 'rand'];
const ST_GLOW = { novice: '#e0a060', mage: '#a070ff', ranger: '#5fd06a', knight: '#ff3a48', acolyte: '#f0cf78', rand: '#ff9a3a' };
const ST_W = 652, ST_H = 500, ST_DX = 185, ST_CX = 300, ST_Y0 = 58, ST_DY = 128; // ขนาดพื้นที่ต้นไม้
const EL_TH = { phys: 'กายภาพ', fire: 'ไฟ', cold: 'น้ำแข็ง', bolt: 'สายฟ้า', arcane: 'อาร์เคน', holy: 'ศักดิ์สิทธิ์', shadow: 'เงา', poison: 'พิษ', wind: 'ลม', blood: 'โลหิต' };
const TYPE_TH = { melee: 'ประชิด', proj: 'กระสุน', multi: 'ยิงหลายทิศ', aoe: 'วงกว้าง', nova: 'ระเบิดรอบตัว', buff: 'บัฟ', heal: 'ฟื้นฟู', dash: 'พุ่ง' };

function stFind(id) { for (const c in CLASSES) { const s = CLASSES[c].skills.find(x => x.id === id); if (s) return s; } return G.p.rand.find(x => x.id === id); }
function stPathOf(sk) { if (sk.random) return 'rand'; for (const c in CLASSES) if (CLASSES[c].skills.includes(sk)) return c; return 'rand'; }
function stPathSkills(path) { return path === 'rand' ? G.p.rand : CLASSES[path].skills; }
function stPos(sk, i) { const T = SKILL_TREE[sk.id]; if (T) return { x: ST_CX + T.c * ST_DX, y: ST_Y0 + T.r * ST_DY };
  return { x: ST_CX + ((i % 3) - 1) * ST_DX, y: ST_Y0 + 40 + Math.floor(i / 3) * ST_DY }; } // สกิลสุ่มไม่มีเงื่อนไขต่อกัน
// สถานะสกิล: เลเวล, เงื่อนไขที่ขาด (ยาว/สั้น), เรียน/อัปได้ไหม
function stInfo(sk) {
  const p = G.p, lv = p.skills[sk.id] || 0, path = stPathOf(sk), miss = [], short = [], ok = []; let I_cls = '';
  if (path !== 'rand' && path !== 'novice' && path !== p.cls) { const nm = CLASSES[path].name;
    miss.push(p.cls === 'novice' ? `เปลี่ยนอาชีพเป็น${nm} (ได้ที่ Lv ${CLASS_PICK_LV})` : `เป็นสกิลของอาชีพ${nm} เท่านั้น`); I_cls = 'อาชีพ' + nm; }
  (p.lv >= sk.req ? ok : (short.push('Lv ' + sk.req), miss)).push(`เลเวลตัวละคร ${sk.req}` + (p.lv < sk.req ? ` (ตอนนี้ ${p.lv})` : ''));
  for (const [id, n] of (SKILL_TREE[sk.id] || {}).pre || []) { const have = p.skills[id] || 0, s2 = stFind(id);
    if (have >= n) ok.push(`${s2.name} Lv ${n}`); else { miss.push(`${s2.name} Lv ${n} (ตอนนี้ ${have})`); short.push(s2.name + ' ' + n); } }
  if (I_cls && !short.length) short.push(I_cls);
  const unlocked = !miss.length, max = lv >= SKILL_MAX;
  return { lv, path, miss, short, ok, unlocked, max, can: unlocked && !max && p.skillPts > 0 };
}
function stEdgeMet(id, n) { return (G.p.skills[id] || 0) >= n; }
function stPathPts(path) { return stPathSkills(path).reduce((a, s) => a + (G.p.skills[s.id] || 0), 0); }

PANELS.skills = function () {
  const p = G.p;
  if (!UI.stPath) UI.stPath = p.cls !== 'novice' ? p.cls : 'novice';
  const path = UI.stPath, list = stPathSkills(path), glow = ST_GLOW[path];
  if (!UI.stSel || !list.some(s => s.id === UI.stSel)) { const f = list.find(s => p.skills[s.id]) || list[0]; UI.stSel = f ? f.id : null; }
  const sel = UI.stSel && stFind(UI.stSel), si = sel && stInfo(sel);
  // ด้านบน: เลเวลและแต้มสกิล
  const xpk = p.lv >= MAX_LV ? 1 : clamp(p.xp / xpNeed(p.lv), 0, 1);
  let h = `<div class="stw" style="--pc:${glow}"><div class="st-top">
    <div class="st-lv"><small>เลเวล</small><b>${p.lv}</b></div>
    <div class="st-who"><b>${esc(p.name)}</b> · <span style="color:${CLASSES[p.cls].color}">${clsLabel(p)}</span><div class="st-xp"><i style="width:${(xpk * 100).toFixed(1)}%"></i></div><small class="mut">XP ${fmt(p.xp)} / ${p.lv >= MAX_LV ? 'สูงสุด' : fmt(xpNeed(p.lv))}</small></div>
    <div class="st-sp ${p.skillPts ? 'has' : ''}"><small>Skill Points</small><b>${p.skillPts}</b></div>
    <div class="st-sh"><small>เศษวิญญาณ</small><b class="soul">${p.shards}</b></div></div>`;
  // ด้านซ้าย: สายอาชีพ
  h += `<div class="st-left"><h3>สายอาชีพ</h3>` + ST_PATHS.map(c => {
    const nm = c === 'rand' ? 'สกิลสุ่ม' : CLASSES[c].name, col = c === 'rand' ? '#ff9a3a' : CLASSES[c].color;
    const sub = c === 'rand' ? (p.rand.length ? p.rand.length + ' สกิล' : 'ยังไม่มี') : c === 'novice' ? 'สายพื้นฐาน' : c === p.cls ? 'อาชีพของคุณ' : p.cls === 'novice' ? 'เลือกได้ที่ Lv ' + CLASS_PICK_LV : 'ดูได้อย่างเดียว';
    const mine = c === 'novice' || c === 'rand' || c === p.cls;
    return `<button class="st-path ${c === path ? 'on' : ''} ${mine ? '' : 'other'}" data-act="stPath" data-p="${c}" style="--cc:${col}"><span class="dot"></span><span><b>${nm}</b><small>${sub}</small></span><em>${stPathPts(c)}</em></button>`; }).join('') +
    `<div class="st-legend"><span><i class="lg learned"></i>ปลดล็อกแล้ว</span><span><i class="lg avail"></i>เรียนได้ตอนนี้</span><span><i class="lg locked"></i>ยังล็อก</span><span><i class="lg line"></i>เส้น = เงื่อนไข</span></div></div>`;
  // ตรงกลาง: ต้นไม้
  const pos = {}; list.forEach((s, i) => pos[s.id] = stPos(s, i));
  let svg = `<svg class="st-lines" width="${ST_W}" height="${ST_H}" viewBox="0 0 ${ST_W} ${ST_H}"><defs><filter id="stg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
  for (const s of list) for (const [id, n] of (SKILL_TREE[s.id] || {}).pre || []) { if (!pos[id]) continue;
    const a = pos[id], b = pos[s.id], met = stEdgeMet(id, n), y1 = a.y + 34, y2 = b.y - 34, ym = (y1 + y2) / 2;
    const d = a.x === b.x ? `M${a.x} ${y1}L${b.x} ${y2}` : `M${a.x} ${y1}C${a.x} ${ym} ${b.x} ${ym} ${b.x} ${y2}`;
    svg += met ? `<path d="${d}" class="ln met-g" filter="url(#stg)"/><path d="${d}" class="ln met"/><path d="${d}" class="ln flow"/>` : `<path d="${d}" class="ln off"/>`;
    const lx = (a.x + b.x) / 2, ly = ym; svg += `<g class="lbl ${met ? 'ok' : 'no'}"><rect x="${lx - 22}" y="${ly - 9}" width="44" height="18" rx="9"/><text x="${lx}" y="${ly + 4}">Lv ${n}</text></g>`; }
  svg += '</svg>';
  let nodes = '';
  list.forEach(s => { const I = stInfo(s), q = pos[s.id], st = I.lv ? 'learned' : I.unlocked ? 'avail' : 'locked';
    nodes += `<div class="stn ${st} ${s.id === UI.stSel ? 'sel' : ''}" data-act="stSel" data-id="${s.id}" style="left:${q.x}px;top:${q.y}px;--ec:${EL_COLOR[s.el] || glow}" title="${esc(s.name)}">
      <canvas width="44" height="44" data-sicon="${s.id}"></canvas>${st === 'locked' ? '<span class="lock">🔒</span>' : ''}<span class="lvb">${I.lv}/${SKILL_MAX}</span>
      <span class="nm">${esc(s.name)}${st === 'locked' && I.short.length ? `<small>ขาด ${esc(I.short.join(' · '))}</small>` : ''}</span></div>`; });
  const empty = !list.length ? `<div class="st-empty">ยังไม่มีสกิลสุ่ม<br><small>ได้รับเมื่อเปลี่ยนอาชีพ และเมื่อถึงเลเวล 25 กับ 40</small></div>` : '';
  h += `<div class="st-center"><div class="st-title">${path === 'rand' ? 'สกิลสุ่ม' : CLASSES[path].name}<small>${path === 'rand' ? 'สกิลที่ได้รับแบบสุ่ม ไม่มีเงื่อนไขต่อกัน' : 'อัปสกิลก่อนหน้าให้ถึงเลเวลที่เขียนบนเส้นเพื่อปลดล็อก'}</small></div>${svg}${nodes}${empty}</div>`;
  // ด้านขวา: รายละเอียด
  h += `<div class="st-right">`;
  if (sel) { const cb = castBase(sel), nx = Math.min(SKILL_MAX, si.lv + 1);
    h += `<div class="st-hd"><canvas width="56" height="56" data-sicon="${sel.id}"></canvas><div><b>${esc(sel.name)}</b><div class="mut">${TYPE_TH[sel.t] || sel.t} · <span style="color:${EL_COLOR[sel.el]}">${EL_TH[sel.el] || sel.el}</span>${sel.random ? ' · <span style="color:#ff9a3a">สุ่ม</span>' : ''}</div><div class="st-lvl">เลเวลสกิล <b>${si.lv}</b> / ${SKILL_MAX}</div></div></div>
      <div class="st-prev"><canvas id="stPrev" width="276" height="150" data-id="${sel.id}"></canvas><small>พรีวิว</small></div>
      <div class="kv st-kv"><span>มานา</span><b>${sel.mp} MP</b><span>คูลดาวน์</span><b>${sel.cd} วินาที</b><span>เวลาร่าย</span><b>${cb ? (cb * ST.castMul).toFixed(2) + ' วินาที' : 'ไม่ต้องร่าย'}</b></div>
      <div class="st-eff"><div><small>${si.lv ? 'ตอนนี้ (Lv ' + si.lv + ')' : 'เมื่อเรียน (Lv 1)'}</small>${skillDesc(sel, Math.max(1, si.lv))}</div>
      ${si.lv && !si.max ? `<div class="nx"><small>เลเวลถัดไป (Lv ${nx})</small>${skillDesc(sel, nx)}</div>` : ''}</div>
      <div class="st-req"><small>เงื่อนไขปลดล็อก</small>${si.ok.map(t => `<div class="ok">✓ ${esc(t)}</div>`).join('')}${si.miss.map(t => `<div class="bad">✗ ${esc(t)}</div>`).join('')}</div>
      ${si.lv ? `<div class="st-hot"><small>ใส่ฮอตบาร์</small><span class="hk">${[0, 1, 2, 3, 4, 5].map(i => `<button class="tiny ${p.hotbar[i] === sel.id ? 'on' : ''}" data-act="bind" data-id="${sel.id}" data-i="${i}">${i + 1}</button>`).join('')}</span></div>` : ''}`; }
  else h += `<p class="mut">เลือกสกิลจากต้นไม้เพื่อดูรายละเอียด</p>`;
  h += `</div>`;
  // ด้านล่าง: ปุ่ม
  let why = '';
  if (sel) why = si.max ? 'สกิลนี้เลเวลสูงสุดแล้ว' : !si.unlocked ? 'ยังล็อก: ' + (si.short.length ? si.short.join(', ') : si.miss[0]) : !p.skillPts ? 'แต้มสกิลไม่พอ (ได้ 1 แต้มต่อเลเวล และจากภารกิจ)' : si.lv ? 'อัปเกรดใช้ 1 แต้มสกิล' : 'เรียนสกิลใช้ 1 แต้มสกิล';
  h += `<div class="st-bot"><button class="st-b learn" data-act="stLearn" ${sel && si.can && !si.lv ? '' : 'disabled'}>เรียนสกิล <small>Learn</small></button>
    <button class="st-b up" data-act="stUp" ${sel && si.can && si.lv ? '' : 'disabled'}>อัปเกรด <small>Upgrade</small></button>
    <span class="st-why ${sel && si.can ? '' : 'bad'}">${esc(why)}</span>
    ${path === 'rand' && p.rand.length ? `<button data-act="reroll">สุ่มสกิลล่าสุดใหม่ (5 เศษวิญญาณ)</button>` : ''}
    <button class="st-b reset ${UI.stConfirm ? 'arm' : ''}" data-act="stReset">${UI.stConfirm ? 'กดอีกครั้งเพื่อยืนยัน' : 'รีเซ็ต'} <small>Reset · 20 เศษวิญญาณ</small></button></div></div>`;
  return h;
};

// การกดปุ่มในหน้าต้นไม้ (ทำงานก่อน onPanelClick ซึ่งจะวาดหน้าต่างใหม่ให้)
$('#pbody').addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || UI.open !== 'skills') return; const a = el.dataset.act, p = G.p;
  if (a !== 'stReset') UI.stConfirm = false;
  if (a === 'stPath') { UI.stPath = el.dataset.p; UI.stSel = null; }
  else if (a === 'stSel') UI.stSel = el.dataset.id;
  else if (a === 'stLearn' || a === 'stUp') { const sk = stFind(UI.stSel); if (!sk) return; const I = stInfo(sk);
    if (!I.can) { UI.toast(I.miss[0] || (I.max ? 'เลเวลสูงสุดแล้ว' : 'แต้มสกิลไม่พอ')); return; }
    p.skills[sk.id] = I.lv + 1; p.skillPts--;
    if (!I.lv && !p.hotbar.includes(sk.id)) { const j = p.hotbar.indexOf(null); if (j >= 0) p.hotbar[j] = sk.id; }
    ST_PV.flash = performance.now(); fxRing(p.x, p.y, EL_COLOR[sk.el] || '#ffd84a');
    UI.toast(I.lv ? `อัปเกรด ${sk.name} เป็น Lv ${I.lv + 1}` : `เรียนสกิล ${sk.name} แล้ว!`);
    for (const s of stPathSkills(I.path)) { if (s === sk || (p.skills[s.id] || 0)) continue; const T = SKILL_TREE[s.id];
      if (T && T.pre && T.pre.some(([id]) => id === sk.id) && stInfo(s).unlocked) UI.toast('ปลดล็อกสกิลใหม่: ' + s.name); } }
  else if (a === 'stReset') {
    if (!UI.stConfirm) { UI.stConfirm = true; return; } UI.stConfirm = false;
    if (p.shards < 20) { UI.toast('เศษวิญญาณไม่พอ (ต้องใช้ 20)'); return; }
    // สกิลฟรี (โจมตีคู่ และสกิลแรกของอาชีพ) กับสกิลสุ่มจะคงไว้ที่ Lv 1 และไม่คืนแต้ม
    const keep = ['n1', ...(p.cls !== 'novice' ? [CLASSES[p.cls].skills[0].id] : []), ...p.rand.map(r => r.id)];
    let t = 0; for (const k in p.skills) t += p.skills[k]; for (const k of keep) t -= Math.min(1, p.skills[k] || 0);
    if (t <= 0) { UI.toast('ยังไม่มีแต้มที่ใช้ไป'); return; }
    p.shards -= 20; const ns = {}; for (const k of keep) if (p.skills[k]) ns[k] = 1; p.skills = ns; p.skillPts += t;
    p.hotbar = p.hotbar.map(x => x && ns[x] ? x : null); UI.toast('รีเซ็ตแล้ว ได้แต้มสกิลคืน ' + t + ' แต้ม'); }
});
// ขยายหน้าต่างเฉพาะหน้าต้นไม้สกิล
const _stShow = UI.show; UI.show = function (id, title) { $('#panel').classList.toggle('skw', id === 'skills'); if (id === 'skills') { title = 'ต้นไม้สกิล · Skill Tree'; UI.stConfirm = false; } _stShow.call(UI, id, title); };

// ---------- พรีวิวแอนิเมชันสกิล (ใช้สไปรต์ PNG ของฮีโร่ มอนสเตอร์ และเอฟเฟกต์ pixelfx) ----------
const ST_PV = { id: null, t0: 0, flash: 0 };
function stFx(c, kind, el, x, y, k, s, rot) {
  if (!ICON_ELS.includes(el)) el = 'arcane'; const name = kind + '_' + el, M = SPR.fxm && SPR.fxm[name], im = fxImg(name);
  if (!M || !ready(im) || k < 0 || k > 1) return; const i = kind === 'proj' ? Math.floor(performance.now() / 70) % M.n : Math.min(M.n - 1, Math.floor(k * M.n));
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k > .85 ? (1 - k) / .15 : 1;
  c.drawImage(im, i * M.w, 0, M.w, M.h, -M.px, -M.py, M.w, M.h); c.restore();
}
function stHero(c, look, a, k, x, y, alpha) {
  const im = SPR.hero[look] || SPR.hero.novice; if (!ready(im)) return; const row = Math.max(0, HERO_A.indexOf(a)), col = a === 'idle' ? Math.floor(performance.now() / 160) % 6 : Math.min(5, Math.floor(k * 6));
  c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, y - 2, 17, 5, 0, 0, 7); c.fill();
  c.drawImage(im, col * 36, row * 44, 36, 44, x - 36, y - 84, 72, 88); c.restore();
}
function stDummy(c, x, y, hurt) {
  const im = SPR.mon.mon_skeleton; if (!ready(im)) return; const a = hurt ? 'hurt' : 'idle', row = MON_A.indexOf(a), col = Math.floor(performance.now() / (hurt ? 60 : 170)) % 6;
  c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, y - 2, 20, 5, 0, 0, 7); c.fill();
  c.drawImage(im, col * 46, row * 42, 46, 42, x - 46, y - 74, 92, 84);
  if (hurt) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .22; c.drawImage(im, col * 46, row * 42, 46, 42, x - 46, y - 74, 92, 84); } c.restore();
}
function stDrawPreview(c, sk, t, W, H) {
  const P = 2.6, u = t % P, R = .45, e = u - R, el = sk.el, path = stPathOf(sk), look = path === 'rand' || path === 'novice' ? G.p.look : path;
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H);
  const bg = c.createRadialGradient(W / 2, H * .7, 10, W / 2, H * .6, W * .7); bg.addColorStop(0, '#2a2018'); bg.addColorStop(1, '#070605'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,100,80,.12)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(W / 2, H - 22, 40 + i * 34, 8 + i * 5, 0, 0, 7); c.stroke(); }
  const gy = H - 20, dx = W - 70; let hx = 64, hitW = [];
  const melee = sk.t === 'melee' || (sk.t === 'dash' && sk.m > 0);
  // ช่วงตัวละครเคลื่อนไหว
  let ha = 'idle', hk = 0; if (u < R) { ha = melee ? 'attack' : 'skill'; hk = u / R; }
  if (sk.t === 'dash') { const k1 = clamp(e / .25, 0, 1), k2 = clamp((e - 1.3) / .5, 0, 1); hx = 64 + (dx - 120) * (k1 * (1 - k2));
    if (e > 0 && e < .25) for (let g = 1; g <= 3; g++) stHero(c, look, 'run', .5, hx - g * 22, gy, .25 / g); if (e > 0 && e < .25) ha = 'run'; }
  if (sk.t === 'melee' && e >= 0 && e < (sk.hits || 1) * .24) { ha = 'attack'; hk = (e % .24) / .24; }
  // เวลาที่เป้าหมายโดนตี
  const hit = te => e >= te && e < te + .28;
  if (sk.t === 'proj') hitW.push(.42); if (sk.t === 'multi') hitW.push(.45); if (sk.t === 'aoe') hitW.push(.35, .6); if (sk.t === 'nova') hitW.push(.25);
  if (sk.t === 'melee') for (let i = 0; i < (sk.hits || 1); i++) hitW.push(i * .24 + .08); if (sk.t === 'dash' && sk.m) hitW.push(.28);
  const hurt = hitW.some(hit);
  stDummy(c, dx, gy, hurt); stHero(c, look, ha, hk, hx, gy);
  if (u < R && !melee) stFx(c, 'buff', el, hx, gy + 4, u / R, .32); // ประจุพลังตอนร่าย
  switch (sk.t) {
    case 'proj': { const k = clamp(e / .42, 0, 1); if (e >= 0 && e < .42) stFx(c, 'proj', el, hx + 26 + (dx - hx - 40) * k, gy - 44, .5, .7); break; }
    case 'multi': { const n = Math.min(sk.n || 3, 7), k = clamp(e / .45, 0, 1); if (e >= 0 && e < .45) for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .16, L = (dx - hx - 40) * k;
      stFx(c, 'proj', el, hx + 26 + Math.cos(a) * L, gy - 44 + Math.sin(a) * L, .5, .55, a); } break; }
    case 'aoe': stFx(c, 'pillar', el, dx, gy + 4, e / .95, .62); break;
    case 'nova': stFx(c, 'nova', el, hx, gy + 6, e / .85, .95); break;
    case 'buff': stFx(c, 'buff', el, hx, gy + 6, e / 1.1, .55); break;
    case 'heal': { stFx(c, 'heal', el, hx, gy - 8, e / 1.1, .62); if (e > .2 && e < 1.2) { c.fillStyle = '#7aff7a'; c.font = 'bold 15px Pridi, serif'; c.textAlign = 'center'; c.globalAlpha = 1 - (e - .2); c.fillText('+HP', hx, gy - 96 - e * 20); c.globalAlpha = 1; } break; }
    case 'dash': if (!sk.m) stFx(c, 'burst', el, hx, gy + 6, (e - .2) / .7, .5); break;
  }
  if (sk.t === 'melee') for (let i = 0; i < (sk.hits || 1); i++) stFx(c, 'slash', el, dx - 10, gy - 6, (e - i * .24) / .3, .85);
  if (sk.t === 'dash' && sk.m) stFx(c, 'slash', el, dx - 10, gy - 6, (e - .22) / .3, .85);
  for (const te of hitW) if (sk.t !== 'aoe' || te === .35) stFx(c, 'hit', el, dx - 4, gy - 30, (e - te) / .3, .8);
  // ตัวเลขพลังโจมตี
  if (sk.m && hurt) { const lv = Math.max(1, G.p.skills[sk.id] || 0); c.font = 'bold 14px Pridi, serif'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(Math.round((sk.m + sk.ml * (lv - 1)) * 100) + '%', dx + 1, gy - 89); c.fillStyle = EL_COLOR[el] || '#fff'; c.fillText(Math.round((sk.m + sk.ml * (lv - 1)) * 100) + '%', dx, gy - 90); }
  const fl = (performance.now() - ST_PV.flash) / 600; if (fl >= 0 && fl < 1) { c.fillStyle = `rgba(255,220,120,${(1 - fl) * .35})`; c.fillRect(0, 0, W, H); }
}
function stPreviewLoop(ts) {
  requestAnimationFrame(stPreviewLoop); if (UI.open !== 'skills') return; const cv = document.getElementById('stPrev'); if (!cv) return;
  const sk = stFind(cv.dataset.id); if (!sk) return; if (ST_PV.id !== sk.id) { ST_PV.id = sk.id; ST_PV.t0 = ts; for (const k of ['proj', 'hit', 'slash', 'burst', 'nova', 'pillar', 'heal', 'buff']) fxImg(k + '_' + (ICON_ELS.includes(sk.el) ? sk.el : 'arcane')); }
  stDrawPreview(cv.getContext('2d'), sk, (ts - ST_PV.t0) / 1000, cv.width, cv.height);
}
requestAnimationFrame(stPreviewLoop);
