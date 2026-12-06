// ===== ข้อมูลเกม: ห้วงประภาคารมืด =====
const MAX_LV = 50;
const TILE = 32, MW = 160, MH = 110; // world 5120 x 3520
const xpNeed = l => Math.round(70 * Math.pow(l, 2));

const RARITY = [
  { id: 0, name: 'ธรรมดา', color: '#cfc8b8', affix: [0, 0], mul: 1 },
  { id: 1, name: 'เวทมนตร์', color: '#6f8dff', affix: [1, 2], mul: 1.6 },
  { id: 2, name: 'หายาก', color: '#f2d24b', affix: [3, 4], mul: 2.6 },
  { id: 3, name: 'ตำนาน', color: '#d98a3a', affix: [5, 6], mul: 4.5 },
];

// ---- NPC (จาก npcs.json + พ่อค้าใหม่) ----
const NPCS = [
  { id: 'lung_khram', name: 'ลุงคราม', role: 'ผู้เฝ้าประภาคาร · ภารกิจ', tx: 18, ty: 52, look: 'keeper',
    lines: ['ถ้าเห็นไฟสามครั้งจากแนวหน้าผา…อย่าเพิ่งเดินตามไปล่ะ', 'หมอกคืนนี้หนากว่าทุกปี สัตว์ในป่ามันกระสับกระส่าย'] },
  { id: 'mali', name: 'มะลิ', role: 'ช่างซ่อม · เจาะรู · ใส่รูน', tx: 25, ty: 56, look: 'mechanic',
    lines: ['ของพังน่ะซ่อมได้…ถ้ายังเหลือชิ้นส่วนครบสักสามชิ้นนะ!', 'โดรนจิ๋วของฉันเจอแร่แถวสุสานด้วยล่ะ!'] },
  { id: 'trader', name: 'นายโชติ', role: 'พ่อค้า · ซื้อขาย', tx: 14, ty: 58, look: 'trader',
    lines: ['ทองเท่านั้นที่ไม่โกหก…ยกเว้นตอนราคาตก', 'ราคาวัตถุดิบขึ้นลงตามหมอก มาดูบ่อย ๆ นะ'] },
];

// ---- โซนแผนที่ (หน่วยไทล์) ----
const ZONES = [
  { id: 0, name: 'หมู่บ้านประภาคารมืด', x: 6, y: 44, w: 26, h: 22, lv: [0, 0], ground: 'town', safe: true },
  { id: 1, name: 'ทุ่งหินร้าง', x: 32, y: 36, w: 34, h: 38, lv: [1, 6], ground: 'field', mobs: ['slime', 'goblin', 'boar'], groups: 9, boss: 'boar' },
  { id: 2, name: 'ป่ามอสสะอื้น', x: 66, y: 4, w: 46, h: 40, lv: [6, 14], ground: 'forest', mobs: ['moss_golem', 'moonfang_wolf', 'spider'], groups: 9, boss: 'moss_golem' },
  { id: 3, name: 'หนองน้ำแม่หมอ', x: 66, y: 44, w: 46, h: 30, lv: [14, 22], ground: 'swamp', mobs: ['mire_oracle', 'swamp_treant', 'phantom_shroom'], groups: 9, boss: 'mire_oracle' },
  { id: 4, name: 'สุสานเงาเหล็ก', x: 66, y: 74, w: 46, h: 32, lv: [22, 30], ground: 'grave', mobs: ['skeleton', 'undead_knight', 'iron_beetle'], groups: 9, boss: 'skeleton' },
  { id: 5, name: 'ลานเถ้าเพลิง', x: 112, y: 4, w: 44, h: 50, lv: [30, 40], ground: 'ash', mobs: ['ember_slime', 'magma_hound', 'scrap_beetle'], groups: 9, boss: 'ember_slime' },
  { id: 6, name: 'ชายฝั่งห้วงลึก', x: 112, y: 54, w: 44, h: 52, lv: [40, 50], ground: 'abyss', mobs: ['abyss_ray', 'moonfang_wolf', 'undead_knight'], groups: 9, boss: 'abyss_ray' },
  // ดันเจี้ยนบอส (แยกจากแผนที่หลัก เข้าผ่านประตูมิติในหมู่บ้าน)
  { id: 7, name: 'ซากวิหารผู้พิทักษ์', x: 4, y: 6, w: 26, h: 30, lv: [30, 36], ground: 'ruin', mobs: ['undead_knight', 'iron_beetle'], groups: 3, boss: 'ruin_golem', dungeon: true },
  { id: 8, name: 'ห้วงเหวมังกร', x: 4, y: 72, w: 26, h: 32, lv: [46, 50], ground: 'chasm', mobs: ['magma_hound', 'phantom_shroom', 'undead_knight'], groups: 3, boss: 'abyssal_dragon', dungeon: true },
];

