// ===== หน้าต่าง UI: กระเป๋า สเตตัส สกิล ร้านค้า ช่างรูน ภารกิจ ออโต้ =====
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const UI = {
  open: null, sel: null, tab: null, invTab: 'all', invCat: null, invQ: '', invSort: 'type', trashMode: false, trashIt: null,
  toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; const box = $('#toasts'); box.appendChild(el); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => el.remove(), 4200); },
  zoneBanner(z) { const b = $('#banner'); b.textContent = z.name; b.dataset.sub = z.safe ? 'เขตปลอดภัย' : 'อันตราย · เลเวล ' + z.lv[0] + '–' + z.lv[1]; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); },
  levelUp() { if (UI.open === 'char' || UI.open === 'skills') UI.refresh(); },
  show(id, title) { if (!['talk', 'shop', 'smith'].includes(id)) G.dialog = null; /* กันหน้าต่างคุยค้างจนออโต้ไม่ตี */ UI.open = id; $('#panel').hidden = false; $('#ptitle').textContent = title; UI.refresh(); },
  close() { UI.open = null; UI.sel = null; UI.trashIt = null; UI.trashMode = false; $('#panel').hidden = true; G.dialog = null; hideTip(); },
  toggle(id, title) { if (UI.open === id) UI.close(); else { UI.sel = null; UI.tab = null; UI.show(id, title); } },
  refresh() { if (!UI.open) return; const f = PANELS[UI.open]; if (f) $('#pbody').innerHTML = f(); },
  chooseClass() { CP.openMain(); },
  chooseSub() { CP.openSub(); },
};

