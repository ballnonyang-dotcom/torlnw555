// ห้วงประภาคารมืด — เซิร์ฟเวอร์ออนไลน์ (Node.js 18+, ไลบรารีเดียว: ws)
// หน้าที่: เสิร์ฟไฟล์เกม · บัญชีผู้เล่น · เซฟบนเซิร์ฟเวอร์ · ตำแหน่งผู้เล่น · แชต/กระซิบ · ปาร์ตี้ · บอสโลกที่ตีร่วมกัน · อันดับ
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 3000;
const PUBLIC = path.resolve(__dirname, '..', 'public');
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const ACC_DIR = path.join(DATA, 'accounts');
fs.mkdirSync(ACC_DIR, { recursive: true });

// ---------- ไฟล์คงที่ ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  if (url.pathname === '/api/status') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ online: clients.size, bosses: Object.keys(bosses).length })); }
  let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
  const file = path.resolve(PUBLIC, '.' + p);
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': ext === '.png' ? 'public, max-age=86400' : 'no-cache', 'x-content-type-options': 'nosniff' });
    fs.createReadStream(file).pipe(res);
  });
});

// ---------- บัญชี ----------
const nameKey = n => n.normalize('NFC').toLowerCase();
const accFile = k => path.join(ACC_DIR, crypto.createHash('sha1').update(k).digest('hex') + '.json');
function loadAcc(k) { try { return JSON.parse(fs.readFileSync(accFile(k), 'utf8')); } catch (e) { return null; } }
const writing = new Map();
function saveAcc(a) { // เขียนแบบไฟล์ชั่วคราวแล้วเปลี่ยนชื่อ กันไฟล์เสียตอนเซิร์ฟเวอร์ดับ
  const f = accFile(a.key), tmp = f + '.tmp';
  if (writing.get(a.key)) { writing.set(a.key, 2); return; } writing.set(a.key, 1);
  fs.writeFile(tmp, JSON.stringify(a), e => { if (!e) fs.rename(tmp, f, () => {}); const again = writing.get(a.key) === 2; writing.delete(a.key); if (again) saveAcc(a); });
}
function hashPass(pass, salt) { return crypto.scryptSync(pass, salt, 32).toString('hex'); }
function checkPass(a, pass) { const h = Buffer.from(hashPass(pass, a.salt), 'hex'), s = Buffer.from(a.hash, 'hex'); return h.length === s.length && crypto.timingSafeEqual(h, s); }
const validName = n => typeof n === 'string' && /^[\p{L}\p{M}\p{N}_ .-]{2,16}$/u.test(n.trim()) && n.trim() === n;

// อันดับ: เก็บสรุปทุกบัญชีไว้ในหน่วยความจำ
const board = new Map(); // key -> {name, lv, xp, cls}
for (const f of fs.readdirSync(ACC_DIR)) if (f.endsWith('.json')) { try { const a = JSON.parse(fs.readFileSync(path.join(ACC_DIR, f), 'utf8')); if (a.save) board.set(a.key, summary(a)); } catch (e) { } }
function summary(a) { const p = (a.save && a.save.p) || {}; return { name: a.name, lv: +p.lv || 1, xp: +p.xp || 0, cls: String(p.cls || 'novice').slice(0, 12), kills: Object.values(p.kills || {}).reduce((s, v) => s + (+v || 0), 0) }; }
function topList() { return [...board.values()].sort((a, b) => b.lv - a.lv || b.xp - a.xp).slice(0, 20); }

// ---------- บอสโลก (HP ร่วมกันทั้งเซิร์ฟเวอร์) ----------
const BOSS_RESPAWN = 90, BOSS_HEAL_IDLE = 30;
const bosses = {}; // zone -> {hp, max, alive, rt, contrib: Map(id->dmg), lastHit, dirty}
function bossState(z, b) { return { t: 'boss', z, hp: Math.max(0, Math.round(b.hp)), max: b.max, alive: b.alive }; }

// ---------- การเชื่อมต่อ ----------
const clients = new Map(); // id -> client
let nextId = 1;
const parties = new Map(); // partyId -> Set(clientId)
let nextParty = 1;
const wss = new WebSocketServer({ server, maxPayload: 400 * 1024 });

function send(c, m) { if (c.ws.readyState === 1) c.ws.send(JSON.stringify(m)); }
function broadcast(m, except) { const s = JSON.stringify(m); for (const c of clients.values()) if (c.acc && c !== except && c.ws.readyState === 1) c.ws.send(s); }
function sys(text, color) { broadcast({ t: 'chat', sys: 1, text, color: color || '#c8a8ff' }); }
function byName(n) { const k = nameKey(String(n || '')); for (const c of clients.values()) if (c.acc && c.acc.key === k) return c; return null; }
const num = (v, lo, hi, d = 0) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').slice(0, n);