// ---- มอนสเตอร์ (monsters.json + ภาพอ้างอิง) ----
const MON = {
  slime: { name: 'สไลม์', hp: .8, atk: .8, spd: 55, range: 34, drops: [['slime_gel', 'เจลสไลม์', .5]] },
  goblin: { name: 'ก็อบลิน', hp: 1, atk: 1.1, spd: 80, range: 38, drops: [['goblin_ear', 'หูก็อบลิน', .45]] },
  boar: { name: 'หมูป่าคลั่ง', hp: 1.3, atk: 1, spd: 95, range: 40, drops: [['boar_tusk', 'งาหมูป่า', .45]] },
  skeleton: { name: 'โครงกระดูกทหาร', hp: 1.1, atk: 1.2, spd: 70, range: 42, drops: [['bone_dust', 'ผงกระดูก', .5]] },
  spider: { name: 'แมงมุมยักษ์', hp: .9, atk: 1.3, spd: 105, range: 40, drops: [['spider_silk', 'ใยแมงมุม', .5]] },
  moss_golem: { name: 'โกเลมหินมอส', hp: 2, atk: 1.2, spd: 45, range: 46, drops: [['mossy_stone', 'แก่นหินมอส', .45], ['ancient_root', 'รากไม้โบราณ', .25], ['forest_core', 'แก่นพิทักษ์ป่า', .05]] },
  ember_slime: { name: 'สไลม์ถ่านเพลิง', hp: .9, atk: 1.4, spd: 90, range: 36, drops: [['ember_gel', 'เจลถ่านเพลิง', .5], ['charcoal_shard', 'เศษถ่านเวท', .2], ['flame_core', 'แก่นเพลิง', .04]] },
  moonfang_wolf: { name: 'หมาป่าเขี้ยวจันทร์', hp: 1, atk: 1.3, spd: 120, range: 40, drops: [['moonfang_fang', 'เขี้ยวจันทร์', .4], ['silver_pelt', 'ขนสีเงิน', .22], ['lunar_essence', 'แก่นจันทรา', .06]] },
  mire_oracle: { name: 'แม่หมอหนองน้ำ', hp: .85, atk: 1.5, spd: 60, range: 220, ranged: true, drops: [['bog_vial', 'น้ำค้างหนอง', .45], ['witchleaf', 'ใบบัวพยากรณ์', .2], ['mist_orb', 'ลูกแก้วหมอก', .05]] },
  scrap_beetle: { name: 'ด้วงเศษเหล็ก', hp: 1.6, atk: 1.1, spd: 75, range: 40, drops: [['scrap_plate', 'แผ่นเกราะเศษเหล็ก', .5], ['gear_core', 'แกนเฟือง', .2], ['blue_spark', 'ประกายพลังสีฟ้า', .04]] },
  // ---- มอนสเตอร์ชุดใหม่ (Dark Fantasy Bestiary · ภาพจาก Godot) ----
  swamp_treant: { name: 'ปีศาจป่าหนองน้ำ', art: 'treant', hp: 1.8, atk: 1.1, spd: 50, range: 46, drops: [['rotten_bark', 'เปลือกไม้หนองเน่า', .45], ['bog_heart', 'หัวใจพฤกษาหนอง', .05]] },
  magma_hound: { name: 'หมาป่าอสูรลาวา', art: 'hound', hp: 1.1, atk: 1.45, spd: 125, range: 42, drops: [['magma_fang', 'เขี้ยวลาวา', .45], ['molten_core', 'แก่นหลอมละลาย', .05]] },
  undead_knight: { name: 'อัศวินอันเดด', art: 'knight', hp: 1.6, atk: 1.35, spd: 70, range: 48, drops: [['cursed_steel', 'เหล็กต้องสาป', .45], ['wraith_sigil', 'ตราวิญญาณ', .05]] },
  phantom_shroom: { name: 'เห็ดปีศาจเรืองแสง', art: 'mushroom', hp: .9, atk: 1.4, spd: 50, range: 210, ranged: true, shot: 'arcane', drops: [['glow_spore', 'สปอร์เรืองแสง', .5], ['phantom_cap', 'หมวกเห็ดภูต', .06]] },
  iron_beetle: { name: 'แมลงเกราะเหล็ก', art: 'beetle', hp: 2.2, atk: 1, spd: 65, range: 44, drops: [['iron_carapace', 'กระดองเหล็ก', .45], ['ember_horn', 'เขาเหล็กร้อน', .05]] },
  ruin_golem: { name: 'โกเลมยักษ์', art: 'golem', hp: 2.6, atk: 1.25, spd: 48, range: 70, dboss: 1, fx: 'cold', drops: [['rune_stone', 'หินรูนโบราณ', .7], ['titan_core', 'แก่นไททัน', .25]] },
  abyssal_dragon: { name: 'มังกรห้วงเหว', art: 'dragon', hp: 2.4, atk: 1.4, spd: 70, range: 80, dboss: 1, fx: 'fire', drops: [['dragon_scale', 'เกล็ดมังกรห้วงเหว', .7], ['dragon_heart', 'หัวใจมังกร', .25]] },
  abyss_ray: { name: 'กระเบนเงาสมุทร', hp: 1.2, atk: 1.5, spd: 85, range: 200, ranged: true, drops: [['abyss_scale', 'เกล็ดสมุทรลึก', .4], ['glow_fin', 'ครีบเรืองแสง', .22], ['abyssal_pearl', 'ไข่มุกห้วงลึก', .05]] },
};
const BOSS_TITLE = { boar: 'ราชาเขี้ยวหัก', moss_golem: 'ผู้พิทักษ์ป่ามอส', mire_oracle: 'แม่หมอใหญ่แห่งหมอก', skeleton: 'แม่ทัพกระดูกสนิม', ember_slime: 'หัวใจเถ้าถ่าน', abyss_ray: 'เงาห้วงลึกโบราณ', ruin_golem: 'โกเลมยักษ์ผู้พิทักษ์ซากโบราณ', abyssal_dragon: 'มังกรแห่งห้วงเหว' };
// ประตูมิติ (หน่วยไทล์) — คู่ทางเข้า/ทางออกของดันเจี้ยน
const PORTALS = [
  { name: 'ประตูซากวิหาร', x: 9, y: 47.5, to: [17, 31], lv: 28, color: '#5ab8ff' },
  { name: 'กลับหมู่บ้าน', x: 17, y: 34.5, to: [11.5, 48] , color: '#e8d090' },
  { name: 'ประตูห้วงเหว', x: 9, y: 63.5, to: [17, 77.5], lv: 44, color: '#c050ff' },
  { name: 'กลับหมู่บ้าน', x: 17, y: 74, to: [11.5, 63.5], color: '#e8d090' },
];
const PORTAL_OF = { 7: [0, 1], 8: [2, 3] }; // โซน → [ทางเข้า, ทางออก]