// ---------- ทูลทิป ----------
function affText(k, v) { const a = AFFIX.find(x => x.k === k); const nm = a ? a.name : ({ atk: 'โจมตี', hp: 'HP', mp: 'MP', def: 'ป้องกัน' }[k] || k); const pct = a && a.pct; return '+' + (pct ? (+v).toFixed(1) : Math.round(v)) + (pct ? '' : ' ') + nm; }
function bonusText(o) { return Object.entries(o).map(([k, v]) => affText(k, v)).join(', '); }
function itemTip(it, extra) {
  const CAT = CAT_BY_ID[itemCat(it)];
  let h = `<b style="color:${itemColor(it)}">${esc(itemName(it))}</b>`;
  if (it.kind !== 'gear') h += `<div class="mut">${CAT.ic} ${CAT.th} · ${CAT.en}</div>`;
  if (it.kind === 'gear') {
    h += `<div class="mut">${CAT.th} › ${SLOT_TH[it.slot]} · ${RARITY[it.rar].name} · ไอเทมเลเวล ${it.lv}</div>`;
    if (it.dmg) h += `<div>ความเสียหาย ${Math.round(it.dmg * (1 + it.plus * .08))}</div>`; if (it.def) h += `<div>ป้องกัน ${Math.round(it.def * (1 + it.plus * .08))}</div>`;
    for (const k in it.aff) h += `<div class="blue">${affText(k, it.aff[k])}</div>`;
    if (it.sockets) { h += `<div class="mut">รู ${it.runes.length}/${it.sockets}: ` + Array.from({ length: it.sockets }, (_, i) => it.runes[i] ? RUNES.find(r => r.id === it.runes[i]).short : '○').join(' ') + '</div>';
      for (const r of it.runes) { const R = RUNES.find(x => x.id === r); h += `<div class="gold">${R.short}: ${bonusText(it.slot === 'weapon' ? R.weapon : R.armor)}</div>`; } }
    const rw = runeword(it); if (rw) h += `<div class="gold">คำรูน「${rw.name}」: ${bonusText(rw.bonus)}</div>`;
  } else if (it.kind === 'rune') { const R = RUNES.find(x => x.id === it.id); h += `<div class="mut">รูนระดับ ${+it.id.slice(1) + 1} · ×${it.n}</div><div>ในอาวุธ: ${bonusText(R.weapon)}</div><div>ในเกราะ/อื่น: ${bonusText(R.armor)}</div>`; }
  else if (it.kind === 'potion') { const P0 = POTIONS.find(x => x.id === it.id); h += `<div>${P0.hp ? 'ฟื้น HP ' + P0.hp : ''}${P0.mp ? 'ฟื้น MP ' + P0.mp : ''}${P0.hpP ? 'ฟื้น HP/MP 35%' : ''}</div><div class="mut">×${it.n}</div>`; }
  else if (it.kind === 'mat') { const M = MATS[it.id]; h += `<div class="mut">จำนวน ×${it.n}${M.heal ? ' · กินฟื้น HP ' + M.heal : ''}${M.mana ? ' · กินฟื้น MP ' + M.mana : ''}</div><div>ราคาตลาดตอนนี้ ×${G.market[it.id]}</div>`; }
  if (itemCat(it) === 'quest') h += `<div class="gold">ไอเทมเควสต์ · ขาย/ทิ้งไม่ได้จนกว่าจะส่งภารกิจ</div>`;
  if (it.kind === 'rune' || (it.kind === 'mat' && (it.id === 'ore' || it.id === 'core'))) h += `<div class="blue">ใช้ที่โต๊ะช่างมะลิ (เจาะรู · ใส่รูน · ตีบวก)</div>`;
  h += `<div class="price">ขายได้ ${fmt(sellPrice(it))} ทอง</div>`;
  return h + (extra || '');
}
function showTip(html, ev) { const t = $('#tip'); t.innerHTML = html; t.hidden = false; const r = $('#game').getBoundingClientRect(), s = r.width / W; let x = (ev.clientX - r.left) / s + 16, y = (ev.clientY - r.top) / s + 8; if (x > W - 300) x -= 320; if (y > H - 220) y = H - 220; t.style.left = x + 'px'; t.style.top = y + 'px'; }
function hideTip() { $('#tip').hidden = true; }
function cell(it, act, i, cls) {
  if (!it) return `<div class="cell empty ${cls || ''}" data-act="${act}" data-i="${i}"></div>`;
  return `<div class="cell ${cls || ''}" data-act="${act}" data-i="${i}" data-tip="${act}:${i}" style="--rc:${itemColor(it)}"><canvas width="44" height="44" data-icon="${act}:${i}"></canvas>${it.n > 1 ? `<span class="n">${it.n}</span>` : ''}${it.kind === 'gear' && it.sockets ? `<span class="sock">${'◆'.repeat(it.runes.length)}${'◇'.repeat(it.sockets - it.runes.length)}</span>` : ''}${it.plus ? `<span class="pl">+${it.plus}</span>` : ''}</div>`;
}
function paintIcons() { document.querySelectorAll('canvas[data-icon]').forEach(c => { const it = lookup(c.dataset.icon); if (!it) return; const x = c.getContext('2d'); x.clearRect(0, 0, 44, 44); if (drawItemSheet(x, it, 22, 22, 44)) return; if (it.kind === 'gear') gearIcon(x, it, 22, 22, 26); else if (it.kind === 'rune') runeGlyph(x, +it.id.slice(1), 22, 22, 13); else if (it.kind === 'potion') { x.save(); x.scale(1.8, 1.8); drawDropIcon(x, it, 12, 18); x.restore(); } else { x.fillStyle = MATS[it.id].icon; x.beginPath(); x.moveTo(10, 30); x.lineTo(16, 12); x.lineTo(30, 10); x.lineTo(34, 28); x.lineTo(22, 34); x.fill(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.stroke(); } }); }
function lookup(key) { const [a, i] = key.split(':'); const p = G.p;
  if (a === 'inv' || a === 'sell' || a === 'mbag') return p.inv[+i]; if (a === 'eq') return p.equip[SLOTS[+i]]; if (a === 'buy') return G.shop[+i];
  if (a === 'mgear') return smithGear()[+i]; return null; }

// ---------- กระเป๋า ----------
function equipItem(idx) {
  const p = G.p, it = p.inv[idx]; if (!it || it.kind !== 'gear') return;
  if (it.lv > p.lv + 3) { UI.toast('ต้องเลเวล ' + (it.lv - 3) + ' ขึ้นไป'); return; }
  let slot = it.slot; if (slot === 'ring1' && p.equip.ring1 && !p.equip.ring2) slot = 'ring2';
  if (slot === 'offhand' && p.equip.weapon && p.equip.weapon.base === 'bow') { UI.toast('ใช้ธนูสองมือ ใส่มือรองไม่ได้'); return; }
  const old = p.equip[slot]; p.equip[slot] = it; p.inv.splice(idx, 1); if (old) p.inv.push(old);
  if (it.base === 'bow' && p.equip.offhand) { p.inv.push(p.equip.offhand); delete p.equip.offhand; }
  note('สวมใส่ ' + itemName(it), itemColor(it)); UI.refresh();
}
function unequip(slot) { const p = G.p, it = p.equip[slot]; if (!it) return; if (p.inv.length >= bagCap(p)) { UI.toast('กระเป๋าเต็ม'); return; } p.inv.push(it); delete p.equip[slot]; UI.refresh(); }
function useInv(idx) { const p = G.p, it = p.inv[idx]; if (!it) return;
  if (it.kind === 'gear') return equipItem(idx);
  if (it.kind === 'potion') { useItemId(it.id); UI.refresh(); return; }
  if (it.kind === 'mat' && (MATS[it.id].heal || MATS[it.id].mana)) { const M = MATS[it.id]; takeItem(p, 'mat', it.id, 1); p.hp = Math.min(ST.maxHp, p.hp + (M.heal || 0)); p.mp = Math.min(ST.maxMp, p.mp + (M.mana || 0)); floatText(p.x, p.y - 60, M.heal ? '+' + M.heal + ' HP' : '+' + M.mana + ' MP', '#7aff7a'); UI.refresh(); } }
function paperdoll() {
  // ซ้าย: หมวก เกราะ ถุงมือ เข็มขัด รองเท้า · ขวา: อาวุธ มือรอง สร้อย แหวน×2 · กลาง: รูปตัวละคร
  const L = ['helm', 'armor', 'gloves', 'belt', 'boots'], R = ['weapon', 'offhand', 'amulet', 'ring1', 'ring2'], pos = {};
  L.forEach((s, k) => pos[s] = [4, 4 + k * 65]); R.forEach((s, k) => pos[s] = [244, 4 + k * 65]);
  return `<div class="doll"><div class="portrait"><canvas width="160" height="190" data-portrait="${esc(G.p.look || 'novice')}"></canvas></div>` + SLOTS.map((s, i) => `<div class="eqslot ${s}" style="left:${pos[s][0]}px;top:${pos[s][1]}px"><small>${SLOT_TH[s]}</small>${cell(G.p.equip[s], 'eq', i, 'big')}</div>`).join('') + `</div>`;
}
// รายการที่แสดงตามแท็บ / หมวด / คำค้น (เก็บ index จริงใน p.inv ไว้ใช้กับการคลิก)
function invView() {
  const p = G.p, tab = INV_TABS.find(t => t.id === UI.invTab) || INV_TABS[0], q = (UI.invQ || '').trim().toLowerCase();
  return p.inv.map((it, i) => ({ it, i })).filter(({ it }) => { const c = itemCat(it), C = CAT_BY_ID[c];
    if (UI.invCat) { if (c !== UI.invCat) return false; } else if (tab.cats && !tab.cats.includes(c)) return false;
    return !q || itemName(it).toLowerCase().includes(q) || C.th.includes(q) || C.en.toLowerCase().includes(q); });
}
function invGridInner() {
  const p = G.p, v = invView(), cap = bagCap(p), filtered = UI.invTab !== 'all' || UI.invCat || (UI.invQ || '').trim();
  const cells = v.map(({ it, i }) => cell(it, 'inv', i, (UI.trashMode ? 'trash ' : '') + (itemCat(it) === 'quest' ? 'quest' : '')));
  const total = filtered ? Math.max(30, Math.ceil(v.length / 10) * 10) : cap;
  for (let k = cells.length; k < total; k++) cells.push(cell(null, 'none', k));
  return `<div class="grid bag inv10">${cells.join('')}</div>` + (filtered && !v.length ? `<p class="mut" style="margin:6px 2px">ไม่พบไอเทมในหมวด/คำค้นนี้</p>` : '');
}
function refreshInvGrid() { const g = $('#invgrid'); if (!g) return; g.innerHTML = invGridInner(); paintIcons(); }
function askTrash(idx) { const it = G.p.inv[idx]; if (!it) return; if (isQuestItem(it)) { UI.toast('ทิ้งไอเทมเควสต์ไม่ได้'); return; } UI.trashIt = it; UI.refresh(); hideTip(); }
function sortInv(mode) {
  const p = G.p, ord = it => CAT_BY_ID[itemCat(it)].order, nm = (a, b) => itemName(a).localeCompare(itemName(b), 'th'),
    rs = it => it.kind === 'gear' ? it.rar * 1000 + it.lv * 5 + it.plus * 3 : it.kind === 'rune' ? 500 + +it.id.slice(1) : it.kind === 'mat' ? (MATS[it.id].rare ? 400 : 0) : it.kind === 'potion' ? POTIONS.findIndex(x => x.id === it.id) * 10 : 0;
  const cmp = { type: (a, b) => ord(a) - ord(b) || rs(b) - rs(a) || nm(a, b), rarity: (a, b) => rs(b) - rs(a) || ord(a) - ord(b) || nm(a, b),
    value: (a, b) => itemValue(b) * (b.n || 1) - itemValue(a) * (a.n || 1) || nm(a, b), name: (a, b) => nm(a, b) || ord(a) - ord(b) }[mode];
  if (cmp) p.inv.sort(cmp);
}
const PANELS = {
  rank() { if (!UI._rq || Date.now() - UI._rq > 3000) { UI._rq = Date.now(); nsend({ t: 'top' }); }
    const on = NET.onlineList.length ? NET.onlineList : [{ name: G.p.name, lv: G.p.lv, cls: G.p.cls }];
    const row = (x, i) => `<div class="kv"><span>${i + 1}. ${esc(x.name)}</span><b>Lv ${x.lv} · ${esc(CLASSES[x.cls] ? CLASSES[x.cls].name : x.cls)}</b></div>`;
    return `<div class="row"><div class="col"><h3>ออนไลน์ตอนนี้ (${on.length})</h3>${on.map(row).join('')}
      <p class="mut">${NET.logged ? 'สถานะ: ' + esc(NET.status) : 'กำลังเล่นแบบออฟไลน์'}</p>
      <h3>คำสั่งแชต</h3><div class="mut">/w ชื่อ ข้อความ — กระซิบ<br>/invite ชื่อ — ชวนเข้าปาร์ตี้ (สูงสุด 4)<br>/accept · /leave — ตอบรับ / ออกจากปาร์ตี้<br>/p ข้อความ — คุยในปาร์ตี้<br>/who — รายชื่อออนไลน์</div>
      <p class="mut">ปาร์ตี้ได้ XP 50% จากมอนสเตอร์ที่เพื่อนล้มในระยะใกล้ · บอสทุกตัวเป็นบอสโลก HP ร่วมกันทั้งเซิร์ฟเวอร์ ทุกคนที่ช่วยตีได้รางวัล</p></div>
      <div class="col"><h3>อันดับเลเวลสูงสุด</h3>${NET.top.length ? NET.top.map(row).join('') : '<p class="mut">ยังไม่มีข้อมูล</p>'}</div></div>`; },
  inv() { const p = G.p, cap = bagCap(p), cnt = {}; p.inv.forEach(it => { const c = itemCat(it); cnt[c] = (cnt[c] || 0) + 1; });
    const t = UI.trashIt && p.inv.includes(UI.trashIt) ? UI.trashIt : (UI.trashIt = null), ex = bagExpandInfo(p), full = p.inv.length >= cap;
    const trashBar = t ? `<div class="trashbar"><span>ทิ้ง <b style="color:${itemColor(t)}">${esc(itemName(t))}</b>${t.n > 1 ? ' ×' + t.n : ''}${t.kind === 'gear' && (t.runes.length || t.plus) ? ' <small class="bad">(รูน/ระดับบวกจะหายไปด้วย)</small>' : ''} ?</span>${t.n > 1 ? '<button data-act="trashOne">ทิ้ง 1 ชิ้น</button>' : ''}<button class="danger" data-act="trashAll">${t.n > 1 ? 'ทิ้งทั้งกอง' : 'ทิ้ง'}</button><button data-act="trashCancel">ยกเลิก</button></div>`
      : UI.trashMode ? `<div class="trashbar hintbar">🗑 โหมดทิ้ง · คลิกไอเทมที่ต้องการทิ้ง (มีให้ยืนยันก่อน)</div>` : '';
    return `<div class="inv"><div class="inv-l">${paperdoll()}
      <div class="inv-who"><b>${esc(p.name)}</b><span>Lv ${p.lv} · ${esc(clsLabel(p))}</span><span class="cpow">CP ${fmt(combatPower())}</span><span class="mut">HP ${fmt(ST.maxHp)} · MP ${fmt(ST.maxMp)}</span></div>
      <button class="wide" data-act="autoPotToggle">${p.autoPot ? '✓' : '✗'} ใช้ยาอัตโนมัติแม้ปิดออโต้</button></div>
      <div class="inv-r">
        <div class="itabs">${INV_TABS.map(x => `<button class="${UI.invTab === x.id && !UI.invCat ? 'on' : ''}" data-act="invTab" data-t="${x.id}">${x.th}<small>${x.en}</small></button>`).join('')}</div>
        <div class="icats">${ITEM_CATS.map(c => `<button class="chip ${UI.invCat === c.id ? 'on' : ''}" data-act="invCat" data-c="${c.id}" title="${c.en} · ${c.th}" style="--cc:${c.color}"><i>${c.ic}</i>${c.short}<small>${cnt[c.id] || 0}</small></button>`).join('')}</div>
        <div class="itools"><input id="invq" type="search" placeholder="ค้นหาไอเทม / หมวด…" value="${esc(UI.invQ || '')}" aria-label="ค้นหาไอเทม" maxlength="24" autocomplete="off"><span class="mut">เรียง</span>${INV_SORTS.map(s => `<button class="tiny ${UI.invSort === s[0] ? 'on' : ''}" data-act="sort" data-m="${s[0]}">${s[1]}</button>`).join('')}</div>
        ${trashBar}<div id="invgrid">${invGridInner()}</div>
        <div class="ifoot"><span class="cap ${full ? 'bad' : ''}" title="ช่องที่ใช้ / ความจุ">กระเป๋า ${p.inv.length} / ${cap}</span>${ex ? `<button class="tiny" data-act="expand" title="ขยายเป็น ${ex.to} ช่อง">＋ ขยาย 8 ช่อง · เพชร ${ex.cost}</button>` : '<span class="mut">ขยายสูงสุดแล้ว</span>'}
          <span class="money"><span class="gold">ทอง ${fmt(p.gold)}</span><span class="dia">เพชร ${fmt(p.diamond | 0)}</span><span class="soul">เศษวิญญาณ ${p.shards}</span></span><button class="trash ${UI.trashMode ? 'on' : ''}" data-act="trashMode" title="โหมดทิ้งไอเทม">🗑 ทิ้ง</button></div>
        <p class="hint">คลิก = สวมใส่/ใช้ · คลิกขวา = ทิ้ง (ถามยืนยัน) · คลิกช่องอุปกรณ์เพื่อถอด · ไอเทมเควสต์ขาย/ทิ้งไม่ได้</p></div></div>`; },
  char() { const p = G.p, s = ST, left = p.statPts;
    const row = (k, nm, d) => { const bonus = s[k] - p[k]; return `<div class="st"><span>${nm}</span><b>${p[k]}${bonus ? ` <small>(+${bonus})</small>` : ''}</b><button data-act="stat" data-k="${k}" data-n="1" ${left < 1 ? 'disabled' : ''}>+1</button><button data-act="stat" data-k="${k}" data-n="5" ${left < 5 ? 'disabled' : ''}>+5</button><small>${d}</small></div>`; };
    return `<div class="row"><div class="col"><h3>${esc(p.name)} · Lv ${p.lv} ${clsLabel(p)}</h3><p class="mut">แต้มสเตตัสคงเหลือ <b class="gold">${left}</b> · เลือกอัปเองได้ (ได้ 5 แต้มต่อเลเวล)</p>
      ${row('str', 'พลัง (STR)', 'พลังโจมตีกายภาพ (ดาบ ธนู สกิลกายภาพ)')}${row('dex', 'ว่องไว (DEX)', 'ตีไกล · แม่นยำ · ลดเวลาร่ายเวท')}${row('agi', 'คล่องแคล่ว (AGI)', 'ตีไว · หลบหลีก')}${row('int', 'ปัญญา (INT)', 'พลังเวท (ไฟ น้ำแข็ง อาร์เคน ฯลฯ) · MP')}${row('vit', 'อึด (VIT)', 'HP · เกราะ · ฟื้น HP')}
      <div class="row gap" style="margin-top:8px"><button data-act="autoStatToggle">${p.auto.autoStat ? '✓' : '✗'} ให้ออโต้อัปสเตตัสให้เอง</button><button data-act="statReset">รีเซ็ตสเตตัส (20 เศษวิญญาณ)</button></div></div>
      <div class="col"><h3>ค่าพลังรวม</h3><div class="kv"><span>โจมตีกายภาพ</span><b>${Math.round(s.ppower)}</b><span>โจมตีเวท</span><b>${Math.round(s.mpower)}</b><span>เกราะ</span><b>${Math.round(s.armor)}</b><span>แม่นยำ</span><b>${Math.round(s.acc)}</b><span>หลบหลีก</span><b>${s.dodge.toFixed(1)}%</b><span>ความเร็วโจมตี</span><b>+${s.aspd.toFixed(0)}%</b><span>ระยะยิง</span><b>${s.ranged ? Math.round(330 + s.rangeBonus) : 'ระยะประชิด'}</b><span>เวลาร่ายเวท</span><b>${Math.round(s.castMul * 100)}%</b><span>คริติคอล</span><b>${s.crit.toFixed(1)}%</b><span>ดูดเลือด</span><b>${s.leech.toFixed(1)}%</b><span>หาทอง</span><b>+${s.gold.toFixed(0)}%</b><span>ความเร็วเดิน</span><b>+${s.speed.toFixed(0)}%</b><span>ไฟ / น้ำแข็ง</span><b>${s.fire} / ${s.cold}</b><span>HP / MP</span><b>${s.maxHp} / ${s.maxMp}</b><span>XP</span><b>${fmt(p.xp)} / ${fmt(xpNeed(p.lv))}</b></div></div></div>`; },
  skills() { const p = G.p, cls = p.cls === 'novice' ? ['novice'] : ['novice', p.cls];
    const card = sk => { const lv = p.skills[sk.id] || 0, lock = p.lv < sk.req, max = sk.random ? SKILL_MAX : SKILL_MAX;
      return `<div class="sk ${lock ? 'lock' : ''} ${lv ? 'have' : ''}"><canvas width="44" height="44" data-sicon="${sk.id}"></canvas><div class="skt"><b>${esc(sk.name)}</b> <small>${lv}/${max}</small><br><small class="mut">ต้อง Lv ${sk.req} · MP ${sk.mp} · CD ${sk.cd}ว · ${castBase(sk) ? 'ร่าย ' + (castBase(sk) * ST.castMul).toFixed(2) + 'ว' : 'ไม่ต้องร่าย'}</small><br><small>${skillDesc(sk, Math.max(1, lv))}</small></div>
        <div class="skb">${!lock && lv < max && p.skillPts ? `<button data-act="learn" data-id="${sk.id}">${lv ? 'อัป' : 'เรียน'}</button>` : ''}${lv ? `<span class="hk">${[0, 1, 2, 3, 4, 5].map(i => `<button class="tiny ${p.hotbar[i] === sk.id ? 'on' : ''}" data-act="bind" data-id="${sk.id}" data-i="${i}">${i + 1}</button>`).join('')}</span>` : ''}</div></div>`; };
    let h = `<p class="mut">แต้มสกิลคงเหลือ <b class="gold">${p.skillPts}</b> · สกิลปลดล็อกตามเลเวลตัวละคร · อัปได้สูงสุด ${SKILL_MAX} ขั้น · ปุ่ม 1–6 คือช่องฮอตบาร์</p><div class="tree">`;
    for (const c of cls) h += `<div class="tcol"><h3 style="color:${CLASSES[c].color}">${CLASSES[c].name}</h3>${CLASSES[c].skills.map(card).join('')}</div>`;
    h += `<div class="tcol"><h3 style="color:#ff9a3a">สกิลสุ่ม</h3>${p.rand.map(card).join('') || '<p class="mut">ได้สกิลสุ่มเมื่อเปลี่ยนอาชีพ และที่เลเวล 25 กับ 40</p>'}
      ${p.rand.length ? `<button data-act="reroll">สุ่มสกิลล่าสุดใหม่ (5 เศษวิญญาณ)</button>` : ''}<button data-act="resetsk">รีเซ็ตแต้มสกิล (20 เศษวิญญาณ)</button></div></div>`;
    return h; },
  quest() { const p = G.p, q = curQuest(); let h = '';
    if (q) h += `<div class="qbox"><h3>${esc(q.name)}</h3><p>${esc(q.text)}</p><p class="mut">พื้นที่: ${ZONES[q.zone].name} · ผู้มอบ: ${NPCS.find(n => n.id === q.giver).name}</p><p>รางวัล: ${fmt(q.rew.xp)} XP · ${fmt(q.rew.gold)} ทอง${q.rew.sp ? ' · ' + q.rew.sp + ' แต้มสกิล' : ''}${q.rew.rune ? ' · ' + RUNES.find(r => r.id === q.rew.rune).name : ''}${q.rew.gear ? ' · อุปกรณ์ ' + q.rew.gear + ' ชิ้น' : ''}${q.rew.shards ? ' · ' + q.rew.shards + ' เศษวิญญาณ' : ''}</p>${questDone() ? '<p class="ok">สำเร็จแล้ว กลับไปส่งได้เลย</p>' : ''}</div>`;
    else h += '<p class="gold">คุณทำภารกิจหลักครบทุกบทแล้ว</p>';
    h += `<h3>สำเร็จแล้ว (${p.quest.done.length}/${QUESTS.length})</h3><ul class="done">${p.quest.done.map(id => `<li>✓ ${QUESTS.find(x => x.id === id).name}</li>`).join('')}</ul>`;
    return h; },
  auto() { const a = G.p.auto, md = [['quest', 'ทำภารกิจ', 'ไปตามภารกิจหลัก ล่า เก็บของ แล้วกลับมาส่งเอง'], ['fight', 'ต่อสู้', 'ล่ามอนในโซนที่เหมาะกับเลเวล'], ['explore', 'สำรวจ', 'เดินทั่วแผนที่ เก็บสมุนไพร สู้เมื่อเจอ']];
    return `<div class="row gap"><button class="big ${a.on ? 'on' : ''}" data-act="autoOn">${a.on ? '■ หยุดออโต้' : '▶ เริ่มออโต้'}</button></div><h3>โหมด</h3><div class="modes">${md.map(m => `<button class="mode ${a.mode === m[0] ? 'on' : ''}" data-act="mode" data-m="${m[0]}"><b>${m[1]}</b><small>${m[2]}</small></button>`).join('')}</div>
      <h3>ใช้ยาอัตโนมัติ</h3><label>ดื่มยาแดงเมื่อ HP ต่ำกว่า <input type="range" id="potHp" min="10" max="80" value="${a.potHp}" data-act="potHp"> <b>${a.potHp}%</b></label><br><label>ดื่มยาฟ้าเมื่อ MP ต่ำกว่า <input type="range" id="potMp" min="5" max="70" value="${a.potMp}" data-act="potMp"> <b>${a.potMp}%</b></label>
      <h3>วงล่า (โหมดต่อสู้)</h3><label>รัศมีวงล่า <input type="range" id="autoRange" min="0" max="40" step="1" value="${a.range | 0}"> <b>${a.range > 0 ? a.range + ' ช่อง' : 'ไม่จำกัด'}</b></label>
      <div class="row gap"><button data-act="setAnchor">📍 ปักจุดกลางวงตรงนี้</button><button data-act="clearAnchor">✕ ล้างจุด</button></div>
      <p class="hint">${a.anchor ? 'จุดกลางวง: (' + Math.round(a.anchor.x / TILE) + ', ' + Math.round(a.anchor.y / TILE) + ') · ' : 'ยังไม่ได้ปักจุด · '}ออโต้จะตีเฉพาะมอนในวงนี้ ไม่มีมอนในวงจะกลับมารอที่จุดกลาง (ตั้ง 0 = ไม่จำกัด) · วงจะแสดงเป็นเส้นประบนแผนที่</p>
      <p class="hint">ออโต้จะหยุดชั่วคราวเมื่อคุณกดเดินเอง · ถ้ายาแดงหมดและเลือดต่ำจะหนีกลับหมู่บ้าน · เก็บของอัตโนมัติในรัศมีกว้าง</p>`; },
  shop() { const p = G.p, tab = UI.tab || 'buy';
    let h = `<div class="tabs">${[['buy', 'ซื้อ'], ['sell', 'ขาย'], ['market', 'ราคาตลาด']].map(t => `<button class="${tab === t[0] ? 'on' : ''}" data-act="tab" data-t="${t[0]}">${t[1]}</button>`).join('')}<span class="money"><span class="gold">ทอง ${fmt(p.gold)}</span></span></div>`;
    if (tab === 'buy') h += `<p class="mut">สินค้าเปลี่ยนใหม่ใน ${Math.ceil(G.shopT)} วินาที · คลิกเพื่อซื้อ</p><div class="list">${G.shop.map((it, i) => `<div class="li" data-act="buy" data-i="${i}" data-tip="buy:${i}">${cell(it, 'buy', i)}<span style="color:${itemColor(it)}">${esc(itemName(it))}</span><b class="gold">${fmt(buyPrice(it))} ทอง</b></div>`).join('')}</div>`;
    if (tab === 'sell') h += `<p class="mut">คลิกเพื่อขาย 1 ชิ้น · Shift+คลิกขายทั้งกอง</p><div class="list">${p.inv.map((it, i) => `<div class="li" data-act="sell" data-i="${i}" data-tip="sell:${i}">${cell(it, 'sell', i)}<span style="color:${itemColor(it)}">${esc(itemName(it))}${it.n > 1 ? ' ×' + it.n : ''}</span><b class="gold">${fmt(sellPrice(it))} ทอง</b></div>`).join('') || '<p class="mut">กระเป๋าว่าง</p>'}</div><button data-act="sellJunk">ขายวัตถุดิบและอุปกรณ์ธรรมดาทั้งหมด</button>`;
    if (tab === 'market') h += `<p class="mut">ราคาวัตถุดิบขึ้นลงทุก 3 นาที (ตามหมอก) · รอบถัดไปใน ${Math.ceil(G.marketT)} วินาที</p><table class="mk"><tr><th>วัตถุดิบ</th><th>ราคาฐาน</th><th>ตัวคูณ</th><th>ขายได้ตอนนี้</th></tr>${Object.keys(MATS).map(k => `<tr><td>${MATS[k].name}</td><td>${MATS[k].price}</td><td class="${G.market[k] >= 1 ? 'ok' : 'bad'}">${G.market[k] >= 1 ? '▲' : '▼'} ×${G.market[k]}</td><td class="gold">${Math.round(MATS[k].price * G.market[k])}</td></tr>`).join('')}</table>`;
    return h; },
  smith() { const p = G.p, tab = UI.tab || 'rune', gear = smithGear(), sel = UI.sel != null ? gear[UI.sel] : null;
    let h = `<div class="tabs">${[['rune', 'ใส่รูน'], ['socket', 'เจาะรู'], ['plus', 'ตีบวก'], ['combine', 'รวมรูน'], ['salvage', 'แยกชิ้น'], ['brew', 'ต้มยา']].map(t => `<button class="${tab === t[0] ? 'on' : ''}" data-act="tab" data-t="${t[0]}">${t[1]}</button>`).join('')}<span class="money"><span class="gold">ทอง ${fmt(p.gold)}</span><span class="soul">เศษวิญญาณ ${p.shards}</span></span></div>`;
    if (tab === 'combine') { h += `<p class="mut">รวมรูนชนิดเดียวกัน 3 ก้อน + ทอง → รูนระดับถัดไป</p><div class="list">${p.inv.map((it, i) => it.kind === 'rune' ? `<div class="li">${cell(it, 'mbag', i)}<span class="gold">${itemName(it)} ×${it.n}</span>${+it.id.slice(1) < 19 ? `<button data-act="combine" data-id="${it.id}" ${it.n < 3 ? 'disabled' : ''}>รวม → ${RUNES[+it.id.slice(1) + 1].short} (${fmt(combineCost(it.id))} ทอง)</button>` : ''}</div>` : '').join('') || '<p class="mut">ไม่มีรูน</p>'}</div>`; return h; }
    if (tab === 'brew') { const lv = POTIONS.filter(x => x.hp && x.lv <= p.lv).pop(), lvm = POTIONS.filter(x => x.mp && x.lv <= p.lv).pop();
      return h + `<p>มะลิต้มยาจากสมุนไพรที่คุณเก็บมา</p><div class="list"><div class="li"><span>3 สมุนไพรเลือด + ${lv.lv * 2} ทอง → ${lv.name}</span><span class="mut">มี ${countItem(p, 'mat', 'herb_red')}</span><button data-act="brew" data-k="hp">ต้ม</button></div><div class="li"><span>3 สมุนไพรจันทร์ + ${lvm.lv * 2} ทอง → ${lvm.name}</span><span class="mut">มี ${countItem(p, 'mat', 'herb_moon')}</span><button data-act="brew" data-k="mp">ต้ม</button></div></div>`; }
    h += `<div class="row"><div class="col"><p class="mut">เลือกอุปกรณ์ (ที่สวมอยู่ + ในกระเป๋า)</p><div class="grid g6">${gear.map((it, i) => cell(it, 'mgear', i, UI.sel === i ? 'sel' : '')).join('')}</div></div><div class="col wide">`;
    if (!sel) h += '<p class="mut">← คลิกเลือกอุปกรณ์</p>';
    else { h += `<div class="tipbox">${itemTip(sel)}</div>`;
      if (tab === 'rune') { if (sel.runes.length >= sel.sockets) h += `<p class="bad">${sel.sockets ? 'รูเต็มแล้ว' : 'ไม่มีรู — เจาะรูก่อน'}</p>`; else h += `<p>เลือกรูนที่จะใส่ (ใส่ตามลำดับเพื่อสร้างคำรูน)</p><div class="list">${p.inv.map((it, i) => it.kind === 'rune' ? `<div class="li" data-act="insert" data-i="${i}">${cell(it, 'mbag', i)}<span class="gold">${itemName(it)}</span><small>${bonusText(sel.slot === 'weapon' ? RUNES[+it.id.slice(1)].weapon : RUNES[+it.id.slice(1)].armor)}</small></div>` : '').join('') || '<p class="mut">ไม่มีรูนในกระเป๋า</p>'}</div>`;
        if (sel.runes.length) h += `<button data-act="extract">ถอดรูนทั้งหมด (2 เศษวิญญาณ/ก้อน)</button>`;
        h += `<h4>คำรูนที่รู้จัก</h4><ul class="rw">${RUNEWORDS.map(w => `<li><b class="gold">${w.name}</b> (${w.type === 'weapon' ? 'อาวุธ' : 'เกราะ/อื่น'} ${w.seq.length} รู): ${w.seq.map(r => RUNES[+r.slice(1)].short).join(' + ')} → ${bonusText(w.bonus)}</li>`).join('')}</ul>`; }
      if (tab === 'socket') { const mx = BASES[sel.base].sockets, c = socketCost(sel); h += sel.sockets >= mx ? `<p class="bad">เจาะได้สูงสุด ${mx} รูสำหรับ${SLOT_TH[sel.slot]}</p>` : `<p>เจาะรูที่ ${sel.sockets + 1}/${mx}: ${fmt(c.gold)} ทอง · แร่ ${c.ore} · แก่นมอนสเตอร์ ${c.core}</p><button data-act="socket">เจาะรู</button>`; }
      if (tab === 'plus') { const c = plusCost(sel); h += sel.plus >= 10 ? '<p class="gold">ตีบวกสูงสุด +10 แล้ว</p>' : `<p>+${sel.plus} → +${sel.plus + 1} (ความเสียหาย/ป้องกัน +8% ต่อขั้น)</p><p>ค่าใช้จ่าย ${fmt(c.gold)} ทอง · แร่ ${c.ore}${c.core ? ' · แก่นมอนสเตอร์ ' + c.core : ''} · โอกาสสำเร็จ <b class="${c.ch >= .7 ? 'ok' : 'bad'}">${Math.round(c.ch * 100)}%</b></p><p class="mut">ล้มเหลว: เสียวัสดุ แต่ระดับบวกไม่ลด</p><button data-act="plus">ตีบวก</button>`; }
      if (tab === 'salvage') { const eq = Object.values(p.equip).includes(sel); h += eq ? '<p class="bad">ถอดอุปกรณ์ก่อนแยกชิ้น</p>' : `<p>แยกเป็นแร่/ไม้/เส้นใย${sel.rar >= 2 ? ' + เศษวิญญาณ' : ''} (รูนข้างในจะคืนให้)</p><button data-act="salvage">แยกชิ้น</button>`; } }
    return h + '</div></div>'; },
  talk() { const n = G.dialog, q = curQuest(); let h = `<div class="talk"><canvas width="96" height="104" data-npc="${n.look}"></canvas><div><h3>${n.name}</h3><p class="mut">${n.role}</p><p class="quote">“${esc(pick(n.lines))}”</p>`;
    if (n.id === 'lung_khram' || n.id === 'mali') { if (q && q.giver === n.id) { h += `<div class="qbox"><b>${esc(q.name)}</b><p>${esc(q.text)}</p>${questDone() ? '<button data-act="turnin">ส่งภารกิจ</button>' : '<p class="mut">ยังไม่สำเร็จ</p>'}</div>`; } else if (q) h += `<p class="mut">ภารกิจถัดไปอยู่ที่ ${NPCS.find(x => x.id === q.giver).name}</p>`; }
    if (n.id === 'trader') h += `<button data-act="openShop">เปิดร้านค้า</button>`;
    if (n.id === 'mali') h += `<button data-act="openSmith">เปิดโต๊ะช่าง (รูน · เจาะรู · ตีบวก)</button>`;
    return h + '</div></div>'; },
  help() { return `<div class="row"><div class="col"><h3>ควบคุม</h3><div class="kv"><span>คลิกซ้าย</span><b>เดิน / โจมตี / คุย NPC / เก็บสมุนไพร</b><span>คลิกขวา</span><b>ใช้สกิลช่อง 1 ที่ตำแหน่งเมาส์</b><span>WASD / ลูกศร</span><b>เดิน</b><span>1–6</span><b>ใช้สกิลที่เมาส์</b><span>Q / E / R</span><b>ยาแดง / ยาฟ้า / ยาม่วง</b><span>F</span><b>กินสมุนไพร / คุย / เก็บของใกล้ตัว</b><span>I</span><b>กระเป๋า</b><span>C</span><b>สเตตัส</b><span>K</span><b>สกิล</b><span>J</span><b>ภารกิจ</b><span>T</span><b>เปิด/ปิดออโต้</b><span>P</span><b>ตั้งค่าออโต้ (รวมวงล่า)</b><span>Enter</span><b>แชตออนไลน์</b><span>Esc</span><b>ปิดหน้าต่าง</b></div></div>
    <div class="col"><h3>ระบบ</h3><p>เลเวลสูงสุด 50 · ได้ 5 แต้มสเตตัสและ 1 แต้มสกิลต่อเลเวล · เลเวล 10 เลือกอาชีพ · เลเวล 25 และ 40 ได้สกิลสุ่ม</p><p>สกุลเงิน: <span class="gold">ทอง</span> ใช้ซื้อขายและจ้างช่าง · <span class="soul">เศษวิญญาณ</span> ได้จากมอนสุดยอด บอส และการแยกชิ้น ใช้ถอดรูนและสุ่มสกิล</p><p>รูน 20 ชนิด ใส่ในอุปกรณ์ที่มีรู ใส่ครบตามลำดับจะได้คำรูน</p><p>ออนไลน์: ผู้เล่นที่เปิดหน้านี้พร้อมกันจะเห็นกันและแชตกันได้</p></div></div>`; },
};
function skillDesc(sk, lv) { const m = (sk.m + sk.ml * (lv - 1)); const t = { melee: 'ฟันระยะประชิด ' + (sk.hits || 1) + ' ครั้ง', proj: 'ยิงกระสุน' + (sk.pierce ? ' ทะลุ ' + sk.pierce + ' ตัว' : ''), multi: 'ยิง ' + sk.n + ' ทิศ', aoe: 'โจมตีวงกว้างรัศมี ' + sk.r, nova: 'ระเบิดรอบตัวรัศมี ' + sk.r, buff: 'บัฟ ' + bonusText(Object.fromEntries(Object.entries(sk.buff || {}).map(([k, v]) => [k, v + (sk.bl || 0) * (lv - 1)]))) + ' ' + sk.dur + 'ว', heal: 'ฟื้น HP ' + Math.round(m * 100) + '%', dash: 'พุ่งไปที่เมาส์' }[sk.t];
  return t + (sk.t !== 'buff' && sk.t !== 'heal' && sk.m ? ' · ' + Math.round(m * 100) + '% พลัง' : '') + (sk.slow ? ' · ทำให้ช้า' : '') + (sk.dot ? ' · พิษต่อเนื่อง' : ''); }
function smithGear() { const p = G.p; return [...SLOTS.map(s => p.equip[s]).filter(Boolean), ...p.inv.filter(i => i.kind === 'gear')]; }
const socketCost = it => ({ gold: Math.round(150 + it.lv * it.lv * 3 * (it.sockets + 1)), ore: 3 + it.sockets * 3, core: 1 + it.sockets });
const plusCost = it => ({ gold: Math.round((80 + it.lv * 25) * (it.plus + 1)), ore: 2 + it.plus * 2, core: it.plus >= 5 ? it.plus - 4 : 0, ch: [1, 1, 1, .9, .8, .7, .6, .5, .4, .3][it.plus] });
const combineCost = id => Math.round(RUNES[+id.slice(1)].price * 1.2);
function pay(gold, mats) { const p = G.p; if (p.gold < gold) { UI.toast('ทองไม่พอ'); return false; } for (const [k, n] of Object.entries(mats || {})) if (n && countItem(p, 'mat', k) < n) { UI.toast(MATS[k].name + ' ไม่พอ'); return false; } p.gold -= gold; for (const [k, n] of Object.entries(mats || {})) if (n) takeItem(p, 'mat', k, n); return true; }

// ---------- การกดปุ่มใน UI ----------
function onPanelClick(e) {
  const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, i = +el.dataset.i, p = G.p; if (a === 'none') return;
  const gear = smithGear(), sel = UI.sel != null ? gear[UI.sel] : null;
  switch (a) {
    case 'inv': if (UI.trashMode) askTrash(i); else useInv(i); break; case 'eq': unequip(SLOTS[i]); break;
    case 'invTab': UI.invTab = el.dataset.t; UI.invCat = null; UI.trashIt = null; break;
    case 'invCat': UI.invCat = UI.invCat === el.dataset.c ? null : el.dataset.c; UI.trashIt = null; break;
    case 'sort': UI.invSort = el.dataset.m || 'type'; sortInv(UI.invSort); UI.trashIt = null; break;
    case 'trashMode': UI.trashMode = !UI.trashMode; UI.trashIt = null; break;
    case 'trashCancel': UI.trashIt = null; break;
    case 'trashOne': case 'trashAll': { const it = UI.trashIt, j = p.inv.indexOf(it); if (!it || j < 0) { UI.trashIt = null; break; } if (isQuestItem(it)) { UI.toast('ทิ้งไอเทมเควสต์ไม่ได้'); UI.trashIt = null; break; }
      const n = a === 'trashOne' || it.kind === 'gear' ? 1 : (it.n || 1); if (it.kind === 'gear' || (it.n || 1) <= n) p.inv.splice(j, 1); else it.n -= n;
      note('ทิ้ง ' + itemName(it) + (n > 1 ? ' ×' + n : ''), '#888'); if (!p.inv.includes(it)) UI.trashIt = null; hideTip(); break; }
    case 'expand': { const ex = bagExpandInfo(p); if (!ex) { UI.toast('กระเป๋าขยายสูงสุดแล้ว (' + BAG_MAX + ' ช่อง)'); break; }
      if ((p.diamond | 0) < ex.cost) { UI.toast('เพชรไม่พอ · ต้องใช้ ' + ex.cost + ' (ได้จากบอสและมอนสุดยอด)'); break; }
      p.diamond -= ex.cost; p.bagSize = ex.to; UI.toast('ขยายกระเป๋าเป็น ' + ex.to + ' ช่องแล้ว'); break; }
    case 'autoPotToggle': p.autoPot = !p.autoPot; break;
    case 'stat': { const n = Math.min(+el.dataset.n || 1, p.statPts); if (n > 0) { p[el.dataset.k] += n; p.statPts -= n; ST = stats(p); } break; }
    case 'autoStatToggle': p.auto.autoStat = !p.auto.autoStat; break;
    case 'statReset': { const B = { str: 6, dex: 5, agi: 5, int: 5, vit: 6 }; let t = 0; for (const k in B) t += Math.max(0, (p[k] == null ? B[k] : p[k]) - B[k]);
      if (!t) { UI.toast('ยังไม่มีแต้มที่อัปไว้'); break; } if (p.shards < 20) { UI.toast('เศษวิญญาณไม่พอ'); break; }
      p.shards -= 20; for (const k in B) p[k] = B[k]; p.statPts += t; ST = stats(p); break; }
    case 'learn': { const sk = getSkill(el.dataset.id); if (p.skillPts > 0 && p.lv >= sk.req) { p.skills[sk.id] = (p.skills[sk.id] || 0) + 1; p.skillPts--; if (p.skills[sk.id] === 1 && !p.hotbar.includes(sk.id)) { const j = p.hotbar.indexOf(null); if (j >= 0) p.hotbar[j] = sk.id; } } break; }
    case 'bind': { const id = el.dataset.id; p.hotbar = p.hotbar.map(x => x === id ? null : x); p.hotbar[i] = id; break; }
    case 'reroll': if (p.shards >= 5) { p.shards -= 5; const old = p.rand.pop(); delete p.skills[old.id]; p.hotbar = p.hotbar.map(x => x === old.id ? null : x); grantRandomSkill(); } else UI.toast('เศษวิญญาณไม่พอ'); break;
    case 'resetsk': if (p.shards >= 20) { p.shards -= 20; let t = 0; for (const k in p.skills) t += p.skills[k]; const keepRand = p.rand.map(r => r.id); p.skills = {}; keepRand.forEach(id => p.skills[id] = 1); p.skillPts += t - keepRand.length; p.hotbar = p.hotbar.map(x => keepRand.includes(x) ? x : null); } else UI.toast('เศษวิญญาณไม่พอ'); break;
    case 'setAnchor': p.auto.anchor = { x: p.x, y: p.y }; if (!(p.auto.range > 0)) p.auto.range = 12; break;
    case 'clearAnchor': p.auto.anchor = null; break;
    case 'autoOn': G.dialog = null; p.auto.on = !p.auto.on; G.target = null; G.moveTo = null; break;
    case 'mode': p.auto.mode = el.dataset.m; G.target = null; G.moveTo = null; break;
    case 'tab': UI.tab = el.dataset.t; UI.sel = null; break;
    case 'buy': { const it = G.shop[i], pr = buyPrice(it); if (p.gold < pr) { UI.toast('ทองไม่พอ'); break; } const copy = it.kind === 'gear' ? it : { kind: it.kind, id: it.id, n: 1 }; if (!addItem(p, copy)) break; p.gold -= pr; if (!it.inf) G.shop.splice(i, 1); note('ซื้อ ' + itemName(copy) + ' ' + fmt(pr) + ' ทอง', '#f2d24b'); break; }
    case 'sell': { const it = p.inv[i]; if (!it) break; if (isQuestItem(it)) { UI.toast('ไอเทมเควสต์ขายไม่ได้'); break; } const n = e.shiftKey ? (it.n || 1) : 1, pr = sellPrice(it) * n; p.gold += pr; if (it.kind === 'gear' || it.n <= n) p.inv.splice(i, 1); else it.n -= n; note('ขายได้ ' + fmt(pr) + ' ทอง', '#f2d24b'); break; }
    case 'sellJunk': { let t = 0; p.inv = p.inv.filter(it => { const junk = (it.kind === 'mat' && !MATS[it.id].heal && !MATS[it.id].mana && !(curQuest() && curQuest().item === it.id)) || (it.kind === 'gear' && it.rar === 0 && !it.runes.length); if (junk) t += sellPrice(it) * (it.n || 1); return !junk; }); p.gold += t; UI.toast('ขายได้ ' + fmt(t) + ' ทอง'); break; }
    case 'mgear': UI.sel = i; break;
    case 'insert': { const r = p.inv[i]; if (!sel || sel.runes.length >= sel.sockets) break; takeItem(p, 'rune', r.id, 1); sel.runes.push(r.id); fxRing(p.x, p.y, '#ffb84a'); UI.toast('ใส่ ' + RUNES[+r.id.slice(1)].name + ' แล้ว' + (runeword(sel) ? ' · เกิดคำรูน「' + runeword(sel).name + '」!' : '')); questEvent('gear'); UI.sel = smithGear().indexOf(sel); break; }
    case 'extract': { const c = sel.runes.length * 2; if (p.shards < c) { UI.toast('เศษวิญญาณไม่พอ'); break; } p.shards -= c; sel.runes.forEach(r => addItem(p, { kind: 'rune', id: r, n: 1 })); sel.runes = []; break; }
    case 'socket': { const c = socketCost(sel); if (pay(c.gold, { ore: c.ore, core: c.core })) { sel.sockets++; UI.toast('เจาะรูสำเร็จ!'); } break; }
    case 'plus': { const c = plusCost(sel); if (pay(c.gold, { ore: c.ore, core: c.core })) { if (Math.random() < c.ch) { sel.plus++; UI.toast('ตีบวกสำเร็จ! +' + sel.plus); fxRing(p.x, p.y, '#ffd84a'); } else UI.toast('ตีบวกล้มเหลว… วัสดุสูญหาย'); } break; }
    case 'salvage': { const j = p.inv.indexOf(sel); if (j < 0) break; p.inv.splice(j, 1); sel.runes.forEach(r => addItem(p, { kind: 'rune', id: r, n: 1 })); const k = 1 + sel.tier + sel.rar; addItem(p, { kind: 'mat', id: 'ore', n: k + 1 }); addItem(p, { kind: 'mat', id: pick(['wood', 'fiber']), n: k }); if (sel.rar >= 2) p.shards += sel.rar * 2; UI.sel = null; UI.toast('แยกชิ้นได้วัตถุดิบ' + (sel.rar >= 2 ? ' + เศษวิญญาณ ' + sel.rar * 2 : '')); break; }
    case 'combine': { const id = el.dataset.id, c = combineCost(id); if (countItem(p, 'rune', id) >= 3 && pay(c)) { takeItem(p, 'rune', id, 3); const nid = 'r' + (+id.slice(1) + 1); addItem(p, { kind: 'rune', id: nid, n: 1 }); UI.toast('ได้ ' + RUNES[+nid.slice(1)].name); } break; }
    case 'brew': { const k = el.dataset.k, herb = k === 'hp' ? 'herb_red' : 'herb_moon', P0 = POTIONS.filter(x => x[k] && x.lv <= p.lv).pop(); if (countItem(p, 'mat', herb) < 3) { UI.toast('สมุนไพรไม่พอ'); break; } if (pay(P0.lv * 2, { [herb]: 3 })) { addItem(p, { kind: 'potion', id: P0.id, n: 1 }); UI.toast('ได้ ' + P0.name); } break; }
    case 'turnin': turnInQuest(); break;
    case 'openShop': UI.close(); G.dialog = NPCS[2]; UI.tab = 'buy'; UI.show('shop', 'ร้านของนายโชติ'); return;
    case 'openSmith': UI.close(); G.dialog = NPCS[1]; UI.tab = 'rune'; UI.show('smith', 'โต๊ะช่างของมะลิ'); return;
  }
  UI.refresh(); afterRender();
}
function paintPortraits() { document.querySelectorAll('canvas[data-portrait]').forEach(c => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; const look = c.dataset.portrait, im = SPR.hero && (SPR.hero[look] || SPR.hero.novice);
    if (im && ready(im)) { const row = Math.max(0, HERO_A.indexOf('idle')); x.drawImage(im, 0, row * 44, 36, 44, 8, 6, 144, 176); } else { const k = LOOKS[look] ? look : 'novice'; x.drawImage(heroSprite(k, 0, 0, 0), 0, 0, 72, 78, 8, 20, 144, 156); } }); }
function afterRender() { paintIcons(); paintPortraits(); document.querySelectorAll('canvas[data-sicon]').forEach(c => { const sk = getSkill(c.dataset.sicon) || (typeof stFind === 'function' && stFind(c.dataset.sicon)); if (sk) skillIcon(c.getContext('2d'), sk, 0, 0, c.width); }); document.querySelectorAll('canvas[data-npc]').forEach(c => { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(heroSprite(c.dataset.npc, 0, 0, 0), 0, 0, 72, 78, 0, 0, 96, 104); }); }
const _ref = UI.refresh; UI.refresh = function () { $('#panel').classList.toggle('inv-open', UI.open === 'inv'); const g = $('#invgrid'), st = g ? g.scrollTop : 0; _ref(); afterRender(); const g2 = $('#invgrid'); if (g2 && st) g2.scrollTop = st; };

function talkTo(n) { G.dialog = n; UI.show('talk', n.name); }
