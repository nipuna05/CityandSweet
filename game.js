'use strict';
/* =====================  City & Sweet  – game.js  ===================== */
const $ = s => document.querySelector(s);
const W = 800, H = 500;
const cv = $('#cv'), ctx = cv.getContext('2d');
const SAVE_KEY = 'cityandsweet.v1';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.floor(n).toLocaleString();

/* ---------------------------  DATA  --------------------------- */
const ITEMS = [
  { id: 'orange', name: 'Fresh Orange Juice',   e: '🥤', m: 'juicer', cat: 'juice', lvl: 1,  price: 8,  time: 4,  xp: 2 },
  { id: 'apple',  name: 'Apple Juice',          e: '🧃', m: 'juicer', cat: 'juice', lvl: 1,  price: 10, time: 5,  xp: 3 },
  { id: 'vanilla',name: 'Vanilla Cupcake',      e: '🧁', m: 'oven',   cat: 'cake',  lvl: 2,  price: 15, time: 7,  xp: 4 },
  { id: 'salad',  name: 'Fruit Salad',          e: '🥗', m: 'juicer', cat: 'juice', lvl: 3,  price: 18, time: 6,  xp: 5 },
  { id: 'choco',  name: 'Chocolate Cake',       e: '🍫', m: 'oven',   cat: 'cake',  lvl: 4,  price: 26, time: 9,  xp: 7 },
  { id: 'mixed',  name: 'Tropical Fruit Juice', e: '🍹', m: 'juicer', cat: 'juice', lvl: 5,  price: 30, time: 8,  xp: 8 },
  { id: 'berry',  name: 'Berry Cake',           e: '🍰', m: 'oven',   cat: 'cake',  lvl: 6,  price: 40, time: 11, xp: 11 },
  { id: 'saladic',name: 'Fruit Salad + Ice Cream', e: '🥣', m: 'juicer', cat: 'juice', lvl: 7, price: 46, time: 10, xp: 13 },
  { id: 'donut',  name: 'Sugar Donut',          e: '🍩', m: 'candy',  cat: 'sweet', lvl: 8,  price: 30, time: 6,  xp: 9 },
  { id: 'candy',  name: 'Rainbow Candy',        e: '🍬', m: 'candy',  cat: 'sweet', lvl: 9,  price: 38, time: 7,  xp: 11 },
  { id: 'sundae', name: 'Ice Cream Sundae',     e: '🍨', m: 'candy',  cat: 'sweet', lvl: 11, price: 55, time: 9,  xp: 15 },
  { id: 'split',  name: 'Banana Split',         e: '🍧', m: 'candy',  cat: 'sweet', lvl: 13, price: 72, time: 11, xp: 20 },
  { id: 'lemon',  name: 'Sparkling Lemonade',   e: '🍋', m: 'juicer', cat: 'juice', lvl: 2,  price: 12, time: 4,  xp: 3 },
  { id: 'smoothie', name: 'Berry Smoothie',     e: '🥤', m: 'juicer', cat: 'juice', lvl: 9,  price: 52, time: 9,  xp: 12 },
  { id: 'cheese', name: 'Strawberry Cheesecake',e: '🍰', m: 'oven',   cat: 'cake',  lvl: 8,  price: 48, time: 10, xp: 12 },
  { id: 'waffle', name: 'Waffle & Syrup',       e: '🧇', m: 'oven',   cat: 'cake',  lvl: 10, price: 54, time: 9,  xp: 14 },
  { id: 'macaron',name: 'Macarons',             e: '🍪', m: 'oven',   cat: 'cake',  lvl: 12, price: 66, time: 8,  xp: 17 },
  { id: 'shake',  name: 'Milkshake',            e: '🥛', m: 'candy',  cat: 'sweet', lvl: 10, price: 50, time: 8,  xp: 13 },
  { id: 'espresso', name: 'Espresso',           e: '☕', m: 'coffee', cat: 'coffee', lvl: 10, price: 34, time: 5,  xp: 10 },
  { id: 'iced',   name: 'Iced Coffee',          e: '🧋', m: 'coffee', cat: 'coffee', lvl: 11, price: 42, time: 6,  xp: 12 },
  { id: 'cappu',  name: 'Cappuccino',           e: '☕', m: 'coffee', cat: 'coffee', lvl: 12, price: 52, time: 8,  xp: 14 },
  { id: 'mocha',  name: 'Choco Mocha',          e: '☕', m: 'coffee', cat: 'coffee', lvl: 14, price: 64, time: 9,  xp: 17 },
  // ---- local specialties: sold only in the shop of that city (and they sell ~1.8x as often as the standard menu) ----
  { id: 'coco',    city: 'berry', name: 'Coconut Water',        e: '🥥', m: 'juicer', cat: 'juice',  lvl: 3,  price: 24, time: 5,  xp: 5 },
  { id: 'tart',    city: 'berry', name: 'Pineapple Tart',       e: '🥧', m: 'oven',   cat: 'cake',   lvl: 4,  price: 34, time: 9,  xp: 8 },
  { id: 'lolly',   city: 'berry', name: 'Rainbow Ice Lolly',    e: '🍦', m: 'candy',  cat: 'sweet',  lvl: 8,  price: 36, time: 6,  xp: 9 },
  { id: 'cocof',   city: 'berry', name: 'Coconut Latte',        e: '☕', m: 'coffee', cat: 'coffee', lvl: 10, price: 48, time: 7,  xp: 11 },
  { id: 'ramune',  city: 'tokyo', name: 'Ramune Soda',          e: '🍾', m: 'juicer', cat: 'juice',  lvl: 3,  price: 22, time: 4,  xp: 4 },
  { id: 'taiyaki', city: 'tokyo', name: 'Taiyaki',              e: '🐟', m: 'oven',   cat: 'cake',   lvl: 4,  price: 36, time: 8,  xp: 8 },
  { id: 'dango',   city: 'tokyo', name: 'Hanami Dango',         e: '🍡', m: 'candy',  cat: 'sweet',  lvl: 8,  price: 40, time: 7,  xp: 10 },
  { id: 'matcha',  city: 'tokyo', name: 'Matcha Latte',         e: '🍵', m: 'coffee', cat: 'coffee', lvl: 10, price: 50, time: 6,  xp: 11 },
  { id: 'citron',  city: 'paris', name: 'Citron Pressé',        e: '🍋', m: 'juicer', cat: 'juice',  lvl: 3,  price: 24, time: 5,  xp: 5 },
  { id: 'croissant',city: 'paris', name: 'Butter Croissant',    e: '🥐', m: 'oven',   cat: 'cake',   lvl: 3,  price: 30, time: 7,  xp: 7 },
  { id: 'crepe',   city: 'paris', name: 'Crêpe Suzette',        e: '🥞', m: 'candy',  cat: 'sweet',  lvl: 8,  price: 46, time: 8,  xp: 11 },
  { id: 'aulait',  city: 'paris', name: 'Café au Lait',         e: '☕', m: 'coffee', cat: 'coffee', lvl: 10, price: 48, time: 7,  xp: 11 },
  { id: 'icedtea', city: 'ny',    name: 'Peach Iced Tea',       e: '🧋', m: 'juicer', cat: 'juice',  lvl: 3,  price: 22, time: 4,  xp: 4 },
  { id: 'pretzel', city: 'ny',    name: 'Soft Pretzel',         e: '🥨', m: 'oven',   cat: 'cake',   lvl: 4,  price: 28, time: 7,  xp: 7 },
  { id: 'cookie',  city: 'ny',    name: 'Giant Cookie',         e: '🍪', m: 'candy',  cat: 'sweet',  lvl: 8,  price: 38, time: 6,  xp: 9 },
  { id: 'drip',    city: 'ny',    name: 'Drip Coffee',          e: '☕', m: 'coffee', cat: 'coffee', lvl: 10, price: 36, time: 4,  xp: 7 },
  { id: 'elder',   city: 'london', name: 'Elderflower Fizz',    e: '🍹', m: 'juicer', cat: 'juice',  lvl: 3,  price: 26, time: 5,  xp: 5 },
  { id: 'scone',   city: 'london', name: 'Scones, Jam & Cream', e: '🧁', m: 'oven',   cat: 'cake',   lvl: 4,  price: 38, time: 8,  xp: 8 },
  { id: 'toffee',  city: 'london', name: 'Sticky Toffee Pudding',e: '🍮', m: 'candy',  cat: 'sweet',  lvl: 8,  price: 44, time: 8,  xp: 10 },
  { id: 'earl',    city: 'london', name: 'Earl Grey Latte',     e: '🫖', m: 'coffee', cat: 'coffee', lvl: 10, price: 52, time: 6,  xp: 11 },
  { id: 'rosep',   city: 'dubai', name: 'Rose Pomegranate Juice',e: '🍷', m: 'juicer', cat: 'juice',  lvl: 3,  price: 30, time: 5,  xp: 6 },
  { id: 'baklava', city: 'dubai', name: 'Pistachio Baklava',   e: '🥮', m: 'oven',   cat: 'cake',   lvl: 4,  price: 44, time: 8,  xp: 9 },
  { id: 'dates',   city: 'dubai', name: 'Saffron Date Truffles',e: '🌰', m: 'candy',  cat: 'sweet',  lvl: 8,  price: 52, time: 7,  xp: 11 },
  { id: 'arabic',  city: 'dubai', name: 'Gold Arabic Coffee',  e: '☕', m: 'coffee', cat: 'coffee', lvl: 10, price: 60, time: 6,  xp: 12 },
];
// ---- late-game menu (levels 16-34): more dishes for the old machines, and the level-30 Chocolatier
ITEMS.push(
  { id: 'detox',    name: 'Green Detox Juice',     e: '🥒', m: 'juicer', cat: 'juice',  lvl: 16, price: 62,  time: 8,  xp: 18 },
  { id: 'tiramisu', name: 'Tiramisu',              e: '🍰', m: 'oven',   cat: 'cake',   lvl: 17, price: 78,  time: 10, xp: 21 },
  { id: 'gelato',   name: 'Gelato Trio',           e: '🍨', m: 'candy',  cat: 'sweet',  lvl: 18, price: 84,  time: 10, xp: 22 },
  { id: 'affogato', name: 'Affogato',              e: '☕', m: 'coffee', cat: 'coffee', lvl: 19, price: 80,  time: 7,  xp: 20 },
  { id: 'brulee',   name: 'Crème Brûlée',          e: '🍮', m: 'oven',   cat: 'cake',   lvl: 20, price: 88,  time: 11, xp: 24 },
  { id: 'bubble',   name: 'Mango Bubble Tea',      e: '🧋', m: 'juicer', cat: 'juice',  lvl: 22, price: 72,  time: 8,  xp: 20 },
  { id: 'macchi',   name: 'Caramel Macchiato',     e: '☕', m: 'coffee', cat: 'coffee', lvl: 22, price: 90,  time: 8,  xp: 23 },
  { id: 'velvet',   name: 'Red Velvet Cake',       e: '🍰', m: 'oven',   cat: 'cake',   lvl: 24, price: 104, time: 12, xp: 28 },
  { id: 'parfait',  name: 'Rainbow Parfait',       e: '🍨', m: 'candy',  cat: 'sweet',  lvl: 25, price: 108, time: 11, xp: 29 },
  { id: 'churro',   name: 'Churros & Choc Dip',    e: '🥖', m: 'oven',   cat: 'cake',   lvl: 27, price: 94,  time: 9,  xp: 26 },
  { id: 'hotchoc',  name: 'Hot Chocolate',         e: '☕', m: 'choco',  cat: 'sweet',  lvl: 30, price: 96,  time: 7,  xp: 30 },
  { id: 'truffle',  name: 'Truffle Box',           e: '🍫', m: 'choco',  cat: 'sweet',  lvl: 30, price: 124, time: 9,  xp: 36 },
  { id: 'fondue',   name: 'Chocolate Fondue',      e: '🍓', m: 'choco',  cat: 'sweet',  lvl: 31, price: 146, time: 11, xp: 42 },
  { id: 'lava',     name: 'Molten Lava Cake',      e: '🍫', m: 'choco',  cat: 'sweet',  lvl: 33, price: 168, time: 12, xp: 48 },
  { id: 'bonbon',   name: 'Golden Bonbons',        e: '🎁', m: 'choco',  cat: 'sweet',  lvl: 35, price: 196, time: 10, xp: 55 },
);
const CITY_MENU = id => ITEMS.filter(i => i.city === id);
/* What people feel like at different times of day: [breakfast 6-11, lunch/afternoon 11-16, evening 16-22] */
const TOD = {
  orange: [3, 3, 1], apple: [3, 2, 1], vanilla: [2, 2, 2], salad: [3, 3, 1], choco: [1, 2, 3], mixed: [2, 3, 2], berry: [1, 2, 3], saladic: [2, 2, 2],
  donut: [3, 2, 2], candy: [1, 2, 3], sundae: [0.5, 3, 3], split: [0.5, 2, 3], espresso: [4, 2, 1], iced: [1, 4, 2], cappu: [4, 2, 2], mocha: [2, 2, 4],
  lemon: [2, 4, 2], smoothie: [4, 3, 1], cheese: [1, 2, 4], waffle: [4, 3, 2], macaron: [2, 3, 4], shake: [1, 4, 3],
  coco: [2, 4, 2], tart: [2, 3, 3], lolly: [1, 4, 3], cocof: [4, 2, 2], ramune: [2, 4, 3], taiyaki: [2, 3, 3], dango: [1, 3, 4], matcha: [4, 2, 2],
  citron: [3, 4, 2], croissant: [4, 3, 1], crepe: [2, 3, 4], aulait: [4, 2, 2], icedtea: [2, 4, 3], pretzel: [3, 3, 2], cookie: [2, 3, 4], drip: [4, 3, 2],
  elder: [2, 4, 3], scone: [3, 4, 2], toffee: [1, 2, 4], earl: [4, 3, 2], rosep: [2, 4, 3], baklava: [2, 3, 4], dates: [1, 3, 4], arabic: [4, 2, 3],
};
Object.assign(TOD, {
  detox: [4, 3, 1], tiramisu: [1, 3, 4], gelato: [1, 4, 3], affogato: [2, 3, 4], brulee: [1, 2, 4], bubble: [1, 4, 3], macchi: [4, 3, 2], velvet: [1, 3, 4], parfait: [1, 4, 3], churro: [2, 3, 3],
  hotchoc: [4, 2, 4], truffle: [1, 3, 4], fondue: [0.5, 3, 4], lava: [0.5, 3, 4], bonbon: [1, 3, 4],
});
const PERIODS = [{ n: 'Breakfast', t: 'BREAKFAST', e: '🌅' }, { n: 'Lunch & afternoon', t: 'LUNCH', e: '☀️' }, { n: 'Evening treats', t: 'EVENING', e: '🌇' }];
const CLOCK_SPEED = 1.8;                                  // game minutes per real second (was 2.4): a full day now lasts about 10 real minutes
const OPEN_H = 6, CLOSE_H = 22, TAKE_CLOSE_H = 24;      // the dining room closes at 22:00; the take-away counter AND the drive-in stay open until midnight
const MACH = {
  juicer: { name: 'Juice & Fruit Bar', e: '🧃', unlock: 1, cost: 0,   x: 40 },
  oven:   { name: 'Oven',        e: '♨️', unlock: 2, cost: 150, x: 136 },
  candy:  { name: 'Dessert Maker', e: '🍨', unlock: 8, cost: 900, x: 232 },
  coffee: { name: 'Coffee Bar',  e: '☕', unlock: 10, cost: 1800, x: 328 },
  choco:  { name: 'Chocolatier', e: '🍫', unlock: 30, cost: 9000, x: 480 },
};
const TIERS = [
  { name: 'Tiny Stall',   cost: 0,     lvl: 1,  tables: 3,  price: 1.00, rate: 1.0,  pat: 1.0,  staff: 3,  wall: '#ffd8e4', sign: '🎪' },
  { name: 'Cozy Shop',    cost: 400,   lvl: 3,  tables: 4,  price: 1.10, rate: 1.15, pat: 1.1,  staff: 5,  wall: '#ffe3c2', sign: '🏠' },
  { name: 'Sweet Café',   cost: 2000,  lvl: 6,  tables: 6,  price: 1.22, rate: 1.3,  pat: 1.2,  staff: 7,  wall: '#d3f0d0', sign: '☕' },
  { name: 'Grand Bistro', cost: 9000,  lvl: 10, tables: 9, price: 1.38, rate: 1.5,  pat: 1.3,  staff: 9,  wall: '#d0e4ff', sign: '🏛️' },
  { name: 'Palace Parlor',cost: 40000, lvl: 15, tables: 12, price: 1.60, rate: 1.75, pat: 1.45, staff: 12, wall: '#e8d4ff', sign: '🏰' },
  { name: 'Royal Palace', cost: 250000, lvl: 30, tables: 12, price: 1.90, rate: 2.2, pat: 1.7, staff: 16, wall: '#f6e7b8', sign: '👑', royal: true },
];
const ROLES = {
  waiter:  { name: 'Waiter',  e: '🤵', hire: 80,  wage: 6,  desc: 'Takes orders & serves food (upgrade the tray to handle several at once) · tidies tables until you hire a cleaner' },
  chef:    { name: 'Chef',    e: '👨‍🍳', hire: 200, wage: 10, desc: 'Machines work faster (+12%/lvl)' },
  cashier: { name: 'Cashier', e: '💁', hire: 150, wage: 8,  desc: 'Takes take-away orders at the counter (also hands them over if there is no packer) · +5%/lvl tips' },
  cleaner: { name: 'Cleaner', e: '🧹', hire: 140, wage: 7,  desc: 'Collects dirty dishes from every table and dumps them in the bin – waiters then only take orders & serve food' },
  packer:  { name: 'Packer',  e: '🛍️', hire: 120, wage: 7,  desc: 'Checks & packs take-away orders and hands them over fast · +6%/lvl take-away pay' },
};
const TRAITS = {
  fast:      { name: 'Quick feet', d: '+15% speed' },
  friendly:  { name: 'Friendly',   d: '+3% tips' },
  efficient: { name: 'Thrifty',    d: '-15% wage' },
  none:      { name: 'Steady',     d: '' },
};
const NAMES_F = ['Mia', 'Sara', 'Aiko', 'Priya', 'Zoe', 'Luna', 'Hana', 'Chloe', 'Maya', 'Nadia', 'Sanduni', 'Emma', 'Olivia', 'Sofia', 'Amara', 'Yuki', 'Mei', 'Lina', 'Fatima', 'Isla', 'Nethmi', 'Kavya', 'Anya', 'Elena', 'Rosa', 'Tara', 'Dina', 'Ivy', 'Nora', 'Sakura', 'Thilini', 'Hiruni', 'Leila', 'Jade', 'Ruby', 'Camila', 'Ayesha', 'Freya', 'Bella', 'Kiara'];
const NAMES_M = ['Kasun', 'Nimal', 'Ken', 'Leo', 'Omar', 'Ravi', 'Tom', 'Ben', 'Dilan', 'Kamal', 'Jack', 'Liam', 'Noah', 'Ethan', 'Hiro', 'Kenji', 'Arjun', 'Sunil', 'Mateo', 'Luca', 'Ali', 'Yusuf', 'Chamara', 'Isuru', 'Rohan', 'Dev', 'Marco', 'Felix', 'Oscar', 'Sam', 'Theo', 'Pablo', 'Amir', 'Kai', 'Nuwan', 'Tharindu', 'Ryan', 'Hugo', 'Zain', 'Max'];
const usedNames = () => new Set([...S.staff.map(x => x.name), ...(R.cands || []).map(c => c.name)]);
function freshName(g) {                                   // a name nobody on the team or in the candidate list has yet
  const all = g === 'f' ? NAMES_F : NAMES_M, used = usedNames(), free = all.filter(n => !used.has(n));
  return pick(free.length ? free : all.map(n => n + ' ' + pick(['A.', 'B.', 'C.', 'D.', 'K.', 'M.', 'S.', 'T.'])));
}
const isFemale = s => s.g ? s.g === 'f' : NAMES_F.includes(s.name);       // works for staff and candidates
const ROLE_EMO = { waiter: ['🤵‍♂️', '🤵‍♀️'], chef: ['👨‍🍳', '👩‍🍳'], cashier: ['💁‍♂️', '💁‍♀️'], packer: ['🧑', '👩'], cleaner: ['🧑', '👩'] };
const roleEmoji = s => ROLE_EMO[s.role][isFemale(s) ? 1 : 0];
const roleName = s => s.role === 'waiter' ? (isFemale(s) ? 'Waitress' : 'Waiter') : ROLES[s.role].name;
const BUILD = {
  farm:    { name: 'Fruit Farm',       e: '🌾', cost: 800,  inc: 0.8, lvl: 5,  perk: 'juice', pv: 0.04, d: 'Juice prices +4%/lvl' },
  bakery:  { name: 'Bakery Factory',   e: '🏭', cost: 1200, inc: 1.2, lvl: 5,  perk: 'cake',  pv: 0.04, d: 'Cake prices +4%/lvl' },
  candyf:  { name: 'Candy Factory',    e: '🍬', cost: 2200, inc: 2.0, lvl: 8,  perk: 'sweet', pv: 0.04, d: 'Sweet prices +4%/lvl' },
  resto:   { name: 'Family Restaurant',e: '🍽️', cost: 3000, inc: 3.0, lvl: 7,  perk: 'crowd', pv: 0.03, d: 'More customers +3%/lvl' },
  icecafe: { name: 'Ice-cream Parlor', e: '🍦', cost: 2500, inc: 2.4, lvl: 9,  perk: 'sweet', pv: 0.02, d: 'Sweet prices +2%/lvl' },
  recycle: { name: 'Recycling Plant',  e: '♻️', cost: 1800, inc: 1.0, lvl: 6,  perk: 'fert',  pv: 0.15, d: 'Fertilizer price +15%/lvl' },
};
/* Buildings make goods + cash that you COLLECT by hand. Goods go to the shop pantry and make matching orders cook faster and sell for more. */
const GOODS = {
  fruit:  { name: 'Fresh fruit',      e: '🍎', for: i => i.cat === 'juice',                          d: 'juice & fruit-salad orders' },
  dough:  { name: 'Fresh dough',      e: '🥐', for: i => i.cat === 'cake',                           d: 'cake & cupcake orders' },
  sugar:  { name: 'Sweet mix',        e: '🍭', for: i => i.cat === 'sweet' && !['sundae', 'split', 'shake'].includes(i.id), d: 'donut & candy orders' },
  cream:  { name: 'Ice-cream mix',    e: '🍦', for: i => ['sundae', 'split', 'saladic', 'shake'].includes(i.id), d: 'sundae, split, milkshake & salad + ice cream' },
  special:{ name: "Chef's specials",  e: '🍲', for: i => true,                                        d: 'any order (used when no matching goods)' },
};
const MAKES = { farm: 'fruit', bakery: 'dough', candyf: 'sugar', icecafe: 'cream', resto: 'special', recycle: 'fert' };
const PANTRY_CAP = 40, FRESH_SPEED = 1.5, FRESH_PRICE = 1.12;
const plotRate = p => BUILD[p.b].inc * (1 + 0.6 * (p.lvl - 1));            // cash per second
const plotMake = p => 0.05 * (1 + 0.6 * (p.lvl - 1));                       // goods per second (1 per 20 s at L1)
const plotCashCap = p => plotRate(p) * 600, plotStockCap = p => 10 + 6 * (p.lvl - 1);
function accrue(p, secs) {
  if (!p.b) return;
  p.cash = Math.min(plotCashCap(p), (p.cash || 0) + plotRate(p) * secs);
  p.stock = Math.min(plotStockCap(p), (p.stock || 0) + plotMake(p) * secs);
}
const goodFor = it => Object.keys(GOODS).find(k => k !== 'special' && GOODS[k].for(it) && (S.goods[k] || 0) >= 1) || ((S.goods.special || 0) >= 1 ? 'special' : null);
const readyCash = () => S.plots.reduce((a, p) => a + (p.b ? (p.cash || 0) : 0), 0);
const DECOR = [
  { id: 'flower',  name: 'Flower Bed', e: '🌷', cost: 60,    b: 0.5, max: 12 },
  { id: 'tree',    name: 'Tree',       e: '🌳', cost: 100,   b: 1,   max: 10 },
  { id: 'lamp',    name: 'Street Lamp',e: '🏮', cost: 120,   b: 1,   max: 8 },
  { id: 'bench',   name: 'Bench',      e: '🪑', cost: 150,   b: 1.5, max: 6 },
  { id: 'fountain',name: 'Fountain',   e: '⛲', cost: 700,   b: 5,   max: 3 },
  { id: 'statue',  name: 'Sweet Statue',e:'🗽', cost: 3000,  b: 12,  max: 1 },
];
const CITIES = [
  { id: 'home',   name: 'Sweetville',   country: 'Home City',  flag: '🏠', lvl: 1,  cost: 0,      inc: 0 },
  { id: 'berry',  name: 'Berry Bay',    country: 'Same island',flag: '🏖️', lvl: 10, cost: 15000,  inc: 8 },
  { id: 'tokyo',  name: 'Sakura Town',  country: 'Japan',      flag: '🇯🇵', lvl: 14, cost: 60000,  inc: 30 },
  { id: 'paris',  name: 'Paris Pâtisserie', country: 'France', flag: '🇫🇷', lvl: 18, cost: 200000, inc: 100 },
  { id: 'ny',     name: 'New York Bites',country: 'USA',       flag: '🇺🇸', lvl: 22, cost: 600000, inc: 280 },
  { id: 'london', name: 'London Tea Rooms', country: 'UK',       flag: '🇬🇧', lvl: 26, cost: 1500000, inc: 600 },
  { id: 'dubai',  name: 'Dubai Gold Café',  country: 'UAE',      flag: '🇦🇪', lvl: 30, cost: 4000000, inc: 1500 },
];

