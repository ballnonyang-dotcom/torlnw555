// ===== สไปรต์ชีต + เอฟเฟกต์สกิล + ประตูมิติ (Upgraded 2D Renderer) =====
const HERO_A = ['idle', 'walk', 'run', 'attack', 'skill', 'hurt', 'die'];
const HERO_FPS = { idle: 6, walk: 10, run: 14, attack: 14, skill: 10, hurt: 12, die: 8 };
const MON_A = ['idle', 'walk', 'attack', 'hurt', 'die'];
const BEAST_A = ['idle', 'walk', 'attack', 'skill', 'hit', 'death', 'special'];
const BEAST = {
  treant: { fw: 96, fh: 80, px: 46, py: 75, s: 1.45 }, hound: { fw: 112, fh: 64, px: 42, py: 59, s: 1.45 },
  knight: { fw: 96, fh: 80, px: 42, py: 75, s: 1.45 }, mushroom: { fw: 80, fh: 72, px: 42, py: 67, s: 1.45 },
  beetle: { fw: 96, fh: 56, px: 40, py: 51, s: 1.5 }, golem: { fw: 224, fh: 192, px: 100, py: 184, s: 1.25 },
  dragon: { fw: 288, fh: 176, px: 114, py: 170, s: 1.25 },
};
const ICON_SHAPES = ['melee', 'proj', 'multi', 'aoe', 'nova', 'buff', 'heal', 'dash'];
const ICON_ELS = ['phys', 'fire', 'cold', 'bolt', 'arcane', 'holy', 'shadow', 'poison', 'wind', 'blood'];
const SPR = { hero: {}, mon: {}, beast: {}, fx: {}, fxm: null, icons: null };
const ready = i => i && i.complete && i.naturalWidth > 0;
function img(src) { const i = new Image(); i.src = src; return i; }

function initSprites() {
  for (const l of ['novice', 'mage', 'ranger', 'knight', 'keeper', 'mechanic', 'trader']) SPR.hero[l] = img('gfx/hero_' + l + '.png');
  SPR.hero.acolyte = SPR.hero.mage;
  for (const t of ['slime', 'goblin', 'boar', 'skeleton', 'spider', 'moss_golem', 'ember_slime', 'moonfang_wolf', 'mire_oracle', 'scrap_beetle', 'abyss_ray']) {
    SPR.mon['mon_' + t] = img('gfx/mon_' + t + '.png');
    SPR.mon['boss_' + t] = img('gfx/boss_' + t + '.png');
  }
  for (const b in BEAST) SPR.beast[b] = img('gfx/beast_' + b + '.png');
  SPR.icons = img('gfx/icons.png');
  SPR.items = img('gfx/items.png');
  SPR.items.onload = () => { if (typeof paintIcons === 'function' && typeof G !== 'undefined' && G) paintIcons(); };
  fetch('fx/fx.json').then(r => r.json()).then(j => { SPR.fxm = j.fx; }).catch(() => {});
}

// ===== ไอคอนไอเทม (gfx/items.png · ช่อง 96×96) =====
const ITEM_CELL = 96;
const ITEM_BASE_ROWS = ['sword', 'staff', 'bow', 'shield', 'helm', 'armor', 'gloves', 'belt', 'boots', 'amulet', 'ring'];
const ITEM_POTION_COLS = ['hp1', 'hp2', 'hp3', 'hp4', 'mp1', 'mp2', 'mp3', 'rv1'];
const ITEM_MAT_ORDER = ['wood', 'ore', 'fiber', 'core', 'herb_red', 'herb_moon', 'slime_gel', 'goblin_ear', 'boar_tusk', 'bone_dust', 'spider_silk', 'mossy_stone', 'ancient_root', 'forest_core', 'ember_gel', 'charcoal_shard', 'flame_core', 'moonfang_fang', 'silver_pelt', 'lunar_essence', 'bog_vial', 'witchleaf', 'mist_orb', 'scrap_plate', 'gear_core', 'blue_spark', 'rotten_bark', 'bog_heart', 'magma_fang', 'molten_core', 'cursed_steel', 'wraith_sigil', 'glow_spore', 'phantom_cap', 'iron_carapace', 'ember_horn', 'rune_stone', 'titan_core', 'dragon_scale', 'dragon_heart', 'abyss_scale', 'glow_fin', 'abyssal_pearl'];