function partyOf(c) { return c.party ? parties.get(c.party) : null; }
function partyInfo(pid) { const s = parties.get(pid); if (!s) return; const members = [...s].map(id => clients.get(id)).filter(Boolean).map(m => ({ id: m.id, name: m.acc.name, lv: m.st.lv, hp: m.st.hp, cls: m.st.cls })); for (const id of s) { const m = clients.get(id); if (m) send(m, { t: 'party', pid, members }); } }
function leaveParty(c) { const s = partyOf(c); if (!s) return; s.delete(c.id); const pid = c.party; c.party = null; send(c, { t: 'party', pid: 0, members: [] }); if (s.size <= 1) { for (const id of s) { const m = clients.get(id); if (m) { m.party = null; send(m, { t: 'party', pid: 0, members: [] }); } } parties.delete(pid); } else partyInfo(pid); }

wss.on('connection', (ws, req) => {
  const c = { id: nextId++, ws, acc: null, st: { x: 0, y: 0, d: 1, a: 'idle', lv: 1, look: 'novice', cls: 'novice', hp: 100 }, chatT: 0, msgs: 0, party: null, invite: null, alive: true };
  clients.set(c.id, c);
  ws.on('pong', () => { c.alive = true; });
  ws.on('message', raw => {
    if (++c.msgs > 120) return; // จำกัด ~120 ข้อความ/วินาที
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    try { handle(c, m); } catch (e) { console.error('handle', m.t, e.message); }
  });
  ws.on('close', () => {
    clients.delete(c.id);
    if (c.acc) { leaveParty(c); broadcast({ t: 'left', id: c.id }); sys(c.acc.name + ' ออกจากเกม', '#8a9aaa'); }
  });
});

function welcome(c, acc, fresh) {
  const old = byName(acc.name); if (old && old !== c) { send(old, { t: 'kicked', why: 'บัญชีนี้เข้าสู่ระบบจากที่อื่น' }); old.ws.close(); }
  c.acc = acc; acc.token = crypto.randomBytes(24).toString('hex'); acc.lastLogin = Date.now(); saveAcc(acc);
  const others = [...clients.values()].filter(o => o.acc && o !== c).map(o => ({ id: o.id, name: o.acc.name, ...o.st }));
  const bs = Object.entries(bosses).map(([z, b]) => bossState(+z, b));
  send(c, { t: 'welcome', id: c.id, name: acc.name, token: acc.token, fresh, save: acc.save || null, others, bosses: bs, top: topList() });
  broadcast({ t: 'joined', id: c.id, name: acc.name, ...c.st }, c);
  sys(acc.name + ' เข้าสู่ห้วงประภาคาร' + (fresh ? ' (ผู้เล่นใหม่)' : ''), '#8fd0ff');
}

