// ===== ศิลป์ 2D Dark Fantasy + แผนที่โกธิก (Upgraded 2D Shaded Sprites + Crisp Ink Outlines) =====
const P = 3; // สเกลอ้างอิงให้ขนาดเท่าเดิม 100%
function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x * P), Math.round(y * P), Math.ceil(w * P), Math.ceil(h * P)); }

// ช่วยวาดทรงโค้งมีแสงเงาและเส้นตัดขอบ 2D
function _sRect(c, x, y, w, h, col, r) {
  x *= P; y *= P; w *= P; h *= P; r = (r || 0.8) * P;
  r = Math.min(r, w / 2, h / 2);
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
  c.fill();
}
function _gradRect(c, x, y, w, h, c1, c2, r) {
  const g = c.createLinearGradient(x * P, y * P, (x + w) * P, (y + h) * P);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  _sRect(c, x, y, w, h, g, r);
}
// ใส่เส้นตัดขอบสีเข้มรอบตัวละคร 2D ให้คมเด้งจากฉากหลัง
function _applyInkOutline(src, thickness, outlineCol) {
  const out = document.createElement('canvas');
  out.width = src.width; out.height = src.height;
  const oc = out.getContext('2d');
  const tmp = document.createElement('canvas');
  tmp.width = src.width; tmp.height = src.height;
  const tc = tmp.getContext('2d');
  tc.drawImage(src, 0, 0);
  tc.globalCompositeOperation = 'source-in';
  tc.fillStyle = outlineCol || '#120d16';
  tc.fillRect(0, 0, tmp.width, tmp.height);
  const t = thickness || 1.6;
  const dirs = [[-t, 0], [t, 0], [0, -t], [0, t], [-t * .7, -t * .7], [t * .7, -t * .7], [-t * .7, t * .7], [t * .7, t * .7]];
  for (const [dx, dy] of dirs) oc.drawImage(tmp, dx, dy);
  oc.drawImage(src, 0, 0);
  return out;
}

// ---- ตัวละคร + NPC ----
const LOOKS = {
  novice: { hair: '#7a4a24', hair2: '#5a3416', skin: '#f0c9a0', body: '#d8c39a', body2: '#b59b6e', legs: '#6b4a2e', boot: '#4a3020', wpn: 'sword' },
  mage: { hair: '#6a3fb8', hair2: '#4a2a88', skin: '#f2cfae', body: '#5b2f9e', body2: '#3e1f73', trim: '#e9e2ff', legs: '#3e1f73', boot: '#2a1650', wpn: 'staff', hat: '#4f2a92', hatBand: '#d8b04a' },
  acolyte: { hair: '#2a1c14', hair2: '#1a110c', skin: '#f2cfae', body: '#e8e0cc', body2: '#b8a468', trim: '#f2d24b', legs: '#c8bc98', boot: '#6a5a30', wpn: 'staff' },
  ranger: { hair: '#8a5428', hair2: '#653a18', skin: '#efc49c', body: '#3d7a3a', body2: '#2a5a28', cape: '#2f6a2d', legs: '#5b3c22', boot: '#3e2814', wpn: 'bow', hood: 1 },
  knight: { hair: '#7a4a24', hair2: '#5a3416', skin: '#efc49c', body: '#b9c0c8', body2: '#7d8690', cape: '#a3121f', legs: '#6f7780', boot: '#4a5058', wpn: 'sword', armor: 1 },
  keeper: { hair: '#d8d8d8', hair2: '#a8a8a8', skin: '#8a5a3a', body: '#2f5a32', body2: '#1f3f22', legs: '#2a2a2a', boot: '#1a1a1a', wpn: 'lantern' },
  mechanic: { hair: '#4fb4e8', hair2: '#2f86b8', skin: '#f2cfae', body: '#c4762c', body2: '#8a4f18', legs: '#4a4a52', boot: '#2a2a30', wpn: 'wrench', goggles: 1 },
  trader: { hair: '#2a2018', hair2: '#1a120c', skin: '#d8a878', body: '#5a2a5a', body2: '#3a183a', legs: '#3a2a20', boot: '#241810', wpn: 'none', hood: 1, cape: '#4a1f4a' },
};
const _sprCache = {};