// ---- วัตถุดิบ ----
const MATS = {
  wood: { name: 'ไม้', price: 6, icon: '#8a5a32' }, ore: { name: 'แร่', price: 10, icon: '#8c97a6' },
  fiber: { name: 'เส้นใย', price: 7, icon: '#c9b68a' }, core: { name: 'แก่นมอนสเตอร์', price: 30, icon: '#b04ad6' },
  herb_red: { name: 'สมุนไพรเลือด', price: 8, icon: '#c4303a', heal: 40 }, herb_moon: { name: 'สมุนไพรจันทร์', price: 10, icon: '#4f8fd6', mana: 30 },
};
for (const k in MON) for (const d of MON[k].drops) if (!MATS[d[0]]) MATS[d[0]] = { name: d[1], price: Math.round(12 / d[2]), icon: '#9e8a6a', rare: d[2] < .1 };

// ---- ยา ----
const POTIONS = [
  { id: 'hp1', name: 'ยาแดงเล็ก', hp: 60, price: 15, lv: 1, color: '#c7232e' },
  { id: 'hp2', name: 'ยาแดงกลาง', hp: 180, price: 45, lv: 12, color: '#d11a2a' },
  { id: 'hp3', name: 'ยาแดงใหญ่', hp: 450, price: 110, lv: 25, color: '#e0102a' },
  { id: 'hp4', name: 'ยาแดงโลหิตราชา', hp: 1000, price: 260, lv: 40, color: '#ff1d3d' },
  { id: 'mp1', name: 'ยาฟ้าเล็ก', mp: 40, price: 15, lv: 1, color: '#2a54d6' },
  { id: 'mp2', name: 'ยาฟ้ากลาง', mp: 110, price: 45, lv: 12, color: '#2f63ff' },
  { id: 'mp3', name: 'ยาฟ้าใหญ่', mp: 260, price: 110, lv: 25, color: '#4c7dff' },
  { id: 'rv1', name: 'ยาฟื้นฟูม่วง', hpP: .35, mpP: .35, price: 150, lv: 20, color: '#9b3bd6' },
];