function itemSheetPos(it) {
  if (it.kind === 'gear') { const r = ITEM_BASE_ROWS.indexOf(it.base); return r < 0 ? null : [Math.max(0, Math.min(4, it.tier | 0)), r]; }
  if (it.kind === 'potion') { const c = ITEM_POTION_COLS.indexOf(it.id); return c < 0 ? null : [c, 11]; }
  if (it.kind === 'gold') return [8, 11];
  if (it.kind === 'shard') return [9, 11];
  if (it.kind === 'rune') { const i = +String(it.id).slice(1); return i >= 0 && i < 20 ? [i % 10, 12 + (i / 10 | 0)] : null; }
  if (it.kind === 'mat') { const i = ITEM_MAT_ORDER.indexOf(it.id); return i < 0 ? null : [i % 10, 14 + (i / 10 | 0)]; }
  return null;
}
function drawItemSheet(c, it, cx, cy, size) {
  if (!ready(SPR.items)) return false; const p = itemSheetPos(it); if (!p) return false;
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(SPR.items, p[0] * ITEM_CELL, p[1] * ITEM_CELL, ITEM_CELL, ITEM_CELL, cx - size / 2, cy - size / 2, size, size);
  c.restore(); return true;
}
function fxImg(name) { if (!SPR.fx[name]) SPR.fx[name] = img('fx/' + name + '.png'); return SPR.fx[name]; }
function preloadFx(els) { for (const el of els) for (const k of ['proj', 'burst', 'slash', 'hit']) fxImg(k + '_' + el); }
function frameOf(st, fps, seed) { return st.k != null ? Math.min(5, Math.floor(clamp(st.k, 0, .999) * 6)) : Math.floor(G.t * fps + (seed || 0)) % 6; }

// ฮีโร่: เงานุ่ม · ออร่าอาชีพ · เส้นขอบคม + แสงจันทร์ · แฟลชแดงเมื่อโดนตี
function drawHeroSheet(look, x, y, st, flip, alpha, hurt, aura) {
  const im = SPR.hero[look] || SPR.hero.novice; if (!ready(im)) return null;
  const row = Math.max(0, HERO_A.indexOf(st.a)), col = frameOf(st, HERO_FPS[st.a] || 8, x * .01);
  const s = 2, w = 36 * s, h = 44 * s, X = Math.round(x), Y = Math.round(y + 6);
  softShadow(ctx, X + 4, Y - 3, 25, 8.5, .86 * alpha);
  if (aura && VIS.q >= 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, aura, X, Y - 4, 42, (.28 + Math.sin(G.t * 3.5) * .05) * alpha);
    ctx.restore();
  }
  const src = VIS.q >= 2 ? litSheet(im, 36, 44, '#0c0812') : im, sx = col * 36, sy = row * 44;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;
  ctx.translate(X + (hurt ? Math.round((Math.random() - .5) * 5) : 0), Y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(src, sx, sy, 36, 44, -w / 2, -h + 4, w, h);
  if (hurt) {
    const red = silSheet(im, '#ff2a2a');
    ctx.globalAlpha = .5 * alpha;
    if (red) ctx.drawImage(red, sx, sy, 36, 44, -w / 2, -h + 4, w, h);
  }
  ctx.restore();
  if (aura && VIS.q >= 2) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, aura, X, Y - 44, 48, .12 * alpha);
    ctx.restore();
  }
  return Y - h + 18;
}

function heroState(p) {
  if (p.dead) return { a: 'die', k: clamp(1 - p.dead / 3 * 1.6, 0, 1) };
  if (p.hurt > 0) return { a: 'hurt', k: 1 - p.hurt / .15 };
  if (p.castAnim > 0) return { a: 'skill', k: 1 - p.castAnim / .4 };
  if (p.atkAnim > 0) return { a: 'attack', k: 1 - p.atkAnim / .22 };
  if (p.moving) return { a: ST && ST.speed > 30 ? 'run' : 'walk' };
  return { a: 'idle' };
}

function monState(m) {
  if (m.dying != null) return { a: 'die', k: m.dying / .8 };
  if (m.hit > 0) return { a: 'hurt', k: 1 - m.hit / .12 };
  if (m.skA > 0) return { a: 'skill', k: 1 - m.skA / .6 };
  if (m.atkA > 0) return { a: 'attack', k: 1 - m.atkA / .25 };
  const mv = m.lx != null && Math.hypot(m.x - m.lx, m.y - m.ly) > .05; m.lx = m.x; m.ly = m.y;
  if (mv) m.mvT = .15; else m.mvT = Math.max(0, (m.mvT || 0) - .016);
  return { a: m.mvT > 0 ? 'walk' : 'idle' };
}