function heroSprite(look, frame, act, flip) {
  const key = look + '_' + frame + '_' + act + '_' + flip;
  if (_sprCache[key]) return _sprCache[key];
  const L = LOOKS[look] || LOOKS.novice;
  const raw = document.createElement('canvas'); raw.width = 24 * P; raw.height = 26 * P;
  const c = raw.getContext('2d');
  const bob = (frame % 2) ? 0.8 : 0, step = [0, 1.1, 0, -1.1][frame % 4];
  const ox = 4, oy = 2 + bob;

  // ผ้าคลุมด้านหลังแบบพริ้ว
  if (L.cape) {
    const cg = c.createLinearGradient(0, (oy + 9) * P, 0, (oy + 21) * P);
    cg.addColorStop(0, L.cape); cg.addColorStop(1, '#120a14');
    c.fillStyle = cg;
    c.beginPath();
    c.moveTo((ox + 3.5) * P, (oy + 9.5) * P);
    c.lineTo((ox + 12.5) * P, (oy + 9.5) * P);
    c.lineTo((ox + 13.8) * P, (oy + 20.5 + (act ? 1 : 0)) * P);
    c.lineTo((ox + 2.2) * P, (oy + 20.5 + (act ? 1 : 0)) * P);
    c.closePath(); c.fill();
  }

  // ขาและรองเท้าบูท
  _gradRect(c, ox + 5, oy + 16.5, 2.7, 4.5 + step, L.legs, '#1a1210', 0.9);
  _gradRect(c, ox + 8.3, oy + 16.5, 2.7, 4.5 - step, L.legs, '#1a1210', 0.9);
  _gradRect(c, ox + 4.4, oy + 19.8 + step, 3.5, 2.3, L.boot, '#120c08', 0.9);
  _gradRect(c, ox + 8.3, oy + 19.8 - step, 3.5, 2.3, L.boot, '#120c08', 0.9);

  // ลำตัวพร้อมไล่เฉดแสงเงาและเข็มขัด
  _gradRect(c, ox + 4, oy + 9.8, 8, 8.2, L.body, L.body2, 1.8);
  _sRect(c, ox + 4, oy + 15.2, 8, 1.3, '#2d1e14', 0.4);
  _sRect(c, ox + 7.2, oy + 15.1, 1.6, 1.5, '#e8c050', 0.3); // หัวเข็มขัดทอง
  if (L.trim) {
    _sRect(c, ox + 7.3, oy + 10, 1.4, 8, L.trim, 0.3);
    _sRect(c, ox + 3.8, oy + 17.2, 8.4, 1.4, L.body, 0.4);
  }
  if (L.armor) {
    _gradRect(c, ox + 2.6, oy + 9.6, 3, 2.8, '#e8eff8', L.body2, 1.1);
    _gradRect(c, ox + 10.4, oy + 9.6, 3, 2.8, '#e8eff8', L.body2, 1.1);
    _gradRect(c, ox + 5.6, oy + 11.4, 4.8, 2.4, '#f2f7ff', L.body, 0.8);
  }

  // แขนและมือ
  const sw = act ? -3.2 : 0;
  _gradRect(c, ox + 2.4, oy + 10.8, 2.2, 5.2, L.body, L.body2, 1);
  _gradRect(c, ox + 11.4, oy + 10.8 + sw * .3, 2.2, 5.2, L.body, L.body2, 1);
  _sRect(c, ox + 2.4, oy + 15.4, 2.1, 1.8, L.skin, 0.8);
  _sRect(c, ox + 11.4, oy + 15.4 + sw * .3, 2.1, 1.8, L.skin, 0.8);

  // ศีรษะและใบหน้ามีแสงเงา
  _gradRect(c, ox + 4, oy + 2.2, 8, 7.8, L.skin, '#c8966e', 2.6);
  // ดวงตาคมชัดมีประกาย
  _sRect(c, ox + 5.3, oy + 5.4, 1.5, 1.8, '#1a100c', 0.5);
  _sRect(c, ox + 9.2, oy + 5.4, 1.5, 1.8, '#1a100c', 0.5);
  _sRect(c, ox + 5.6, oy + 5.6, 0.55, 0.55, '#fff', 0.2);
  _sRect(c, ox + 9.5, oy + 5.6, 0.55, 0.55, '#fff', 0.2);
  if (L.goggles) {
    _sRect(c, ox + 4.3, oy + 4.5, 3.3, 2.2, '#e8be42', 0.8);
    _sRect(c, ox + 8.4, oy + 4.5, 3.3, 2.2, '#e8be42', 0.8);
    _gradRect(c, ox + 4.9, oy + 4.9, 2.1, 1.4, '#c8f6ff', '#48a8e8', 0.5);
    _gradRect(c, ox + 9.0, oy + 4.9, 2.1, 1.4, '#c8f6ff', '#48a8e8', 0.5);
  }

  // ทรงผม
  _gradRect(c, ox + 3.4, oy + 1, 9.2, 3.2, L.hair, L.hair2, 1.4);
  _sRect(c, ox + 3, oy + 2.2, 2, 4.8, L.hair, 0.8);
  _sRect(c, ox + 11, oy + 2.2, 2, 4.2, L.hair2, 0.8);
  if (look === 'ranger') { _sRect(c, ox + 11.8, oy + 3, 2.1, 8, L.hair, 0.9); }
  if (look === 'mage') { _sRect(c, ox + 2.8, oy + 5, 1.7, 9, L.hair2, 0.8); }
  if (L.hood) {
    _gradRect(c, ox + 2.8, oy + .6, 10.4, 2.8, L.cape || L.body, L.body2, 1.3);
    _sRect(c, ox + 2.4, oy + 2.2, 1.8, 7.2, L.cape || L.body2, 0.8);
    _sRect(c, ox + 11.8, oy + 2.2, 1.8, 7.2, L.cape || L.body2, 0.8);
  }
  if (L.hat) {
    _gradRect(c, ox + 0.8, oy + 1.5, 14.4, 1.7, L.hat, '#221040', 0.8);
    c.fillStyle = L.hat;
    c.beginPath(); c.moveTo((ox + 3.5) * P, (oy + 1.8) * P); c.lineTo((ox + 12.5) * P, (oy + 1.8) * P);
    c.lineTo((ox + 10.5) * P, (oy - 5.8) * P); c.lineTo((ox + 6) * P, (oy - 3.6) * P); c.closePath(); c.fill();
    _sRect(c, ox + 4, oy + .7, 8, 1, L.hatBand, 0.3);
  }

  // อาวุธแบบมีแสงสะท้อน
  const wx = ox + 13.2, wy = oy + 7 + sw;
  if (L.wpn === 'sword') {
    _gradRect(c, wx + .4, wy - 3.6, 1.8, 10.6, '#ffffff', '#8a98a8', 0.5);
    _sRect(c, wx - 1, wy + 6.8, 4.4, 1.3, '#e0b446', 0.4);
    _sRect(c, wx + .5, wy + 8, 1.4, 2.6, '#5c3818', 0.4);
  }
  if (L.wpn === 'staff') {
    _gradRect(c, wx + .6, wy - 4, 1.3, 15.2, '#a67238', '#4a2c12', 0.5);
    c.save(); c.shadowColor = '#5ad8ff'; c.shadowBlur = 8;
    _gradRect(c, wx - .5, wy - 6.8, 3.5, 3.5, '#e8fbff', '#38a8ff', 1.6);
    c.restore();
  }
  if (L.wpn === 'bow') {
    c.strokeStyle = '#8e5a24'; c.lineWidth = P * 1.25; c.lineCap = 'round';
    c.beginPath(); c.arc((wx - 1) * P, (wy + 3) * P, 6.2 * P, -1.2, 1.2); c.stroke();
    c.strokeStyle = '#f2ead4'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo((wx - 0.8) * P, (wy - 2.6) * P); c.lineTo((wx - 0.8) * P, (wy + 8.6) * P); c.stroke();
  }
  if (L.wpn === 'lantern') {
    _sRect(c, wx, wy + 1.8, 3.2, 4.4, '#3a2c1c', 0.6);
    c.save(); c.shadowColor = '#ffbe44'; c.shadowBlur = 10;
    _gradRect(c, wx + .6, wy + 2.4, 2, 3, '#fff6c2', '#ff9824', 0.6);
    c.restore();
  }
  if (L.wpn === 'wrench') {
    _gradRect(c, wx + .5, wy, 1.5, 8.5, '#d4dde6', '#66707a', 0.5);
    _gradRect(c, wx - .6, wy - 1.2, 3.6, 2.3, '#d4dde6', '#66707a', 0.6);
  }
  if (L.armor) {
    _gradRect(c, ox - 1.6, oy + 10, 4.8, 6.8, '#c89e48', '#684818', 1.1);
    _gradRect(c, ox - 1, oy + 10.6, 3.6, 5.6, '#c82430', '#6a0e16', 0.8);
    _sRect(c, ox + .2, oy + 12, 1.2, 2.6, '#f0d060', 0.3);
  }

  // ใส่เส้นตัดขอบ 2D + เงาพื้น
  const inked = _applyInkOutline(raw, 1.6, '#100a14');
  const cv = document.createElement('canvas'); cv.width = raw.width; cv.height = raw.height;
  const fc = cv.getContext('2d');
  if (flip) { fc.translate(cv.width, 0); fc.scale(-1, 1); }
  const sg = fc.createRadialGradient(12 * P, 24.4 * P, 1, 12 * P, 24.4 * P, 7 * P);
  sg.addColorStop(0, 'rgba(0,0,0,.58)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  fc.fillStyle = sg; fc.beginPath(); fc.ellipse(12 * P, 24.4 * P, 7 * P, 2.1 * P, 0, 0, 7); fc.fill();
  fc.drawImage(inked, 0, 0);
  return (_sprCache[key] = cv);
}

// ---- มอนสเตอร์ 2D Shaded + Ink Outline ----
const _monCache = {};
function monSprite(type, frame, boss) {
  const key = type + '_' + frame + (boss ? '_b' : '');
  if (_monCache[key]) return _monCache[key];
  const S = boss ? 2 : 1;
  const raw = document.createElement('canvas'); raw.width = 30 * P * S; raw.height = 28 * P * S;
  const c = raw.getContext('2d'); c.scale(S, S);
  const b = frame % 2;
  const eye = (x, y, col) => {
    c.save(); c.shadowColor = col || '#ff3030'; c.shadowBlur = 5;
    _sRect(c, x, y, 1.7, 1.7, col || '#ff3232', 0.7);
    _sRect(c, x + .4, y + .3, .6, .6, '#ffffff', 0.3);
    c.restore();
  };

  switch (type) {
    case 'slime': case 'ember_slime': {
      const ember = type === 'ember_slime';
      const A = ember ? '#f05a22' : '#4aa8ff', B = ember ? '#ffbe44' : '#a8e4ff', C = ember ? '#7a1608' : '#184a96';
      const g = c.createRadialGradient(13 * P, 13 * P, 2 * P, 15 * P, 17 * P, 11 * P);
      g.addColorStop(0, B); g.addColorStop(0.55, A); g.addColorStop(1, C);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(7 * P, 23.5 * P);
      c.quadraticCurveTo(6.5 * P, (10 + b) * P, 15 * P, (9 + b) * P);
      c.quadraticCurveTo(23.5 * P, (10 + b) * P, 23 * P, 23.5 * P);
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)';
      c.beginPath(); c.ellipse(11.5 * P, (13 + b) * P, 2.5 * P, 1.3 * P, -0.4, 0, 7); c.fill();
      if (ember) { _sRect(c, 13, 5.5 - b, 1.4, 2.4, '#ffce4a', 0.6); _sRect(c, 18, 4 + b, 1.4, 2.4, '#ff7a1a', 0.6); }
      eye(11, 16 + b, ember ? '#fff080' : '#120a18'); eye(17, 16 + b, ember ? '#fff080' : '#120a18');
      break;
    }
    case 'goblin':
      _gradRect(c, 11, 18, 3, 6 - b, '#669e24', '#2e4e10', 1);
      _gradRect(c, 16, 18, 3, 6 + b - 1, '#669e24', '#2e4e10', 1);
      _gradRect(c, 10, 12, 10, 7.2, '#825a34', '#3e2612', 1.6);
      _gradRect(c, 9.8, 4, 10.4, 8.2, '#96dc38', '#487618', 2.4);
      _sRect(c, 4.5, 5, 5.5, 2.2, '#7ec22c', 1); _sRect(c, 20, 5, 5.5, 2.2, '#7ec22c', 1);
      eye(12, 7.2, '#ff3a2a'); eye(16.5, 7.2, '#ff3a2a');
      _gradRect(c, 21, 5.5 - b * 2, 2.2, 12.5, '#96622c', '#4a2a0e', 0.7);
      _gradRect(c, 19.6, 3.8 - b * 2, 4.8, 4.2, '#70441c', '#3a200c', 1.2);
      break;
    case 'boar':
      _gradRect(c, 7, 19, 3, 5 - b, '#5a3620', '#2a160c', 0.9);
      _gradRect(c, 12, 19, 3, 5 + b - 1, '#5a3620', '#2a160c', 0.9);
      _gradRect(c, 18, 19, 3, 5 - b, '#5a3620', '#2a160c', 0.9);
      _gradRect(c, 22, 19, 3, 5 + b - 1, '#5a3620', '#2a160c', 0.9);
      _gradRect(c, 6, 10.5, 20, 9.8, '#965c38', '#482814', 3.4);
      _gradRect(c, 1, 11.8, 7.5, 7.4, '#a66842', '#522e18', 2.4);
      _sRect(c, -0.5, 14.8, 3.2, 3.2, '#e8a898', 1.2);
      _sRect(c, 1, 17.5, 1.5, 3.2, '#fff8e8', 0.6); _sRect(c, 5, 17.5, 1.5, 3.2, '#fff8e8', 0.6);
      eye(3.2, 13, '#ff3828');
      break;
    case 'skeleton':
      _gradRect(c, 11, 18, 2.2, 6 - b, '#f6eedc', '#b4aa90', 0.8);
      _gradRect(c, 16, 18, 2.2, 6 + b - 1, '#f6eedc', '#b4aa90', 0.8);
      _gradRect(c, 10, 17, 9, 2.2, '#7c5632', '#3c2410', 0.7);
      for (let i = 0; i < 4; i++) _sRect(c, 10.5, 10 + i * 1.8, 8, 1.1, '#ece4ce', 0.4);
      _sRect(c, 14, 10, 1.2, 7, '#dcd4be', 0.4);
      _gradRect(c, 9.5, 2.2, 10, 8, '#fff8e8', '#c6bca4', 2.8);
      _sRect(c, 11, 5, 2.6, 2.6, '#14080e', 0.8); _sRect(c, 16, 5, 2.6, 2.6, '#14080e', 0.8);
      eye(11.4, 5.4, '#ff3232'); eye(16.4, 5.4, '#ff3232');
      _gradRect(c, 21, 2 - b, 1.8, 12.2, '#eef6ff', '#8a94a0', 0.5);
      _sRect(c, 19.6, 14 - b, 4.4, 1.2, '#c89a3c', 0.4);
      c.fillStyle = '#8c6630'; c.beginPath(); c.arc(7 * P, 14 * P, 5 * P, 0, 7); c.fill();
      c.fillStyle = '#b4c0cc'; c.beginPath(); c.arc(7 * P, 14 * P, 2.1 * P, 0, 7); c.fill();
      break;
    case 'spider':
      c.strokeStyle = '#381648'; c.lineWidth = P * 1.45; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const y = 12 + i * 2.5, k = (i + b) % 2 ? 2 : -1;
        c.beginPath(); c.moveTo(15 * P, y * P); c.lineTo(5 * P, (y - 4 + k) * P); c.lineTo(1.5 * P, (y + 6) * P);
        c.moveTo(15 * P, y * P); c.lineTo(25 * P, (y - 4 - k) * P); c.lineTo(28.5 * P, (y + 6) * P); c.stroke();
      }
      _gradRect(c, 9.8, 6.8, 11.4, 10.4, '#6a2c82', '#260c32', 4.5);
      _sRect(c, 12.2, 8.4, 6.6, 3.8, '#e02840', 1.4);
      _gradRect(c, 10.8, 15.6, 9.4, 6.6, '#522068', '#1f0a2a', 3);
      for (let i = 0; i < 3; i++) eye(11.4 + i * 2.7, 17.8, '#ff2e6a');
      break;
    case 'moss_golem':
      _gradRect(c, 8, 18, 5.2, 6, '#888a76', '#46483c', 1.4);
      _gradRect(c, 17, 18, 5.2, 6, '#888a76', '#46483c', 1.4);
      _gradRect(c, 6, 8, 18, 11.2, '#969882', '#4c4e40', 2.8);
      _gradRect(c, 1.8, 9 + b, 5.2, 10.5, '#868874', '#46483c', 1.8);
      _gradRect(c, 23, 9 - b, 5.2, 10.5, '#868874', '#46483c', 1.8);
      _gradRect(c, 10, 2, 10, 7.2, '#949680', '#505244', 2.2);
      _gradRect(c, 6, 7, 18, 3.2, '#58a838', '#265218', 1.4);
      _gradRect(c, 9, 1.2, 12, 2.4, '#68be42', '#2c621c', 1);
      eye(11.4, 4.4, '#8eff6a'); eye(16.6, 4.4, '#8eff6a');
      break;
    case 'moonfang_wolf':
      _gradRect(c, 7, 18, 2.6, 6 - b, '#2a3c7e', '#121a3a', 0.9);
      _gradRect(c, 11, 18, 2.6, 6 + b - 1, '#2a3c7e', '#121a3a', 0.9);
      _gradRect(c, 19, 18, 2.6, 6 - b, '#2a3c7e', '#121a3a', 0.9);
      _gradRect(c, 23, 18, 2.6, 6 + b - 1, '#2a3c7e', '#121a3a', 0.9);
      _gradRect(c, 6, 10.8, 21, 8.4, '#3a52a4', '#182452', 3);
      _gradRect(c, 0.5, 7, 9, 8, '#445eb8', '#1e2c60', 2.4);
      _sRect(c, 2, 4, 2.2, 4, '#3a52a4', 0.8); _sRect(c, 6, 4, 2.2, 4, '#3a52a4', 0.8);
      c.save(); c.shadowColor = '#bfe8ff'; c.shadowBlur = 6;
      c.strokeStyle = '#d8f4ff'; c.lineWidth = P; c.beginPath(); c.arc(16 * P, 14.5 * P, 3 * P, 2.4, 5.6); c.stroke();
      c.restore();
      eye(3, 9.2, '#d8f4ff');
      break;
    case 'mire_oracle':
      _gradRect(c, 8, 10 + b, 14, 14 - b, '#4c8836', '#1e3c18', 3);
      _gradRect(c, 6, 7.8 + b, 18, 4.2, '#64a644', '#2c5820', 2);
      _sRect(c, 11, 11 + b, 8, 5, '#1e1022', 1.5);
      eye(12.4, 12.4 + b, '#d878ff'); eye(16, 12.4 + b, '#d878ff');
      _gradRect(c, 23, 4, 1.5, 20, '#825832', '#3a2210', 0.6);
      c.save(); c.shadowColor = '#c86bff'; c.shadowBlur = 10;
      c.fillStyle = '#e09aff'; c.beginPath(); c.arc(23.7 * P, 2.6 * P, 2.6 * P, 0, 7); c.fill();
      c.restore();
      break;
    case 'scrap_beetle':
      for (let i = 0; i < 3; i++) {
        _sRect(c, 5 + i * 3, 19, 2.2, 5 - ((i + b) % 2), '#4e525c', 0.8);
        _sRect(c, 18 + i * 3, 19, 2.2, 5 - ((i + b + 1) % 2), '#4e525c', 0.8);
      }
      _gradRect(c, 5, 8.6, 21, 11.4, '#9ea6b4', '#3c404a', 4.5);
      _sRect(c, 14.8, 7.5, 1.2, 12.5, '#1e2028', 0.4);
      c.save(); c.shadowColor = '#4fc8ff'; c.shadowBlur = 7;
      _sRect(c, 8, 12, 3.2, 1.2, '#6ce0ff', 0.4); _sRect(c, 20, 12, 3.2, 1.2, '#6ce0ff', 0.4);
      _sRect(c, 10, 16, 10, 1.2, '#6ce0ff', 0.4);
      c.restore();
      _gradRect(c, 1, 12, 5.2, 6, '#767c8a', '#363a44', 1.6);
      eye(2, 13.2, '#6ce0ff');
      break;
    case 'abyss_ray': {
      const f = b ? 2 : 0;
      const g = c.createLinearGradient(0, 6 * P, 0, 22 * P);
      g.addColorStop(0, '#283862'); g.addColorStop(1, '#0b1020');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(15 * P, 6 * P); c.lineTo(1 * P, (14 - f) * P); c.lineTo(8 * P, 18 * P);
      c.lineTo(15 * P, 20.5 * P); c.lineTo(22 * P, 18 * P); c.lineTo(29 * P, (14 - f) * P); c.closePath(); c.fill();
      _sRect(c, 14, 19, 2, 6, '#0c1020', 0.8);
      c.save(); c.shadowColor = '#5ad8ff'; c.shadowBlur = 6;
      for (let i = 0; i < 5; i++) _sRect(c, 6 + i * 4, 12 + (i % 2) * 2, 1.3, 1.3, '#7ce8ff', 0.6);
      c.restore();
      eye(12, 10, '#7ce8ff'); eye(16.5, 10, '#7ce8ff');
      break;
    }
  }

  // มงกุฎทองเล็กๆ สำหรับบอส
  if (boss) {
    _gradRect(c, 12, 0.4, 6, 2, '#ffe87a', '#b87a14', 0.4);
  }

  const inked = _applyInkOutline(raw, boss ? 2.4 : 1.6, '#0e0814');
  const cv = document.createElement('canvas'); cv.width = raw.width; cv.height = raw.height;
  const fc = cv.getContext('2d');
  fc.save(); fc.scale(S, S);
  const sg = fc.createRadialGradient(15 * P, 25.4 * P, 1, 15 * P, 25.4 * P, 10 * P);
  sg.addColorStop(0, 'rgba(0,0,0,.58)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  fc.fillStyle = sg; fc.beginPath(); fc.ellipse(15 * P, 25.4 * P, 10 * P, 2.4 * P, 0, 0, 7); fc.fill();
  fc.restore();
  fc.drawImage(inked, 0, 0);
  return (_monCache[key] = cv);
}