// ---- หมวดไอเทม (ระบบกระเป๋า) · 8 ประเภท ----
const ITEM_CATS = [
  { id: 'weapon', en: 'Weapon', th: 'อาวุธ', short: 'อาวุธ', ic: '⚔', color: '#e8a040' },
  { id: 'armor', en: 'Armor', th: 'ชุดเกราะ', short: 'ชุดเกราะ', ic: '🛡', color: '#8fb4d8' },
  { id: 'accessory', en: 'Accessory', th: 'เครื่องประดับ', short: 'เครื่องประดับ', ic: '💍', color: '#d88fe0' },
  { id: 'consumable', en: 'Consumable', th: 'ยาและไอเทมใช้งาน', short: 'ยา/ใช้งาน', ic: '🧪', color: '#e0605a' },
  { id: 'material', en: 'Material', th: 'วัตถุดิบ', short: 'วัตถุดิบ', ic: '🪵', color: '#b8a070' },
  { id: 'quest', en: 'Quest Item', th: 'ไอเทมเควสต์', short: 'เควสต์', ic: '📜', color: '#f2d24b' },
  { id: 'enhancement', en: 'Enhancement', th: 'หินตีบวกและอัปเกรด', short: 'อัปเกรด', ic: '🔨', color: '#b48cff' },
  { id: 'misc', en: 'Miscellaneous', th: 'ไอเทมทั่วไป', short: 'ทั่วไป', ic: '📦', color: '#9aa0a8' },
];
const CAT_BY_ID = Object.fromEntries(ITEM_CATS.map((c, i) => [c.id, { ...c, order: i }]));
// แท็บหลักของหน้ากระเป๋า (All / Equip / Use / Material / Etc) → หมวดที่แสดง
const INV_TABS = [
  { id: 'all', th: 'ทั้งหมด', en: 'All', cats: null },
  { id: 'equip', th: 'อุปกรณ์', en: 'Equip', cats: ['weapon', 'armor', 'accessory'] },
  { id: 'use', th: 'ใช้งาน', en: 'Use', cats: ['consumable'] },
  { id: 'material', th: 'วัตถุดิบ', en: 'Material', cats: ['material', 'enhancement'] },
  { id: 'etc', th: 'อื่นๆ', en: 'Etc', cats: ['quest', 'misc'] },
];
const INV_SORTS = [['type', 'ประเภท'], ['rarity', 'ความหายาก'], ['value', 'ราคา'], ['name', 'ชื่อ']];
// ความจุกระเป๋า: เริ่ม 48 ช่อง ขยายทีละ 8 ด้วยเพชร สูงสุด 120
const BAG_MAX = 120, BAG_STEP = 8, BAG_EXP_COST = n => 10 + n * 5;

// ---- ฐานอุปกรณ์ 10 ช่อง ----
const SLOTS = ['weapon', 'offhand', 'helm', 'armor', 'gloves', 'belt', 'boots', 'amulet', 'ring1', 'ring2'];
const SLOT_TH = { weapon: 'อาวุธ', offhand: 'มือรอง', helm: 'หมวก', armor: 'เกราะ', gloves: 'ถุงมือ', belt: 'เข็มขัด', boots: 'รองเท้า', amulet: 'สร้อย', ring1: 'แหวน', ring2: 'แหวน' };
const TIERS = [1, 10, 20, 30, 40];
const BASES = {
  sword: { slot: 'weapon', names: ['ดาบสั้นสนิม', 'ดาบยาวทหาร', 'ดาบอัศวินดำ', 'ดาบรูนโลหิต', 'ดาบวิญญาณพิพากษา'], dmg: 7, str: 2, sockets: 3 },
  staff: { slot: 'weapon', names: ['ไม้เท้ากิ่งแห้ง', 'ไม้เท้าหนองน้ำ', 'คทาจันทร์ดับ', 'คทาเถ้าเพลิง', 'คทาห้วงลึก'], dmg: 4, int: 3, sockets: 3 },
  bow: { slot: 'weapon', names: ['ธนูไม้เถา', 'ธนูเขาสัตว์', 'ธนูเงาพราย', 'ธนูกระดูกมังกร', 'ธนูพายุทมิฬ'], dmg: 6, dex: 2, sockets: 3 },
  shield: { slot: 'offhand', names: ['โล่ไม้ผุ', 'โล่เหล็กทหาร', 'โล่ตรากา', 'โล่หินมอส', 'โล่ผนึกวิญญาณ'], def: 6, sockets: 2 },
  helm: { slot: 'helm', names: ['หมวกหนัง', 'หมวกเหล็ก', 'หมวกหน้ากากดำ', 'มงกุฎกระดูก', 'มงกุฎห้วงลึก'], def: 4, sockets: 2 },
  armor: { slot: 'armor', names: ['เสื้อหนังเก่า', 'เกราะโซ่', 'เกราะแผ่นอัศวิน', 'เกราะเกล็ดเพลิง', 'เกราะราชันย์มืด'], def: 9, sockets: 3 },
  gloves: { slot: 'gloves', names: ['ถุงมือผ้า', 'ถุงมือหนัง', 'ถุงมือเหล็ก', 'ถุงมือเถ้า', 'ถุงมือเงา'], def: 2, sockets: 1 },
  belt: { slot: 'belt', names: ['สายคาดผ้า', 'เข็มขัดหนัง', 'เข็มขัดหัวกะโหลก', 'เข็มขัดโซ่', 'เข็มขัดวิญญาณ'], def: 2, sockets: 1 },
  boots: { slot: 'boots', names: ['รองเท้าฟาง', 'รองเท้าหนัง', 'รองเท้าเหล็ก', 'รองเท้าเงาเดิน', 'รองเท้าห้วงลึก'], def: 2, sockets: 1 },
  amulet: { slot: 'amulet', names: ['สร้อยเชือก', 'สร้อยตะวัน', 'สร้อยจันทร์ดับ', 'สร้อยดวงตา', 'สร้อยหัวใจห้วง'], sockets: 0 },
  ring: { slot: 'ring1', names: ['แหวนทองแดง', 'แหวนเงิน', 'แหวนนิล', 'แหวนโลหิต', 'แหวนนิรันดร์'], sockets: 0 },
};
const AFFIX = [
  { k: 'str', name: 'พลัง', v: [1, 3] }, { k: 'dex', name: 'ว่องไว', v: [1, 3] }, { k: 'agi', name: 'คล่องแคล่ว', v: [1, 3] }, { k: 'int', name: 'ปัญญา', v: [1, 3] },
  { k: 'vit', name: 'อึด', v: [1, 3] }, { k: 'hp', name: 'HP', v: [6, 14] }, { k: 'mp', name: 'MP', v: [4, 9] },
  { k: 'atkP', name: '% โจมตี', v: [1, 2], pct: 1 }, { k: 'def', name: 'ป้องกัน', v: [2, 5] }, { k: 'crit', name: '% คริติคอล', v: [.4, .8], pct: 1 },
  { k: 'leech', name: '% ดูดเลือด', v: [.2, .5], pct: 1 }, { k: 'gold', name: '% หาทอง', v: [2, 5], pct: 1 }, { k: 'speed', name: '% ความเร็ว', v: [.6, 1.2], pct: 1 },
  { k: 'fire', name: 'ความเสียหายไฟ', v: [1, 3] }, { k: 'cold', name: 'ความเสียหายน้ำแข็ง', v: [1, 3] },
];

