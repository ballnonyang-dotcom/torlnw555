// ===== ระบบอาชีพหลัก 4 สาย + สายย่อย 12 สาย (ข้อมูลหน้าเลือกอาชีพ) =====
// อาชีพหลักเลือกที่ Lv 10 · สายย่อยเลือกที่ Lv 35 · skill ชนิด: P=Passive A=Active U=Ultimate
const CLASS_PICK_LV = 10, SUB_PICK_LV = 35;
const CLASS_UI = {
 "MAIN": [
  {
   "id": "warrior",
   "core": "knight",
   "en": "Warrior",
   "th": "นักรบ",
   "tag": "ประชิด · โจมตี · ป้องกัน",
   "kind": "Physical Combat",
   "color": "#c4343c",
   "subs": [
    "berserker",
    "guardian",
    "weaponmaster"
   ]
  },
  {
   "id": "assassin",
   "core": "ranger",
   "en": "Assassin",
   "th": "นักฆ่า",
   "tag": "ลอบโจมตี · ความเร็ว · พิษ",
   "kind": "Agility Combat",
   "color": "#9a6ae0",
   "subs": [
    "shadow",
    "poison",
    "duelist"
   ]
  },
  {
   "id": "mage",
   "core": "mage",
   "en": "Mage",
   "th": "จอมเวท",
   "tag": "เวทมนตร์ · ระยะไกล · ควบคุมพื้นที่",
   "kind": "Magic Combat",
   "color": "#5a8cff",
   "subs": [
    "elemental",
    "necromancer",
    "arcane"
   ]
  },
  {
   "id": "acolyte",
   "core": "acolyte",
   "en": "Acolyte",
   "th": "นักบวช",
   "tag": "ฟื้นฟู · สนับสนุน · คำสาป",
   "kind": "Holy & Dark Magic",
   "color": "#e0b860",
   "subs": [
    "holy",
    "darkpriest",
    "support"
   ]
  }
 ],
 "SUB": {
  "berserker": {
   "id": "berserker",
   "en": "Berserker",
   "th": "นักรบคลั่งเลือด",
   "roles": "DPS · Melee · High Risk",
   "desc": "เน้นสร้างความเสียหายสูง ยิ่ง HP ต่ำยิ่งแข็งแกร่ง มีระบบ Rage เป็นทรัพยากรประจำสาย",
   "skills": [
    [
     "Blood Fury",
     "P",
     "เมื่อ HP ต่ำกว่า 50% เพิ่ม ATK 15%"
    ],
    [
     "Rage Strike",
     "A",
     "ฟันศัตรู 180% ATK"
    ],
    [
     "Blood Wave",
     "A",
     "ปล่อยคลื่นเลือดโจมตีด้านหน้า 220% ATK"
    ],
    [
     "Frenzy",
     "A",
     "เพิ่ม Attack Speed 25% เป็นเวลา 10 วินาที"
    ],
    [
     "Blood Sacrifice",
     "A",
     "ใช้ HP 8% เพื่อเพิ่มพลังโจมตี"
    ],
    [
     "Execution",
     "A",
     "กระโดดฟันศัตรู 350% ATK"
    ],
    [
     "Endless Rage",
     "P",
     "โจมตีต่อเนื่องสะสม Rage"
    ],
    [
     "Blood Thirst",
     "P",
     "ฟื้น HP จากความเสียหายที่สร้าง"
    ],
    [
     "Crimson Apocalypse",
     "U",
     "ระเบิดพลังเลือดรอบตัว 500% ATK"
    ],
    [
     "Immortal Berserker",
     "U",
     "เข้าสู่โหมดคลั่งเลือด เพิ่ม ATK และลดความเสียหายที่ได้รับ"
    ]
   ]
  },
  "guardian": {
   "id": "guardian",
   "en": "Guardian",
   "th": "นักรบผู้พิทักษ์",
   "roles": "Tank · Defense · Crowd Control",
   "desc": "เน้นป้องกันเพื่อนร่วมทีม ดึงศัตรู และลดความเสียหาย",
   "skills": [
    [
     "Iron Body",
     "P",
     "เพิ่ม DEF 10%"
    ],
    [
     "Shield Bash",
     "A",
     "กระแทกโล่ 120% ATK และ Stun"
    ],
    [
     "Taunt",
     "A",
     "บังคับมอนสเตอร์ให้โจมตีตัวเอง"
    ],
    [
     "Fortress Wall",
     "A",
     "สร้างกำแพงป้องกันความเสียหาย"
    ],
    [
     "Shield Charge",
     "A",
     "พุ่งชนศัตรูและผลักถอยหลัง"
    ],
    [
     "Guardian Link",
     "A",
     "แบ่งรับความเสียหายแทนเพื่อน"
    ],
    [
     "Unbreakable",
     "P",
     "ลดความเสียหายเมื่อ HP ต่ำ"
    ],
    [
     "Iron Will",
     "P",
     "เพิ่มต้านทาน Stun"
    ],
    [
     "Divine Fortress",
     "U",
     "สร้างเขตป้องกันให้สมาชิกในพื้นที่"
    ],
    [
     "Last Stand",
     "U",
     "สร้างโล่ขนาดใหญ่และป้องกันการตายชั่วคราว"
    ]
   ]
  },
  "weaponmaster": {
   "id": "weaponmaster",
   "en": "Weapon Master",
   "th": "ปรมาจารย์อาวุธ",
   "roles": "DPS · Combo · Weapon Specialist",
   "desc": "เน้นการใช้อาวุธหลากหลายและคอมโบต่อเนื่อง",
   "skills": [
    [
     "Weapon Training",
     "P",
     "เพิ่มความเสียหายจากอาวุธ"
    ],
    [
     "Sword Dance",
     "A",
     "ฟันต่อเนื่อง 5 ครั้ง"
    ],
    [
     "Whirlwind",
     "A",
     "หมุนโจมตีรอบตัว"
    ],
    [
     "Piercing Thrust",
     "A",
     "แทงทะลุเป้าหมาย"
    ],
    [
     "Counter Slash",
     "A",
     "สวนกลับหลังป้องกันสำเร็จ"
    ],
    [
     "Weapon Switch",
     "A",
     "เปลี่ยนรูปแบบการโจมตีตามอาวุธ"
    ],
    [
     "Combat Rhythm",
     "P",
     "คอมโบต่อเนื่องเพิ่ม ATK"
    ],
    [
     "Precision Mastery",
     "P",
     "เพิ่ม Critical Rate"
    ],
    [
     "Thousand Blades",
     "U",
     "ฟันศัตรูหลายครั้งในพื้นที่"
    ],
    [
     "Weapon Ascension",
     "U",
     "เพิ่มพลังอาวุธและเปลี่ยนรูปแบบการโจมตีชั่วคราว"
    ]
   ]
  },
  "shadow": {
   "id": "shadow",
   "en": "Shadow",
   "th": "นักฆ่าเงา",
   "roles": "Burst DPS · Stealth · Mobility",
   "desc": "เน้นล่องหน เทเลพอร์ต และโจมตีจากด้านหลัง",
   "skills": [
    [
     "Shadow Training",
     "P",
     "เพิ่มความเร็วเคลื่อนที่"
    ],
    [
     "Shadow Step",
     "A",
     "พุ่งผ่านศัตรูไปด้านหลัง"
    ],
    [
     "Vanish",
     "A",
     "ล่องหนชั่วคราว"
    ],
    [
     "Backstab",
     "A",
     "โจมตีด้านหลัง 300% ATK"
    ],
    [
     "Shadow Clone",
     "A",
     "สร้างร่างเงาโจมตีเป้าหมาย"
    ],
    [
     "Phantom Dash",
     "A",
     "พุ่งโจมตีหลายเป้าหมาย"
    ],
    [
     "Silent Killer",
     "P",
     "เพิ่ม Critical Damage"
    ],
    [
     "Dark Veil",
     "P",
     "ลดโอกาสถูกตรวจพบ"
    ],
    [
     "Night Execution",
     "U",
     "ลอบสังหารเป้าหมายด้วยการโจมตีต่อเนื่อง"
    ],
    [
     "Thousand Shadows",
     "U",
     "สร้างร่างเงาหลายร่างโจมตีพร้อมกัน"
    ]
   ]
  },
  "poison": {
   "id": "poison",
   "en": "Poison",
   "th": "นักฆ่าพิษ",
   "roles": "DoT · Debuff · Sustain",
   "desc": "เน้นพิษ สร้างความเสียหายต่อเนื่อง และลดความสามารถศัตรู",
   "skills": [
    [
     "Toxic Knowledge",
     "P",
     "เพิ่มความเสียหายจากพิษ"
    ],
    [
     "Poison Blade",
     "A",
     "เคลือบอาวุธด้วยพิษ"
    ],
    [
     "Toxic Bomb",
     "A",
     "ขว้างระเบิดพิษเป็นพื้นที่"
    ],
    [
     "Venom Trap",
     "A",
     "วางกับดักพิษ"
    ],
    [
     "Corrosion",
     "A",
     "ลด DEF ของเป้าหมาย"
    ],
    [
     "Plague Daggers",
     "A",
     "ขว้างมีดพิษหลายเล่ม"
    ],
    [
     "Deadly Venom",
     "P",
     "พิษสะสมเพิ่มความเสียหาย"
    ],
    [
     "Toxic Resistance",
     "P",
     "เพิ่มต้านทานพิษ"
    ],
    [
     "Plague Storm",
     "U",
     "สร้างพายุพิษขนาดใหญ่"
    ],
    [
     "Death Venom",
     "U",
     "ทำให้เป้าหมายติดพิษร้ายแรงเป็นเวลานาน"
    ]
   ]
  },
  "duelist": {
   "id": "duelist",
   "en": "Duelist",
   "th": "นักดาบคู่",
   "roles": "DPS · Combo · Counter Attack",
   "desc": "เน้นการดวลตัวต่อตัว การ Parry และโจมตีสวนกลับ",
   "skills": [
    [
     "Duelist Training",
     "P",
     "เพิ่ม ATK เมื่อมีศัตรูใกล้ตัว"
    ],
    [
     "Double Slash",
     "A",
     "ฟันด้วยอาวุธสองครั้ง"
    ],
    [
     "Blade Rush",
     "A",
     "พุ่งเข้าหาศัตรู"
    ],
    [
     "Parry",
     "A",
     "ปัดป้องการโจมตีและเปิดช่องสวนกลับ"
    ],
    [
     "Cross Strike",
     "A",
     "ฟันไขว้สร้างความเสียหายสูง"
    ],
    [
     "Finishing Move",
     "A",
     "โจมตีปิดคอมโบ"
    ],
    [
     "Perfect Timing",
     "P",
     "Parry สำเร็จลด Cooldown"
    ],
    [
     "Blade Precision",
     "P",
     "เพิ่ม Critical Rate"
    ],
    [
     "Death Waltz",
     "U",
     "คอมโบโจมตีอย่างรวดเร็ว"
    ],
    [
     "Final Duel",
     "U",
     "ท้าดวลเป้าหมาย เพิ่มพลังโจมตีในการต่อสู้ระยะประชิด"
    ]
   ]
  },
  "elemental": {
   "id": "elemental",
   "en": "Elemental",
   "th": "จอมเวทธาตุ",
   "roles": "Magic DPS · AoE · Elemental",
   "desc": "ควบคุมธาตุไฟ น้ำแข็ง และสายฟ้า มีความสามารถโจมตีเป็นวงกว้าง",
   "skills": [
    [
     "Elemental Knowledge",
     "P",
     "เพิ่ม Magic ATK"
    ],
    [
     "Fireball",
     "A",
     "ยิงลูกไฟ 200% MATK"
    ],
    [
     "Ice Lance",
     "A",
     "ยิงหอกน้ำแข็งและลดความเร็ว"
    ],
    [
     "Lightning Bolt",
     "A",
     "สายฟ้าฟาดเป้าหมาย 220% MATK"
    ],
    [
     "Flame Wall",
     "A",
     "สร้างกำแพงไฟสร้างความเสียหายต่อเนื่อง"
    ],
    [
     "Blizzard",
     "A",
     "เรียกพายุหิมะโจมตีพื้นที่"
    ],
    [
     "Elemental Mastery",
     "P",
     "เพิ่มความเสียหายธาตุ"
    ],
    [
     "Mana Control",
     "P",
     "ลดการใช้ Mana"
    ],
    [
     "Elemental Cataclysm",
     "U",
     "ระเบิดพลังไฟ น้ำแข็ง และสายฟ้าพร้อมกัน"
    ],
    [
     "Meteor Apocalypse",
     "U",
     "เรียกอุกกาบาตตกลงพื้นที่ขนาดใหญ่"
    ]
   ]
  },
  "necromancer": {
   "id": "necromancer",
   "en": "Necromancer",
   "th": "จอมเวทแห่งความตาย",
   "roles": "Summoner · DoT · Control",
   "desc": "ใช้พลังแห่งความตาย เรียก Undead และควบคุมวิญญาณ",
   "skills": [
    [
     "Death Knowledge",
     "P",
     "เพิ่มความเสียหายเวทมืด"
    ],
    [
     "Soul Drain",
     "A",
     "ดูดพลังชีวิตจากศัตรู"
    ],
    [
     "Raise Skeleton",
     "A",
     "เรียก Skeleton Warrior"
    ],
    [
     "Bone Spear",
     "A",
     "ยิงหอกกระดูกทะลุศัตรู"
    ],
    [
     "Curse of Death",
     "A",
     "สาปเป้าหมายให้รับความเสียหายเพิ่ม"
    ],
    [
     "Corpse Explosion",
     "A",
     "ระเบิดศพสร้างความเสียหายรอบตัว"
    ],
    [
     "Undead Mastery",
     "P",
     "เพิ่มพลังโจมตีและ HP ของ Summon"
    ],
    [
     "Soul Collector",
     "P",
     "สะสม Soul จากศัตรูที่ตาย"
    ],
    [
     "Army of the Dead",
     "U",
     "เรียกกองทัพ Undead ออกมาช่วยต่อสู้"
    ],
    [
     "Lich King",
     "U",
     "แปลงร่างเป็น Lich เพิ่มพลังเวทและควบคุมวิญญาณ"
    ]
   ]
  },
  "arcane": {
   "id": "arcane",
   "en": "Arcane",
   "th": "จอมเวทอาคม",
   "roles": "Magic DPS · Burst · Space Control",
   "desc": "เน้นเวทมิติ อาคมโบราณ การบิดเบือนเวลาและพื้นที่",
   "skills": [
    [
     "Arcane Knowledge",
     "P",
     "เพิ่ม MATK และ Mana"
    ],
    [
     "Arcane Missile",
     "A",
     "ยิงกระสุนเวทติดตามเป้าหมาย"
    ],
    [
     "Blink",
     "A",
     "เคลื่อนย้ายระยะสั้นทันที"
    ],
    [
     "Mana Burst",
     "A",
     "ระเบิดพลังเวทเป็นวงกลม"
    ],
    [
     "Gravity Field",
     "A",
     "สร้างแรงโน้มถ่วงดึงศัตรูเข้าหาจุดศูนย์กลาง"
    ],
    [
     "Time Distortion",
     "A",
     "ลดความเร็วศัตรูในพื้นที่"
    ],
    [
     "Dimensional Mastery",
     "P",
     "ลด Cooldown เวทมิติ"
    ],
    [
     "Mana Resonance",
     "P",
     "เพิ่มประสิทธิภาพเมื่อ Mana สูง"
    ],
    [
     "Black Hole",
     "U",
     "สร้างหลุมดำดูดศัตรูและสร้างความเสียหาย"
    ],
    [
     "Chrono Apocalypse",
     "U",
     "บิดเบือนเวลา ทำให้ศัตรูในพื้นที่เคลื่อนที่ช้าลงอย่างรุนแรง"
    ]
   ]
  },
  "holy": {
   "id": "holy",
   "en": "Holy",
   "th": "นักบุญผู้ศรัทธา",
   "roles": "Healer · Holy DPS · Protection",
   "desc": "ใช้พลังศักดิ์สิทธิ์ ฟื้นฟูพลังชีวิตและกำจัดสิ่งชั่วร้าย",
   "skills": [
    [
     "Holy Knowledge",
     "P",
     "เพิ่ม Healing Power"
    ],
    [
     "Holy Light",
     "A",
     "ฟื้นฟู HP เป้าหมาย"
    ],
    [
     "Smite",
     "A",
     "โจมตีด้วยแสงศักดิ์สิทธิ์"
    ],
    [
     "Purify",
     "A",
     "ลบล้างสถานะผิดปกติ"
    ],
    [
     "Sacred Shield",
     "A",
     "สร้างโล่ป้องกัน"
    ],
    [
     "Holy Nova",
     "A",
     "ปล่อยคลื่นแสงฟื้นฟูเพื่อนและโจมตี Undead"
    ],
    [
     "Divine Grace",
     "P",
     "เพิ่มประสิทธิภาพการรักษา"
    ],
    [
     "Faith Protection",
     "P",
     "เพิ่มต้านทาน Dark Damage"
    ],
    [
     "Divine Judgment",
     "U",
     "เรียกแสงศักดิ์สิทธิ์โจมตีศัตรูและฟื้นฟูเพื่อน"
    ],
    [
     "Resurrection",
     "U",
     "ชุบชีวิตสมาชิกปาร์ตี้ที่ล้มลงตามเงื่อนไข"
    ]
   ]
  },
  "darkpriest": {
   "id": "darkpriest",
   "en": "Dark Priest",
   "th": "นักบวชแห่งความมืด",
   "roles": "Dark DPS · Curse · Debuff",
   "desc": "ใช้พลังต้องห้าม คำสาป และเวทมนตร์ดูดกลืนชีวิต",
   "skills": [
    [
     "Dark Faith",
     "P",
     "เพิ่ม Dark MATK"
    ],
    [
     "Shadow Bolt",
     "A",
     "ยิงพลังงานมืด"
    ],
    [
     "Soul Curse",
     "A",
     "สาปเป้าหมาย ลด ATK"
    ],
    [
     "Life Siphon",
     "A",
     "ดูด HP จากศัตรู"
    ],
    [
     "Fear",
     "A",
     "ทำให้ศัตรูหวาดกลัวและหนี"
    ],
    [
     "Dark Ritual",
     "A",
     "ใช้ HP เพื่อเพิ่มพลังเวท"
    ],
    [
     "Curse Mastery",
     "P",
     "เพิ่มระยะเวลา Debuff"
    ],
    [
     "Soul Corruption",
     "P",
     "ศัตรูที่ถูกสาปรับความเสียหายเพิ่ม"
    ],
    [
     "Abyssal Wrath",
     "U",
     "ปล่อยพลังแห่ง Abyss โจมตีศัตรูในพื้นที่"
    ],
    [
     "Soul Devourer",
     "U",
     "ดูดกลืนวิญญาณของศัตรูเพื่อสร้างความเสียหายและฟื้นฟูตนเอง"
    ]
   ]
  },
  "support": {
   "id": "support",
   "en": "Support",
   "th": "ผู้สนับสนุน",
   "roles": "Support · Buff · Team Utility",
   "desc": "เน้นเพิ่มความสามารถให้ปาร์ตี้ ลดความเสียหาย และควบคุมสถานการณ์",
   "skills": [
    [
     "Support Training",
     "P",
     "เพิ่มระยะเวลาของ Buff"
    ],
    [
     "Blessing",
     "A",
     "เพิ่ม ATK ให้สมาชิก"
    ],
    [
     "Protection Aura",
     "A",
     "ลดความเสียหายที่สมาชิกได้รับ"
    ],
    [
     "Mana Gift",
     "A",
     "ฟื้นฟู Mana ให้สมาชิก"
    ],
    [
     "Speed Blessing",
     "A",
     "เพิ่ม Movement Speed"
    ],
    [
     "Cleanse Wave",
     "A",
     "ลบล้าง Debuff ให้สมาชิกในพื้นที่"
    ],
    [
     "Teamwork",
     "P",
     "เพิ่มประสิทธิภาพ Buff เมื่ออยู่ในปาร์ตี้"
    ],
    [
     "Guardian Spirit",
     "P",
     "เพิ่ม DEF ให้สมาชิกใกล้เคียง"
    ],
    [
     "Angel's Sanctuary",
     "U",
     "สร้างพื้นที่ฟื้นฟู HP และป้องกันความเสียหาย"
    ],
    [
     "Divine Orchestra",
     "U",
     "เพิ่ม ATK, DEF, Speed และฟื้นฟูสมาชิกทั้งปาร์ตี้"
    ]
   ]
  }
 }
};
// core = รหัสอาชีพที่ระบบต่อสู้เดิมใช้อยู่ (สกิล/อาวุธ/สเตตัส) · p.cls เก็บค่า core เพื่อให้เซฟเก่าและเซิร์ฟเวอร์ใช้ต่อได้
const MAIN_OF_CORE = {}; for (const m of CLASS_UI.MAIN) MAIN_OF_CORE[m.core] = m;
const SUB_PARENT = {}; for (const m of CLASS_UI.MAIN) for (const s of m.subs) SUB_PARENT[s] = m.id;
function clsLabel(p) { const c = CLASSES[p.cls] ? CLASSES[p.cls].name : ''; const s = p.sub && CLASS_UI.SUB[p.sub]; return s ? c + ' · ' + s.en : c; }