function monOutline(m) { return m.boss ? '#ff3a2a' : m.elite ? '#6a9aff' : '#09060e'; }
function drawMonSheet(m, st) {
  const art = MON[m.type].art, x = Math.round(m.x - cam.x), y = Math.round(m.y - cam.y);
  const fade = m.dying != null ? clamp(1 - (m.dying - .45) / .35, 0, 1) : 1;
  const flash = m.hit > 0 ? .65 : 0;
  const jx = m.hit > 0 ? Math.round((Math.random() - .5) * 4) : 0;
  const blit = (raw, im, sx, sy, sw, sh2, dx, dy, dw, dh, flip) => {
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = fade;
    ctx.translate(x + jx, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, sx, sy, sw, sh2, dx, dy, dw, dh);
    if (flash) {
      const wh = silSheet(raw, '#ffffff');
      if (wh) { ctx.globalAlpha = flash * fade; ctx.drawImage(wh, sx, sy, sw, sh2, dx, dy, dw, dh); }
    }
    if (m.elite || m.boss) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (.16 + Math.sin(G.t * 4) * .06) * fade;
      ctx.drawImage(raw, sx, sy, sw, sh2, dx, dy, dw, dh);
    }
    ctx.restore();
  };
  if (art) {
    const B = BEAST[art], raw = SPR.beast[art]; if (!ready(raw)) return null;
    const im = VIS.q >= 2 ? litSheet(raw, B.fw, B.fh, monOutline(m)) : VIS.q >= 1 ? outlinedSheet(raw, monOutline(m)) : raw;
    let a = { die: 'death', hurt: 'hit' }[st.a] || st.a; if (a === 'skill' && m.boss && m.special) a = 'special';
    const row = Math.max(0, BEAST_A.indexOf(a)), col = frameOf(st, a === 'walk' ? 9 : 6, m.home.x * .013 + m.x * .001), s = B.s * (m.elite ? 1.12 : 1);
    blit(raw, im, col * B.fw, row * B.fh, B.fw, B.fh, -B.px * s, -B.py * s, B.fw * s, B.fh * s, m.dir < 0);
    const top = y - (B.py - (art === 'golem' ? 34 : art === 'dragon' ? 40 : 6)) * s;
    return { top, w: (art === 'golem' || art === 'dragon' ? 150 : 70) };
  }
  const key = (m.boss ? 'boss_' : 'mon_') + m.type, raw = SPR.mon[key]; if (!ready(raw)) return null;
  const fw = m.boss ? 92 : 46, fh = m.boss ? 84 : 42;
  const im = VIS.q >= 2 ? litSheet(raw, fw, fh, monOutline(m)) : VIS.q >= 1 ? outlinedSheet(raw, monOutline(m)) : raw;
  const s = 2, a = st.a === 'skill' ? 'attack' : st.a;
  const row = Math.max(0, MON_A.indexOf(a)), col = frameOf(st, a === 'walk' ? 10 : 6, m.home.x * .013 + m.x * .001);
  blit(raw, im, col * fw, row * fh, fw, fh, -fw * s / 2, -fh * s + 10, fw * s, fh * s, m.dir > 0);
  return { top: y - fh * s + 10 + (m.boss ? 30 : 14), w: fw * s * .7 };
}

// ---------- เอฟเฟกต์ชีต ----------
function playFx(kind, el, x, y, o = {}) {
  if (!ICON_ELS.includes(el)) el = 'arcane';
  if (o.net) netFx(kind, el, x, y, o);
  const name = kind + '_' + el; fxImg(name);
  const life = o.dur || { proj: .6, burst: .55, nova: .7, slash: .26, heal: .8, buff: .9, pillar: .9, hit: .25 }[kind];
  G.sfx.push({ name, x, y, t: 0, life, s: o.s || 1, rot: o.rot || 0, flip: o.flip || 0, follow: o.follow || null, add: o.add !== false });
  if (o.shake) G.shake = Math.max(G.shake || 0, o.shake);
}
function tickSfx(dt) {
  for (let i = G.sfx.length - 1; i >= 0; i--) {
    const f = G.sfx[i]; f.t += dt;
    if (f.follow) { f.x = f.follow.x; f.y = f.follow.y; }
    if (f.t >= f.life) G.sfx.splice(i, 1);
  }
  G.shake = Math.max(0, (G.shake || 0) - dt * 30);
}
function drawSfx() {
  if (!SPR.fxm) return;
  for (const f of G.sfx) {
    const M = SPR.fxm[f.name], im = SPR.fx[f.name]; if (!M || !ready(im)) continue;
    const i = Math.min(M.n - 1, Math.floor(f.t / f.life * M.n)), x = f.x - cam.x, y = f.y - cam.y;
    ctx.save(); ctx.translate(x, y); if (f.rot) ctx.rotate(f.rot); if (f.flip) ctx.scale(-1, 1); ctx.scale(f.s, f.s);
    if (f.add) ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, (f.life - f.t) / (f.life * .25) + .2);
    ctx.drawImage(im, i * M.w, 0, M.w, M.h, -M.px, -M.py, M.w, M.h);
    ctx.restore();
  }
}