// ---- แผนที่ (คงระบบสุ่มและข้อมูลบล็อกไว้เหมือนเดิม 100% เพื่อซิงก์กับเซิร์ฟเวอร์) ----
const GROUND = {
  town: ['#2c2a26', '#34302a', '#3a3530'], field: ['#2e3324', '#353a28', '#3c3a2e'], forest: ['#1c2a1a', '#22321e', '#1a2418'],
  swamp: ['#1e2620', '#24302a', '#2a2a22'], grave: ['#24222a', '#2a2830', '#302c30'], ash: ['#2a1c16', '#33211a', '#3a2418'], abyss: ['#141c26', '#1a2430', '#20262e'], ruin: ['#24222a', '#2b2830', '#312d34'], chasm: ['#120c16', '#170f1c', '#1d1222'], void: ['#07070a', '#0a0a0e', '#08080c'],
};
let MAP = null; // {ground[], water[], deco[], torches[], herbs[]}
function zoneAt(tx, ty) { for (const z of ZONES) if (tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h) return z; return null; }
function buildMap(seed) {
  const R = mulberry(seed), g = new Array(MW * MH), wat = new Uint8Array(MW * MH), deco = [], torches = [], herbs = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const z = zoneAt(x, y); g[y * MW + x] = z ? z.ground : 'void'; if (!z) wat[y * MW + x] = 2;
  }
  const blob = (cx, cy, r, v) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r * (0.7 + R() * .5)) { const i = (cy + y) * MW + cx + x; if (i >= 0 && i < wat.length && g[i] !== 'void') wat[i] = v; } };
  // แหล่งน้ำ
  for (let i = 0; i < 14; i++) { const z = ZONES[3]; blob(z.x + 4 + ((R() * (z.w - 8)) | 0), z.y + 4 + ((R() * (z.h - 8)) | 0), 2 + ((R() * 3) | 0), 1); }
  { const z = ZONES[6]; for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x + z.w - 8 - ((Math.sin(y * .3) * 2) | 0); x < z.x + z.w; x++) wat[y * MW + x] = 1; }
  for (let i = 0; i < 10; i++) { const z = ZONES[5]; blob(z.x + 4 + ((R() * (z.w - 8)) | 0), z.y + 4 + ((R() * (z.h - 8)) | 0), 2, 3); } // ลาวา
  for (let i = 0; i < 3; i++) blob(40 + ((R() * 20) | 0), 40 + ((R() * 30) | 0), 2, 1);
  // ทางเดิน (ตัดทุกโซนจากหมู่บ้าน)
  const road = new Uint8Array(MW * MH);
  for (const [i1, i2] of NAV_E) { const a = [NAV[i1].x / TILE, NAV[i1].y / TILE], b2 = [NAV[i2].x / TILE, NAV[i2].y / TILE]; const n = Math.hypot(b2[0] - a[0], b2[1] - a[1]) | 0; for (let k = 0; k <= n; k++) { const x = Math.round(a[0] + (b2[0] - a[0]) * k / n), y = Math.round(a[1] + (b2[1] - a[1]) * k / n); for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) { const j = (y + d) * MW + x + e; if (wat[j] !== 2) { road[j] = 1; if (wat[j] === 1 || wat[j] === 3) wat[j] = 0; } } } }
  // ของตกแต่งตามโซน
  const kinds = { town: ['house', 'lamp', 'crate', 'well', 'bush', 'flowers'], field: ['rock', 'deadtree', 'bush', 'ruin', 'flowers', 'tree', 'stump', 'grass'], forest: ['tree', 'tree', 'pine', 'mushroom', 'rock', 'bush', 'crystal', 'log', 'stump', 'flowers'], swamp: ['reed', 'deadtree', 'mushroom', 'bones', 'log', 'reed', 'tree'], grave: ['grave', 'grave', 'cross', 'deadtree', 'pillar', 'ruin', 'arch', 'skullpile'], ash: ['spike', 'bones', 'pillar', 'rock', 'skullpile', 'crystal'], abyss: ['rock', 'coral', 'pillar', 'bones', 'crystal'], ruin: ['pillar', 'pillar', 'ruin', 'rock', 'skullpile', 'arch', 'crystal'], chasm: ['spike', 'bones', 'pillar', 'skullpile', 'rock', 'crystal'] };
  for (const z of ZONES) {
    const n = Math.round(z.w * z.h / (z.safe ? 22 : 9));
    for (let i = 0; i < n; i++) { const tx = z.x + 1 + ((R() * (z.w - 2)) | 0), ty = z.y + 1 + ((R() * (z.h - 2)) | 0); const j = ty * MW + tx; if (wat[j] || road[j]) continue; const k = kinds[z.ground][(R() * kinds[z.ground].length) | 0]; deco.push({ k, x: tx * TILE + R() * 16, y: ty * TILE + R() * 16, s: .8 + R() * .5, v: R() }); }
    const tn = z.safe ? 0 : 6; for (let i = 0; i < tn; i++) { const tx = z.x + 2 + ((R() * (z.w - 4)) | 0), ty = z.y + 2 + ((R() * (z.h - 4)) | 0); if (!wat[ty * MW + tx]) torches.push({ x: tx * TILE + 16, y: ty * TILE + 16 }); }
    if (!z.safe) for (let i = 0; i < 10; i++) { const tx = z.x + 2 + ((R() * (z.w - 4)) | 0), ty = z.y + 2 + ((R() * (z.h - 4)) | 0); if (!wat[ty * MW + tx]) herbs.push({ x: tx * TILE + 16, y: ty * TILE + 16, k: R() < .65 ? 'herb_red' : 'herb_moon', zone: z.id, t: 0, mat: R() < .5 ? (R() < .5 ? 'wood' : 'ore') : null }); }
  }
  // ไฟสามดวงที่หน้าผา (ตามคำเตือนของลุงคราม)
  for (let i = 0; i < 3; i++) torches.push({ x: (146 - i * 2) * TILE, y: (60 + i * 3) * TILE, eerie: 1 });
  // คบเพลิงหมู่บ้าน
  for (const [tx, ty] of [[12, 50], [24, 50], [12, 61], [24, 61], [30, 55], [18, 46]]) torches.push({ x: tx * TILE, y: ty * TILE });
  deco.sort((a, b) => a.y - b.y);
  MAP = { g, wat, road, deco, torches, herbs, noise: Array.from({ length: MW * MH }, () => R()) };
}
function blocked(x, y) { const tx = (x / TILE) | 0, ty = (y / TILE) | 0; if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const w = MAP.wat[ty * MW + tx]; return w === 1 || w === 2 || w === 3; }