// ---- รูน 20 ชนิด (ชื่อใหม่ทั้งหมด) ----
const RUNES = [
  ['อัช', { atk: 3 }, { def: 4 }], ['รู', { fire: 4 }, { hp: 15 }], ['เวลค์', { cold: 4 }, { mp: 12 }], ['มอร์', { leech: 1.5 }, { vit: 2 }],
  ['ซิล', { dex: 3 }, { dex: 3 }], ['เธน', { str: 3 }, { str: 3 }], ['โอรุ', { int: 3 }, { int: 3 }], ['นิกซ์', { crit: 2 }, { def: 10 }],
  ['บรัค', { atkP: 6 }, { hp: 40 }], ['ควิล', { speed: 4 }, { speed: 4 }], ['เอช', { gold: 15 }, { gold: 15 }], ['วาห์ล', { fire: 12 }, { def: 22 }],
  ['กริม', { leech: 3 }, { vit: 6 }], ['อุลธ์', { cold: 14 }, { mp: 40 }], ['ซอร์', { crit: 4 }, { hp: 90 }], ['คาเอล', { str: 8 }, { str: 8 }],
  ['ดราฟ', { atkP: 14 }, { def: 45 }], ['เซน', { int: 9 }, { int: 9 }], ['ไอออน', { atk: 30 }, { hp: 160 }], ['นิรันดร์', { atkP: 25, crit: 5 }, { vit: 14, def: 60 }],
].map((r, i) => ({ id: 'r' + i, name: 'รูน ' + r[0], short: r[0], weapon: r[1], armor: r[2], lv: 1 + Math.floor(i * 2.5), price: Math.round(40 * Math.pow(1.45, i)) }));
// คำรูน: ลำดับรูนที่ตรงกันในอุปกรณ์ที่มีรูพอดี
const RUNEWORDS = [
  { name: 'เปลวพิโรธ', seq: ['r0', 'r1'], type: 'weapon', bonus: { fire: 20, atkP: 10 } },
  { name: 'เงาจันทร์', seq: ['r4', 'r2', 'r7'], type: 'weapon', bonus: { crit: 8, cold: 25, speed: 6 } },
  { name: 'ปราการหิน', seq: ['r5', 'r0', 'r3'], type: 'armor', bonus: { def: 60, hp: 120, vit: 6 } },
  { name: 'ปัญญาห้วงลึก', seq: ['r6', 'r13'], type: 'armor', bonus: { int: 15, mp: 90 } },
  { name: 'คำสาปโลหิตราชา', seq: ['r12', 'r15', 'r18'], type: 'weapon', bonus: { leech: 6, atkP: 35, str: 15 } },
];

