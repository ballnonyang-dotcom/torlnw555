// ===== หน้าเลือกอาชีพ: Lv 10 อาชีพหลัก 4 สาย · Lv 35 สายย่อย 3 สายของอาชีพนั้น =====
// ข้อมูลอยู่ที่ classes.js (CLASS_UI) · ภาพการ์ดตัดจากโปสเตอร์ใน gfx/classes/
const CP = {
  selMain: null,   // อาชีพหลักที่กำลังเลือก (id)
  selSub: null,    // สายย่อยที่กำลังเลือก (id)
  peek: null,      // สายย่อยที่เปิดดูสกิลในแผงขวา (หน้า Lv 10)
  img: n => 'gfx/classes/' + n + '.jpg',

  skillList(sub) {
    return '<ul class="sk10">' + sub.skills.map(([n, t, d]) =>
      `<li><i class="t ${t}" title="${{ P: 'Passive', A: 'Active', U: 'Ultimate' }[t]}">${t}</i><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('') + '</ul>';
  },
  legend: '<div class="sk-leg"><span class="P"><i>P</i>Passive</span><span class="A"><i>A</i>Active</span><span class="U"><i>U</i>Ultimate</span></div>',

  // ---------- Lv 10: เลือกอาชีพหลัก ----------
  openMain() {
    CP.selMain = null; CP.peek = null; $('#subPick').hidden = true; $('#classPick').hidden = false; CP.renderMain();
  },
  renderMain() {
    const M = CLASS_UI.MAIN, sel = M.find(m => m.id === CP.selMain), peek = CP.peek && CLASS_UI.SUB[CP.peek];
    let h = `<div class="cp-head"><h2>เลือกอาชีพหลัก<small>Lv ${CLASS_PICK_LV} · Character Class Selection</small></h2>
      <p>อาชีพหลักมี 4 สาย · แต่ละสายมีสายย่อย 3 สาย (เลือกได้ที่ Lv ${SUB_PICK_LV})<br>คลิกการ์ดสายย่อยเพื่อดูสกิลทั้ง 10 ของสายนั้น</p></div><div class="cp-cols">`;
    for (const m of M) {
      h += `<div class="cp-col ${m.id === CP.selMain ? 'on' : ''}" style="--cc:${m.color}">
        <button class="cp-main" data-cp="main" data-id="${m.id}" aria-label="${m.th} ${m.en}" aria-pressed="${m.id === CP.selMain}"><img src="${CP.img(m.id)}" alt="" draggable="false"><span class="chk">✓ เลือกอยู่</span></button>`;
      for (const sid of m.subs) h += `<button class="cp-sub ${sid === CP.peek ? 'on' : ''}" data-cp="peek" data-id="${sid}" aria-label="${CLASS_UI.SUB[sid].en}"><img src="${CP.img(sid)}" alt="" draggable="false"><span class="lk">🔒 Lv ${SUB_PICK_LV}</span></button>`;
      h += '</div>';
    }
    h += '</div>';
    if (peek) { const pi = M.findIndex(m => m.id === SUB_PARENT[peek.id]), pm = M[pi]; // แผงสกิลเปิดฝั่งตรงข้ามคอลัมน์ที่ดูอยู่ จะได้ไม่บังการ์ด
      h += `<div class="cp-detail ${pi >= 2 ? 'left' : ''}" style="--cc:${pm.color}"><div class="dh"><img src="${CP.img(peek.id)}" alt=""><button class="x" data-cp="unpeek" aria-label="ปิด">✕</button></div>
        <div class="db"><b>${peek.en} · ${peek.th}</b><p>${esc(peek.roles)}<br>${esc(peek.desc)}</p></div>${CP.legend}${CP.skillList(peek)}</div>`; }
    h += `<div class="cp-foot"><div class="note">${sel ? `<b style="color:${sel.color}">${sel.th} (${sel.en})</b> — ${sel.tag}<br>จะได้อาวุธประจำอาชีพ สกิลแรก และสกิลสุ่ม 1 อย่าง` : 'คลิกภาพอาชีพที่ต้องการ แล้วกดยืนยัน'}</div>
      <div class="btns"><button class="cp-btn go" style="--cc:${sel ? sel.color : '#555'}" data-cp="confirmMain" ${sel ? '' : 'disabled'}>${sel ? 'ยืนยันเป็น' + sel.th : 'เลือกอาชีพ'}</button></div></div>`;
    $('#classPick').innerHTML = h;
  },

  // ---------- Lv 35: เลือกสายย่อย ----------
  openSub() {
    const p = G.p, m = p && MAIN_OF_CORE[p.cls];
    if (!m || p.lv < SUB_PICK_LV || p.sub) return;
    CP.selSub = null; $('#classPick').hidden = true; $('#subPick').hidden = false; CP.renderSub(); CP.syncBtn();
  },
  renderSub() {
    const m = MAIN_OF_CORE[G.p.cls], sel = CP.selSub && CLASS_UI.SUB[CP.selSub];
    let h = `<div class="cp-head" style="border-bottom-color:${m.color}66"><h2>เลือกสายย่อยของ${m.th}<small>Lv ${SUB_PICK_LV} · ${m.en} Specialization</small></h2>
      <p>เลือกแล้วเปลี่ยนไม่ได้ · ดูสกิลทั้ง 10 ของแต่ละสายก่อนตัดสินใจ</p></div>
      <div class="sp-cards" style="--cc:${m.color}">`;
    for (const sid of m.subs) { const s = CLASS_UI.SUB[sid];
      h += `<div class="sp-card ${sid === CP.selSub ? 'on' : ''}" style="--cc:${m.color}" data-cp="pickSub" data-id="${sid}" role="button" tabindex="0" aria-pressed="${sid === CP.selSub}">
        <img src="${CP.img(sid)}" alt="" draggable="false">
        <div class="hd"><span class="en">${s.en}</span><span class="th">${s.th}</span><div class="roles">${esc(s.roles)}</div><p class="ds">${esc(s.desc)}</p></div>${CP.legend}${CP.skillList(s)}</div>`; }
    h += `</div><div class="cp-foot"><div class="note">${sel ? `<b style="color:${m.color}">${sel.en} · ${sel.th}</b> — ${esc(sel.roles)}` : 'คลิกการ์ดสายย่อยที่ต้องการ แล้วกดยืนยัน'}</div>
      <div class="btns"><button class="cp-btn" data-cp="later">ไว้ทีหลัง</button><button class="cp-btn go" style="--cc:${m.color}" data-cp="confirmSub" ${sel ? '' : 'disabled'}>${sel ? 'ยืนยันสาย ' + sel.en : 'เลือกสายย่อย'}</button></div></div>`;
    const keep = $('#subPick .sp-cards'), sc = keep ? [...keep.querySelectorAll('.sk10')].map(e => e.scrollTop) : [];
    $('#subPick').innerHTML = h; $('#subPick').querySelectorAll('.sk10').forEach((e, i) => { if (sc[i]) e.scrollTop = sc[i]; });
  },

  // ---------- ยืนยัน ----------
  confirmMain() {
    const m = CLASS_UI.MAIN.find(x => x.id === CP.selMain); if (!m) return;
    pickClass(m.core);
  },
  confirmSub() {
    const p = G.p, m = MAIN_OF_CORE[p.cls], s = CP.selSub && CLASS_UI.SUB[CP.selSub];
    if (!s || !m || p.lv < SUB_PICK_LV || p.sub || SUB_PARENT[s.id] !== m.id) return; // เงื่อนไขเลเวล + ต้องเป็นสายย่อยของอาชีพนี้เท่านั้น
    p.sub = s.id; CP.close(); fxRing(p.x, p.y, m.color);
    UI.toast('คุณเลือกสาย ' + s.en + ' (' + s.th + ') แล้ว!'); note('สายย่อย: ' + s.en + ' · ' + s.th, m.color);
    if (typeof saveGame === 'function') saveGame();
    if (UI.open === 'char' || UI.open === 'skills') UI.refresh();
  },
  close() { $('#classPick').hidden = true; $('#subPick').hidden = true; CP.syncBtn(); },

  // ปุ่มลอย "เลือกสายย่อย" แสดงเมื่อถึง Lv 35 แล้วยังไม่ได้เลือก (หลังกด "ไว้ทีหลัง")
  syncBtn() {
    const p = typeof G !== 'undefined' && G && G.p, b = $('#subBtn'); if (!b) return;
    b.hidden = !(p && p.lv >= SUB_PICK_LV && p.cls !== 'novice' && !p.sub && $('#subPick').hidden && $('#classPick').hidden && !$('#hud').hidden);
  },

  bind() {
    const click = e => {
      const el = e.target.closest('[data-cp]'); if (!el) return; const a = el.dataset.cp, id = el.dataset.id;
      if (a === 'main') { CP.selMain = id; CP.peek = null; CP.renderMain(); }
      else if (a === 'peek') { CP.selMain = SUB_PARENT[id]; CP.peek = id; CP.renderMain(); }
      else if (a === 'unpeek') { CP.peek = null; CP.renderMain(); }
      else if (a === 'confirmMain') CP.confirmMain();
      else if (a === 'pickSub') { CP.selSub = id; CP.renderSub(); }
      else if (a === 'confirmSub') CP.confirmSub();
      else if (a === 'later') CP.close();
    };
    $('#classPick').addEventListener('click', click); $('#subPick').addEventListener('click', click);
    $('#subPick').addEventListener('keydown', e => { const el = e.target.closest('.sp-card'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); CP.selSub = el.dataset.id; CP.renderSub(); } });
    $('#subBtn').addEventListener('click', () => UI.chooseSub());
    addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#subPick').hidden) CP.close(); });
    setInterval(CP.syncBtn, 1000);
  },
};