// กระสุนเวทพร้อมแสงเรืองรอง
function drawProjSheet(b) {
  const el = ICON_ELS.includes(b.el) ? b.el : 'arcane', name = 'proj_' + el, M = SPR.fxm && SPR.fxm[name], im = fxImg(name);
  if (!M || !ready(im)) return false;
  const i = Math.floor(G.t * 14 + b.x * .01) % M.n, s = (b.r || 8) / 13, x = b.x - cam.x, y = b.y - cam.y;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, (typeof EL_COLOR !== 'undefined' && EL_COLOR[el]) || '#9a7cff', x, y, (b.r || 8) * 3.2, .38);
  ctx.translate(x, y); ctx.rotate(Math.atan2(b.vy, b.vx)); ctx.scale(s, s);
  ctx.drawImage(im, i * M.w, 0, M.w, M.h, -M.px, -M.py, M.w, M.h);
  ctx.restore(); return true;
}

function drawSkillIconSheet(c, sk, x, y, s) {
  if (!ready(SPR.icons)) return false;
  const r = ICON_SHAPES.indexOf(sk.t), col = ICON_ELS.indexOf(sk.el);
  if (r < 0 || col < 0) return false;
  c.imageSmoothingEnabled = false; c.drawImage(SPR.icons, col * 48, r * 48, 48, 48, x, y, s, s); return true;
}

// ประตูมิติ 2D โกธิกแกะสลักรูน + วังวนพลังงาน
function drawPortal(pt) {
  const x = pt.x * TILE - cam.x, y = pt.y * TILE - cam.y, c = pt.color || '#9a5cff', t = G.t;
  softShadow(ctx, x, y + 2, 38, 10, .7);
  ctx.save(); ctx.translate(x, y);
  // แท่นและเสาหินโกธิกไล่เฉด
  const sg = ctx.createLinearGradient(-34, -88, 34, 4);
  sg.addColorStop(0, '#4c445a'); sg.addColorStop(0.5, '#2a2434'); sg.addColorStop(1, '#120e18');
  ctx.fillStyle = sg; ctx.strokeStyle = '#0c0810'; ctx.lineWidth = 2;
  ctx.fillRect(-30, -6, 60, 10); ctx.strokeRect(-30, -6, 60, 10);
  ctx.fillRect(-31, -80, 11, 76); ctx.strokeRect(-31, -80, 11, 76);
  ctx.fillRect(20, -80, 11, 76); ctx.strokeRect(20, -80, 11, 76);
  // โค้งซุ้มด้านบน
  ctx.beginPath(); ctx.moveTo(-34, -78); ctx.quadraticCurveTo(0, -100, 34, -78); ctx.lineTo(34, -86); ctx.quadraticCurveTo(0, -108, -34, -86); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // รูนเรืองแสงบนเสา
  ctx.fillStyle = c; ctx.globalAlpha = .55 + Math.sin(t * 4) * .25;
  for (let i = 0; i < 4; i++) { ctx.fillRect(-27, -68 + i * 16, 3, 6); ctx.fillRect(24, -68 + i * 16, 3, 6); }
  // วังวนพลังงานด้านใน
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
  glow(ctx, c, 0, -42, 48 + Math.sin(t * 3) * 4, .48);
  const g = ctx.createRadialGradient(0, -42, 2, 0, -42, 36);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.28, c); g.addColorStop(.72, rgba(c, .25)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -42, 20, 36, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = .75 - i * .18;
    ctx.beginPath(); ctx.ellipse(0, -42, 17 - i * 4.5, 32 - i * 7.5, 0, t * (2.2 + i) + i * 2, t * (2.2 + i) + i * 2 + 3.8); ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const k = (t * .65 + i / 8) % 1;
    ctx.fillStyle = i % 2 ? '#fff' : c; ctx.globalAlpha = Math.sin(k * Math.PI);
    ctx.beginPath(); ctx.arc(Math.sin(i * 2.1 + t * 2) * 15, -8 - k * 72, 1.8, 0, 7); ctx.fill();
  }
  ctx.restore();
  label(pt.name, x, y - 98, '#f0dcff', '13px Pridi, serif');
  if (pt.lv) label('ต้องการ Lv ' + pt.lv, x, y - 113, G.p.lv >= pt.lv ? '#c8b890' : '#ff5a5a', '11px Pridi, serif');
}