// ไอคอนศิลารูน 2D แกะสลักเรืองแสง
function runeGlyph(c, idx, x, y, s) {
  c.save(); c.translate(x, y);
  const g = c.createLinearGradient(-s, -s, s, s);
  g.addColorStop(0, '#888278'); g.addColorStop(0.5, '#54504a'); g.addColorStop(1, '#262422');
  c.fillStyle = g; c.strokeStyle = '#12100e'; c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(-s, -s * .7); c.lineTo(-s * .6, -s); c.lineTo(s * .7, -s * .9);
  c.lineTo(s, s * .5); c.lineTo(s * .4, s); c.lineTo(-s * .9, s * .8);
  c.closePath(); c.fill(); c.stroke();

  const col = idx > 14 ? '#ffc04a' : idx > 8 ? '#a8e4ff' : '#e0caa0';
  c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = idx > 8 ? 7 : 3;
  c.lineWidth = Math.max(1.6, s / 5.5); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  const R = mulberry(idx * 97 + 13);
  let px0 = (R() - .5) * s, py0 = (R() - .5) * s;
  c.moveTo(px0, py0);
  for (let i = 0; i < 3 + (idx % 3); i++) {
    px0 = (R() - .5) * s * 1.15; py0 = (R() - .5) * s * 1.15;
    c.lineTo(px0, py0);
  }
  c.stroke();
  c.restore();
}