// ---- อาชีพและสกิล ----
// t: melee/proj/multi/aoe/nova/buff/heal/dash ; m: ตัวคูณดาเมจ (ต่อเลเวลสกิล +ml) ; req: เลเวลตัวละครขั้นต่ำ
const CLASSES = {
  novice: { name: 'นักผจญภัย', color: '#b98a52', stat: 'str', skills: [
    { id: 'n1', name: 'โจมตีคู่', t: 'melee', hits: 2, m: .7, ml: .08, mp: 4, cd: 1.2, req: 1, el: 'phys' },
    { id: 'n2', name: 'ปฐมพยาบาล', t: 'heal', m: .18, ml: .02, mp: 10, cd: 8, req: 3, el: 'holy' },
    { id: 'n3', name: 'ฝีเท้าลม', t: 'buff', buff: { speed: 25 }, bl: 3, dur: 12, mp: 8, cd: 20, req: 6, el: 'wind' },
  ] },
  mage: { name: 'จอมเวท', color: '#7b4cd8', stat: 'int', base: 'staff', skills: [
    { id: 'm1', name: 'ลูกไฟ', t: 'proj', m: 1.3, ml: .15, mp: 6, cd: .5, req: 10, el: 'fire' },
    { id: 'm2', name: 'หอกน้ำแข็ง', t: 'proj', m: 1.1, ml: .13, mp: 7, cd: .7, req: 12, el: 'cold', slow: 1 },
    { id: 'm3', name: 'สายฟ้าโซ่', t: 'proj', m: 1.0, ml: .14, mp: 10, cd: 1, req: 15, el: 'bolt', pierce: 3 },
    { id: 'm4', name: 'โล่มานา', t: 'buff', buff: { def: 30 }, bl: 8, dur: 20, mp: 20, cd: 30, req: 18, el: 'arcane' },
    { id: 'm5', name: 'อุกกาบาต', t: 'aoe', m: 2.6, ml: .3, r: 90, mp: 22, cd: 4, req: 22, el: 'fire' },
    { id: 'm6', name: 'วงแหวนเยือกแข็ง', t: 'nova', m: 1.6, ml: .18, r: 140, mp: 18, cd: 3, req: 26, el: 'cold', slow: 1 },
    { id: 'm7', name: 'เคลื่อนย้ายมิติ', t: 'dash', m: 0, ml: 0, mp: 12, cd: 3, req: 30, el: 'arcane' },
    { id: 'm8', name: 'พายุวิญญาณ', t: 'aoe', m: 4, ml: .45, r: 150, mp: 45, cd: 8, req: 36, el: 'arcane' },
  ] },
  ranger: { name: 'นักฆ่า', color: '#3f8f45', stat: 'dex', base: 'bow', skills: [
    { id: 'r1', name: 'ยิงแม่นยำ', t: 'proj', m: 1.3, ml: .14, mp: 3, cd: .45, req: 10, el: 'phys' },
    { id: 'r2', name: 'ศรสามดอก', t: 'multi', n: 3, m: .9, ml: .1, mp: 7, cd: .9, req: 12, el: 'phys' },
    { id: 'r3', name: 'ตาเหยี่ยว', t: 'buff', buff: { crit: 10 }, bl: 2, dur: 20, mp: 15, cd: 30, req: 15, el: 'wind' },
    { id: 'r4', name: 'ศรเจาะเกราะ', t: 'proj', m: 1.6, ml: .18, mp: 9, cd: 1.2, req: 18, el: 'phys', pierce: 6 },
    { id: 'r5', name: 'ศรระเบิด', t: 'aoe', m: 2.2, ml: .25, r: 80, mp: 16, cd: 2.5, req: 22, el: 'fire' },
    { id: 'r6', name: 'ฝนธนู', t: 'aoe', m: 2.8, ml: .3, r: 140, mp: 28, cd: 5, req: 26, el: 'phys' },
    { id: 'r7', name: 'ก้าวเงา', t: 'dash', m: 0, ml: 0, mp: 10, cd: 3, req: 30, el: 'shadow' },
    { id: 'r8', name: 'พายุศรเจ็ดทิศ', t: 'multi', n: 7, m: 1.5, ml: .17, mp: 35, cd: 4, req: 36, el: 'wind' },
  ] },
  knight: { name: 'นักรบ', color: '#b3262e', stat: 'str', base: 'sword', skills: [
    { id: 'k1', name: 'ฟันทรงพลัง', t: 'melee', hits: 1, m: 1.8, ml: .2, mp: 4, cd: .7, req: 10, el: 'phys' },
    { id: 'k2', name: 'ตั้งรับเหล็ก', t: 'buff', buff: { def: 40 }, bl: 10, dur: 20, mp: 12, cd: 25, req: 12, el: 'holy' },
    { id: 'k3', name: 'พุ่งโล่', t: 'dash', m: 1.5, ml: .18, mp: 10, cd: 3, req: 15, el: 'phys' },
    { id: 'k4', name: 'คลั่งศึก', t: 'buff', buff: { atkP: 25 }, bl: 5, dur: 15, mp: 15, cd: 30, req: 18, el: 'blood' },
    { id: 'k5', name: 'ฟันกวาดวงเดือน', t: 'nova', m: 2, ml: .22, r: 110, mp: 14, cd: 2, req: 22, el: 'phys' },
    { id: 'k6', name: 'คำรามศึก', t: 'heal', m: .3, ml: .03, mp: 20, cd: 15, req: 26, el: 'holy' },
    { id: 'k7', name: 'ค้อนศักดิ์สิทธิ์', t: 'aoe', m: 3, ml: .32, r: 100, mp: 26, cd: 4, req: 30, el: 'holy' },
    { id: 'k8', name: 'ดาบพิพากษา', t: 'melee', hits: 3, m: 2.2, ml: .26, mp: 35, cd: 5, req: 36, el: 'holy' },
  ] },
  acolyte: { name: 'นักบวช', color: '#e0b860', stat: 'int', base: 'staff', skills: [
    { id: 'a1', name: 'แสงสวรรค์', t: 'proj', m: 1.2, ml: .14, mp: 6, cd: .5, req: 10, el: 'holy' },
    { id: 'a2', name: 'แสงเยียวยา', t: 'heal', m: .25, ml: .03, mp: 12, cd: 6, req: 12, el: 'holy' },
    { id: 'a3', name: 'โล่ศักดิ์สิทธิ์', t: 'buff', buff: { def: 35 }, bl: 8, dur: 20, mp: 16, cd: 25, req: 15, el: 'holy' },
    { id: 'a4', name: 'พรแห่งศรัทธา', t: 'buff', buff: { atkP: 20 }, bl: 4, dur: 20, mp: 18, cd: 30, req: 18, el: 'holy' },
    { id: 'a5', name: 'คลื่นแสงศักดิ์สิทธิ์', t: 'nova', m: 1.8, ml: .2, r: 130, mp: 16, cd: 3, req: 22, el: 'holy' },
    { id: 'a6', name: 'ทัณฑ์สวรรค์', t: 'aoe', m: 2.8, ml: .3, r: 110, mp: 26, cd: 4, req: 26, el: 'holy' },
    { id: 'a7', name: 'พระคุณฟื้นฟู', t: 'heal', m: .4, ml: .04, mp: 24, cd: 12, req: 30, el: 'holy' },
    { id: 'a8', name: 'วิหารพิพากษา', t: 'aoe', m: 4, ml: .45, r: 150, mp: 45, cd: 8, req: 36, el: 'holy' },
  ] },
};
const SKILL_MAX = 10;
const EL_COLOR = { phys: '#e8dcc0', fire: '#ff7a1f', cold: '#8fd8ff', bolt: '#c9b3ff', arcane: '#b24dff', holy: '#ffe07a', wind: '#7dffb0', shadow: '#7a5cff', blood: '#ff2a3a', poison: '#7ccf2c' };