function handle(c, m) {
  // --- ก่อนเข้าสู่ระบบ ---
  if (!c.acc) {
    if (m.t === 'login') {
      const name = str(m.name, 16).trim(), pass = String(m.pass || '');
      if (!validName(name)) return send(c, { t: 'err', why: 'ชื่อต้องยาว 2–16 ตัว (ตัวอักษร ตัวเลข _ . - ช่องว่าง)' });
      if (pass.length < 4 || pass.length > 64) return send(c, { t: 'err', why: 'รหัสผ่านต้องยาว 4–64 ตัว' });
      const key = nameKey(name); let acc = loadAcc(key);
      if (!acc) { const salt = crypto.randomBytes(16).toString('hex'); acc = { key, name, salt, hash: hashPass(pass, salt), created: Date.now(), save: null }; return welcome(c, acc, true); }
      if (!checkPass(acc, pass)) return send(c, { t: 'err', why: 'รหัสผ่านไม่ถูกต้อง (ชื่อนี้มีผู้ใช้แล้ว)' });
      return welcome(c, acc, false);
    }
    if (m.t === 'resume') {
      const acc = loadAcc(nameKey(str(m.name, 16))); if (!acc || !acc.token || typeof m.token !== 'string' || m.token.length !== acc.token.length || !crypto.timingSafeEqual(Buffer.from(m.token), Buffer.from(acc.token))) return send(c, { t: 'err', why: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่', resume: 1 });
      return welcome(c, acc, false);
    }
    return;
  }
  const me = c.acc.name;
  switch (m.t) {
    case 'st': { // สถานะตัวละคร ~8 ครั้ง/วินาที
      const s = c.st; s.x = num(m.x, 0, 6000); s.y = num(m.y, 0, 4000); s.d = m.d < 0 ? -1 : 1; s.a = str(m.a, 8) || 'idle'; s.k = m.k == null ? null : num(m.k, 0, 1);
      s.lv = num(m.lv, 1, 50, 1) | 0; s.look = str(m.look, 12); s.cls = str(m.cls, 12); s.hp = num(m.hp, 0, 100) | 0; c.dirty = true; break; }
    case 'fx': // เอฟเฟกต์สกิลให้ผู้เล่นอื่นเห็น
      broadcast({ t: 'fx', id: c.id, k: str(m.k, 8), el: str(m.el, 8), x: num(m.x, 0, 6000), y: num(m.y, 0, 4000), s: num(m.s, .2, 3, 1), rot: num(m.rot, -7, 7), flip: m.flip ? 1 : 0 }, c); break;
    case 'pj':
      broadcast({ t: 'pj', id: c.id, x: num(m.x, 0, 6000), y: num(m.y, 0, 4000), vx: num(m.vx, -2000, 2000), vy: num(m.vy, -2000, 2000), el: str(m.el, 8), r: num(m.r, 2, 30, 8), life: num(m.life, .1, 3, 1) }, c); break;
    case 'chat': {
      const now = Date.now(); if (now - c.chatT < 600) return send(c, { t: 'chat', sys: 1, text: 'พิมพ์เร็วเกินไป', color: '#ff8a8a' }); c.chatT = now;
      const text = str(m.text, 140).trim(); if (!text) return;
      if (text.startsWith('/')) return command(c, text);
      broadcast({ t: 'chat', name: me, text, ch: 'all' }); break; }
    case 'save': {
      const raw = JSON.stringify(m.save || null); if (raw.length > 350000 || !m.save || typeof m.save !== 'object' || !m.save.p) return;
      c.acc.save = m.save; c.acc.save.p.name = me; c.acc.savedAt = Date.now(); saveAcc(c.acc); board.set(c.acc.key, summary(c.acc)); send(c, { t: 'saved' }); break; }
    case 'top': send(c, { t: 'top', top: topList(), online: [...clients.values()].filter(o => o.acc).map(o => ({ id: o.id, name: o.acc.name, lv: o.st.lv, cls: o.st.cls })) }); break;
    // --- บอสโลก ---
    case 'bspawn': { // ลูกข่ายรายงานค่า HP สูงสุดของบอสโซนนี้ (คำนวณด้วยสูตรเดียวกันทุกเครื่อง)
      const z = num(m.z, 0, 99) | 0; if (!bosses[z]) bosses[z] = { hp: num(m.max, 1, 5e7, 1000), max: num(m.max, 1, 5e7, 1000), alive: true, rt: 0, contrib: new Map(), lastHit: 0 };
      send(c, bossState(z, bosses[z])); break; }
    case 'bd': {
      const z = num(m.z, 0, 99) | 0, b = bosses[z]; if (!b || !b.alive) return;
      const d = num(m.d, 0, b.max * .2); b.hp -= d; b.lastHit = Date.now(); b.contrib.set(c.id, (b.contrib.get(c.id) || 0) + d); b.dirty = true;
      if (b.hp <= 0) { b.alive = false; b.hp = 0; b.rt = BOSS_RESPAWN; b.dirty = false;
        const ids = [...b.contrib.keys()].filter(id => clients.has(id)), names = ids.map(id => clients.get(id).acc.name);
        broadcast({ ...bossState(z, b), dead: 1, killers: ids }); sys('⚔ ' + names.join(', ') + ' ล้ม ' + str(m.name || 'บอส', 40) + ' สำเร็จ!', '#ffd84a'); }
      break; }
    // --- ปาร์ตี้ ---
    case 'kill': { // แบ่ง XP ให้สมาชิกปาร์ตี้
      const s = partyOf(c); if (!s) return; const xp = num(m.xp, 0, 5e6) | 0;
      for (const id of s) if (id !== c.id) { const o = clients.get(id); if (o) send(o, { t: 'pxp', xp: Math.round(xp * .5), x: num(m.x, 0, 6000), y: num(m.y, 0, 4000), from: me }); }
      break; }
  }
}

function command(c, text) {
  const [cmd, ...rest] = text.split(/\s+/), arg = rest.join(' '), me = c.acc.name;
  const say = (t, col) => send(c, { t: 'chat', sys: 1, text: t, color: col || '#c8a8ff' });
  switch (cmd.toLowerCase()) {
    case '/w': case '/whisper': { const [to, ...msg] = rest; const o = byName(to); if (!o) return say('ไม่พบผู้เล่น ' + (to || '')); const t = msg.join(' ').slice(0, 140); if (!t) return;
      send(o, { t: 'chat', name: me, text: t, ch: 'w' }); send(c, { t: 'chat', name: '→ ' + o.acc.name, text: t, ch: 'w' }); return; }
    case '/invite': { const o = byName(arg); if (!o || o === c) return say('ไม่พบผู้เล่น ' + arg); if (partyOf(c) && partyOf(c).size >= 4) return say('ปาร์ตี้เต็มแล้ว (4 คน)');
      o.invite = c.id; send(o, { t: 'chat', sys: 1, text: me + ' ชวนเข้าปาร์ตี้ · พิมพ์ /accept เพื่อเข้าร่วม', color: '#7aff9a' }); say('ส่งคำชวนถึง ' + o.acc.name + ' แล้ว'); return; }
    case '/accept': { const host = clients.get(c.invite); c.invite = null; if (!host || !host.acc) return say('คำชวนหมดอายุ');
      leaveParty(c); if (!host.party) { host.party = nextParty++; parties.set(host.party, new Set([host.id])); }
      const s = parties.get(host.party); if (s.size >= 4) return say('ปาร์ตี้เต็มแล้ว'); s.add(c.id); c.party = host.party; partyInfo(host.party);
      for (const id of s) { const o = clients.get(id); if (o) send(o, { t: 'chat', sys: 1, text: me + ' เข้าร่วมปาร์ตี้', color: '#7aff9a' }); } return; }
    case '/leave': if (!partyOf(c)) return say('ไม่ได้อยู่ในปาร์ตี้'); leaveParty(c); return say('ออกจากปาร์ตี้แล้ว');
    case '/p': { const s = partyOf(c); if (!s) return say('ไม่ได้อยู่ในปาร์ตี้'); for (const id of s) { const o = clients.get(id); if (o) send(o, { t: 'chat', name: me, text: arg.slice(0, 140), ch: 'p' }); } return; }
    case '/who': return say('ออนไลน์ ' + [...clients.values()].filter(o => o.acc).map(o => o.acc.name + ' Lv' + o.st.lv).join(', '));
    case '/help': return say('/w ชื่อ ข้อความ · /invite ชื่อ · /accept · /leave · /p ข้อความ (ปาร์ตี้) · /who');
    default: return say('ไม่รู้จักคำสั่ง ' + cmd + ' · พิมพ์ /help');
  }
}

// ---------- ลูปเซิร์ฟเวอร์ ----------
setInterval(() => { // 10 Hz: ส่งตำแหน่งผู้เล่นที่เปลี่ยน + HP บอส
  const ps = []; for (const c of clients.values()) if (c.acc && c.dirty) { c.dirty = false; const s = c.st; ps.push([c.id, Math.round(s.x), Math.round(s.y), s.d, s.a, s.k == null ? -1 : +s.k.toFixed(2), s.lv, s.look, s.cls, s.hp, c.acc.name]); }
  if (ps.length) broadcast({ t: 'ps', p: ps });
  for (const z in bosses) { const b = bosses[z]; if (b.dirty) { b.dirty = false; broadcast(bossState(+z, b)); } }
  for (const c of clients.values()) c.msgs = 0;
}, 100);
setInterval(() => { // 1 Hz: เกิดใหม่/ฟื้นเลือดบอส + ส่งข้อมูลปาร์ตี้
  for (const z in bosses) { const b = bosses[z];
    if (!b.alive) { if (--b.rt <= 0) { b.alive = true; b.hp = b.max; b.contrib = new Map(); broadcast(bossState(+z, b)); } }
    else if (b.hp < b.max && Date.now() - b.lastHit > BOSS_HEAL_IDLE * 1000) { b.hp = b.max; b.contrib = new Map(); broadcast(bossState(+z, b)); } }
  for (const pid of parties.keys()) partyInfo(pid);
}, 1000);
setInterval(() => { for (const c of clients.values()) { if (!c.alive) { c.ws.terminate(); continue; } c.alive = false; try { c.ws.ping(); } catch (e) { } } }, 25000);

server.listen(PORT, () => console.log(`ห้วงประภาคารมืด online server · http://localhost:${PORT} · data: ${DATA}`));