/* Every city has its own look and price level */
const CITY_THEME = {
  home:  { wall: null,      price: 1.0,  sign: null },
  berry: { wall: '#cdeffd', price: 1.12, sign: '🏖️' },
  tokyo: { wall: '#ffdbe9', price: 1.3,  sign: '⛩️' },
  paris: { wall: '#e8defa', price: 1.55, sign: '🗼' },
  ny:    { wall: '#e3e7ec', price: 1.9,  sign: '🗽' },
  london:{ wall: '#dfe6ee', price: 2.3,  sign: '🎡' },
  dubai: { wall: '#fbe9c6', price: 3.0,  sign: '🌴' },
};

/* ---------------------------  STATE  --------------------------- */
function freshState() {
  return {
    money: 120, xp: 0, level: 1, rating: 4.0, earned: 0, served: 0,
    tier: 1, tables: 2, lounge: [], terrace: 0,
    mach: { juicer: 1, oven: 0, candy: 0, coffee: 0, choco: 0 },
    clock: 6 * 60, day: 1, open: false, goods: {},
    staff: [{ id: 1, role: 'waiter', name: 'Mia', g: 'f', lvl: 1, trait: 'none', served: 0 }],
    nextId: 2,
    drive: { owned: false, on: true, throttle: 1, lvl: 1 },
    bin: { owned: false, lvl: 1, waste: 0, fert: 0, auto: true, sold: 0 },
    plots: Array.from({ length: 12 }, () => ({ own: false, b: null, lvl: 0 })),
    deco: {},
    cities: { home: 1 },
    at: 'home', shops: {},
    pace: 1, take: { on: true, mix: 0.2 }, t: Date.now(), goal: 0, mute: false, daily: { last: '', streak: 0 },
  };
}
let S = load();
S.mach = Object.assign({ juicer: 1, oven: 0, candy: 0, coffee: 0, choco: 0 }, S.mach); S.goods = S.goods || {}; if (typeof S.clock !== 'number' || S.clock < 360 || S.clock >= 1320) S.clock = 360; if (!S.day) S.day = 1; S.open = false;   // the player opens the shop each day
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { const o = Object.assign(freshState(), JSON.parse(raw)); o.lounge = o.lounge || []; o.terrace = o.terrace || 0; return o; }
  } catch (e) { /* ignore */ }
  return freshState();
}
function save() { S.t = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

/* runtime-only state */
const R = { dog: { x: 574, y: 386, state: 'sleep', t: 9, ph: 0, fc: -1, petCd: 0, happy: 0, follow: 0, name: 'Biscuit', after: 'sit' }, peds: [], pedT: 4, cat: { x: 34, y: 382, state: 'sleep', t: 6, ph: 0, fc: 1, petCd: 0, purr: 0, name: 'Mochi', after: 'sit' }, custs: [], cars: [], jobs: [], ready: [], fx: [], seats: [], spawnT: 3, carT: 8, payT: 60, binT: 0,
            cands: [], unpaid: 0, jid: 1, gid: 1, tables: [], dirty: [], pt: [], ui: { tab: 'shop', plot: null }, passiveAcc: 0,
            player: { x: 300, y: 150, tx: null, ty: null, carry: null, trash: 0, face: '🙋' } };
const QX = 30, QY = 325;
const DOOR = { x: 442, y: 400 };      // back door in the front wall, leads to the garden outside
const BIN = { x: 530, y: 456 };       // dustbin outside (eco corner)
const BOOTH = { x: 598, y: 452 };     // fertilizer boutique outside
const TK = { x: 604, y: 305 };   // take-away counter: customers stand at y = TK.y + slot * 30

/* ---------------------------  DERIVED  --------------------------- */
const tier = () => TIERS[S.tier - 1];
const cityNow = () => CITIES.find(c => c.id === S.at) || CITIES[0];
/* One shop = these keys. Money, level, xp, goals, city buildings and decorations are shared by all shops. */
const SHOP_KEYS = ['tier', 'tables', 'lounge', 'terrace', 'mach', 'clock', 'day', 'open', 'goods', 'staff', 'nextId', 'drive', 'bin', 'take', 'rating'];
const CITY_SETUP = {                                   // every branch opens with its own kit: machines and tables suit the local style
  berry: { tables: 3, mach: { juicer: 2, oven: 0, candy: 0, coffee: 0 }, motto: 'a juice-bar shack on the sand' },
  tokyo: { tables: 2, mach: { juicer: 1, oven: 1, candy: 0, coffee: 0 }, motto: 'a tiny taiyaki & tea house' },
  paris: { tables: 3, mach: { juicer: 1, oven: 2, candy: 0, coffee: 0 }, motto: 'a bakery-café with a big oven' },
  ny:    { tables: 3, mach: { juicer: 1, oven: 1, candy: 0, coffee: 0 }, motto: 'a quick diner with a grab-and-go counter' },
  london:{ tables: 4, mach: { juicer: 1, oven: 2, candy: 0, coffee: 1 }, motto: 'a cosy tea room with a big oven for scones' },
  dubai: { tables: 4, mach: { juicer: 2, oven: 1, candy: 1, coffee: 1 }, motto: 'a golden café with date sweets and Arabic coffee' },
};
function newShop(city) {
  const g = Math.random() < 0.5 ? 'f' : 'm', su = CITY_SETUP[city] || { tables: 2, mach: { juicer: 1, oven: 0, candy: 0, coffee: 0, choco: 0 } };
  return { tier: 1, tables: su.tables, lounge: [], terrace: 0, mach: Object.assign({ juicer: 0, oven: 0, candy: 0, coffee: 0, choco: 0 }, su.mach), clock: 6 * 60, day: 1, open: false, goods: {},
    staff: [{ id: 1, role: 'waiter', name: freshName(g), g, lvl: 1, trait: 'none', served: 0 }], nextId: 2,
    drive: { owned: false, on: true, throttle: 1, lvl: 1 }, bin: { owned: false, lvl: 1, waste: 0, fert: 0, auto: true, sold: 0 }, take: { on: true, mix: 0.2 }, rating: 4.0 };
}
function resetRuntime() {
  S.staff.forEach(s => { if (s.run) s.run = null; });
  Object.assign(R.cat, { x: 34, y: 382, state: 'sleep', t: 6, v: 0 }); Object.assign(R.dog, { x: 574, y: 386, state: 'sleep', t: 9, v: 0, follow: 0 }); R.peds = [];
  Object.assign(R, { custs: [], cars: [], jobs: [], ready: [], fx: [], seats: [], tables: [], dirty: [], pt: [], spawnT: 3, carT: 8, truck: null, truckCd: 0, unpaid: 0, jid: 1, gid: 1, binT: 0 });
  Object.assign(R.player, { x: 300, y: 150, tx: null, ty: null, carry: null, trash: 0 });
  rebuildSeats(); genCands();
}
function goTo(id, quiet) {                                        // walk out of this shop and into another one
  if (id === S.at || (id !== 'home' && !S.cities[id])) return;
  S.open = false;                                                 // leaving closes the shop (the clock keeps its time)
  S.staff.forEach(s => { if (s.run) s.run = null; });
  const snap = {}; SHOP_KEYS.forEach(k => { snap[k] = S[k]; }); S.shops[S.at] = snap;
  const nxt = S.shops[id] || newShop(id); S.at = id;
  SHOP_KEYS.forEach(k => { S[k] = nxt[k]; });
  S.mach = Object.assign({ juicer: 1, oven: 0, candy: 0, coffee: 0, choco: 0 }, S.mach); S.goods = S.goods || {}; S.lounge = S.lounge || []; S.terrace = S.terrace || 0;
  resetRuntime(); R.ui.plot = null;
  if (!quiet) { const c = cityNow(); toast(id === 'home' ? '🏠 Back in Sweetville' : `${c.flag} Welcome to your shop in ${c.name}! Prices here are ×${CITY_THEME[id].price}. Open it to start the day.${vaultOf(id) >= 1 ? ' 💰 There is $' + fmt(Math.round(vaultOf(id))) + ' in its till – press Collect in the Shop tab.' : ''}`, 'good'); }
  render(true); syncBtns();
}
const need = lv => 40 * lv + 10 * lv * lv;
function beauty() { return DECOR.reduce((a, d) => a + (S.deco[d.id] || 0) * d.b, 0); }
function perk(p) {
  let v = 1;
  S.plots.forEach(pl => { if (pl.b && BUILD[pl.b].perk === p) v += BUILD[pl.b].pv * pl.lvl; });
  return v;
}
const staffBy = r => S.staff.filter(s => s.role === r);
const chefMult = () => 1 + staffBy('chef').reduce((a, s) => a + 0.12 * s.lvl, 0);
const tipBonus = () => staffBy('cashier').reduce((a, s) => a + 0.05 * s.lvl, 0) + S.staff.filter(s => s.trait === 'friendly').length * 0.03;
const wage = s => Math.max(1, Math.round(ROLES[s.role].wage * (1 + 0.5 * (s.lvl - 1)) * (s.trait === 'efficient' ? 0.85 : 1)));
const upCost = s => Math.round(ROLES[s.role].hire * Math.pow(1.8, s.lvl));
const machSlots = l => 1 + Math.floor((l - 1) / 3);
const machSpeed = l => (1 + 0.25 * (l - 1)) * chefMult() * S.pace * (R.unpaid > 0 ? 0.7 : 1);
const machUpCost = (k, l) => Math.round((MACH[k].cost || 80) * Math.pow(1.8, l));
const inMenu = i => !i.city || i.city === S.at;                                  // standard menu everywhere + this city's own specialties
const unlockedItems = () => ITEMS.filter(i => inMenu(i) && S.level >= i.lvl && S.mach[i.m] > 0);
/* ---- clock: 1 game hour ≈ 25 s while open; the night is fast-forwarded ---- */
const hourNow = () => S.clock / 60;
const isOpen = () => !!S.open;
const takeLate = () => S.take.on || (S.drive.owned && S.drive.on);   // take-away counter and drive-in both keep serving until the shop closes
const dineOpen = () => isOpen() && hourNow() < CLOSE_H;                // dining room only
const driveOpen = () => isOpen() && (hourNow() < CLOSE_H || takeLate());   // drive-in keeps the take-away hours
const dayEndH = () => (takeLate() ? TAKE_CLOSE_H : CLOSE_H);
const periodNow = () => { const h = hourNow(); return h < 11 ? 0 : h < 16 ? 1 : 2; };
const fmtClock = () => { const m = Math.floor(S.clock) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const rushNow = () => { const h = hourNow(); return h >= 22 ? 0.9 : h < 7 ? 0.7 : h < 10 ? 1.2 : h < 12 ? 0.9 : h < 14.5 ? 1.45 : h < 17 ? 0.9 : h < 20 ? 1.35 : 0.8; };
const tod = it => (TOD[it.id] || [1, 1, 1])[periodNow()] * (it.city ? 1.8 : 1);          // local specialties are the crowd favourites
function pickItem(list) {                                   // weighted by what suits the time of day
  list = list || unlockedItems(); const tot = list.reduce((a, i) => a + tod(i), 0); let r = Math.random() * tot;
  for (const i of list) { r -= tod(i); if (r <= 0) return i; } return list[list.length - 1];
}
/* ---------- street life: passers-by on the footpath, and Mochi the shop cat ---------- */
function updatePeds(dt) {
  const h = hourNow(); R.pedT -= dt;
  if (R.pedT <= 0) {
    R.pedT = rnd(8, 18);
    if (R.peds.length < 3 && h >= 7 && h < 21.5) {
      const dir = Math.random() < 0.5 ? 1 : -1, r = Math.random(), kind = r < 0.15 ? 'jog' : r < 0.32 ? 'balloon' : r < 0.45 ? 'pair' : 'walk', y = (S.terrace ? 493 : 437) + Math.floor(rnd(0, 2)) * 5;
      const mk = (off) => ({ x: (dir > 0 ? -20 : 676) - dir * off, y, dir, kind, spd: kind === 'jog' ? rnd(62, 78) : rnd(24, 38), look: randomLook() });
      R.peds.push(mk(0)); if (kind === 'pair') R.peds.push(Object.assign(mk(20), { y: y + 1, kind: 'walk' }));
    }
  }
  R.peds.forEach(p => { p.x += p.dir * p.spd * dt; }); R.peds = R.peds.filter(p => p.x > -50 && p.x < 710);
}
function updateCat(dt) {
  const c = R.cat; c.t -= dt; c.petCd = Math.max(0, c.petCd - dt); c.purr = Math.max(0, c.purr - dt);
  if (c.state === 'walk') {
    if (moveToward(c, c.tx, c.ty, 40, dt)) { c.state = c.after; c.t = c.after === 'sleep' ? rnd(14, 30) : rnd(5, 10); c.v = 0; }
  } else if (c.t <= 0) {
    const r = Math.random();
    if (c.state === 'sit' && r < 0.3) { c.state = 'groom'; c.t = rnd(3, 5); }
    else {
      const bed = Math.random() < 0.4, a = pick(AISLES);
      c.tx = bed ? 34 : a[0] + rnd(-14, 14); c.ty = bed ? 382 : a[1] + rnd(-6, 6); c.after = bed ? 'sleep' : 'sit'; c.state = 'walk';
    }
  }
}
function updateDog(dt) {
  const d = R.dog, P = R.player; d.t -= dt; d.petCd = Math.max(0, d.petCd - dt); d.happy = Math.max(0, d.happy - dt);
  if (d.follow > 0) {                                                             // trots after you for a while after being petted
    d.follow -= dt; if (d.follow <= 0) { d.state = 'sit'; d.t = 4; d.v = 0; return; }
    const tx = Math.max(16, Math.min(620, P.x - 30 * (P.fc || 1))), ty = Math.min(388, P.y + 6);
    if (Math.hypot(tx - d.x, ty - d.y) > 12) { d.state = 'walk'; moveToward(d, tx, ty, 78, dt); } else { d.state = 'sit'; d.v = 0; }
    return;
  }
  if (d.state === 'walk') {
    if (moveToward(d, d.tx, d.ty, 54, dt)) { d.state = d.after; d.t = d.after === 'sleep' ? rnd(16, 32) : rnd(5, 10); d.v = 0; }
  } else if (d.t <= 0) {
    if (d.state === 'sleep') { d.state = 'sit'; d.t = rnd(3, 6); return; }
    const bed = Math.random() < 0.35, a = pick(AISLES);
    d.tx = bed ? 574 : a[0] + rnd(-16, 16); d.ty = bed ? 386 : a[1] + rnd(-6, 6); d.after = bed ? 'sleep' : 'sit'; d.state = 'walk';
  }
}
function petDog() {
  const d = R.dog; d.happy = 4;
  if (d.state === 'sleep') { d.state = 'sit'; d.t = 4; d.v = 0; }
  if (d.petCd > 0) { float(d.x, d.y - 40, '🐶 woof!', '#d6336c'); return; }
  d.petCd = 15; d.follow = 22; gain(2, d.x, d.y - 24); burst('heart', d.x, d.y - 28, 4); snd('pop'); float(d.x, d.y - 48, `🐕 ${d.name} will follow you!`, '#d6336c');
}
function petCat() {
  const c = R.cat; c.purr = 3;
  if (c.state === 'sleep' || c.state === 'walk') { c.state = 'sit'; c.t = 4; c.v = 0; }
  if (c.petCd > 0) { float(c.x, c.y - 36, '😺 purr…', '#d6336c'); return; }
  c.petCd = 15; gain(2, c.x, c.y - 24); burst('heart', c.x, c.y - 24, 4); snd('pop'); float(c.x, c.y - 44, `😻 ${c.name} loves you!`, '#d6336c');
}
function updateClock(dt) {                                  // the clock only runs while the shop is open
  if (!S.open) return;
  const was = S.clock;
  S.clock += dt * CLOCK_SPEED;
  if (was < CLOSE_H * 60 && S.clock >= CLOSE_H * 60 && takeLate() && S.clock < TAKE_CLOSE_H * 60) {
    R.custs.filter(c => c.state === 'queue').forEach(c => leave(c, false));
    toast(`🌙 The dining room is closed – ${S.take.on ? '🛍️ take-away' : ''}${S.take.on && S.drive.owned && S.drive.on ? ' and ' : ''}${S.drive.owned && S.drive.on ? '🚗 drive-in' : ''} stay open until ${TAKE_CLOSE_H}:00, when the shop closes`, 'good');
  }
  if (S.clock >= dayEndH() * 60) endDay(true);
}
function endDay(auto) {
  const earned = Math.round(S.earned - (R.dayEarn0 || 0)), served = S.served - (R.dayServed0 || 0), d = S.day;
  S.open = false; S.clock = OPEN_H * 60; S.day++;
  R.custs.filter(c => c.state === 'queue').forEach(c => leave(c, false));
  toast(`🌙 Day ${d} ${auto ? 'finished' : 'closed early'}: served ${served}, earned $${earned}. Press “Open shop” to start day ${S.day}.`, 'good');
}
function openShop() {
  if (S.open) return;
  S.open = true; R.dayEarn0 = S.earned; R.dayServed0 = S.served; R.spawnT = 0.5;
  toast(`🌅 Day ${S.day} – shop open! The clock starts at ${fmtClock()}. Fresh ${PERIODS[0].n.toLowerCase()} menu!`, 'good');
}
const priceOf = it => it.price * tier().price * CITY_THEME[S.at].price * perk(it.cat) * (1 + tipBonus());
const plotsInc = () => S.plots.reduce((a, p) => a + (p.b ? plotRate(p) : 0), 0);
/* Offline branches: each branch shop opens and closes on its own schedule (06:00-22:00 real clock, until 24:00 with take-away or drive-in) and stores its takings in a till.
   The money is only added to your total when you press Collect. The till holds at most VAULT_HOURS of open-time income. */
const VAULT_HOURS = 6, AWAY_EFF = 0.5;
const vaultOf = id => ((S.vault = S.vault || {})[id] || 0);
const vaultTotal = () => CITIES.reduce((a, c) => a + (c.id !== 'home' ? vaultOf(c.id) : 0), 0);
const branchRate = id => { const c = CITIES.find(x => x.id === id); return c && S.cities[id] ? c.inc * S.cities[id] : 0; };
const branchClose = id => { const sh = S.shops[id]; return sh && ((sh.take && sh.take.on) || (sh.drive && sh.drive.owned && sh.drive.on)) ? TAKE_CLOSE_H : CLOSE_H; };
const branchOpenAt = (id, d) => { const h = d.getHours() + d.getMinutes() / 60; return h >= OPEN_H && h < branchClose(id); };
function vaultAdd(id, amt) { S.vault = S.vault || {}; const before = S.vault[id] || 0; S.vault[id] = Math.min(before + amt, branchRate(id) * VAULT_HOURS * 3600); return S.vault[id] - before; }
function accrueAway(sec) {                                       // shops keep their opening hours while the game is closed
  let total = 0; const now = Date.now(), steps = Math.floor(sec / 60);
  for (let i = 0; i < steps; i++) { const d = new Date(now - (steps - i) * 60000);
    CITIES.forEach(c => { if (c.id !== 'home' && c.id !== S.at && S.cities[c.id] && branchOpenAt(c.id, d)) { total += vaultAdd(c.id, branchRate(c.id) * 60 * AWAY_EFF); } }); }
  return total;
}
const passiveInc = () => CITIES.reduce((a, c) => a + (c.id !== S.at && S.cities[c.id] && c.inc ? c.inc * S.cities[c.id] : 0), 0);   // the branch you are standing in earns real sales instead
const fertPrice = () => 6 * (1 + 0.25 * (S.bin.lvl - 1)) * perk('fert');
const driveUnlocked = () => S.level >= 4 && S.earned >= 1000;
const binUnlocked = () => S.level >= 3;

/* ---------------------------  SOUND (synthesized, no files)  --------------------------- */
let AC = null;
function snd(type) {
  if (S.mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const seq = { coin: [[880, .06], [1320, .09]], pop: [[520, .05]], click: [[400, .03]], bad: [[200, .15]],
                  level: [[523, .1], [659, .1], [784, .1], [1047, .2]] }[type] || [];
    let t = AC.currentTime;
    seq.forEach(([f, d]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d); t += d * 0.9;
    });
  } catch (e) { /* audio not available */ }
}

/* ---------------------------  GOALS & DAILY REWARD  --------------------------- */
const GOALS = [
  { t: 'Serve 5 customers',                 ok: () => S.served >= 5,               r: 50 },
  { t: 'Reach level 2',                     ok: () => S.level >= 2,                r: 80 },
  { t: 'Install the Oven (Shop tab)',       ok: () => S.mach.oven > 0,             r: 100 },
  { t: 'Hire a second employee (Staff tab)',ok: () => S.staff.length >= 2,         r: 120 },
  { t: 'Upgrade a machine',                 ok: () => S.mach.juicer > 1 || S.mach.oven > 1, r: 150 },
  { t: 'Reach level 3',                     ok: () => S.level >= 3,                r: 200 },
  { t: 'Buy the recycle booth (Services)',  ok: () => S.bin.owned,                 r: 250 },
  { t: 'Buy 3 city decorations',            ok: () => Object.values(S.deco).reduce((a, b) => a + b, 0) >= 3, r: 300 },
  { t: 'Upgrade the shop to Cozy Shop',     ok: () => S.tier >= 2,                 r: 400 },
  { t: 'Open the drive-in',                 ok: () => S.drive.owned,               r: 600 },
  { t: 'Buy a city space (level 5)',        ok: () => S.plots.some(p => p.own),    r: 800 },
  { t: 'Build your first building',         ok: () => S.plots.some(p => p.b),      r: 1200 },
  { t: 'Open a branch in another city',     ok: () => Object.keys(S.cities).length > 1, r: 5000 },
];
function checkGoals() {
  const g = GOALS[S.goal];
  if (g && g.ok()) { S.money += g.r; S.goal++; snd('level'); toast(`🎯 Goal complete: ${g.t}  +$${g.r}`, 'lv'); }
}
const todayStr = () => new Date().toISOString().slice(0, 10);
const dailyReady = () => S.daily.last !== todayStr();
function claimDaily() {
  if (!dailyReady()) return;
  const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.daily.streak = S.daily.last === yest ? S.daily.streak + 1 : 1;
  S.daily.last = todayStr();
  const r = 100 * Math.min(S.daily.streak, 7) + S.level * 20;
  S.money += r; snd('level'); toast(`🎁 Daily reward: +$${r} (day ${S.daily.streak} streak - come back tomorrow for more!)`, 'lv');
}

/* ---------------------------  SEATS  --------------------------- */
// Furniture kinds. Add a 'sofa' here later (more chairs = bigger groups).
const FURN = { table4: { name: 'Table + 4 chairs', chairs: [[-24, -4], [24, -4], [-24, 26], [24, 26]] },
               sofa:   { name: 'Sofa lounge (6 seats)', chairs: [[-36, -4], [0, -4], [36, -4], [-36, 26], [0, 26], [36, 26]] } };
const LOUNGE_LVL = 8, loungeMax = () => (S.tier >= 4 ? 2 : 1), loungeCost = () => [1800, 4200][S.terrace + S.lounge.length] || 4200, TERRACE = [{ tx: 339, ty: 438 }, { tx: 213, ty: 438 }], machMax = () => (S.tier >= 6 ? 12 : 9);
const ROW_Y = [168, 344, 256];          // fill order: top row, bottom row, then the middle – keeps the room balanced
const tablePos = i => ({ tx: 130 + (i % 4) * 125, ty: ROW_Y[Math.floor(i / 4)] });
function rebuildSeats() {            // only appends – existing seats keep their customers
  for (let i = R.tables.filter(t => !t.terrace).length; i < S.tables; i++) {   // (terrace lounges share the list – never count them as table slots)
    const { tx, ty } = tablePos(i), kind = S.lounge.includes(i) ? 'sofa' : 'table4', t = { i, tx, ty, kind, seats: [], crx: kind === 'sofa' ? 22 : 31, cry: kind === 'sofa' ? 7 : 20 };
    FURN[kind].chairs.forEach(([dx, dy]) => { const st = { x: tx + dx, y: ty + dy, tx, ty, table: t, cust: null }; t.seats.push(st); R.seats.push(st); });
    R.tables.push(t);
  }
  for (let k = R.tables.filter(t => t.terrace).length; k < (S.terrace || 0); k++) {                // terrace lounges live in the front garden, outside the table grid
    const { tx, ty } = TERRACE[k], t = { i: 20 + k, tx, ty, kind: 'sofa', terrace: true, seats: [], crx: 22, cry: 7 };
    FURN.sofa.chairs.forEach(([dx, dy]) => { const sx = { x: tx + dx, y: ty + dy, tx, ty, table: t, cust: null }; t.seats.push(sx); R.seats.push(sx); });
    R.tables.push(t);
  }
}
// best table for a group of n: the one that wastes the fewest chairs
function bestTable(n) {
  let best = null, bs = 99;
  R.tables.forEach(t => { const f = t.seats.filter(x => !x.cust).length, w = f - n + (t.kind === 'sofa' && n <= 4 ? 3 : 0); if (f >= n && w < bs) { bs = w; best = t; } });   // small groups only take the lounge when nothing else fits
  return best;
}

/* ---------------------------  UTIL / FX  --------------------------- */
function toast(msg, cls = '') {
  if (cls === 'bad') snd('bad');
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = msg;
  $('#toasts').appendChild(d); setTimeout(() => d.remove(), 3800);
}
function float(x, y, txt, col = '#2b8a3e') { R.fx.push({ x, y, txt, col, t: 0 }); }
function gain(n, x, y) { S.money += n; S.earned += n; if (x !== undefined) snd('coin'); if (x !== undefined) float(x, y, '+$' + n.toFixed(n < 10 ? 1 : 0).replace(/\.0$/, '')); }
function addXp(n) {
  S.xp += n;
  while (S.xp >= need(S.level)) {
    S.xp -= need(S.level); S.level++;
    const bonus = S.level * 40; S.money += bonus;
    const unl = [];
    ITEMS.filter(i => i.lvl === S.level && inMenu(i)).forEach(i => unl.push(i.e + ' ' + i.name));
    Object.entries(MACH).filter(([, m]) => m.unlock === S.level).forEach(([, m]) => unl.push(m.e + ' ' + m.name + ' available'));
    if (S.level === 3) unl.push('♻️ Recycle bin available');
    if (S.level === LOUNGE_LVL) unl.push('🛋️ Sofa lounge available (Shop tab)');
    if (S.level === 4) unl.push('🚗 Drive-in (after $1,000 earned)');
    if (S.level === 5) unl.push('🏙️ City spaces unlocked!');
    if (S.level === CASHIER_LVL) unl.push('💁 Cashier can be hired – runs the till & take-away counter');
    if (S.level === PACKER_LVL) unl.push('🛍️ Packer can be hired – packs take-away orders');
    if (S.level === CLEANER_LVL) unl.push('🧹 Cleaner can be hired (Staff tab)');
    snd('level'); confetti(); toast(`🎉 Level ${S.level}! +$${bonus}` + (unl.length ? ' — ' + unl.join(', ') : ''), 'lv');
    R.ui.dirty = 1;
  }
}
function rate(good) {
  S.rating = good ? S.rating + (5 - S.rating) * 0.03 : Math.max(1, S.rating - S.rating * 0.05);
}

/* ---------------------------  CUSTOMERS  --------------------------- */
const FACES = ['🧑', '👩', '👨', '👧', '👦', '🧔', '👵', '🧓', '👱‍♀️', '🧑‍🦱'];
function spawnGroup() {
  const items = unlockedItems(); if (!items.length) return 0;
  const lateNight = !dineOpen();                                        // after 22:00 only take-away guests come
  if (S.take.on && (lateNight || Math.random() < S.take.mix)) {
    const used = R.custs.filter(c => c.takeaway && c.alive).map(c => c.slot), slot = [0, 1, 2].find(i => !used.includes(i));
    if (slot !== undefined) {
      R.custs.push({ x: -24, y: 315, tx: TK.x, ty: TK.y + slot * 30, state: 'walkTake', takeaway: true, slot, group: R.gid++, item: pickItem(items), look: randomLook(), spd: rnd(0.9, 1.15), face: '🧑', alive: true,
                     pat: 90 * tier().pat, maxPat: 90 * tier().pat, seat: null, claimed: null, eat: 0 });
      return 1;
    }
  }
  if (lateNight) return 0;
  let n = pick([1, 1, 1, 2, 2, 2, 3, 3, 4]);
  const lounge = R.tables.some(t => t.kind === 'sofa' && t.seats.every(x => !x.cust));           // a free sofa lounge brings in big groups of 5-6
  if (lounge && !R.custs.some(c => c.state === 'queue') && Math.random() < 0.22) n = pick([5, 6]);
  if (R.custs.filter(c => c.state === 'queue').length + n > 6) return 0;
  const g = R.gid++;
  for (let k = 0; k < n; k++) {
    R.custs.push({ x: -24 - k * 20, y: 315, tx: QX, ty: QY, state: 'queue', group: g, item: pickItem(items), look: randomLook(), spd: rnd(0.9, 1.15), face: '🧑', alive: true,
                   pat: 100 * tier().pat, maxPat: 100 * tier().pat, seat: null, claimed: null, eat: 0 });
  }
  return n;
}
// Walk between inside (y < 400) and outside (y > 400) only through the back door
function walkTo(e, tx, ty, sp, dt) {
  const inside = e.y < 398, tgtOut = ty > 402;
  if (inside && tgtOut) { moveToward(e, DOOR.x, 408, sp, dt); return false; }      // aim for the middle of the doorway, then carry on outside
  if (!inside && !tgtOut) { moveToward(e, DOOR.x, 392, sp, dt); return false; }
  return moveToward(e, tx, ty, sp, dt);
}
function moveToward(e, tx, ty, sp, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d < 2) { e.v = 0; return true; }
  const want = Math.min(sp, 34 + d * 4.5), v0 = e.v || 0;           // ease out near the target …
  e.v = v0 + (want - v0) * Math.min(1, dt * 7);                       // … and ease in from a standstill
  const st = Math.min(d, Math.max(e.v, 22) * dt);
  e.x += dx / d * st; e.y += dy / d * st;
  let pushed = false;
  if (R.tables) for (const t of R.tables) {                           // never walk through a table: slide around it
    const rx = t.crx || 31, ry = t.cry || 20, cx = t.tx, cy = t.ty + 13, ex = (e.x - cx) / rx, ey = (e.y - cy) / ry, v = ex * ex + ey * ey;
    if (v < 1 && v > 1e-4) {
      const k = 1 / Math.sqrt(v), nx = ex * rx, ny = ey * ry, len = Math.hypot(nx, ny) || 1;
      if (!e.sg) e.sg = Math.random() < 0.5 ? 1 : -1;
      e.x = cx + nx * k - ny / len * st * 0.9 * e.sg; e.y = cy + ny * k + nx / len * st * 0.9 * e.sg; pushed = true;
    }
  }
  if (pushed && d < 26) return true;                                  // target is on the table edge: close enough
  return d - st < 2;
}
function leave(c, angry) {
  c.alive = false; c.state = 'leaving'; c.tx = -40; c.ty = 300; c.angry = angry;
  if (c.seat) { c.seat.cust = null; c.seat = null; }
  if (angry) { rate(false); float(c.x, c.y - 30, '😠', '#c92a2a'); burst('anger', c.x + 8, c.y - 34, 2); }
}
function updateCustomers(dt) {
  const queued = R.custs.filter(c => c.state === 'queue');
  queued.forEach((c, i) => { c.tx = QX + (i % 3) * 28; c.ty = QY + Math.floor(i / 3) * 28; });
  for (const g of [...new Set(queued.map(c => c.group))]) {       // first group in line that fits a table sits down together
    const members = queued.filter(c => c.group === g), t = bestTable(members.length);
    if (!t) continue;
    const free = t.seats.filter(x => !x.cust);
    members.forEach((c, k) => { const st = free[k]; st.cust = c; c.seat = st; c.state = 'walkSeat'; c.tx = st.x; c.ty = st.y; if (t.kind === 'sofa') { c.pat += 25; c.maxPat += 25; } });   // sofas are comfy: guests are more patient
    break;
  }
  R.custs.forEach(c => {
    switch (c.state) {
      case 'queue': moveToward(c, c.tx, c.ty, 80 * (c.spd || 1), dt); c.pat -= dt; break;
      case 'walkSeat': if (walkTo(c, c.tx, c.ty, 80 * (c.spd || 1), dt)) c.state = 'needOrder'; c.pat -= dt; break;
      case 'needOrder': case 'waiting': c.pat -= dt; break;
      case 'eating':
        c.eat -= dt;
        if (c.eat <= 0) {
          sale(c, 1); c.rounds = (c.rounds || 0) + 1;
          if (c.rounds < 3 && dineOpen() && Math.random() < 0.2 + 0.06 * S.rating) {   // happy guests may order another round and stay seated
            c.item = pickItem(); c.state = 'needOrder'; c.claimed = null; c.pat = c.maxPat * 0.75; float(c.x, c.y - 34, '😋 more!');
          } else leave(c, false);
        }
        break;
      case 'walkTake': if (moveToward(c, c.tx, c.ty, 80 * (c.spd || 1), dt)) c.state = 'needOrder'; c.pat -= dt; break;
      case 'leaving': if (walkTo(c, c.tx, c.ty, 90, dt)) c.gone = true; break;
    }
    if (c.alive && c.pat <= 0) leave(c, true);
  });
  R.custs = R.custs.filter(c => !c.gone);
}
function sale(c, mult) {
  const happy = c.pat > c.maxPat * 0.45;
  const pay = priceOf(c.item) * (happy ? 1.1 : 1) * mult * (c.fresh ? FRESH_PRICE : 1);
  if (c.fresh) float(c.x, c.y - 44, '🌿 fresh +12%', '#2b8a3e');
  gain(Math.round(pay * 10) / 10, c.x, c.y - 20); addXp(c.item.xp); S.served++; rate(true);
  const ch = staffBy('cashier')[0]; if (ch && ch.run) { ch.run.ring = 1.4; ch.served++; const tip = Math.round(pay * tipBonus() * 10) / 10; if (tip > 0) float(ch.run.x, ch.run.y - 38, '💵 +' + tip + ' tip', '#2b8a3e'); }
  burst('coin', c.x, c.y - 12, 4); if (happy) burst('heart', c.x, c.y - 26, 3);
  if (c.takeaway || !c.seat) { if (S.bin.owned) S.bin.waste += 1; } else addDirty(c.seat);   // dine-in leaves dishes on the table
}
/* little visual rewards: coins, hearts, anger puffs, exhaust */
function burst(type, x, y, n = 4) {
  for (let i = 0; i < n; i++) R.pt.push({ type, x: x + rnd(-6, 6), y, vx: rnd(-26, 26), vy: rnd(-90, -45), t: 0, life: rnd(0.7, 1.15), r: rnd(3, 5) });
}
function confetti() { for (let i = 0; i < 90; i++) R.pt.push({ type: 'conf', x: rnd(10, 630), y: rnd(-30, 20), vx: rnd(-26, 26), vy: rnd(30, 80), t: 0, life: rnd(1.8, 3), r: rnd(2.4, 4.4), rot: rnd(0, 6.28), col: pick(['#ff6b9d', '#ffd43b', '#4dabf7', '#69db7c', '#da77f2', '#ff922b']) }); }
function updateParticles(dt) {
  R.pt.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.type === 'puff' ? -6 : p.type === 'conf' ? 28 : 130) * dt; if (p.type === 'conf') p.x += Math.sin(p.t * 5 + p.rot) * 0.6; });
  R.pt = R.pt.filter(p => p.t < p.life);
}
function drawParticles(tm) {
  R.pt.forEach(p => {
    const a = Math.max(0, 1 - p.t / p.life); ctx.globalAlpha = a;
    if (p.type === 'coin') { const w = Math.abs(Math.cos(p.t * 12)) * 4 + 1; ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#e67700'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.x, p.y, w, 4.5, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (p.type === 'heart') { const r = p.r; ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(p.x - r * 0.5, p.y, r * 0.55, 0, 7); ctx.arc(p.x + r * 0.5, p.y, r * 0.55, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(p.x - r * 1.02, p.y + r * 0.2); ctx.lineTo(p.x, p.y + r * 1.5); ctx.lineTo(p.x + r * 1.02, p.y + r * 0.2); ctx.fill(); }
    else if (p.type === 'anger') { txt('💢', p.x, p.y, 14); }
    else if (p.type === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 6); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
    else if (p.type === 'puff') { ctx.fillStyle = '#e9ecef'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.t * 7, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  });
}
function addDirty(st) {
  if (st.dirty) { st.dirty.n++; return; }
  const cx = st.tx, cy = st.ty + 12;
  const d = { x: cx + (st.x - cx) * 0.55, y: cy + (st.y - cy) * 0.55, n: 1, claimed: null, seat: st };
  st.dirty = d; R.dirty.push(d);
}
const dirtyTotal = () => R.dirty.reduce((a, d) => a + d.n, 0);
const cleanliness = () => Math.max(0, 1 - 0.05 * dirtyTotal());
function takeDirty(list) { R.dirty = R.dirty.filter(d => !list.includes(d)); list.forEach(d => { if (d.seat) d.seat.dirty = null; }); }
function dumpTrash(n, x, y) {
  if (S.bin.owned) S.bin.waste += n;
  S.cleaned = (S.cleaned || 0) + n; addXp(Math.max(1, Math.round(n * 0.5)));
  float(x, y - 20, (S.bin.owned ? '♻️ +' : '🗑️ ') + n, '#2b8a3e'); snd('pop');
}
function takeOrder(c) {
  if (c.state !== 'needOrder') return;
  c.state = 'waiting'; c.claimed = null; snd('pop');
  R.jobs.push({ id: R.jid++, item: c.item, cust: c, prog: 0, active: false });
}
function deliver(c) {
  if (!c.alive || c.state !== 'waiting') return;
  c.claimed = null;
  if (c.takeaway) { sale(c, 0.95 * (1 + 0.06 * staffBy('packer').reduce((a, p) => a + p.lvl, 0))); c.bag = true; leave(c, false); return; }   // take-away: pay, grab the bag, go
  c.state = 'eating'; c.eat = rnd(4, 7);
}

/* ---------------------------  KITCHEN  --------------------------- */
function updateKitchen(dt) {
  R.jobs = R.jobs.filter(j => (j.car ? !j.car.gone && !j.car.left : j.cust.alive));
  for (const m of Object.keys(MACH)) {
    const lv = S.mach[m]; if (!lv) continue;
    const mine = R.jobs.filter(j => j.item.m === m);
    let act = mine.filter(j => j.active);
    mine.filter(j => !j.active).forEach(j => { if (act.length < machSlots(lv)) { j.active = true; act.push(j); const g = goodFor(j.item); if (g) { S.goods[g]--; j.fresh = g; float(MACH[m].x, 44, GOODS[g].e + ' fresh!', '#2b8a3e'); } } });
    act.forEach(j => {
      j.prog += dt * machSpeed(lv) * (j.fresh ? FRESH_SPEED : 1);
      if (j.prog >= j.item.time) { j.done = true; finishJob(j); }
    });
  }
  R.jobs = R.jobs.filter(j => !j.done);
  R.ready = R.ready.filter(r => r.cust.alive);
}
function finishJob(j) {
  if (j.car) {            // drive-in: fully automatic – built, packed and handed over
    j.car.fresh = !!j.fresh; j.car.ready = true; return;       // the car now waits at the window to receive it
  }
  j.cust.fresh = !!j.fresh; R.ready.push({ item: j.item, cust: j.cust, x: 0, y: 0, claimed: null, t: 0 }); layoutReady(); snd('pop');
}

/* ---------------------------  WAITERS  --------------------------- */
function runOf(s, init) { if (!s.run) Object.defineProperty(s, 'run', { value: init, enumerable: false, writable: true }); return s.run; }
const AISLES = [];   // walkways between the table rows, where idle waiters patrol
[70, 192, 317, 442, 567].forEach(x => [146, 226, 312, 386].forEach(y => AISLES.push([x, y])));
const HOME = { x: 440, y: 168 };
const trayCap = s => 1 + (s.tray || 0);
const trayCost = s => Math.round(150 * Math.pow(2, s.tray || 0));
function waiterTick(s, dt) {
  const w = runOf(s, { x: HOME.x + rnd(-30, 30), y: HOME.y, state: 'idle' });
  if (!w.load) w.load = [];
  const cap = trayCap(s);
  const sp = 75 * (1 + 0.2 * (s.lvl - 1)) * S.pace * (s.trait === 'fast' ? 1.15 : 1) * (R.unpaid > 0 ? 0.7 : 1);
  // clean up anything that changed while walking (customer left, or you already served/took it)
  w.load = w.load.filter(r => r.cust.alive && r.cust.state === 'waiting');
  if (w.cust && (w.state === 'toCust') && (!w.cust.alive || w.cust.state !== 'needOrder')) { w.cust = null; w.state = 'idle'; }
  if (w.job && (!R.ready.includes(w.job) || !w.job.cust.alive)) { w.job = null; if (w.state === 'toPass') w.state = 'idle'; }
  if (w.state === 'toTable' && !w.load.length) w.state = 'idle';
  switch (w.state) {
    case 'idle': {
      if (w.load.length) { w.state = 'toTable'; break; }
      // every waiter takes the job nearest to *them*, so the team spreads out instead of queueing behind one person
      const near = list => list.reduce((b, o) => (!b || Math.hypot(o.x - w.x, o.y - w.y) < Math.hypot(b.x - w.x, b.y - w.y) ? o : b), null);
      const tkOrd = staffBy('cashier').length > 0, tkHand = tkOrd || staffBy('packer').length > 0;
      const r = near(R.ready.filter(r => !r.claimed && !(r.cust.takeaway && tkHand)));
      if (r) { r.claimed = s; w.job = r; w.state = 'toPass'; break; }
      const c = near(R.custs.filter(c => c.state === 'needOrder' && !c.claimed && !(c.takeaway && tkOrd)));
      if (c) { c.claimed = s; w.cust = c; w.state = 'toCust'; break; }
      const dd = staffBy('cleaner').length ? null : near(R.dirty.filter(d => !d.claimed || !S.staff.includes(d.claimed)));   // a cleaner takes over the dishes
      if (dd) { dd.claimed = s; w.dirt = dd; w.state = 'toDirty'; break; }
      // nothing to do: patrol the aisles looking for guests who need help
      w.wt = (w.wt === undefined ? 0 : w.wt) - dt;
      if (!w.wp || w.wt <= 0) { w.wp = pick(AISLES); w.wt = rnd(4, 8); }
      if (walkTo(w, w.wp[0], w.wp[1], sp * 0.6, dt)) { w.wt = Math.min(w.wt, rnd(0.6, 1.6)); }
      break;
    }
    case 'toPass':
      if (walkTo(w, w.job.x, READY_STAND_Y, sp, dt)) {
        // grab several finished items in one trip (closest to the first customer first)
        const first = w.job, fc = first.cust;
        const pool = R.ready.filter(r => r === first || (!r.claimed && !(r.cust.takeaway && (staffBy('cashier').length || staffBy('packer').length)))).sort((x, y) =>
          (x === first ? -1e9 : Math.hypot(x.cust.x - fc.x, x.cust.y - fc.y)) - (y === first ? -1e9 : Math.hypot(y.cust.x - fc.x, y.cust.y - fc.y)));
        w.load = pool.slice(0, cap);
        R.ready = R.ready.filter(r => !w.load.includes(r)); layoutReady();
        w.job = null; w.state = 'toTable';
      } break;
    case 'toTable': {
      w.load.filter(r => Math.hypot(r.cust.x - w.x, r.cust.y - 30 - w.y) < 14 || Math.hypot(r.cust.x - w.x, r.cust.y - w.y) < 44)
        .forEach(r => { deliver(r.cust); s.served++; });
      w.load = w.load.filter(r => r.cust.state === 'waiting');
      if (!w.load.length) { w.state = 'idle'; break; }
      const t = w.load.map(r => r.cust).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0];
      walkTo(w, t.x, t.y - 30, sp, dt); break;
    }
    case 'toDirty':
      if (!R.dirty.includes(w.dirt)) { w.state = 'idle'; w.dirt = null; break; }
      if (walkTo(w, w.dirt.seat.x, w.dirt.seat.y, sp, dt)) {
        const near = R.dirty.filter(d => d === w.dirt || ((!d.claimed || d.claimed === s) && Math.hypot(d.x - w.dirt.x, d.y - w.dirt.y) < 160));
        const take = []; let n = 0;
        near.forEach(d => { if (n + d.n <= 6 * cap || !take.length) { take.push(d); n += d.n; } });
        takeDirty(take); w.trash = n; w.dirt = null; w.state = 'toBin';
      } break;
    case 'toBin':
      if (walkTo(w, BIN.x, BIN.y - 14, sp, dt)) { dumpTrash(w.trash, w.x, w.y); s.served += 0; w.trash = 0; w.state = 'idle'; } break;
    case 'toCust':
      if (walkTo(w, w.cust.x, w.cust.y - 30, sp, dt)) {
        // take orders from several nearby guests at once
        const near = R.custs.filter(c => c !== w.cust && c.state === 'needOrder' && (!c.claimed || c.claimed === s) && !(c.takeaway && staffBy('cashier').length) && Math.hypot(c.x - w.cust.x, c.y - w.cust.y) < 95)
          .sort((a, b) => Math.hypot(a.x - w.cust.x, a.y - w.cust.y) - Math.hypot(b.x - w.cust.x, b.y - w.cust.y)).slice(0, cap - 1);
        w.batch = [w.cust, ...near]; near.forEach(c => { c.claimed = s; });
        w.state = 'taking'; w.t = (0.7 + 0.3 * near.length) / S.pace;
      } break;
    case 'taking':
      w.t -= dt;
      if (w.t <= 0) { (w.batch || []).forEach(c => takeOrder(c)); w.batch = []; w.cust = null; w.state = 'idle'; } break;
  }
}
/* Cleaner: collects dirty dishes from the tables, walks out the back door and empties them into the dustbin */
const CLEANER_LVL = 6, CASHIER_LVL = 5, PACKER_LVL = 10;
/* Each shop upgrade allows one more of every role (waiters get one extra): Tiny Stall 1 chef · Cozy Shop 2 · … · Palace Parlor 5 */
const roleLimit = r => S.tier + (r === 'waiter' ? 1 : 0);
const roleCount = r => S.staff.filter(x => x.role === r).length;
const roleFull = r => roleCount(r) >= roleLimit(r);
const roleOpen = r => r === 'cashier' ? S.level >= CASHIER_LVL : r === 'packer' ? S.level >= PACKER_LVL : r === 'cleaner' ? S.level >= CLEANER_LVL : true;
function cleanerTick(s, dt) {
  const w = runOf(s, { x: DOOR.x, y: 380, state: 'idle' });
  const sp = 82 * (1 + 0.2 * (s.lvl - 1)) * S.pace * (s.trait === 'fast' ? 1.15 : 1) * (R.unpaid > 0 ? 0.7 : 1), cap = 8 + 4 * (s.lvl - 1);
  if (w.dirt && !R.dirty.includes(w.dirt)) { w.dirt = null; if (w.state === 'toDirty') w.state = 'idle'; }
  switch (w.state) {
    case 'idle': {
      const near = R.dirty.filter(d => !d.claimed || d.claimed === s || !S.staff.includes(d.claimed))
        .reduce((b, o) => (!b || Math.hypot(o.x - w.x, o.y - w.y) < Math.hypot(b.x - w.x, b.y - w.y) ? o : b), null);
      if (near) { near.claimed = s; w.dirt = near; w.state = 'toDirty'; break; }
      w.wt = (w.wt === undefined ? 0 : w.wt) - dt;
      if (!w.wp || w.wt <= 0) { w.wp = pick(AISLES); w.wt = rnd(5, 9); }
      walkTo(w, w.wp[0], w.wp[1], sp * 0.5, dt); break;
    }
    case 'toDirty':
      if (walkTo(w, w.dirt.seat.x, w.dirt.seat.y, sp, dt)) {
        const group = R.dirty.filter(d => d === w.dirt || ((!d.claimed || d.claimed === s) && Math.hypot(d.x - w.dirt.x, d.y - w.dirt.y) < 190));
        const take = []; let n = 0;
        group.forEach(d => { if (n + d.n <= cap || !take.length) { take.push(d); n += d.n; } });
        takeDirty(take); w.trash = n; w.dirt = null; w.state = 'toBin';
      } break;
    case 'toBin':
      if (walkTo(w, BIN.x, BIN.y - 14, sp, dt)) { dumpTrash(w.trash, w.x, w.y); s.served += w.trash; w.trash = 0; w.state = 'idle'; } break;
  }
}
function staticStaffTick(s, dt) {
  const w = runOf(s, { x: 0, y: 0, state: 'idle' });
  const ms = Object.keys(MACH);
  const owned = ms.filter(m => S.mach[m]);
  const i = staffBy(s.role).indexOf(s);
  if (s.role === 'chef') { const m = owned[i % owned.length]; w.x = MACH[m].x + (m === 'coffee' ? -48 : m === 'choco' ? 34 : 48) + Math.floor(i / owned.length) * (m === 'coffee' ? -20 : 20); w.y = 96; w.state = R.jobs.some(j => j.item.m === m && j.active) ? 'taking' : 'idle'; }
  else {                                  // take-away crew behind the counter: cashier takes orders, packer checks & hands over
    const isP = s.role === 'packer', hasPacker = staffBy('packer').length > 0;
    const crew = staffBy('cashier').concat(staffBy('packer')), k = Math.max(0, crew.indexOf(s));   // one shared row (3 per row, a second row behind) so nobody stands on a colleague
    w.x = 636 - (k % 3) * 34; w.y = 236 - Math.floor(k / 3) * 22;
    const c = isP ? null : R.custs.find(c => c.takeaway && c.state === 'needOrder');
    const r = c ? null : ((isP || !hasPacker) ? R.ready.find(r => r.cust.takeaway && r.cust.alive) : null);
    if (c || r) {
      w.state = 'taking'; w.busy = (w.busy || 0) + dt * (1 + 0.25 * (s.lvl - 1)) * S.pace * (R.unpaid > 0 ? 0.7 : 1);
      if (w.busy >= 1) {
        w.busy = 0; s.served++;
        if (c) takeOrder(c); else { R.ready = R.ready.filter(q => q !== r); layoutReady(); deliver(r.cust); float(r.cust.x, r.cust.y - 36, isP ? '✔ checked & packed' : '🛍️ handed over', '#2b8a3e'); }
      }
    } else { w.busy = 0; w.state = 'idle'; }
  }
}

/* ---------------------------  DRIVE-IN  --------------------------- */
const CAR_X = 696, WIN_Y = 200, CAR_GAP = 74;     // cars use the lane next to the window, not the centre line
const CAR_COLS = ['#e8567a', '#4c6ef5', '#37b24d', '#f59f00', '#9c5ac9', '#16a6b6', '#e8590c', '#ffffff'];
function updateDrive(dt) {
  const D = S.drive;
  if (D.owned && D.on && D.throttle > 0 && driveOpen()) {
    R.carT -= dt;
    const act = R.cars.filter(c => !c.left).length;
    if (R.carT <= 0) {
      R.carT = rnd(7, 11) / (D.throttle * (1 + 0.25 * (D.lvl - 1)) * (0.7 + S.rating * 0.08) * (1 + beauty() * 0.01));
      const items = unlockedItems();
      if (act < 2 + D.lvl && items.length) R.cars.push({ x: CAR_X, y: 580, item: pickItem(items), state: 'drive', pat: 80, col: pick(CAR_COLS), driver: randomLook(), ordered: false, ready: false, ht: 0 });
    }
  }
  const line = R.cars.filter(c => !c.left);
  line.forEach((c, i) => {
    const slotY = WIN_Y + i * CAR_GAP;
    moveToward(c, CAR_X, slotY, 95, dt);
    if ((c.v || 0) > 40 && Math.random() < dt * 9) R.pt.push({ type: 'puff', x: c.x + rnd(-7, 7), y: c.y + 32, vx: rnd(-6, 6), vy: rnd(8, 22), t: 0, life: 0.8, r: 3 });
    const stopped = Math.abs(c.y - slotY) < 3;
    if (stopped && i <= 1 && !c.ordered) { c.ordered = true; R.jobs.push({ id: R.jid++, item: c.item, car: c, prog: 0, active: false }); }   // orders at the speaker
    if (c.state === 'handover') {
      c.ht += dt;
      if (c.ht >= 1.2) {
        const pay = priceOf(c.item) * 1.1 * (c.fresh ? FRESH_PRICE : 1);
        gain(Math.round(pay * 10) / 10, c.x - 30, c.y - 20); addXp(c.item.xp); S.served++; rate(true); burst('coin', c.x, c.y - 10, 4); burst('heart', c.x, c.y - 24, 2);
        if (S.bin.owned) S.bin.waste += 0.5;
        c.left = true; c.state = 'leave';
      }
    } else if (stopped && i === 0 && c.ready) { c.state = 'handover'; c.ht = 0; snd('pop'); }     // stops at the window and receives the order
    else { c.pat -= dt; if (c.pat <= 0) { c.left = true; c.state = 'leave'; rate(false); float(c.x - 30, c.y, '😠', '#c92a2a'); } }
  });
  R.cars.forEach(c => { if (c.left) { c.y -= 120 * dt; if (c.y < -70) c.gone = true; } });
  R.cars = R.cars.filter(c => !c.gone);
}

/* ---------------------------  RECYCLING  --------------------------- */
function updateBin(dt) {
  const B = S.bin; if (!B.owned) return;
  const rate = 0.35 * B.lvl * dt;
  const use = Math.min(B.waste, rate * 2);
  B.waste -= use; B.fert += use / 2;
}

/* Fertilizer is sold to a lorry that drives in, loads up at the eco shop, pays and leaves */
const TRUCK_X = 766, TRUCK_Y = 452;               // the truck uses the far lane so it never blocks the drive-in queue
const truckCap = () => 8 + 6 * S.bin.lvl;
function callTruck(auto) {
  const B = S.bin;
  if (!B.owned || R.truck) return;
  if (!auto && B.fert < 1) return toast('No fertilizer ready yet – recycle more dishes first', 'bad');
  R.truck = { x: TRUCK_X, y: 580, state: 'arrive', take: 0, t: 0, dur: 1 };
  if (!auto) toast('📞 Fertilizer truck is on its way!');
}
function truckStatus() {
  const T = R.truck;
  if (T) return T.state === 'arrive' ? 'Truck is arriving…' : T.state === 'load' ? 'Truck is loading…' : 'Truck is leaving';
  if (R.truckCd > 0) return `Next truck available in ${Math.ceil(R.truckCd)}s`;
  return S.bin.auto ? (S.bin.fert >= 6 ? 'Truck will be called shortly' : 'Auto: truck comes when 6+ units are ready') : 'Ready to call';
}
function updateTruck(dt) {
  const B = S.bin, T = R.truck;
  R.truckCd = Math.max(0, (R.truckCd || 0) - dt);
  if (!B.owned) return;
  if (!T) { if (B.auto && !R.truckCd && B.fert >= 6) callTruck(true); return; }
  if (T.state === 'arrive') {
    if (moveToward(T, TRUCK_X, TRUCK_Y, 120, dt)) {
      T.take = Math.min(Math.floor(B.fert), truckCap()); B.fert -= T.take; T.dur = 1.5 + T.take * 0.25; T.t = 0; T.state = 'load';
    }
  } else if (T.state === 'load') {
    T.t += dt;
    if (T.t >= T.dur) {
      const v = Math.round(T.take * fertPrice() * 1.1);       // +10% bulk price
      if (T.take > 0) { B.sold += T.take; gain(v, T.x - 10, T.y - 50); addXp(Math.ceil(T.take / 2)); toast(`🚚 Truck bought ${T.take} fertilizer for $${v}`, 'good'); }
      T.state = 'leave';
    }
  } else { T.y -= 130 * dt; if (T.y < -80) { R.truck = null; R.truckCd = 25; } }
}

/* ---------------------------  ECONOMY TICKS  --------------------------- */
const wageTotal = () => Math.round(S.staff.reduce((a, s) => a + wage(s), 0) * S.pace * S.pace);
function updateEconomy(dt) {
  S.plots.forEach(p => accrue(p, dt));
  { const nowD = new Date(); CITIES.forEach(c => { if (c.id !== 'home' && c.id !== S.at && S.cities[c.id] && branchOpenAt(c.id, nowD)) vaultAdd(c.id, branchRate(c.id) * dt); }); }
  if (R.unpaid > 0) R.unpaid -= dt;
  if (S.open) R.payT -= dt;                                  // wages are only counted on open days
  if (R.payT <= 0) {
    R.payT = 60; const w = wageTotal();
    if (w > 0) {
      if (S.money >= w) { S.money -= w; toast(`💸 Payday: wages -$${w}`); }
      else { R.unpaid = 60; toast('😟 Cannot pay wages! Staff work 30% slower for a minute.', 'bad'); }
    }
  }
}

/* ---------------------------  PLAYER (you)  --------------------------- */
const keys = {};
const READY_STAND_Y = 150;
function layoutReady() { const per = S.mach.choco ? 4 : 6, x0 = S.mach.choco ? 536 : 474; R.ready.forEach((r, i) => { const row = Math.floor(i / per); r.x = x0 + (i % per) * 29 + (row % 2 ? 14 : 0); r.y = 79 - row * 10; }); }   // the Chocolatier owns the left part of the pick-up counter
function updatePlayer(dt) {
  const P = R.player, sp = 125;
  const dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  const dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (dx || dy) { const l = Math.hypot(dx, dy); P.x += dx / l * sp * dt; P.y += dy / l * sp * dt; P.tx = null; }
  else if (P.tx !== null && walkTo(P, P.tx, P.ty, sp, dt)) P.tx = null;
  const oy = P.y - (dy ? dy / Math.hypot(dx, dy) * sp * dt : 0);
  P.x = Math.max(14, Math.min(626, P.x)); P.y = Math.max(134, Math.min(482, P.y));
  if (P.y > 392 && P.y < 410 && Math.abs(P.x - DOOR.x) > 30) P.y = oy <= 400 ? 392 : 410;   // the wall: only the back door lets you through
  if (P.carry && !P.carry.cust.alive) P.carry = null;
  if (!P.carry) {
    const r = R.ready.find(q => Math.hypot(q.x - P.x, READY_STAND_Y - P.y) < 30);
    if (r) { R.ready = R.ready.filter(q => q !== r); P.carry = r; layoutReady(); snd('pop'); }
  }
  if (P.carry) {
    const c = P.carry.cust;
    if (c.state === 'waiting' && Math.hypot(c.x - P.x, c.y - P.y) < 40) { deliver(c); P.carry = null; float(c.x, c.y - 34, '🏃 served'); snd('pop'); }
  }
  if (P.trash < 6) {
    const got = R.dirty.filter(d => Math.hypot(d.x - P.x, d.y - P.y) < 34);
    if (got.length) { P.trash += got.reduce((a, d) => a + d.n, 0); takeDirty(got); snd('pop'); }
  }
  if (P.trash > 0 && Math.hypot(BIN.x - P.x, BIN.y - P.y) < 46) { dumpTrash(P.trash, P.x, P.y); P.trash = 0; }
  R.custs.forEach(c => { if (c.state === 'needOrder' && Math.hypot(c.x - P.x, c.y - P.y) < 40) { takeOrder(c); float(c.x, c.y - 34, '📝'); } });
}

/* People keep a little personal space so nobody walks through anybody */
function separatePeople(dt) {
  const list = [];
  R.custs.forEach(c => { if (['queue', 'walkSeat', 'walkTake', 'leaving'].includes(c.state)) list.push(c); });
  S.staff.forEach(s => { if (s.role === 'waiter' && s.run) list.push(s.run); });
  const P = R.player, gap = 16, k = Math.min(1, dt * 9) * 0.5;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d < gap && d > 0.01) { const p = (gap - d) * k / d; a.x -= dx * p; a.y -= dy * p; b.x += dx * p; b.y += dy * p; }
    }
    const dx = a.x - P.x, dy = a.y - P.y, d = Math.hypot(dx, dy);          // step around the player (the player is never pushed)
    if (d < gap && d > 0.01) { const p = (gap - d) * k * 2 / d; a.x += dx * p; a.y += dy * p; }
  }
  list.forEach(e => R.tables.forEach(t => {                                  // a shove must never push anybody into a table
    const rx = t.crx || 31, ry = t.cry || 20, cx = t.tx, cy = t.ty + 13, ex = (e.x - cx) / rx, ey = (e.y - cy) / ry, v = ex * ex + ey * ey;
    if (v < 1 && v > 1e-4) { const q = 1 / Math.sqrt(v); e.x = cx + ex * rx * q; e.y = cy + ey * ry * q; }
  }));
}