// สุ่มสร้างสกิลใหม่
const RAND_EL = [['fire', 'เพลิง'], ['cold', 'หิมะ'], ['bolt', 'อสนี'], ['shadow', 'เงา'], ['holy', 'สุริยะ'], ['poison', 'พิษ'], ['blood', 'โลหิต']];
const RAND_SHAPE = [['proj', 'หอก'], ['multi', 'ฝูงศร'], ['aoe', 'ฝน'], ['nova', 'วงแหวน']];
const RAND_SUF = ['ต้องสาป', 'โบราณ', 'แห่งหมอก', 'ไร้นาม', 'ทมิฬ', 'คืนวิกาล', 'พิฆาต'];
function randomSkill(lv, seed) {
  const R = mulberry(seed || (Math.random() * 1e9) | 0);
  const e = RAND_EL[(R() * RAND_EL.length) | 0], s = RAND_SHAPE[(R() * RAND_SHAPE.length) | 0];
  const pw = .9 + R() * .9 + lv / 60;
  return { id: 'x' + ((R() * 1e6) | 0), name: s[1] + e[1] + RAND_SUF[(R() * RAND_SUF.length) | 0], t: s[0], n: s[0] === 'multi' ? 3 + ((R() * 4) | 0) : 0,
    m: +(pw * (s[0] === 'aoe' ? 1.8 : s[0] === 'nova' ? 1.3 : 1)).toFixed(2), ml: +(.1 + R() * .15).toFixed(2), r: 80 + ((R() * 80) | 0),
    mp: 8 + ((R() * 20) | 0), cd: +(.8 + R() * 3.5).toFixed(1), req: lv, el: e[0], slow: e[0] === 'cold' ? 1 : 0, dot: e[0] === 'poison' ? 1 : 0, random: true };
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- ภารกิจ (สายหลักจากลุงคราม) ----
// type: kill(mob,n) | collect(item,n) | herb(n) | reach(zone) | boss(zone) | level(n) | gear(n sockets filled)
const QUESTS = [
  { id: 'q1', name: 'แสงแรกในหมอก', giver: 'lung_khram', type: 'kill', mob: 'slime', n: 8, zone: 1, text: 'สไลม์คลานเข้ามาใกล้หมู่บ้าน ช่วยกำจัดสัก 8 ตัว', rew: { xp: 150, gold: 60, items: ['hp1', 'hp1', 'hp1'] } },
  { id: 'q2', name: 'สมุนไพรของมะลิ', giver: 'lung_khram', type: 'herb', n: 5, zone: 1, text: 'เก็บสมุนไพร 5 ต้นในทุ่งหินร้าง มะลิต้องใช้ทำยา', rew: { xp: 250, gold: 80, sp: 1 } },
  { id: 'q3', name: 'หูก็อบลินจอมขโมย', giver: 'lung_khram', type: 'collect', item: 'goblin_ear', n: 6, zone: 1, text: 'พวกก็อบลินขโมยน้ำมันตะเกียง นำหูมันมา 6 ชิ้น', rew: { xp: 500, gold: 150, gear: 1 } },
  { id: 'q4', name: 'ราชาเขี้ยวหัก', giver: 'lung_khram', type: 'boss', zone: 1, text: 'หมูป่ายักษ์ตัวหนึ่งขวางทางสู่ป่า ล้มมันให้ได้', rew: { xp: 900, gold: 250, sp: 1, rune: 'r0' } },
  { id: 'q5', name: 'เส้นทางของผู้กล้า', giver: 'lung_khram', type: 'level', n: 10, zone: 2, text: 'ฝึกฝนจนถึงเลเวล 10 แล้วเลือกเส้นทางอาชีพ', rew: { xp: 600, gold: 300, sp: 2 } },
  { id: 'q6', name: 'เสียงหอนใต้จันทร์', giver: 'lung_khram', type: 'kill', mob: 'moonfang_wolf', n: 15, zone: 2, text: 'ฝูงหมาป่าเขี้ยวจันทร์ลอบกัดคนเก็บฟืน กำจัด 15 ตัว', rew: { xp: 2500, gold: 500, rune: 'r2' } },
  { id: 'q7', name: 'หัวใจของป่า', giver: 'lung_khram', type: 'boss', zone: 2, text: 'ผู้พิทักษ์ป่ามอสคลั่งเพราะหมอก ปลดปล่อยมัน', rew: { xp: 5000, gold: 900, sp: 2, gear: 2 } },
  { id: 'q8', name: 'คำทำนายในหนอง', giver: 'lung_khram', type: 'collect', item: 'bog_vial', n: 8, zone: 3, text: 'นำน้ำค้างหนอง 8 ขวดมา ลุงจะอ่านทิศของแสงประหลาด', rew: { xp: 9000, gold: 1400, rune: 'r6' } },
  { id: 'q9', name: 'แม่หมอใหญ่', giver: 'lung_khram', type: 'boss', zone: 3, text: 'แม่หมอใหญ่ปั่นหมอกให้หนาขึ้นทุกคืน หยุดเธอ', rew: { xp: 14000, gold: 2000, sp: 2, shards: 10 } },
  { id: 'q10', name: 'รูนแรกของมะลิ', giver: 'mali', type: 'gear', n: 1, zone: 0, text: 'ใส่รูนลงในอุปกรณ์ที่มีรูอย่างน้อย 1 ชิ้น (คุยกับมะลิ)', rew: { xp: 3000, gold: 500, rune: 'r4' } },
  { id: 'q11', name: 'สุสานที่ไม่หลับ', giver: 'lung_khram', type: 'kill', mob: 'skeleton', n: 25, zone: 4, text: 'โครงกระดูกลุกจากหลุม 25 ตัวคือเป้าหมาย', rew: { xp: 26000, gold: 3000, gear: 3 } },
  { id: 'q12', name: 'แม่ทัพกระดูกสนิม', giver: 'lung_khram', type: 'boss', zone: 4, text: 'ล้มแม่ทัพที่สั่งกองทัพกระดูก', rew: { xp: 40000, gold: 4500, sp: 3, rune: 'r9' } },
  { id: 'q12d', name: 'ผู้พิทักษ์ซากโบราณ', giver: 'lung_khram', type: 'boss', zone: 7, text: 'ประตูมิติฝั่งเหนือของหมู่บ้านพาไปซากวิหารโบราณ โกเลมยักษ์ตื่นแล้ว ล้มมันซะ', rew: { xp: 55000, gold: 7000, sp: 3, rune: 'r11', shards: 15 } },
  { id: 'q13', name: 'เถ้าที่ยังร้อน', giver: 'lung_khram', type: 'collect', item: 'ember_gel', n: 12, zone: 5, text: 'เก็บเจลถ่านเพลิง 12 ชิ้นให้มะลิสร้างเตาหลอมรูน', rew: { xp: 60000, gold: 6000, shards: 20 } },
  { id: 'q14', name: 'หัวใจเถ้าถ่าน', giver: 'lung_khram', type: 'boss', zone: 5, text: 'ดับหัวใจเถ้าถ่านที่ใจกลางลาน', rew: { xp: 90000, gold: 9000, sp: 3, rune: 'r14' } },
  { id: 'q15', name: 'ไฟสามครั้งที่หน้าผา', giver: 'lung_khram', type: 'reach', zone: 6, text: 'ไปที่ชายฝั่งห้วงลึก…ที่ที่ไฟสามดวงกะพริบ', rew: { xp: 70000, gold: 8000 } },
  { id: 'q16', name: 'เงาห้วงลึกโบราณ', giver: 'lung_khram', type: 'boss', zone: 6, text: 'สิ่งที่หลอกล่อผู้คนด้วยแสงคือเงาโบราณใต้ทะเล จบมันซะ', rew: { xp: 250000, gold: 30000, sp: 5, rune: 'r19', shards: 50 } },
  { id: 'q17', name: 'มังกรแห่งห้วงเหว', giver: 'lung_khram', type: 'boss', zone: 8, text: 'ประตูมิติฝั่งใต้เปิดสู่ห้วงเหว มังกรที่กลืนแสงประภาคารรออยู่ จบตำนานนี้ซะ', rew: { xp: 400000, gold: 60000, sp: 5, shards: 80 } },
];