/* ---------------------------  MAIN UPDATE  --------------------------- */
function update(dt) {
  updateClock(dt); updatePeds(dt); updateCat(dt); updateDog(dt);
  R.spawnT -= dt;
  if (R.spawnT <= 0 && !isOpen()) R.spawnT = 2;
  if (R.spawnT <= 0) {
    const f = rushNow() * (0.6 + 0.4 * cleanliness()) * tier().rate * (0.7 + S.rating * 0.08) * (1 + beauty() * 0.01) * perk('crowd');
    const n = spawnGroup(); R.spawnT = rnd(3.5, 6) * Math.max(1, n * 0.8) / f;
  }
  updatePlayer(dt); updateCustomers(dt); updateKitchen(dt); updateDrive(dt); updateBin(dt); updateTruck(dt); updateEconomy(dt);
  S.staff.forEach(s => (s.role === 'waiter' ? waiterTick(s, dt) : s.role === 'cleaner' ? cleanerTick(s, dt) : staticStaffTick(s, dt)));
  separatePeople(dt); updateParticles(dt);
  R.fx.forEach(f => { f.t += dt; f.y -= 22 * dt; }); R.fx = R.fx.filter(f => f.t < 1.4);
}

/* ---------------------------  DRAWING  --------------------------- */
const FONT = s => `${s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
function emo(t, x, y, s = 26) { ctx.fillStyle = '#000'; ctx.font = FONT(s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function txt(t, x, y, s = 12, col = '#4a3340', al = 'center') { ctx.font = `700 ${s}px "Segoe UI",sans-serif`; ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function nameTag(t, x, y) {                                           // small readable pill: legible over tables, bunting and machines alike
  ctx.font = '700 9px "Segoe UI",sans-serif'; const w = ctx.measureText(t).width + 8;
  ctx.globalAlpha = 0.78; ctx.fillStyle = '#fff8fb'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 6.5, w, 13, 6) : ctx.rect(x - w / 2, y - 6.5, w, 13); ctx.fill(); ctx.globalAlpha = 1;
  txt(t, x, y + 0.5, 9, '#6b4a5a');
}
function bar(x, y, w, p, col) { ctx.fillStyle = '#0003'; ctx.fillRect(x - w / 2, y, w, 4); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, p)), 4); }
/* Artwork lives in gfx.js – thin wrappers that bind the canvas */
const drawItem = (it, x, y, size) => drawItemGfx(ctx, it, x, y, size);
function drawStaffOn(c, s, ox, oy, k = 1, o = {}) { drawPerson(c, staffLook(s), ox, oy, Object.assign({ k, uni: s.role }, o)); }
const _icons = {};
function staffIcon(s) {                       // small portrait for the staff list
  const key = s.role + (isFemale(s) ? 'f' : 'm') + (s.name || '');
  if (_icons[key]) return _icons[key];
  try {
    const cn = document.createElement('canvas'); cn.width = 52; cn.height = 64;
    drawStaffOn(cn.getContext('2d'), s, 26, 36, 1.3, { t: 0, mood: 'happy' });
    return (_icons[key] = cn.toDataURL());
  } catch (e) { return ''; }
}
const PLAYER_LOOK = { f: false, kid: false, elder: false, skin: '#eec29a', hair: '#4a2c17', top: '#ff6b9d', bot: '#3d5a80', hs: 'short', seed: 3, glasses: false, skirt: false };

const OUT_SLOTS = [];
for (let x = 24; x <= 420; x += 30) OUT_SLOTS.push([x, 424]);
for (let x = 530; x <= 640; x += 28) OUT_SLOTS.push([x, 424]);
for (let x = 170; x <= 480; x += 30) OUT_SLOTS.push([x, 484]);
const DECO_ORDER = ['statue', 'fountain', 'tree', 'lamp', 'bench', 'flower'];
const DECO_SIZE = { flower: 20, tree: 32, lamp: 28, bench: 22, fountain: 44, statue: 44 };
function drawOutside(tm) {
  // grass + stone footpath + door path
  ctx.fillStyle = '#b9e29c'; ctx.fillRect(0, 404, 660, 96);
  ctx.fillStyle = '#a8d58a'; for (let x = 6; x < 660; x += 22) ctx.fillRect(x, 410 + (x * 7) % 80, 8, 2);
  ctx.fillStyle = '#eadfcb'; ctx.fillRect(0, 438, 660, 28); ctx.fillRect(DOOR.x - 30, 404, 60, 36);
  ctx.strokeStyle = '#d6c8ab'; ctx.lineWidth = 1;
  for (let x = 0; x < 660; x += 26) { ctx.beginPath(); ctx.moveTo(x, 438); ctx.lineTo(x, 466); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(660, 452); ctx.stroke();
  ctx.fillStyle = '#d6c8ab'; ctx.fillRect(0, 466, 660, 3); ctx.fillRect(0, 436, 660, 2);
  // decorations placed around the garden (more beauty = more decoration)
  const list = [];
  DECO_ORDER.forEach(id => { for (let i = 0; i < (S.deco[id] || 0); i++) list.push(id); });
  list.forEach((id, i) => {
    const [sx, sy] = OUT_SLOTS[(i * 13) % OUT_SLOTS.length], sz = DECO_SIZE[id], d = DECOR.find(q => q.id === id);
    const off = sz >= 40 ? (sy < 450 ? 12 : -10) : 0, sway = id === 'tree' || id === 'flower' ? Math.sin(tm * 1.5 + i) * 1.2 : 0;
    ctx.fillStyle = '#00000014'; ctx.beginPath(); ctx.ellipse(sx, sy + off + sz * 0.38, sz * 0.4, sz * 0.12, 0, 0, 7); ctx.fill();
    emo(d.e, sx + sway, sy + off, sz);
  });
  // street furniture: bench, parked bicycle and two lamp posts (they light up at dusk)
  { const gl = Math.min(1, Math.max(0, (skyTint()[3] - 0.08) / 0.2)); gBench(ctx, 492, 458); gBike(ctx, 120, 458); gLampPost(ctx, 150, 466, gl); gLampPost(ctx, 404, 466, gl); }
  // terrace: a wooden deck under each lounge, and a dashed spot for the next one
  for (let k = 0; k < TERRACE.length; k++) {
    const T = TERRACE[k], built = k < (S.terrace || 0), next = !built && k === (S.terrace || 0) && S.level >= LOUNGE_LVL && S.terrace < loungeMax();
    if (!built && !next) continue;
    ctx.globalAlpha = built ? 1 : 0.45; ctx.fillStyle = '#c9a26b'; ctx.fillRect(T.tx - 62, 420, 124, 78); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.4; ctx.strokeRect(T.tx - 62, 420, 124, 78);
    ctx.strokeStyle = '#b08a52'; ctx.lineWidth = 1; for (let y = 428; y < 498; y += 8) { ctx.beginPath(); ctx.moveTo(T.tx - 62, y); ctx.lineTo(T.tx + 62, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (next) { ctx.setLineDash([6, 4]); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.strokeRect(T.tx - 62, 420, 124, 78); ctx.setLineDash([]); txt('🛋️ terrace lounge', T.tx, 452, 11, '#5b3a1e'); txt('Shop tab → build', T.tx, 466, 9, '#5b3a1e'); }
  }
  // beauty sign
  ctx.fillStyle = '#c28b5a'; ctx.fillRect(10, 472, 138, 24); ctx.fillStyle = '#e8b887'; ctx.fillRect(12, 474, 134, 20);
  ctx.fillStyle = '#9a6a3f'; ctx.fillRect(22, 496, 6, 4); ctx.fillRect(130, 496, 6, 4);
  txt('🌸 City Beauty ' + beauty().toFixed(1), 79, 484, 12, '#5b3a1e');
  // eco corner: fence, dustbin and fertilizer boutique
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d6c8ab'; ctx.lineWidth = 1;
  for (let x = 492; x < 650; x += 12) { ctx.fillRect(x, 486, 6, 12); ctx.strokeRect(x, 486, 6, 12); }
  ctx.fillRect(490, 489, 160, 3);
  const B = S.bin;
  // dustbin
  ctx.fillStyle = '#00000018'; ctx.beginPath(); ctx.ellipse(BIN.x, BIN.y + 22, 18, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#37b24d'; ctx.fillRect(BIN.x - 13, BIN.y - 12, 26, 32); ctx.fillStyle = '#2b8a3e'; ctx.fillRect(BIN.x - 16, BIN.y - 19, 32, 8); ctx.fillRect(BIN.x - 4, BIN.y - 23, 8, 4);
  txt('♻', BIN.x, BIN.y + 5, 18, '#e9fbe9');
  if (B.owned) bar(BIN.x, BIN.y - 28, 34, B.waste / 10, '#2b8a3e');
  // boutique
  if (B.owned) {
    const bx = BOOTH.x, by = BOOTH.y;
    ctx.fillStyle = '#00000018'; ctx.beginPath(); ctx.ellipse(bx, by + 26, 38, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff4d6'; ctx.strokeStyle = '#c99a6b'; ctx.lineWidth = 2; ctx.fillRect(bx - 32, by - 14, 64, 38); ctx.strokeRect(bx - 32, by - 14, 64, 38);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#40c057'; ctx.fillRect(bx - 36 + i * 9, by - 28, 9, 14); }
    ctx.fillStyle = '#2b8a3e'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(bx - 31.5 + i * 9, by - 14, 4.5, 0, Math.PI); ctx.fill(); }
    ctx.fillStyle = '#1b5e20'; ctx.fillRect(bx - 29, by + 27, 58, 12); txt('ECO SHOP', bx, by + 33, 9, '#ffffff');      // name plaque (readable, not on the stripes)
    ctx.fillStyle = '#6b8a4a'; ctx.fillRect(bx - 24, by - 6, 30, 22); txt('🌱 ' + Math.floor(B.fert), bx - 9, by + 5, 11, '#fff');      // chalkboard: stock
    ctx.fillStyle = '#ffffffcc'; ctx.fillRect(bx + 10, by - 6, 18, 22); emo('🧑‍🌾', bx + 19, by + 5, 14);
    emo('🌿', bx - 38, by + 14, 18); emo('🌿', bx + 38, by + 14, 18);
  } else {
    ctx.strokeStyle = '#7aa05a'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeRect(BOOTH.x - 32, BOOTH.y - 22, 64, 48); ctx.setLineDash([]);
    txt(binUnlocked() ? '♻ Recycle' : '🔒 Level 3', BOOTH.x, BOOTH.y - 4, 11, '#5b7a3d'); txt(binUnlocked() ? 'machine → Services' : 'eco boutique', BOOTH.x, BOOTH.y + 10, 9, '#5b7a3d');
  }
}
// shop front: striped awning, back door, welcome mat
function drawFront() {
  // striped awning along the whole front, with a clear gap over the back door
  for (let i = 0; i < 22; i++) {
    const cx = i * 30 + 15; if (Math.abs(cx - DOOR.x) < 34) continue;
    ctx.fillStyle = i % 2 ? '#ffffff' : '#ff6b9d'; ctx.fillRect(i * 30, 398, 30, 12);
    ctx.beginPath(); ctx.arc(cx, 410, 15, 0, Math.PI); ctx.fill();
  }
  // open doorway in the wall: footpath showing through, wooden frame, hanging sign, mat
  ctx.fillStyle = '#eadfcb'; ctx.fillRect(DOOR.x - 28, 396, 56, 24);
  ctx.fillStyle = '#fff3e6'; ctx.fillRect(DOOR.x - 28, 388, 56, 10);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(DOOR.x - 32, 382, 5, 28); ctx.fillRect(DOOR.x + 27, 382, 5, 28); ctx.fillRect(DOOR.x - 34, 376, 68, 7);
  ctx.fillStyle = '#5b3a1e'; ctx.fillRect(DOOR.x - 26, 362, 52, 12); txt('BACK DOOR', DOOR.x, 368, 8, '#ffe8a3');
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(DOOR.x - 20, 362); ctx.lineTo(DOOR.x - 20, 376); ctx.moveTo(DOOR.x + 20, 362); ctx.lineTo(DOOR.x + 20, 376); ctx.stroke();
  ctx.fillStyle = '#9c6b8a'; ctx.fillRect(DOOR.x - 20, 418, 40, 8);
}
function draw() {
  const T0 = tier(), th = CITY_THEME[S.at], T = Object.assign({}, T0, { wall: th.wall || T0.wall, sign: th.sign || T0.sign, city: S.at, owned: S.tables }), tm = performance.now() / 1000;
  ctx.clearRect(0, 0, W, H);
  // street + drive-in lane
  ctx.fillStyle = '#c9c9d1'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6f717c'; ctx.fillRect(660, 0, 140, H); ctx.fillStyle = '#9fa1ab'; ctx.fillRect(654, 0, 7, H);
  ctx.fillStyle = '#ffffff88'; for (let y = 10; y < H; y += 40) ctx.fillRect(728, y, 8, 20);
  drawOutside(tm);
  drawShopBackdrop(ctx, T, tm);
  [[70, 5], [520, 5]].forEach(([wx], i) => { const sh = Math.sin(tm * 0.5 + i) * 6; ctx.fillStyle = 'rgba(255,244,190,0.11)'; ctx.beginPath(); ctx.moveTo(wx + 4, 36); ctx.lineTo(wx + 48, 36); ctx.lineTo(wx + 120 + sh, 250); ctx.lineTo(wx + 30 + sh, 250); ctx.fill(); });   // sunbeams through the windows
  ctx.strokeStyle = '#d9a37b'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 638, 398);
  drawFront();
  emo(T.sign, 40, 22, 28); txt(S.at === 'home' ? T.name + ' – Lv ' + S.level : cityNow().name + ' · ' + T.name, 330, 22, S.at === 'home' ? 16 : 15, '#d6336c');
  // kitchen: menu board + machines
  drawMenuBoard(ctx, unlockedItems().sort((a, b) => tod(b) - tod(a) || b.price - a.price).slice(0, 4).map(i => ({ it: i, price: Math.round(priceOf(i)) })), (dineOpen() ? PERIODS[periodNow()].t : 'LATE TAKE-AWAY'));
  drawWallClock(548, 21, 14, tm);
  for (const [k, m] of Object.entries(MACH)) {
    const lv = S.mach[k], q = R.jobs.filter(j => j.item.m === k), act = q.filter(j => j.active);
    ctx.globalAlpha = lv ? 1 : 0.3; drawMachineGfx(ctx, k, m.x, 84, lv, act.length > 0, tm); ctx.globalAlpha = 1;
    if (lv && act.length) gWorkFx(ctx, k, m.x, 84, tm);
    ctx.fillStyle = '#000000aa'; ctx.fillRect(m.x - 31, 112, 62, 12); txt(({ juicer: 'Juice Bar', oven: 'Oven', candy: 'Desserts', coffee: 'Coffee', choco: 'Chocolatier' })[k] + (lv ? ' L' + lv : ''), m.x, 118, 9, '#ffffff');
    if (!lv) { txt('🔒 Lv ' + m.unlock, m.x, 84, 12, '#5b3a1e'); continue; }
    act.forEach((j, i) => bar(m.x, 40 - i * 6, 60, j.prog / j.item.time, '#37b24d'));
    if (q.length) { ctx.fillStyle = '#e03131'; ctx.beginPath(); ctx.arc(m.x + 28, 52, 9, 0, 7); ctx.fill(); txt(q.length, m.x + 28, 52, 11, '#fff'); }
  }
  drawTakeCounter(ctx, S.take.on, tm);
  // chairs + empty-table hints
  R.tables.forEach(t => { if (t.kind === 'sofa') drawSofaGfx(ctx, t); else t.seats.forEach(st => drawChairGfx(ctx, st)); });
  for (let i = S.tables; i < T.tables; i++) { const { tx, ty } = tablePos(i); ctx.strokeStyle = '#d9a37b88'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx, ty + 12, 28, 17, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); txt('+ table', tx, ty + 12, 10, '#c9a07b'); }
  // eye-catching pick-up display: spotlights, bobbing items
  R.ready.forEach((r, i) => {
    const bob = Math.sin(tm * 4 + i) * 1.5, pulse = 0.5 + 0.5 * Math.sin(tm * 5 + i);
    ctx.fillStyle = `rgba(255,236,120,${0.25 + 0.25 * pulse})`; ctx.beginPath(); ctx.ellipse(r.x, r.y + 11, 12 + pulse * 2, 4 + pulse, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.ellipse(r.x, r.y + 10, 8.5, 2.8, 0, 0, 7); ctx.fill();
    drawItem(r.item, r.x, r.y + bob, 21);
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(tm * 3 + i)); txt('✦', r.x + 10, r.y - 8 + bob, 7, '#f59f00'); ctx.globalAlpha = 1;
  });
  // --- everything that stands up is depth-sorted by its y
  const Dr = [];
  R.tables.forEach(t => Dr.push({ y: t.ty + 12, f: () => drawTableTopGfx(ctx, t, tm) }));
  R.tables.forEach(t => { const g0 = t.seats[0].cust; if (g0 && g0.state !== 'queue' && t.seats.length >= 4 && t.seats.every(x => x.cust && x.cust.group === g0.group)) Dr.push({ y: t.ty + 40, f: () => gBalloons(ctx, t.tx + (t.kind === 'sofa' ? 58 : 36), t.ty + 14, tm, t.i) }); });   // a full table = a little party
  R.peds.forEach(p => Dr.push({ y: p.y, f: () => {
    gTrack(p); const pk = { moving: true, side: p.sd, ph: p.ph, face: p.fc || p.dir, back: false, t: tm, mood: 'happy', k: 0.95 };
    drawPerson(ctx, p.look, p.x, p.y, pk);
    if (p.kind === 'balloon') { const bx = p.x + p.dir * 9, by = p.y - 62 + Math.sin(tm * 2 + p.x) * 2; ctx.strokeStyle = '#555'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(p.x + p.dir * 8, p.y - 14); ctx.lineTo(bx, by + 8); ctx.stroke(); ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.ellipse(bx, by, 6, 7.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff77'; ctx.beginPath(); ctx.ellipse(bx - 2, by - 2.6, 1.6, 2.4, 0, 0, TAU); ctx.fill(); }
  } }));
  { const dg = R.dog; Dr.push({ y: dg.y + 1, f: () => { gTrack(dg); drawDogGfx(ctx, dg.x, dg.y, dg.state, dg.fc || 1, dg.ph, tm, dg.happy > 0 || dg.follow > 0); if (dg.happy > 0) txt(dg.name, dg.x, dg.y + 12, 8.5, '#d6336c'); } }); }
  { const cat = R.cat; Dr.push({ y: cat.y + 1, f: () => { gTrack(cat); drawCatGfx(ctx, cat.x, cat.y, cat.state, cat.fc || 1, cat.ph, tm, cat.purr > 0); if (cat.purr > 0) txt(cat.name, cat.x, cat.y + 12, 8.5, '#d6336c'); } }); }
  R.dirty.forEach(d => Dr.push({ y: d.seat.ty + 12.5, f: () => drawDirtyGfx(ctx, d.x, d.y, d.n, tm) }));
  R.custs.forEach(c => {
    if (c.state === 'eating' && c.seat) { const st = c.seat; Dr.push({ y: st.ty + 12.4, f: () => drawItem(c.item, c.x + (st.tx - c.x) * 0.55, c.y + (st.ty + 12 - c.y) * 0.55 - 3, 13) }); }
    Dr.push({ y: c.y, f: () => {
      gTrack(c);
      const sit = !!c.seat && ['needOrder', 'waiting', 'eating'].includes(c.state), r = c.pat / c.maxPat;
      c.sk = (c.sk || 0) + ((sit ? 1 : 0) - (c.sk || 0)) * 0.22;
      const mood = c.state === 'leaving' ? (c.angry ? 'angry' : 'happy') : c.state === 'eating' ? 'happy' : r < 0.3 ? 'sad' : 'ok';
      const stt = c.seat, rear = sit && stt && stt.y > stt.ty + 12, toward = stt ? (stt.tx > stt.x ? 1 : -1) : 1;           // front-row chairs: we see their back; back-row: 3/4 turned to the table
      drawPerson(ctx, c.look, c.x, c.y, { moving: c.moving && !sit, side: sit ? 0.55 : c.sd, ph: c.ph, face: sit ? toward : (c.fc || 1), back: sit ? rear : (c.bk && !sit), sit, sitK: c.sk, mood, eat: c.state === 'eating', carry: !!c.bag, t: tm });
      if (c.bag) { ctx.fillStyle = '#ff6b9d'; ctx.fillRect(c.x + 8, c.y + 6, 9, 11); ctx.fillStyle = '#fff'; ctx.fillRect(c.x + 10, c.y + 9, 5, 3); ctx.strokeStyle = '#ff6b9d'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(c.x + 12.5, c.y + 6, 3, Math.PI, 0); ctx.stroke(); }
    } });
  });
  S.staff.forEach(s => { if (!s.run) return; const w = s.run;
    Dr.push({ y: w.y, f: () => {
      gTrack(w);
      drawStaffOn(ctx, s, w.x, w.y, 0.95, { moving: w.moving, side: w.sd, ph: w.ph, face: w.fc || 1, back: w.bk, carry: (w.load && w.load.length > 0) || !!w.trash, t: tm });
      (w.load || []).forEach((r, i) => drawItem(r.item, w.x + 4 + i * 9, w.y + 4 - i * 3, 13));
    } }); });
  { const P = R.player;
    Dr.push({ y: P.y, f: () => {
      gTrack(P); const pu = 1 + Math.sin(tm * 5) * 0.12;
      ctx.strokeStyle = '#ff6b9d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(P.x, P.y + 25, 19 * pu, 7 * pu, 0, 0, 7); ctx.stroke();
      drawPerson(ctx, PLAYER_LOOK, P.x, P.y, { uni: 'player', moving: P.moving, side: P.sd, ph: P.ph, face: P.fc || 1, back: P.bk, carry: !!P.carry || P.trash > 0, t: tm, mood: 'happy' });
      if (P.carry) drawItem(P.carry.item, P.x + 4, P.y + 3, 15);
    } }); }
  Dr.sort((a, b) => a.y - b.y).forEach(d => d.f());
  // overlays: names, patience, speech bubbles, hints
  { const crew = S.staff.filter(x => x.run && (x.role === 'cashier' || x.role === 'packer'));      // name plate hanging under the TAKE-AWAY sign
    if (crew.length && S.take.on) {
      const rows = []; for (let i = 0; i < crew.length; i += 2) rows.push(crew.slice(i, i + 2).map(x => (x.role === 'cashier' ? '💁 ' : '🛍️ ') + x.name).join('  ·  '));
      ctx.font = '700 7px "Segoe UI",sans-serif'; const pw = Math.max(...rows.map(t => ctx.measureText(t).width)) + 8, ph = rows.length * 9 + 3, px = 632 - (Math.max(...rows.map(t => ctx.measureText(t).width)) + 8) / 2, py = 186 - (rows.length - 1) * 9;   // small plate above the crew's heads
      ctx.globalAlpha = 0.82; ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#c99a5b'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px - pw / 2, py, pw, ph, 4) : ctx.rect(px - pw / 2, py, pw, ph); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
      rows.forEach((t, i) => txt(t, px, py + 6 + i * 9, 7, '#6b4a2b'));
    } }
  const nameBoxes = [];                                                  // staff name tags never overlap: a crowded one steps down a line
  S.staff.filter(s => s.run).sort((a, b) => a.run.x - b.run.x).forEach(s => { const w = s.run, hw = s.name.length * 2.9 + 2, crewTag = s.role === 'cashier' || s.role === 'packer', dir = crewTag ? -14 : 14; let ny = crewTag ? w.y - 34 : w.y + 36;   // counter crew: tags above the head (the counter and plaque are below)
    for (let k = 0; k < 4 && nameBoxes.some(b => Math.abs(b.x - w.x) < b.hw + hw && Math.abs(b.y - ny) < 13); k++) ny += dir;
    nameBoxes.push({ x: w.x, y: ny, hw }); w.nameY = ny; });
  S.staff.forEach(s => { if (!s.run) return; const w = s.run;
    const crewTag = s.role === 'cashier' || s.role === 'packer', hov = Math.hypot(hoverPt.x - w.x, hoverPt.y - (w.y - 6)) < 22;
    if (hov || (!crewTag && (!(s.role === 'waiter' || s.role === 'cleaner') || (w.v || 0) < 18))) nameTag(s.name, w.x, hov ? w.y - 40 : (w.nameY || w.y + 36));   // counter crew are listed on the name plate instead   // walking waiters hide their tag so it never covers a table
    if (w.ring > 0) { w.ring -= 1 / 60; if (s.role === 'cashier') txt('💵 ka-ching', w.x + 4, w.y - 38 - (1.4 - w.ring) * 6, 10, '#2b8a3e'); }
    if (w.state === 'taking') txt(s.role === 'chef' ? '🍳' : s.role === 'cashier' ? '🧾' : '📝', w.x + 14, w.y - 24, 14); if (w.trash) { emo('🍽️', w.x - 16, w.y - 18, 14); txt('×' + w.trash, w.x - 16, w.y - 6, 10, '#c92a2a'); } });
  { const P = R.player; ctx.fillStyle = '#d6336c'; ctx.fillRect(P.x - 15, P.y + 33, 30, 13); txt('YOU', P.x, P.y + 39, 10, '#fff');
    if (P.trash) { emo('🍽️', P.x - 20, P.y - 20, 16); txt('×' + P.trash, P.x - 20, P.y - 8, 10, '#c92a2a'); }
    const tg = P.carry ? P.carry.cust : (R.custs.find(c => c.state === 'needOrder') || R.ready[0]);
    if (tg) emo('👇', tg.x, tg.y - (tg.cust ? 46 : 36) + Math.sin(tm * 7) * 5, 22); }
  R.custs.forEach(c => {
    if (['queue', 'walkSeat', 'walkTake', 'needOrder', 'waiting'].includes(c.state)) bar(c.x, c.y - 30, 30, c.pat / c.maxPat, c.pat / c.maxPat > 0.5 ? '#37b24d' : c.pat / c.maxPat > 0.25 ? '#f59f00' : '#e03131');
    if (c.bst !== c.state) { c.bst = c.state; c.bt = tm; }
    const pp = Math.min(1, (tm - (c.bt || 0)) / 0.35), sc = pp < 1 ? 1 + 2.70158 * Math.pow(pp - 1, 3) + 1.70158 * Math.pow(pp - 1, 2) : 1;      // ease-out-back pop
    if (c.state === 'needOrder') { drawBubble(ctx, c.x + 4, c.y - 50, 10.5 * sc, 1 + Math.sin(tm * 8) * 0.08); drawItem(c.item, c.x + 4, c.y - 50, 14 * sc); emo('🔔', c.x + 16, c.y - 60 + Math.sin(tm * 10) * 1.5, 9 * sc); }
    if (c.state === 'waiting') { drawBubble(ctx, c.x + 4, c.y - 50, 9 * sc, 1); drawItem(c.item, c.x + 4, c.y - 50, 12 * sc); }
  });
  // drive-in kiosk, cars, fertilizer lorry
  drawDriveWindow(ctx);
  if (S.drive.owned) { txt('DRIVE-IN', 766, 100, 12, '#fff'); txt(S.drive.on ? 'OPEN' : 'CLOSED', 766, 115, 11, S.drive.on ? '#8ce99a' : '#ffa8a8'); }
  else { txt('🔒 Drive-in', 766, 100, 12, '#ddd'); txt('Lv4 + $1000 earned', 766, 116, 10, '#ddd'); }
  R.cars.forEach(c => {
    drawCarGfx(ctx, c.x, c.y, c.col, c.driver, tm, c.left, !c.left && Math.abs(c.v || 0) < 14);
    if (!c.left) {
      bar(c.x, c.y - 40, 40, c.pat / 80, '#37b24d');
      if (c.state === 'handover') { const f = Math.min(1, c.ht / 0.9); drawItem(c.item, 664 + (c.x - 20 - 664) * f, c.y - 4 - Math.sin(f * Math.PI) * 10, 15); }
      else { drawBubble(ctx, c.x + 36, c.y - 18, 9.5, 1); drawItem(c.item, c.x + 36, c.y - 18, 12); if (c.ready) txt('✔', c.x + 36, c.y + 0, 10, '#2b8a3e'); }
    }
  });
  if (R.truck) {
    const T2 = R.truck;
    drawTruckGfx(ctx, T2.x, T2.y, T2.state === 'leave' ? T2.take : T2.state === 'load' ? Math.round(T2.take * T2.t / T2.dur) : 0, tm);
    if (T2.state === 'load') {
      for (let i = 0; i < 3; i++) { const f = ((T2.t * 1.6 + i / 3) % 1); emo('🌱', BOOTH.x + 36 + (T2.x - 28 - BOOTH.x - 36) * f, BOOTH.y + 6 - Math.sin(f * Math.PI) * 10, 14); }
      bar(T2.x, T2.y - 56, 50, T2.t / T2.dur, '#2b8a3e'); txt(`🌱 ${T2.take}`, T2.x, T2.y - 66, 11, '#2b8a3e');
    } else if (T2.state === 'arrive') txt('Fertilizer buyer', T2.x, T2.y - 54, 10, '#fff');
  }
  drawParticles(tm);
  drawAmbient(tm);
  drawSunlight(tm);
  drawSkyTint();
  drawLampGlow(tm);
  if (ctx.createRadialGradient) {                                          // soft vignette
    const g = ctx.createRadialGradient(W * 0.45, H * 0.5, H * 0.45, W * 0.45, H * 0.5, W * 0.75);
    if (g && g.addColorStop) { g.addColorStop(0, 'rgba(60,20,40,0)'); g.addColorStop(1, 'rgba(60,20,40,0.22)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  }
  R.fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4); txt(f.txt, f.x, f.y, 11, f.col); ctx.globalAlpha = 1; });
}

/* life in the scene: butterflies over the garden, drifting cloud shadows, birds */
function drawSeasonFx(tm) {                                         // snow, petals or bats – whatever suits the real-world season
  const sp = seasonNow(); if (!sp) return;
  if (sp === 'xmas') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 46; i++) { const x = ((i * 97) % 800) + Math.sin(tm * 0.8 + i) * 12, y = (tm * (18 + (i % 5) * 5) + i * 53) % 520 - 10; ctx.beginPath(); ctx.arc((x + 800) % 800, y, 1 + (i % 3) * 0.5, 0, TAU); ctx.fill(); } }
  else if (sp === 'spring') { for (let i = 0; i < 18; i++) { const x = ((i * 131) % 800) + Math.sin(tm * 0.9 + i) * 18, y = (tm * (14 + (i % 4) * 4) + i * 71) % 520 - 10; ctx.fillStyle = i % 2 ? '#ffc9dc' : '#ffb3cd'; ctx.beginPath(); ctx.ellipse((x + 800) % 800, y, 2.6, 1.6, tm + i, 0, TAU); ctx.fill(); } }
  else if (sp === 'halloween') { for (let i = 0; i < 2; i++) { const x = ((tm * (40 + i * 16) + i * 300) % 900) - 50, y = 58 + i * 120 + Math.sin(tm * 3 + i) * 10, w = Math.sin(tm * 14 + i) * 4; ctx.fillStyle = '#2b2230'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 7, y - 6 + w, x - 12, y + 1); ctx.quadraticCurveTo(x - 8, y - 1, x - 5, y + 3); ctx.quadraticCurveTo(x, y + 1, x + 5, y + 3); ctx.quadraticCurveTo(x + 8, y - 1, x + 12, y + 1); ctx.quadraticCurveTo(x + 7, y - 6 + w, x, y); ctx.fill(); } }
}
function drawAmbient(tm) {
  drawSeasonFx(tm);
  const h = hourNow(), day = h >= 6.5 && h < 18.5 && isOpen() || (!isOpen() && h < 18);
  if (!day) return;
  ctx.fillStyle = 'rgba(40,50,90,0.045)';
  for (let i = 0; i < 2; i++) { const x = ((tm * (9 + i * 4) + i * 420) % 1100) - 160; ctx.beginPath(); ctx.ellipse(x, 150 + i * 190, 130, 46, 0, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 3; i++) {                                                    // butterflies
    const x = 40 + ((tm * (12 + i * 5) + i * 230) % 590), y = 438 + Math.sin(tm * 1.7 + i * 2) * 16 + i * 9, fl = Math.abs(Math.sin(tm * 14 + i)) , col = ['#ff8fab', '#ffd43b', '#74c0fc'][i];
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x - 2.4, y, 2.6 * (0.35 + fl), 3.2, -0.4, 0, TAU); ctx.ellipse(x + 2.4, y, 2.6 * (0.35 + fl), 3.2, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a3340'; ctx.fillRect(x - 0.5, y - 2.5, 1, 5);
  }
  for (let i = 0; i < 2; i++) {                                                    // birds crossing the street side
    const x = 690 + ((tm * (20 + i * 9) + i * 140) % 260) - 130 * 0, y = 60 + i * 150 + Math.sin(tm * 2 + i) * 8, w = Math.sin(tm * 11 + i) * 4;
    ctx.strokeStyle = '#4a3340'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 6, y - w); ctx.quadraticCurveTo(x - 2, y - 4 + w, x, y); ctx.quadraticCurveTo(x + 2, y - 4 + w, x + 6, y - w); ctx.stroke();
  }
}
function drawLampGlow(tm) {                                       // warm light pools once it gets dark
  const a = skyTint()[3]; if (a < 0.08 || !ctx.createRadialGradient) return;
  const k = Math.min(1, (a - 0.08) / 0.2), glow = (x, y, r, al) => { const g = ctx.createRadialGradient(x, y, 2, x, y, r); if (!g || !g.addColorStop) return; g.addColorStop(0, `rgba(255,226,140,${(al * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,226,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(542, 52, 46, 0.5); glow(409, 82, 52, 0.35); glow(168, 20, 40, 0.3);
  if (tier().tables >= 6) [130, 255, 380, 505].forEach(x => glow(x, 158, 58, 0.42));
  if (tier().tables >= 9) { glow(192, 220, 70, 0.4); glow(442, 220, 70, 0.4); }
  glow(660, 140, 50, 0.25); ctx.restore();
}
function drawSunlight(tm) {                                       // light beams through the two windows (daytime only)
  const h = hourNow(); if (h < 7.5 || h >= 17.5) return;
  const a = 0.09 + 0.05 * Math.sin((h - 7.5) / 10 * Math.PI), sh = (h - 12.5) * 9;
  ctx.fillStyle = `rgba(255,245,200,${a.toFixed(3)})`;
  [[70, 52], [520, 52]].forEach(([wx, ww]) => { ctx.beginPath(); ctx.moveTo(wx, 134); ctx.lineTo(wx + ww, 134); ctx.lineTo(wx + ww + 70 + sh, 330); ctx.lineTo(wx + 50 + sh, 330); ctx.closePath(); ctx.fill(); });
}
/* wall clock + day/night tint */
function drawWallClock(x, y, r, tm) {
  ctx.fillStyle = '#5b3a1e'; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#fffdf5'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 ? 2 : 3.6; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * (r - 1), y - Math.cos(a) * (r - 1)); ctx.lineTo(x + Math.sin(a) * (r - 1 - l), y - Math.cos(a) * (r - 1 - l)); ctx.stroke(); }
  const m = S.clock % 60, h = (S.clock / 60) % 12, ha = h * Math.PI / 6, ma = m * Math.PI / 30;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#3b2a33'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78); ctx.stroke();
  ctx.fillStyle = '#d6336c'; ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 7); ctx.fill();
}
function skyTint() {                                             // [r, g, b, alpha] for the current hour
  const h = hourNow(), lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  if (h < 5) return [10, 20, 70, 0.34];
  if (h < 7) return [lerp(10, 255, (h - 5) / 2), lerp(20, 170, (h - 5) / 2), lerp(70, 110, (h - 5) / 2), lerp(0.34, 0, (h - 5) / 2)];
  if (h < 17) return [0, 0, 0, 0];
  if (h < 19.5) return [255, 140, 60, lerp(0, 0.13, (h - 17) / 2.5)];
  if (h < 22) return [lerp(255, 10, (h - 19.5) / 2.5), lerp(140, 20, (h - 19.5) / 2.5), lerp(60, 70, (h - 19.5) / 2.5), lerp(0.13, 0.3, (h - 19.5) / 2.5)];
  return [10, 20, 70, 0.34];
}
function drawSkyTint() {
  const [r, g, b, a] = skyTint();
  if (a > 0.005) { ctx.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  if (!isOpen()) {                                               // hanging CLOSED sign at the front door
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(DOOR.x - 40, 414, 80, 32); ctx.fillStyle = '#fff3d6'; ctx.fillRect(DOOR.x - 37, 417, 74, 26);
    txt('🌙 CLOSED', DOOR.x, 425, 11, '#c92a2a'); txt('press OPEN', DOOR.x, 437, 8.5, '#6b4a5a');
  }
}

/* ---------------------------  INPUT  --------------------------- */
const hoverPt = { x: -99, y: -99 };                                       // mouse / finger position on the canvas: staff under it show their name
['mousemove', 'pointermove', 'pointerdown'].forEach(ev => cv.addEventListener(ev, e => { const r = cv.getBoundingClientRect(); hoverPt.x = (e.clientX - r.left) * W / r.width; hoverPt.y = (e.clientY - r.top) * H / r.height; }, { passive: true }));
cv.addEventListener('mouseleave', () => { hoverPt.x = hoverPt.y = -99; });
cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (S.bin.owned && Math.hypot(x - BOOTH.x, y - BOOTH.y) < 44) { callTruck(false); return; }
  if (Math.hypot(x - R.dog.x, y - (R.dog.y - 10)) < 26) { petDog(); return; }
  if (Math.hypot(x - R.cat.x, y - (R.cat.y - 8)) < 24) { petCat(); return; }
  let tx = x, ty = y;
  const c = R.custs.find(c => (c.state === 'needOrder' || c.state === 'waiting') && Math.hypot(c.x - x, c.y - 20 - y) < 36);
  if (c) { tx = c.x; ty = c.y + 22; }
  const it = R.ready.find(q => Math.hypot(q.x - x, q.y - y) < 26);
  if (it) { tx = it.x; ty = READY_STAND_Y; }
  R.player.tx = Math.max(14, Math.min(626, tx)); R.player.ty = Math.max(134, Math.min(480, ty));
});
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k.startsWith('arrow')) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
document.querySelectorAll('#dpad button').forEach(b => {
  const k = b.dataset.k, set = v => ev => { ev.preventDefault(); keys[k] = v; b.classList.toggle('on', v); R.player.tx = null; };
  b.addEventListener('pointerdown', set(true)); b.addEventListener('pointerup', set(false));
  b.addEventListener('pointercancel', set(false)); b.addEventListener('pointerleave', set(false));
  b.addEventListener('contextmenu', ev => ev.preventDefault());
});
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

/* ---------------------------  ACTIONS  --------------------------- */
function spend(c) { if (S.money < c) { toast('Not enough money 💸', 'bad'); return false; } S.money -= c; return true; }
const CAND_ROLES = ['waiter', 'chef', 'cashier', 'packer'];
function mkCand(role) {
  const trait = pick(['fast', 'friendly', 'efficient', 'none', 'none']), g = Math.random() < 0.5 ? 'f' : 'm';
  return { role, trait, g, name: freshName(g), cost: Math.round(ROLES[role].hire * (trait === 'none' ? 1 : 1.15)) };
}
/* one candidate for every role you can still hire (limit not reached, unlocked) – so a waiter is always on offer while there is room */
function ensureCands() {
  R.cands = (R.cands || []).filter(c => roleOpen(c.role) && !roleFull(c.role));
  CAND_ROLES.forEach(r => { if (roleOpen(r) && !roleFull(r) && !R.cands.some(c => c.role === r)) R.cands.push(mkCand(r)); });
  R.cands.sort((a, b) => CAND_ROLES.indexOf(a.role) - CAND_ROLES.indexOf(b.role));
}
function genCands() { R.cands = []; ensureCands(); }
const A = {
  tab: k => { R.ui.tab = k; R.ui.plot = null; R.ui.fire = false; },
  upMach: k => { const l = S.mach[k]; if (l >= machMax()) return; if (spend(machUpCost(k, l))) { S.mach[k]++; toast(`${MACH[k].name} upgraded to L${S.mach[k]}`, 'good'); } },
  buyMach: k => { if (S.level < MACH[k].unlock) return; if (spend(MACH[k].cost)) { S.mach[k] = 1; layoutReady(); toast(`${MACH[k].name} installed!`, 'good'); } },
  buyLounge: () => {
    if (S.level < LOUNGE_LVL) return toast(`🛋️ The sofa lounge unlocks at level ${LOUNGE_LVL}`, 'bad');
    if (S.terrace >= loungeMax()) return toast(S.tier >= 4 ? 'The terrace is full – both lounges are built' : 'Upgrade to Grand Bistro for room for a second terrace lounge', 'bad');
    if (spend(loungeCost())) { S.terrace++; rebuildSeats(); snd('level'); toast('🛋️ Terrace lounge built in the front garden! Groups of 5–6 can come now, and guests there are more patient.', 'lv'); }
  },
  buyTable: () => { if (S.tables >= tier().tables) return toast('Upgrade the shop for more space first', 'bad'); if (spend(60 * Math.pow(1.6, S.tables))) { S.tables++; rebuildSeats(); } },
  upTier: () => { const n = TIERS[S.tier]; if (!n) return; if (S.level < n.lvl) return toast('Reach level ' + n.lvl, 'bad'); if (spend(n.cost)) { S.tier++; toast(`🏗️ Shop upgraded to ${n.name}!`, 'lv'); } },
  toggleShop: () => { if (!S.open) openShop(); else if (confirm('Close the shop for today?\n\nThe day ends now; guests already inside will finish.')) endDay(false); },
  hireRole: role => {
    if (role !== 'cleaner' || S.level < CLEANER_LVL) return;
    if (roleFull('cleaner')) return toast(`Cleaner limit reached (${roleLimit('cleaner')}) – upgrade the shop for one more`, 'bad');
    if (S.staff.length >= tier().staff) return toast('Staff limit reached – upgrade the shop', 'bad');
    if (spend(ROLES.cleaner.hire)) { const g = Math.random() < 0.5 ? 'f' : 'm'; const nm = freshName(g); S.staff.push({ id: S.nextId++, role: 'cleaner', name: nm, g, lvl: 1, trait: 'none', served: 0 }); toast(`🧹 ${nm} hired as Cleaner – waiters will now only take orders & serve food`, 'good'); }
  },
  hire: i => { const c = R.cands[i]; if (!c) return; if (!roleOpen(c.role) || roleFull(c.role)) { genCands(); return toast(roleFull(c.role) ? `${ROLES[c.role].name} limit reached (${roleLimit(c.role)}) – upgrade the shop to allow one more` : 'That role is not unlocked yet', 'bad'); } if (S.staff.length >= tier().staff) return toast('Staff limit reached – upgrade the shop', 'bad'); if (spend(c.cost)) { S.staff.push({ id: S.nextId++, role: c.role, name: c.name, g: c.g, lvl: 1, trait: c.trait, served: 0 }); R.cands.splice(i, 1); ensureCands(); toast(`${c.name} hired as ${roleName(c)}`, 'good'); } },
  upTray: id => { const s = S.staff.find(x => x.id == id); if (s && (s.tray || 0) < 3 && spend(trayCost(s))) { s.tray = (s.tray || 0) + 1; toast(`🍽️ ${s.name} can now carry ${trayCap(s)} orders per trip`, 'good'); } },
  upStaff: id => { const s = S.staff.find(x => x.id == id); if (s && s.lvl < 8 && spend(upCost(s))) { s.lvl++; toast(`${s.name} is now level ${s.lvl}`, 'good'); } },
  fireMode: () => { R.ui.fire = !R.ui.fire; },
  fire: id => { const s = S.staff.find(x => x.id == id); if (s && confirm(`Really dismiss ${s.name}?\n\nThis cannot be undone.`)) { S.staff = S.staff.filter(x => x !== s); R.ui.fire = false; } },
  refresh: () => { if (spend(15)) genCands(); },
  takeOn: () => { S.take.on = !S.take.on; },
  takeMix: v => { S.take.mix = +v; },
  buyDrive: () => { if (driveUnlocked() && spend(1500)) { S.drive.owned = true; toast('🚗 Drive-in opened! Orders are made & served automatically.', 'lv'); } },
  driveOn: () => { S.drive.on = !S.drive.on; },
  throttle: v => { S.drive.throttle = +v; },
  upDrive: () => { const c = Math.round(1200 * Math.pow(2, S.drive.lvl)); if (S.drive.lvl < 5 && spend(c)) S.drive.lvl++; },
  buyBin: () => { if (binUnlocked() && spend(250)) { S.bin.owned = true; toast('♻️ Recycle booth ready! Customer waste becomes fertilizer.', 'lv'); } },
  upBin: () => { if (S.bin.lvl < 6 && spend(Math.round(400 * Math.pow(1.9, S.bin.lvl)))) S.bin.lvl++; },
  binAuto: () => { S.bin.auto = !S.bin.auto; },
  callTruck: () => callTruck(false),
  plot: i => {
    const p = S.plots[i];
    if (S.level < 5) return;
    if (!p.own) { const c = Math.round(400 * Math.pow(1.5, S.plots.filter(x => x.own).length)); if (spend(c)) { p.own = true; toast('📍 Space purchased', 'good'); R.ui.plot = i; } }
    else R.ui.plot = R.ui.plot === i ? null : i;
  },
  build: k => { const i = R.ui.plot, p = S.plots[i]; const d = BUILD[k]; if (S.level < d.lvl) return toast('Reach level ' + d.lvl, 'bad'); if (spend(d.cost)) { p.b = k; p.lvl = 1; toast(`${d.e} ${d.name} built!`, 'good'); } },
  collect: i => {
    const p = S.plots[i]; if (!p || !p.b) return;
    const cash = Math.floor(p.cash || 0), n = Math.floor(p.stock || 0), g = MAKES[p.b]; let msg = '';
    if (cash > 0) { gain(cash); msg += `+$${cash} `; p.cash -= cash; }
    if (n > 0) {
      if (g === 'fert') { if (S.bin.owned) { S.bin.fert += n; msg += `♻️ ${n} fertilizer to the eco booth `; } else { const m = Math.round(n * fertPrice()); gain(m); msg += `♻️ fertilizer sold +$${m} `; } p.stock -= n; }
      else { const put = Math.min(n, PANTRY_CAP - (S.goods[g] || 0)); S.goods[g] = (S.goods[g] || 0) + put; msg += `${GOODS[g].e} ${put} ${GOODS[g].name.toLowerCase()} to the shop pantry `; if (put < n) msg += '(pantry full) '; p.stock -= put; }
    }
    if (msg) { toast('📦 ' + BUILD[p.b].name + ': ' + msg, 'good'); snd('coin'); } else toast('Nothing ready yet – production takes time', 'bad');
  },
  collectAll: () => { S.plots.forEach((p, i) => { if (p.b) A.collect(i); }); },
  upBuild: () => { const p = S.plots[R.ui.plot]; if (p.lvl < 5 && spend(Math.round(BUILD[p.b].cost * Math.pow(1.7, p.lvl)))) p.lvl++; },
  demolish: () => { const p = S.plots[R.ui.plot]; if (confirm('Demolish this building? (no refund)')) { p.b = null; p.lvl = 0; } },
  deco: id => { const d = DECOR.find(x => x.id === id); if ((S.deco[id] || 0) >= d.max) return; if (spend(Math.round(d.cost * Math.pow(1.25, S.deco[id] || 0)))) S.deco[id] = (S.deco[id] || 0) + 1; },
  visit: id => goTo(id),
  collectTill: id => { const v = Math.round(vaultOf(id)); if (v < 1) return; S.vault[id] = 0; gain(v); snd('coin'); toast(`💰 Collected $${fmt(v)} from the ${CITIES.find(c => c.id === id).name} till`, 'good'); },
  collectTills: () => { let t = 0; CITIES.forEach(c => { if (c.id !== 'home') { const v = Math.round(vaultOf(c.id)); if (v >= 1) { t += v; S.vault[c.id] = 0; } } }); if (t) { gain(t); snd('coin'); toast(`💰 Collected $${fmt(t)} from all branch tills`, 'good'); } },
  goHome: () => goTo('home'),
  city: id => { const c = CITIES.find(x => x.id === id); if (!S.cities[id]) { if (S.level < c.lvl) return; if (spend(c.cost)) { S.cities[id] = 1; toast(`🌍 Opened a shop in ${c.name}!`, 'lv'); } } else if (S.cities[id] < 5 && spend(Math.round(c.cost * 0.6 * Math.pow(1.8, S.cities[id])))) S.cities[id]++; },
};
$('#body').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  snd('click'); A[b.dataset.a](b.dataset.k); render(true);
});
['pointerdown', 'mousedown', 'touchstart'].forEach(ev => $('#panel').addEventListener(ev, () => { panelHeld = true; }, { passive: true }));
['pointerup', 'pointercancel', 'mouseup', 'touchend', 'touchcancel'].forEach(ev => window.addEventListener(ev, () => { setTimeout(() => { panelHeld = false; }, 60); }));
window.addEventListener('blur', () => { panelHeld = false; });
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { A.tab(b.dataset.k); render(true); } });
$('#pace').addEventListener('input', e => { S.pace = e.target.value / 100; $('#paceV').textContent = e.target.value + '%'; });
function syncBtns() {
  $('#sound').textContent = S.mute ? '🔇' : '🔊';
  { const c = cityNow(); $('#where').textContent = c.flag + ' ' + c.name; $('#homebtn').style.display = S.at === 'home' ? 'none' : ''; }
  { const op = isOpen(), pr = PERIODS[periodNow()]; $('#clock').innerHTML = `${op ? (dineOpen() ? pr.e : '🛍️') : '🌙'} <b>${fmtClock()}</b> · Day ${S.day} · ${op ? (dineOpen() ? pr.n : 'Take-away only') : 'Closed'}`; $('#clock').className = 'stat clock' + (op ? '' : ' shut'); $('#openbtn').textContent = op ? '⏹ Close shop' : '🔓 Open shop'; $('#openbtn').className = 'b sm ' + (op ? 'ghost' : 'pulse'); }
  $('#daily').style.display = dailyReady() ? '' : 'none';
  const P = R.player, need1 = R.custs.some(c => c.state === 'needOrder');
  $('#hint').textContent = !isOpen() ? `🔓 The shop is closed. Press “Open shop” in the top bar to start day ${S.day} – the clock starts at 06:00 and the dining room closes at 22:00 and the take-away counter at 24:00.` : !dineOpen() ? '🛍️ Dining room closed – the take-away counter and drive-in serve until 24:00. Take orders at the counter (right side) and hand over the bags.' : P.carry ? `You are carrying ${P.carry.item.e} ${P.carry.item.name} – walk to the customer waiting for it 👇`
    : P.trash ? `You are carrying ${P.trash} dirty dish(es) – take them to the 🗑️ bin at the back of the shop.`
    : R.dirty.length >= 2 ? 'Tables are getting messy – walk over the 🍽️ icons to collect dishes, then dump them in the bin (messy shop = fewer customers).'
    : need1 ? 'Walk up to a customer with a 🔔 bubble to take their order (waiters help too).'
    : R.ready.length ? 'An order is ready! Walk to the PICK-UP counter, grab it, then serve the customer.'
    : 'You are the 🙋 – move with arrow keys / WASD / the on-screen D-pad. Take orders and serve food yourself!';
  const q = R.custs.filter(c => c.state === 'queue').length, ordering = R.custs.filter(c => c.state === 'needOrder').length, dirty = dirtyTotal();
  const chip = (ic, label, n, warn) => `<span class="chip${warn ? ' warn' : ''}">${ic} ${label} <b>${n}</b></span>`;
  $('#status').innerHTML = chip('🚪', 'Waiting', q, q >= 4) + chip('🔔', 'Need order', ordering, ordering >= 3) + chip('🍳', 'Cooking', R.jobs.length, R.jobs.length >= 8) + chip('🛎️', 'Ready', R.ready.length, R.ready.length >= 4) + chip('🍽️', 'Dirty', dirty, dirty >= 6) + chip('🚗', 'Cars', R.cars.length, false) + chip('🧽', 'Clean', Math.round(cleanliness() * 100) + '%', cleanliness() < 0.6) + (S.at === 'home' && S.plots.some(p => p.b) ? chip('📦', 'City ready', '$' + Math.floor(readyCash()), readyCash() >= 300) : '');
  const g = GOALS[S.goal];
  $('#goal').textContent = g ? `🎯 Goal ${S.goal + 1}/${GOALS.length}: ${g.t}  (reward $${fmt(g.r)})` : '🏆 All goals complete - keep growing your empire!';
}
$('#sound').addEventListener('click', () => { S.mute = !S.mute; syncBtns(); snd('click'); });
$('#daily').addEventListener('click', () => { claimDaily(); syncBtns(); });
$('#homebtn').addEventListener('click', () => { goTo('home'); });
$('#openbtn').addEventListener('click', () => { A.toggleShop(); syncBtns(); });
$('#clock').addEventListener('click', () => { A.toggleShop(); syncBtns(); });
$('#share').addEventListener('click', () => {
  const t = `🍰 My City & Sweet shop: Level ${S.level}, $${fmt(S.earned)} earned, ${S.served} happy customers, ${S.rating.toFixed(1)}★. Can you beat me?`;
  if (navigator.share) navigator.share({ title: 'City & Sweet', text: t, url: location.href }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Score copied – paste it on social media!', 'good'));
});
$('#reset').addEventListener('click', () => { if (confirm('Reset ALL progress?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } });

/* ---------------------------  PANELS  --------------------------- */
const TABS = [['shop', '🏪 Shop'], ['staff', '👥 Staff'], ['svc', '🚗 Services'], ['city', '🏙️ City'], ['map', '🗺️ Map']];
const btn = (label, a, k, cost, extra = '') => `<button class="b ${extra}" data-a="${a}" ${k !== undefined ? `data-k="${k}"` : ''} ${cost !== undefined && S.money < cost ? 'disabled' : ''}>${label}</button>`;
const $$ = n => '$' + fmt(n);

function pShop() {
  let h = `<h3>🏗️ ${S.at === 'home' ? 'Your Shop' : cityNow().flag + ' ' + cityNow().name + ' shop'}</h3>`;
  const n = TIERS[S.tier];
  if (S.at !== 'home' && vaultOf(S.at) >= 1) h += `<div class="card"><div class="ic">💰</div><div class="tx"><b>Till: $${fmt(Math.round(vaultOf(S.at)))}</b><small>Takings stored while you were away – add them to your total.</small></div>${btn('Collect', 'collectTill', S.at, undefined, 'sm')}</div>`;
  h += `<div class="card"><div class="ic">${tier().sign}</div><div class="tx"><b>${tier().name}</b>
    <small>Tables ${S.tables}/${tier().tables} (${S.tables * 4 + S.lounge.length * 2 + S.terrace * 6} seats) · Prices ×${tier().price} · Customers ×${tier().rate} · Staff ≤ ${tier().staff}</small></div>
    ${btn('+ Table ' + $$(Math.round(60 * Math.pow(1.6, S.tables))), 'buyTable', undefined, Math.round(60 * Math.pow(1.6, S.tables)), S.tables >= tier().tables ? 'ghost' : '')}</div>`;
  if (n) h += `<div class="card ${S.level < n.lvl ? 'lock' : ''}"><div class="ic">${n.sign}</div><div class="tx"><b>Upgrade → ${n.name}</b>
    <small>Benefits: ${n.tables} tables · prices ×${n.price} · customers ×${n.rate} · more patience · ${n.staff} staff slots · <b>+1 of each staff role</b></small><small>Needs level ${n.lvl}</small></div>
    ${btn($$(n.cost), 'upTier', undefined, n.cost)}</div>`;
  { const full = S.terrace >= loungeMax(), lk = S.level < LOUNGE_LVL;
    h += `<div class="card ${lk ? 'lock' : ''}"><div class="ic">🛋️</div><div class="tx"><b>Terrace sofa lounge${lk ? ' — unlocks at level ' + LOUNGE_LVL : ' (' + S.terrace + '/' + loungeMax() + ')'}</b>
      <small>Built in the front garden · seats 6 · brings groups of 5–6 · guests wait 25 s longer · <b>uses no table space</b></small><small>${lk ? '🔒 Needs level ' + LOUNGE_LVL + ' (you are level ' + S.level + ')' : full ? (S.tier >= 4 ? 'Terrace is full' : 'Second lounge: upgrade to Grand Bistro') : 'Ready to build'}</small></div>
      ${btn($$(loungeCost()), 'buyLounge', undefined, loungeCost(), lk || full ? 'ghost' : '')}</div>`; }
  h += `<h3>⚙️ Machines</h3>`;
  for (const [k, m] of Object.entries(MACH)) {
    const l = S.mach[k];
    if (!l) { h += `<div class="card ${S.level < m.unlock ? 'lock' : ''}"><div class="ic">${m.e}</div><div class="tx"><b>${m.name}</b><small>${S.level < m.unlock ? '🔒 Unlocks at level ' + m.unlock : 'Ready to install'}</small></div>${S.level >= m.unlock ? btn($$(m.cost), 'buyMach', k, m.cost) : ''}</div>`; continue; }
    const c = machUpCost(k, l);
    h += `<div class="card"><div class="ic">${m.e}</div><div class="tx"><b>${m.name} L${l}</b><small>Speed ×${machSpeed(l).toFixed(2)} · ${machSlots(l)} parallel slot(s)</small></div>${l < machMax() ? btn('⬆ ' + $$(c), 'upMach', k, c) : '<span class="pill">MAX</span>'}</div>`;
  }
  { const pan = Object.keys(GOODS).filter(k => (S.goods[k] || 0) > 0).map(k => `<span class="pill">${GOODS[k].e} ${GOODS[k].name} ×${Math.floor(S.goods[k])}</span>`).join(' ');
    h += `<h3>🧺 Pantry</h3><small>Goods from your city buildings. A matching order uses 1 unit: it cooks 50% faster and sells for +12%.</small><div class="row">${pan || '<small>Empty – build a Fruit Farm, Bakery… in the City tab and collect their goods.</small>'}</div>`; }
  h += `<h3>📋 Menu</h3><small>🕒 You open the shop each day (06:00–${CLOSE_H}:00) · right now people want <b>${PERIODS[periodNow()].n.toLowerCase()}</b> – the menu board shows the best sellers.</small><div class="row">`;
  ITEMS.filter(inMenu).forEach(i => { const ok = S.level >= i.lvl && S.mach[i.m]; h += `<span class="pill" style="opacity:${ok ? 1 : .45}">${i.e} ${i.name} ${ok ? $$(Math.round(priceOf(i))) : '🔒L' + i.lvl}</span>`; });
  return h + '</div>';
}
function pStaff() {
  ensureCands();
  const wt = wageTotal();
  let h = `<h3>👥 Team (${S.staff.length}/${tier().staff})</h3><small>Payday in ${Math.ceil(R.payT)}s · total wages <b>${$$(wt)}</b> (pace ${Math.round(S.pace * 100)}% → wages ×${(S.pace * S.pace).toFixed(2)})</small>`;
  h += `<div class="card"><div class="ic">📏</div><div class="tx"><b>Team limits for a ${tier().name}</b><div class="row">${['waiter', 'chef', 'cashier', 'packer', 'cleaner'].filter(r => roleOpen(r)).map(r => `<span class="pill" style="${roleFull(r) ? 'background:#ffe3e3;color:#c92a2a' : ''}">${ROLES[r].e} ${ROLES[r].name} ${roleCount(r)}/${roleLimit(r)}</span>`).join(' ')}</div><small>Each shop upgrade allows <b>one more of every role</b> (and a bigger team). Need more chefs, packers or cleaners? Upgrade the shop.</small></div></div>`;
  S.staff.forEach(s => {
    h += `<div class="card"><div class="ic"><img src="${staffIcon(s)}" width="44" height="54" alt=""></div><div class="tx"><b>${s.name}</b> · ${roleName(s)} L${s.lvl}
      <small>${ROLES[s.role].desc}${s.trait !== 'none' ? ' · ' + TRAITS[s.trait].name + ' (' + TRAITS[s.trait].d + ')' : ''}</small>
      <small>Wage ${$$(wage(s))}/payday · served ${s.served}</small>${s.role === 'waiter' ? `<small>🍽️ Tray: takes &amp; carries <b>${trayCap(s)}</b> order(s) per trip</small>` : ''}</div>
      <div style="display:flex;flex-direction:column;gap:4px">${s.lvl < 8 ? btn('⬆ ' + $$(upCost(s)), 'upStaff', s.id, upCost(s), 'sm') : '<span class="pill">MAX</span>'}${s.role === 'waiter' ? ((s.tray || 0) < 3 ? btn('🍽️ Tray ' + $$(trayCost(s)), 'upTray', s.id, trayCost(s), 'sm blue') : '<span class="pill">TRAY MAX</span>') : ''}</div></div>`;
  });
  const nCl = staffBy('cleaner').length;
  h += `<h3>🧹 Cleaning crew</h3><div class="card ${S.level < CLEANER_LVL ? 'lock' : ''}"><div class="ic">🧹</div><div class="tx"><b>Cleaner</b> <span class="pill">${nCl}/${roleLimit('cleaner')}</span>
    <small>${ROLES.cleaner.desc}</small><small>${S.level < CLEANER_LVL ? '🔒 Unlocks at level ' + CLEANER_LVL : 'Wage ' + $$(ROLES.cleaner.wage) + '/payday'}</small></div>
    ${S.level >= CLEANER_LVL && nCl < roleLimit('cleaner') ? btn('Hire ' + $$(ROLES.cleaner.hire), 'hireRole', 'cleaner', ROLES.cleaner.hire) : ''}</div>`;
  h += `<h3>⚙️ Manage team</h3>`;
  if (!R.ui.fire) h += `<div class="row">${btn('🚪 Show dismiss options…', 'fireMode', undefined, undefined, 'sm ghost')}</div><small>Dismissing staff is hidden here so it can't be tapped by accident.</small>`;
  else h += `<div class="card" style="background:#fff0f0"><div class="tx"><b>⚠️ Dismiss staff</b><small>Tap a name, then confirm. This cannot be undone and the hiring fee is not refunded.</small>
    <div class="row">${S.staff.map(s => btn('Dismiss ' + s.name, 'fire', s.id, undefined, 'sm red')).join('')}</div>${btn('✖ Cancel', 'fireMode', undefined, undefined, 'sm ghost')}</div></div>`;
  h += `<h3>🧾 Candidates ${btn('🔄 $15', 'refresh', undefined, 15, 'sm ghost')}</h3>`;
  R.cands.forEach((c, i) => { h += `<div class="card"><div class="ic"><img src="${staffIcon(c)}" width="44" height="54" alt=""></div><div class="tx"><b>${c.name}</b> · ${roleName(c)}<small>${ROLES[c.role].desc}</small><small>${c.trait !== 'none' ? TRAITS[c.trait].name + ' – ' + TRAITS[c.trait].d : 'Steady worker'}</small></div>${btn('Hire ' + $$(c.cost), 'hire', i, c.cost)}</div>`; });
  return h;
}
function pSvc() {
  const D = S.drive, B = S.bin;
  let h = `<h3>🛍️ Dine-in &amp; Take-away</h3>
    <div class="card"><div class="ic">🛍️</div><div class="tx"><b>Take-away counter</b>
      <small>🕒 Dining room: 06:00–22:00 · <b>take-away counter &amp; drive-in: until 24:00</b> (late-night customers order only there – keep take-away switched on).</small>
      <small>Take-away guests use their own counter (max 3 waiting) – never your tables – and leave with a bag. Dine-in guests can sit at any table and may order again after finishing. Pays ~5% less, but frees your tables for dine-in groups.</small>
      <div class="row seg">${[0, 0.2, 0.4, 0.6].map(v => `<button class="${S.take.mix === v ? 'on' : ''}" data-a="takeMix" data-k="${v}">${v * 100}% take-away</button>`).join('')}</div></div>
      ${btn(S.take.on ? '⏸ Close' : '▶ Open', 'takeOn', undefined, undefined, 'sm ' + (S.take.on ? 'red' : 'green'))}</div>
    <h3>🚗 Drive-in (automated)</h3>`;
  if (!D.owned) h += `<div class="card ${driveUnlocked() ? '' : 'lock'}"><div class="ic">🚗</div><div class="tx"><b>Drive-in window</b><small>Cars order, machines make it instantly in the queue and it is handed over with <b>no waiters needed</b>. Pays +10%.</small><small>Needs level 4 and $1,000 earned (${$$(S.earned)} so far)</small></div>${btn('$1,500', 'buyDrive', undefined, 1500)}</div>`;
  else {
    const up = Math.round(1200 * Math.pow(2, D.lvl));
    h += `<div class="card"><div class="ic">🚗</div><div class="tx"><b>Drive-in L${D.lvl}</b><small>Max ${2 + D.lvl} cars waiting · ${D.lvl > 1 ? '+' + (25 * (D.lvl - 1)) + '% traffic' : 'base traffic'}</small>
      <div class="row seg">${[0.25, 0.5, 0.75, 1].map(v => `<button class="${D.throttle === v ? 'on' : ''}" data-a="throttle" data-k="${v}">${v * 100}% flow</button>`).join('')}</div></div>
      <div style="display:flex;flex-direction:column;gap:4px">${btn(D.on ? '⏸ Close' : '▶ Open', 'driveOn', undefined, undefined, 'sm ' + (D.on ? 'red' : 'green'))}${D.lvl < 5 ? btn('⬆ ' + $$(up), 'upDrive', undefined, up, 'sm') : ''}</div></div>
      <small>Drive-in shares your machines with dine-in guests – lower the flow or work pace if the kitchen is overloaded.</small>`;
  }
  h += `<h3>♻️ Recycle Booth</h3>`;
  if (!B.owned) h += `<div class="card ${binUnlocked() ? '' : 'lock'}"><div class="ic">🗑️</div><div class="tx"><b>Recycle machine</b><small>Dirty dishes you and your waiters collect from tables go into the shop dustbin. Install the recycler to turn them into fertilizer, sold at the booth outside.</small><small>The dustbin is free; the recycler needs level 3</small></div>${btn('$250', 'buyBin', undefined, 250)}</div>`;
  else {
    const up = Math.round(400 * Math.pow(1.9, B.lvl));
    h += `<div class="card"><div class="ic">🏪</div><div class="tx"><b>Recycle booth L${B.lvl}</b>
      <small>Dishes in bin: ${B.waste.toFixed(1)} · Cleaned so far: ${S.cleaned || 0} · Fertilizer: <b>${Math.floor(B.fert)}</b> · Price ${$$(Math.round(fertPrice()))} each (+10% bulk) · Sold ${B.sold}</small><small>🚚 ${truckStatus()} · a truck takes up to ${truckCap()} per visit</small>
      <div class="mini"><i style="width:${Math.min(100, B.waste * 10)}%"></i></div></div>
      <div style="display:flex;flex-direction:column;gap:4px"><button class="b sm green" data-a="callTruck" ${R.truck || B.fert < 1 ? 'disabled' : ''}>📞 Call truck</button>${btn('Auto-call: ' + (B.auto ? 'ON' : 'OFF'), 'binAuto', undefined, undefined, 'sm ghost')}${B.lvl < 6 ? btn('⬆ ' + $$(up), 'upBin', undefined, up, 'sm') : ''}</div></div>`;
  }
  return h;
}
function pCity() {
  let h = `<h3>🏙️ City Spaces</h3>`;
  if (S.at !== 'home') return h + `<div class="card lock"><div class="ic">🏙️</div><div class="tx">Your city buildings (farm, bakery…) stand next to the flagship shop in <b>Sweetville</b>. Go home to collect from them.</div>${btn('🏠 Go home', 'goHome', undefined, undefined, 'sm')}</div>` + pDeco();
  if (S.level < 5) return h + `<div class="card lock"><div class="ic">🔒</div><div class="tx">Reach <b>level 5</b> to buy land near your shop and build food-related buildings. (You are level ${S.level})</div></div>` + pDeco();
  const cost = Math.round(400 * Math.pow(1.5, S.plots.filter(x => x.own).length));
  const nb = S.plots.filter(p => p.b).length;
  h += `<small>Next space costs ${$$(cost)} · buildings make <b>${$$(Math.round(plotsInc() * 10) / 10)}/s</b> + goods (collect them by hand) · branch shops earn ${$$(Math.round(passiveInc() * 10) / 10)}/s while open into their tills (Map tab → Collect)</small>`;
  if (nb) h += `<div class="card"><div class="ic">📦</div><div class="tx"><b>Ready to collect: ${$$(Math.floor(readyCash()))}</b><small>${S.plots.filter(p => p.b).map(p => (MAKES[p.b] === 'fert' ? '♻️' : GOODS[MAKES[p.b]].e) + Math.floor(p.stock || 0)).join(' ')} · goods go to the shop pantry</small></div>${btn('Collect all', 'collectAll', undefined, undefined, 'sm')}</div>`;
  h += `<div class="grid" style="margin-top:6px">`;
  S.plots.forEach((p, i) => { h += `<div class="plot ${p.own ? 'own' : ''} ${R.ui.plot === i ? 'sel' : ''}" data-a="plot" data-k="${i}">${p.b ? `<span class="e">${BUILD[p.b].e}</span>L${p.lvl}${(p.cash || 0) >= 5 || (p.stock || 0) >= 1 ? '<span class="dot">●</span>' : ''}` : p.own ? '<span class="e">🟩</span>Empty' : '<span class="e">➕</span>' + $$(cost)}</div>`; });
  h += '</div>';
  const i = R.ui.plot;
  if (i !== null && S.plots[i].own) {
    const p = S.plots[i];
    if (p.b) {
      const d = BUILD[p.b], up = Math.round(d.cost * Math.pow(1.7, p.lvl));
      const g = MAKES[p.b], gd = g === 'fert' ? { e: '♻️', name: 'Fertilizer', d: 'sold at the eco booth' } : GOODS[g];
      h += `<div class="card"><div class="ic">${d.e}</div><div class="tx"><b>${d.name} L${p.lvl}</b><small>${d.d} (now ${(d.pv * p.lvl * 100).toFixed(0)}%)</small>
        <small>🏭 Makes ${gd.e} <b>${gd.name}</b> – 1 every ${(1 / plotMake(p)).toFixed(0)}s · ${g === 'fert' ? 'goes to your eco booth' : 'fresh ' + gd.d + ' cook 50% faster &amp; sell +12%'}</small>
        <small>📦 Stock <b>${Math.floor(p.stock || 0)}/${plotStockCap(p)}</b> · 💰 Cash <b>${$$(Math.floor(p.cash || 0))}</b> (max ${$$(Math.round(plotCashCap(p)))})</small></div>
        <div style="display:flex;flex-direction:column;gap:4px">${btn('Collect', 'collect', i, undefined, 'sm')}${p.lvl < 5 ? btn('⬆ ' + $$(up), 'upBuild', undefined, up, 'sm') : '<span class="pill">MAX</span>'}${btn('Demolish', 'demolish', undefined, undefined, 'sm red')}</div></div>`;
    } else {
      h += `<h3>🔨 Build on this space</h3>`;
      Object.entries(BUILD).forEach(([k, d]) => { h += `<div class="card ${S.level < d.lvl ? 'lock' : ''}"><div class="ic">${d.e}</div><div class="tx"><b>${d.name}</b><small>${d.d} · income ${d.inc}/s · needs Lv ${d.lvl}</small></div>${btn($$(d.cost), 'build', k, d.cost)}</div>`; });
    }
  }
  return h + pDeco();
}
function pDeco() {
  let h = `<h3>🌸 Beautify the City <small>(beauty ${beauty().toFixed(1)} → +${beauty().toFixed(0)}% customers & fertilizer sales)</small></h3>`;
  DECOR.forEach(d => { const n = S.deco[d.id] || 0, c = Math.round(d.cost * Math.pow(1.25, n)); h += `<div class="card"><div class="ic">${d.e}</div><div class="tx"><b>${d.name}</b> <span class="pill">${n}/${d.max}</span><small>+${d.b} beauty each</small></div>${n < d.max ? btn($$(c), 'deco', d.id, c) : '<span class="pill">MAX</span>'}</div>`; });
  return h;
}
function pMap() {
  let h = `<h3>🗺️ World Map</h3><small>Open a branch, then <b>visit</b> it and run it yourself: every city has its own tables, machines, staff and clock, and pays higher prices. Each branch opens and closes by itself (<b>06:00–22:00</b>, until <b>24:00</b> if it has take-away or drive-in) and keeps its takings in a till – even while the game is closed. Press <b>Collect</b> to add them to your total (a till holds ${VAULT_HOURS} hours of sales).</small>`;
  if (vaultTotal() >= 1) h += `<div class="card"><div class="ic">💰</div><div class="tx"><b>All tills: $${fmt(Math.round(vaultTotal()))}</b><small>Waiting to be collected from your branches.</small></div>${btn('Collect all', 'collectTills', undefined, undefined, 'sm')}</div>`;
  CITIES.forEach(c => {
    const l = S.cities[c.id], here = S.at === c.id, price = CITY_THEME[c.id].price;
    if (c.id === 'home') { h += `<div class="card"><div class="ic">${c.flag}</div><div class="tx"><b>${c.name}</b><small>Your flagship city · prices ×${price}</small></div>${here ? '<span class="pill">YOU ARE HERE</span>' : btn('Go home', 'goHome', undefined, undefined, 'sm')}</div>`; return; }
    const up = Math.round(c.cost * 0.6 * Math.pow(1.8, l || 1));
    const su = CITY_SETUP[c.id], sp = CITY_MENU(c.id).map(i => i.e + ' ' + i.name).join(' · ');
    h += `<div class="card ${!l && S.level < c.lvl ? 'lock' : ''}"><div class="ic">${c.flag}</div><div class="tx"><b>${c.name}</b> – ${c.country}<small>🏪 Opens as ${su ? su.motto : 'a branch'} · 🍴 Local specials: ${sp}</small><small>${l ? 'Manager L' + l + ' · earns ' + $$(c.inc * l) + '/s while open' : 'Needs level ' + c.lvl + ' · away income ' + $$(c.inc) + '/s'} · prices ×${price}</small>${l ? (here ? '' : `<small>${branchOpenAt(c.id, new Date()) ? '🟢 Open now – closes ' + branchClose(c.id) + ':00' : '🌙 Closed – opens 06:00'} · 💰 till $${fmt(Math.round(vaultOf(c.id)))}</small>`) : ''}</div>
      <div style="display:flex;flex-direction:column;gap:4px">${!l ? btn('Open ' + $$(c.cost), 'city', c.id, c.cost) : (here ? '<span class="pill">YOU ARE HERE</span>' : btn('✈ Visit shop', 'visit', c.id, undefined, 'sm') + (vaultOf(c.id) >= 1 ? btn('💰 Collect', 'collectTill', c.id, undefined, 'sm') : '')) + (l < 5 ? btn('⬆ Manager ' + $$(up), 'city', c.id, up, 'sm blue') : '<span class="pill">MAX</span>')}</div></div>`;
  });
  return h;
}
let lastHTML = '', lastTab = '';
let lastTabs = '', panelHeld = false;           // never rebuild the panel under a finger/mouse that is pressing it, or the click is lost
function render(force) {
  if (panelHeld && !force) return;
  const th = TABS.map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${R.ui.tab === k ? 'on' : ''}">${l}</button>`).join('');
  if (th !== lastTabs) { $('#tabs').innerHTML = th; lastTabs = th; }
  const h = { shop: pShop, staff: pStaff, svc: pSvc, city: pCity, map: pMap }[R.ui.tab]();
  if (h !== lastHTML) {
    const body = $('#body'), st = lastTab === R.ui.tab ? body.scrollTop : 0;
    body.innerHTML = h; body.scrollTop = st; lastHTML = h; lastTab = R.ui.tab;
  }
}
function hud() {
  $('#money').textContent = fmt(S.money); $('#lv').textContent = S.level;
  $('#xpbar').style.width = (S.xp / need(S.level) * 100) + '%'; $('#xptxt').textContent = `${Math.floor(S.xp)}/${need(S.level)}`;
  $('#rating').textContent = S.rating.toFixed(1); $('#clean').textContent = Math.round(cleanliness() * 100) + '%'; $('#beauty').textContent = beauty().toFixed(1);
}

/* ---------------------------  BOOT / LOOP  --------------------------- */
(function boot() {
  S.tier = Math.min(S.tier, TIERS.length);
  if (S.at !== 'home') goTo('home', true);
  { const seen = new Set(), lists = [S.staff].concat(Object.values(S.shops || {}).map(sh => sh.staff || []));   // old saves: nobody on the team shares a name
    lists.forEach(l => l.forEach(m => { if (seen.has(m.name)) { const all = (m.g || (NAMES_F.includes(m.name) ? 'f' : 'm')) === 'f' ? NAMES_F : NAMES_M, free = all.filter(n => !seen.has(n)); if (free.length) m.name = free[Math.floor(Math.random() * free.length)]; } seen.add(m.name); })); }
  rebuildSeats(); genCands();
  $('#pace').value = S.pace * 100; $('#paceV').textContent = Math.round(S.pace * 100) + '%';
  const away = Math.min((Date.now() - S.t) / 1000, 7200);
  if (away > 60) S.plots.forEach(p => accrue(p, away * 0.5));
  const awayLong = Math.min((Date.now() - S.t) / 1000, 48 * 3600);
  if (awayLong > 60) { const v = accrueAway(awayLong); if (v > 1) toast(`🌙 Welcome back! Your branch shops kept their opening hours and stored $${fmt(Math.round(v))} in their tills – open the 🗺️ Map tab and press Collect.`, 'good'); }
  try {                                                                   // stale-page check: if a newer build is online, reload once to get it
    const mine = (document.querySelector('meta[name="build"]') || {}).content;
    if (mine && location.protocol.startsWith('http')) fetch('index.html?cb=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => {
      const m = t.match(/name="build" content="([^"]+)"/);
      if (m && m[1] !== mine && !sessionStorage.getItem('cs_reloaded')) { sessionStorage.setItem('cs_reloaded', '1'); toast('🔄 New version found – updating…', 'good'); setTimeout(() => location.reload(), 900); }
    }).catch(() => {});
  } catch (e) { /* ignore */ }
  render(true); syncBtns();
  let last = performance.now(), rt = 0, st = 0, gt = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    update(dt); draw(); hud(); gt += dt; if (gt > 0.5) { gt = 0; checkGoals(); syncBtns(); }
    rt += dt; if (rt > 0.25) { rt = 0; render(); }
    st += dt; if (st > 5) { st = 0; save(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
})();
