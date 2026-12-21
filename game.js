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
];
const MACH = {
  juicer: { name: 'Juice & Fruit Bar', e: '🧃', unlock: 1, cost: 0,   x: 70 },
  oven:   { name: 'Oven',        e: '♨️', unlock: 2, cost: 150, x: 190 },
  candy:  { name: 'Dessert Maker', e: '🍨', unlock: 8, cost: 900, x: 310 },
};
const TIERS = [
  { name: 'Tiny Stall',   cost: 0,     lvl: 1,  tables: 3,  price: 1.00, rate: 1.0,  pat: 1.0,  staff: 3,  wall: '#ffd8e4', sign: '🎪' },
  { name: 'Cozy Shop',    cost: 400,   lvl: 3,  tables: 4,  price: 1.10, rate: 1.15, pat: 1.1,  staff: 5,  wall: '#ffe3c2', sign: '🏠' },
  { name: 'Sweet Café',   cost: 2000,  lvl: 6,  tables: 6,  price: 1.22, rate: 1.3,  pat: 1.2,  staff: 7,  wall: '#d3f0d0', sign: '☕' },
  { name: 'Grand Bistro', cost: 9000,  lvl: 10, tables: 9, price: 1.38, rate: 1.5,  pat: 1.3,  staff: 9,  wall: '#d0e4ff', sign: '🏛️' },
  { name: 'Palace Parlor',cost: 40000, lvl: 15, tables: 12, price: 1.60, rate: 1.75, pat: 1.45, staff: 12, wall: '#e8d4ff', sign: '🏰' },
];
const ROLES = {
  waiter:  { name: 'Waiter',  e: '🤵', hire: 80,  wage: 6,  desc: 'Takes orders & serves tables (upgrade the tray to handle several at once)' },
  chef:    { name: 'Chef',    e: '👨‍🍳', hire: 200, wage: 10, desc: 'Machines work faster (+12%/lvl)' },
  cashier: { name: 'Cashier', e: '💁', hire: 150, wage: 8,  desc: 'Bigger tips (+5%/lvl)' },
};
const TRAITS = {
  fast:      { name: 'Quick feet', d: '+15% speed' },
  friendly:  { name: 'Friendly',   d: '+3% tips' },
  efficient: { name: 'Thrifty',    d: '-15% wage' },
  none:      { name: 'Steady',     d: '' },
};
const NAMES_F = ['Mia', 'Sara', 'Aiko', 'Priya', 'Zoe', 'Luna', 'Hana', 'Chloe', 'Maya', 'Nadia', 'Sanduni'];
const NAMES_M = ['Kasun', 'Nimal', 'Ken', 'Leo', 'Omar', 'Ravi', 'Tom', 'Ben', 'Dilan', 'Kamal', 'Jack'];
const isFemale = s => s.g ? s.g === 'f' : NAMES_F.includes(s.name);       // works for staff and candidates
const ROLE_EMO = { waiter: ['🤵‍♂️', '🤵‍♀️'], chef: ['👨‍🍳', '👩‍🍳'], cashier: ['💁‍♂️', '💁‍♀️'] };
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
];

/* ---------------------------  STATE  --------------------------- */
function freshState() {
  return {
    money: 120, xp: 0, level: 1, rating: 4.0, earned: 0, served: 0,
    tier: 1, tables: 2,
    mach: { juicer: 1, oven: 0, candy: 0 },
    staff: [{ id: 1, role: 'waiter', name: 'Mia', g: 'f', lvl: 1, trait: 'none', served: 0 }],
    nextId: 2,
    drive: { owned: false, on: true, throttle: 1, lvl: 1 },
    bin: { owned: false, lvl: 1, waste: 0, fert: 0, auto: true, sold: 0 },
    plots: Array.from({ length: 12 }, () => ({ own: false, b: null, lvl: 0 })),
    deco: {},
    cities: { home: 1 },
    pace: 1, take: { on: true, mix: 0.2 }, t: Date.now(), goal: 0, mute: false, daily: { last: '', streak: 0 },
  };
}
let S = load();
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return Object.assign(freshState(), JSON.parse(raw));
  } catch (e) { /* ignore */ }
  return freshState();
}
function save() { S.t = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

/* runtime-only state */
const R = { custs: [], cars: [], jobs: [], ready: [], fx: [], seats: [], spawnT: 3, carT: 8, payT: 60, binT: 0,
            cands: [], unpaid: 0, jid: 1, gid: 1, tables: [], dirty: [], ui: { tab: 'shop', plot: null }, passiveAcc: 0,
            player: { x: 300, y: 175, tx: null, ty: null, carry: null, trash: 0, face: '🙋' } };
const QX = 30, QY = 325;
const DOOR = { x: 470, y: 400 };      // back door in the front wall, leads to the garden outside
const BIN = { x: 530, y: 456 };       // dustbin outside (eco corner)
const BOOTH = { x: 598, y: 452 };     // fertilizer boutique outside
const TK = { x: 604, y: 305 };   // take-away counter: customers stand at y = TK.y + slot * 30

/* ---------------------------  DERIVED  --------------------------- */
const tier = () => TIERS[S.tier - 1];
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
const unlockedItems = () => ITEMS.filter(i => S.level >= i.lvl && S.mach[i.m] > 0);
const priceOf = it => it.price * tier().price * perk(it.cat) * (1 + tipBonus());
const passiveInc = () => S.plots.reduce((a, p) => a + (p.b ? BUILD[p.b].inc * (1 + 0.6 * (p.lvl - 1)) : 0), 0) +
  CITIES.reduce((a, c) => a + (S.cities[c.id] && c.inc ? c.inc * S.cities[c.id] : 0), 0);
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
const FURN = { table4: { name: 'Table + 4 chairs', chairs: [[-24, -4], [24, -4], [-24, 26], [24, 26]] } };
const tablePos = i => ({ tx: 170 + (i % 4) * 120, ty: 205 + Math.floor(i / 4) * 77 });
function rebuildSeats() {            // only appends – existing seats keep their customers
  for (let i = R.tables.length; i < S.tables; i++) {
    const { tx, ty } = tablePos(i), t = { i, tx, ty, kind: 'table4', seats: [] };
    FURN.table4.chairs.forEach(([dx, dy]) => { const st = { x: tx + dx, y: ty + dy, tx, ty, table: t, cust: null }; t.seats.push(st); R.seats.push(st); });
    R.tables.push(t);
  }
}
// best table for a group of n: the one that wastes the fewest chairs
function bestTable(n) {
  let best = null, bs = 99;
  R.tables.forEach(t => { const f = t.seats.filter(x => !x.cust).length; if (f >= n && f - n < bs) { bs = f - n; best = t; } });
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
    ITEMS.filter(i => i.lvl === S.level).forEach(i => unl.push(i.e + ' ' + i.name));
    Object.entries(MACH).filter(([, m]) => m.unlock === S.level).forEach(([, m]) => unl.push(m.e + ' ' + m.name + ' available'));
    if (S.level === 3) unl.push('♻️ Recycle bin available');
    if (S.level === 4) unl.push('🚗 Drive-in (after $1,000 earned)');
    if (S.level === 5) unl.push('🏙️ City spaces unlocked!');
    snd('level'); toast(`🎉 Level ${S.level}! +$${bonus}` + (unl.length ? ' — ' + unl.join(', ') : ''), 'lv');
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
  if (S.take.on && Math.random() < S.take.mix) {
    const used = R.custs.filter(c => c.takeaway && c.alive).map(c => c.slot), slot = [0, 1, 2].find(i => !used.includes(i));
    if (slot !== undefined) {
      R.custs.push({ x: -24, y: 315, tx: TK.x, ty: TK.y + slot * 30, state: 'walkTake', takeaway: true, slot, group: R.gid++, item: pick(items), face: pick(FACES), alive: true,
                     pat: 90 * tier().pat, maxPat: 90 * tier().pat, seat: null, claimed: null, eat: 0 });
      return 1;
    }
  }
  const n = pick([1, 1, 1, 2, 2, 2, 3, 3, 4]);
  if (R.custs.filter(c => c.state === 'queue').length + n > 6) return 0;
  const g = R.gid++;
  for (let k = 0; k < n; k++) {
    R.custs.push({ x: -24 - k * 20, y: 315, tx: QX, ty: QY, state: 'queue', group: g, item: pick(items), face: pick(FACES), alive: true,
                   pat: 100 * tier().pat, maxPat: 100 * tier().pat, seat: null, claimed: null, eat: 0 });
  }
  return n;
}
// Walk between inside (y < 400) and outside (y > 400) only through the back door
function walkTo(e, tx, ty, sp, dt) {
  const inside = e.y < 398, tgtOut = ty > 402;
  if (inside && tgtOut && Math.abs(e.x - DOOR.x) > 26) { moveToward(e, DOOR.x, 372, sp, dt); return false; }
  if (!inside && !tgtOut && Math.abs(e.x - DOOR.x) > 26) { moveToward(e, DOOR.x, 424, sp, dt); return false; }
  return moveToward(e, tx, ty, sp, dt);
}
function moveToward(e, tx, ty, sp, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d < 2) return true;
  const st = Math.min(d, sp * dt); e.x += dx / d * st; e.y += dy / d * st; return d - st < 2;
}
function leave(c, angry) {
  c.alive = false; c.state = 'leaving'; c.tx = -40; c.ty = 300; c.angry = angry;
  if (c.seat) { c.seat.cust = null; c.seat = null; }
  if (angry) { rate(false); float(c.x, c.y - 30, '😠', '#c92a2a'); }
}
function updateCustomers(dt) {
  const queued = R.custs.filter(c => c.state === 'queue');
  queued.forEach((c, i) => { c.tx = QX + (i % 3) * 28; c.ty = QY + Math.floor(i / 3) * 28; });
  for (const g of [...new Set(queued.map(c => c.group))]) {       // first group in line that fits a table sits down together
    const members = queued.filter(c => c.group === g), t = bestTable(members.length);
    if (!t) continue;
    const free = t.seats.filter(x => !x.cust);
    members.forEach((c, k) => { const st = free[k]; st.cust = c; c.seat = st; c.state = 'walkSeat'; c.tx = st.x; c.ty = st.y; });
    break;
  }
  R.custs.forEach(c => {
    switch (c.state) {
      case 'queue': moveToward(c, c.tx, c.ty, 80, dt); c.pat -= dt; break;
      case 'walkSeat': if (moveToward(c, c.tx, c.ty, 80, dt)) c.state = 'needOrder'; c.pat -= dt; break;
      case 'needOrder': case 'waiting': c.pat -= dt; break;
      case 'eating':
        c.eat -= dt;
        if (c.eat <= 0) {
          sale(c, 1); c.rounds = (c.rounds || 0) + 1;
          if (c.rounds < 3 && Math.random() < 0.2 + 0.06 * S.rating) {   // happy guests may order another round and stay seated
            c.item = pick(unlockedItems()); c.state = 'needOrder'; c.claimed = null; c.pat = c.maxPat * 0.75; float(c.x, c.y - 34, '😋 more!');
          } else leave(c, false);
        }
        break;
      case 'walkTake': if (moveToward(c, c.tx, c.ty, 80, dt)) c.state = 'needOrder'; c.pat -= dt; break;
      case 'leaving': if (moveToward(c, c.tx, c.ty, 90, dt)) c.gone = true; break;
    }
    if (c.alive && c.pat <= 0) leave(c, true);
  });
  R.custs = R.custs.filter(c => !c.gone);
}
function sale(c, mult) {
  const happy = c.pat > c.maxPat * 0.45;
  const pay = priceOf(c.item) * (happy ? 1.1 : 1) * mult;
  gain(Math.round(pay * 10) / 10, c.x, c.y - 20); addXp(c.item.xp); S.served++; rate(true);
  if (c.takeaway || !c.seat) { if (S.bin.owned) S.bin.waste += 1; } else addDirty(c.seat);   // dine-in leaves dishes on the table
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
  if (c.takeaway) { sale(c, 0.95); c.bag = true; leave(c, false); return; }   // take-away: pay, grab the bag, go
  c.state = 'eating'; c.eat = rnd(4, 7);
}

/* ---------------------------  KITCHEN  --------------------------- */
function updateKitchen(dt) {
  R.jobs = R.jobs.filter(j => (j.car ? !j.car.gone && !j.car.left : j.cust.alive));
  for (const m of Object.keys(MACH)) {
    const lv = S.mach[m]; if (!lv) continue;
    const mine = R.jobs.filter(j => j.item.m === m);
    let act = mine.filter(j => j.active);
    mine.filter(j => !j.active).forEach(j => { if (act.length < machSlots(lv)) { j.active = true; act.push(j); } });
    act.forEach(j => {
      j.prog += dt * machSpeed(lv);
      if (j.prog >= j.item.time) { j.done = true; finishJob(j); }
    });
  }
  R.jobs = R.jobs.filter(j => !j.done);
  R.ready = R.ready.filter(r => r.cust.alive);
}
function finishJob(j) {
  if (j.car) {            // drive-in: fully automatic – built, packed and handed over
    const car = j.car; const pay = priceOf(j.item) * 1.1;
    gain(Math.round(pay * 10) / 10, car.x - 30, car.y - 20); addXp(j.item.xp); S.served++; rate(true);
    if (S.bin.owned) S.bin.waste += 0.5;
    car.left = true; car.state = 'leave'; return;
  }
  const idx = R.ready.length;
  R.ready.push({ item: j.item, cust: j.cust, x: 470 + (idx % 6) * 26, y: 120, claimed: null });
  R.ready.forEach((r, i) => { r.x = 470 + (i % 6) * 26; r.y = 112 + Math.floor(i / 6) * 22; });
}

/* ---------------------------  WAITERS  --------------------------- */
function runOf(s, init) { if (!s.run) Object.defineProperty(s, 'run', { value: init, enumerable: false, writable: true }); return s.run; }
const AISLES = [];   // walkways between the table rows, where idle waiters patrol
[110, 230, 350, 470, 590].forEach(x => [170, 255, 332].forEach(y => AISLES.push([x, y])));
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
      const r = near(R.ready.filter(r => !r.claimed));
      if (r) { r.claimed = s; w.job = r; w.state = 'toPass'; break; }
      const c = near(R.custs.filter(c => c.state === 'needOrder' && !c.claimed));
      if (c) { c.claimed = s; w.cust = c; w.state = 'toCust'; break; }
      const dd = near(R.dirty.filter(d => !d.claimed || !S.staff.includes(d.claimed)));
      if (dd) { dd.claimed = s; w.dirt = dd; w.state = 'toDirty'; break; }
      // nothing to do: patrol the aisles looking for guests who need help
      w.wt = (w.wt === undefined ? 0 : w.wt) - dt;
      if (!w.wp || w.wt <= 0) { w.wp = pick(AISLES); w.wt = rnd(4, 8); }
      if (walkTo(w, w.wp[0], w.wp[1], sp * 0.6, dt)) { w.wt = Math.min(w.wt, rnd(0.6, 1.6)); }
      break;
    }
    case 'toPass':
      if (walkTo(w, w.job.x, w.job.y + 24, sp, dt)) {
        // grab several finished items in one trip (closest to the first customer first)
        const first = w.job, fc = first.cust;
        const pool = R.ready.filter(r => r === first || !r.claimed).sort((x, y) =>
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
      if (walkTo(w, w.dirt.x, w.dirt.y + 12, sp, dt)) {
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
        const near = R.custs.filter(c => c !== w.cust && c.state === 'needOrder' && (!c.claimed || c.claimed === s) && Math.hypot(c.x - w.cust.x, c.y - w.cust.y) < 95)
          .sort((a, b) => Math.hypot(a.x - w.cust.x, a.y - w.cust.y) - Math.hypot(b.x - w.cust.x, b.y - w.cust.y)).slice(0, cap - 1);
        w.batch = [w.cust, ...near]; near.forEach(c => { c.claimed = s; });
        w.state = 'taking'; w.t = (0.7 + 0.3 * near.length) / S.pace;
      } break;
    case 'taking':
      w.t -= dt;
      if (w.t <= 0) { (w.batch || []).forEach(c => takeOrder(c)); w.batch = []; w.cust = null; w.state = 'idle'; } break;
  }
}
function staticStaffTick(s, dt) {
  const w = runOf(s, { x: 0, y: 0, state: 'idle' });
  const ms = Object.keys(MACH);
  const owned = ms.filter(m => S.mach[m]);
  const i = staffBy(s.role).indexOf(s);
  if (s.role === 'chef') { const m = owned[i % owned.length]; w.x = MACH[m].x + 38; w.y = 112; }
  else { w.x = 390 + i * 26; w.y = 150; }
}

/* ---------------------------  DRIVE-IN  --------------------------- */
const CAR_X = 735, WIN_Y = 205;
function updateDrive(dt) {
  const D = S.drive;
  if (D.owned && D.on && D.throttle > 0) {
    R.carT -= dt;
    const act = R.cars.filter(c => !c.left).length;
    if (R.carT <= 0) {
      R.carT = rnd(7, 11) / (D.throttle * (1 + 0.25 * (D.lvl - 1)) * (0.7 + S.rating * 0.08) * (1 + beauty() * 0.01));
      const items = unlockedItems();
      if (act < 2 + D.lvl && items.length) {
        const it = pick(items), car = { x: CAR_X, y: 560, item: it, state: 'drive', pat: 70, face: pick(['🚗', '🚙', '🚕', '🚐']) };
        R.cars.push(car); R.jobs.push({ id: R.jid++, item: it, car, prog: 0, active: false });
      }
    }
  }
  const wait = R.cars.filter(c => !c.left);
  wait.forEach((c, i) => {
    moveToward(c, CAR_X, WIN_Y + i * 70, 90, dt);
    c.pat -= dt;
    if (c.pat <= 0) { c.left = true; c.state = 'leave'; rate(false); float(c.x - 30, c.y, '😠', '#c92a2a'); }
  });
  R.cars.forEach(c => { if (c.left) { c.y -= 130 * dt; if (c.y < -60) c.gone = true; } });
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
const TRUCK_X = 692, TRUCK_Y = 452;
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
  R.passiveAcc += passiveInc() * dt;
  if (R.passiveAcc >= 1) { const n = Math.floor(R.passiveAcc); R.passiveAcc -= n; gain(n); }
  if (R.unpaid > 0) R.unpaid -= dt;
  R.payT -= dt;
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
function layoutReady() { R.ready.forEach((r, i) => { r.x = 470 + (i % 6) * 26; r.y = 112 + Math.floor(i / 6) * 22; }); }
function updatePlayer(dt) {
  const P = R.player, sp = 125;
  const dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  const dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (dx || dy) { const l = Math.hypot(dx, dy); P.x += dx / l * sp * dt; P.y += dy / l * sp * dt; P.tx = null; }
  else if (P.tx !== null && walkTo(P, P.tx, P.ty, sp, dt)) P.tx = null;
  const oy = P.y - (dy ? dy / Math.hypot(dx, dy) * sp * dt : 0);
  P.x = Math.max(14, Math.min(626, P.x)); P.y = Math.max(60, Math.min(482, P.y));
  if (P.y > 392 && P.y < 410 && Math.abs(P.x - DOOR.x) > 30) P.y = oy <= 400 ? 392 : 410;   // the wall: only the back door lets you through
  if (P.carry && !P.carry.cust.alive) P.carry = null;
  if (!P.carry) {
    const r = R.ready.find(q => Math.hypot(q.x - P.x, q.y - P.y) < 34);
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

/* ---------------------------  MAIN UPDATE  --------------------------- */
function update(dt) {
  R.spawnT -= dt;
  if (R.spawnT <= 0) {
    const f = (0.6 + 0.4 * cleanliness()) * tier().rate * (0.7 + S.rating * 0.08) * (1 + beauty() * 0.01) * perk('crowd');
    const n = spawnGroup(); R.spawnT = rnd(3.5, 6) * Math.max(1, n * 0.8) / f;
  }
  updatePlayer(dt); updateCustomers(dt); updateKitchen(dt); updateDrive(dt); updateBin(dt); updateTruck(dt); updateEconomy(dt);
  S.staff.forEach(s => (s.role === 'waiter' ? waiterTick(s, dt) : staticStaffTick(s, dt)));
  R.fx.forEach(f => { f.t += dt; f.y -= 22 * dt; }); R.fx = R.fx.filter(f => f.t < 1.4);
}

/* ---------------------------  DRAWING  --------------------------- */
const FONT = s => `${s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
function emo(t, x, y, s = 26) { ctx.fillStyle = '#000'; ctx.font = FONT(s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function txt(t, x, y, s = 12, col = '#4a3340', al = 'center') { ctx.font = `700 ${s}px "Segoe UI",sans-serif`; ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function bar(x, y, w, p, col) { ctx.fillStyle = '#0003'; ctx.fillRect(x - w / 2, y, w, 4); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, p)), 4); }
/* Staff sprites: waitresses wear a dress + apron, waiters a vest, bow tie and trousers; chefs a coat and hat; cashiers blue */
function drawStaffOn(c, s, ox, oy, k = 1) {
  const f = isFemale(s), r = s.role, skin = '#f3c9a5';
  c.save(); c.translate(ox, oy); c.scale(k, k);
  const poly = (pts, col) => { c.fillStyle = col; c.strokeStyle = '#0003'; c.lineWidth = 1; c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill(); c.stroke(); };
  const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  rect(-5, 18, 4, 7, f ? skin : '#33334d'); rect(1, 18, 4, 7, f ? skin : '#33334d');        // legs
  rect(-6, 24, 5, 3, '#3b2a2a'); rect(1, 24, 5, 3, '#3b2a2a');                              // shoes
  if (f) {                                                                                  // ---- dress
    const dress = { waiter: '#e8567a', chef: '#ffffff', cashier: '#4c6ef5' }[r];
    poly([[-6, -3], [6, -3], [14, 20], [-14, 20]], dress);
    if (r === 'waiter') { poly([[-4, 3], [4, 3], [7, 19], [-7, 19]], '#ffffff'); rect(-1.5, 3, 3, 16, '#ffd6e0'); }   // apron
    else if (r === 'chef') { c.fillStyle = '#ccc'; [2, 8, 14].forEach(y => { c.beginPath(); c.arc(0, y, 1.3, 0, 7); c.fill(); }); }
    else { poly([[-4, 3], [4, 3], [7, 19], [-7, 19]], '#dbe4ff'); }
    poly([[-5, -3], [0, 3], [5, -3]], '#ffffff');                                           // collar
  } else {                                                                                  // ---- shirt + trousers
    rect(-6, 10, 12, 10, '#33334d'); c.fillStyle = '#0004'; c.fillRect(-0.5, 12, 1, 8);
    rect(-6, -3, 12, 14, { waiter: '#ffffff', chef: '#ffffff', cashier: '#4c6ef5' }[r]);
    if (r === 'waiter') { rect(-6, -3, 4, 14, '#22222e'); rect(2, -3, 4, 14, '#22222e'); poly([[0, -2], [-4, -4], [-4, 1]], '#e03131'); poly([[0, -2], [4, -4], [4, 1]], '#e03131'); }   // vest + bow tie
    else if (r === 'chef') { c.fillStyle = '#ccc'; [1, 6].forEach(y => { c.beginPath(); c.arc(0, y, 1.3, 0, 7); c.fill(); }); }
    else poly([[0, -3], [-2, 2], [0, 11], [2, 2]], '#ffffff');
  }
  c.fillStyle = skin; [-9, 9].forEach(ax => { c.beginPath(); c.arc(ax, 6, 3, 0, 7); c.fill(); });    // hands
  c.font = '22px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#000'; c.fillText(f ? '👩' : '👨', 0, -14);                                   // head
  if (r === 'chef') { c.fillStyle = '#fff'; c.strokeStyle = '#0003'; [[-5, -33, 5], [5, -33, 5], [0, -37, 6]].forEach(([hx, hy, hr]) => { c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill(); c.stroke(); }); c.fillRect(-8, -33, 16, 8); }
  c.restore();
}
const _icons = {};
function staffIcon(s) {                       // small portrait for the staff list
  const key = s.role + (isFemale(s) ? 'f' : 'm');
  if (_icons[key]) return _icons[key];
  try {
    const cn = document.createElement('canvas'); cn.width = 52; cn.height = 64;
    drawStaffOn(cn.getContext('2d'), s, 26, 38, 1.4);
    return (_icons[key] = cn.toDataURL());
  } catch (e) { return ''; }
}

/* Serving visuals: juices in a cup with the fruit on it, salads in a bowl, everything else on a plate */
const CUP = { orange: ['#ffa94d', '🍊'], apple: ['#f6d55c', '🍎'], mixed: ['#ff7aa2', '🍍'] };
function drawItem(it, x, y, size = 24) {
  const k = size / 22;
  if (CUP[it.id]) {                                    // juice cup + straw + fruit icon
    const [col, fruit] = CUP[it.id];
    ctx.strokeStyle = '#e03131'; ctx.lineWidth = 2.5 * k; ctx.beginPath(); ctx.moveTo(x + 2 * k, y - 4 * k); ctx.lineTo(x + 6 * k, y - 15 * k); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 9 * k, y - 9 * k); ctx.lineTo(x + 9 * k, y - 9 * k); ctx.lineTo(x + 6.5 * k, y + 11 * k); ctx.lineTo(x - 6.5 * k, y + 11 * k); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffffdd'; ctx.lineWidth = 1.8 * k; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 10 * k, y - 11 * k, 20 * k, 3 * k);
    emo(fruit, x, y + 2 * k, 11 * k); return;
  }
  if (it.id === 'salad' || it.id === 'saladic') {      // fruit salad bowl (with ice-cream scoop)
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d9a37b'; ctx.lineWidth = 1.5 * k;
    ctx.beginPath(); ctx.ellipse(x, y + 1 * k, 12 * k, 10 * k, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    emo('🍓', x - 4 * k, y - 3 * k, 10 * k); emo('🍇', x + 5 * k, y - 2 * k, 9 * k);
    if (it.id === 'saladic') { ctx.fillStyle = '#ffe3ec'; ctx.beginPath(); ctx.arc(x, y - 8 * k, 6 * k, 0, 7); ctx.fill(); ctx.strokeStyle = '#ff8fab'; ctx.stroke(); }
    return;
  }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d9a37b'; ctx.lineWidth = 1.2 * k;
  ctx.beginPath(); ctx.ellipse(x, y + 9 * k, 13 * k, 5 * k, 0, 0, 7); ctx.fill(); ctx.stroke();
  emo(it.e, x, y, size * 0.85);
}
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
  txt('DUSTBIN', BIN.x, BIN.y + 27, 8, '#3d5a2a');
  if (B.owned) bar(BIN.x, BIN.y - 28, 34, B.waste / 10, '#2b8a3e');
  // boutique
  if (B.owned) {
    const bx = BOOTH.x, by = BOOTH.y;
    ctx.fillStyle = '#00000018'; ctx.beginPath(); ctx.ellipse(bx, by + 26, 38, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff4d6'; ctx.strokeStyle = '#c99a6b'; ctx.lineWidth = 2; ctx.fillRect(bx - 32, by - 14, 64, 38); ctx.strokeRect(bx - 32, by - 14, 64, 38);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#40c057'; ctx.fillRect(bx - 36 + i * 9, by - 28, 9, 14); }
    ctx.fillStyle = '#2b8a3e'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(bx - 31.5 + i * 9, by - 14, 4.5, 0, Math.PI); ctx.fill(); }
    txt('ECO SHOP', bx, by - 21, 9, '#1b5e20');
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
  for (let i = 0; i < 22; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#ff6b9d'; ctx.fillRect(i * 30, 398, 30, 12); }
  ctx.fillStyle = '#ff6b9d'; for (let i = 0; i < 22; i += 2) { ctx.beginPath(); ctx.arc(i * 30 + 15, 410, 15, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; for (let i = 1; i < 22; i += 2) { ctx.beginPath(); ctx.arc(i * 30 + 15, 410, 15, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = '#eadfcb'; ctx.fillRect(DOOR.x - 28, 396, 56, 28);                      // doorway cut in the wall + awning
  ctx.fillStyle = '#fff3e6'; ctx.fillRect(DOOR.x - 28, 392, 56, 8);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(DOOR.x - 32, 384, 5, 22); ctx.fillRect(DOOR.x + 27, 384, 5, 22); ctx.fillRect(DOOR.x - 32, 380, 64, 5);
  ctx.fillStyle = '#9c6b8a'; ctx.fillRect(DOOR.x - 20, 414, 40, 9); txt('BACK DOOR', DOOR.x, 376, 9, '#8a5a2b');
}
function draw() {
  const T = tier(), tm = performance.now() / 1000;
  ctx.clearRect(0, 0, W, H);
  // street + drive lane
  ctx.fillStyle = '#c9c9d1'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#7d7f8a'; ctx.fillRect(660, 0, 140, H);
  ctx.fillStyle = '#ffffff88'; for (let y = 10; y < H; y += 40) ctx.fillRect(728, y, 8, 20);
  drawOutside(performance.now() / 1000);
  // shop floor + wall
  ctx.fillStyle = '#fff3e6'; ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = T.wall; ctx.fillRect(0, 0, 640, 50);
  ctx.fillStyle = '#e9c9a8'; ctx.fillRect(0, 150, 640, 6);
  ctx.fillStyle = '#f7dfc7'; ctx.fillRect(0, 50, 640, 100);
  ctx.strokeStyle = '#d9a37b'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 638, 398);
  drawFront();
  emo(T.sign, 40, 25, 30); txt(T.name + ' – Lv ' + S.level, 330, 25, 17, '#d6336c');
  // door
  ctx.fillStyle = '#b5835a'; ctx.fillRect(0, 285, 8, 60); emo('🚪', 14, 316, 22);
  // pass counter
  ctx.fillStyle = '#c99a6b'; ctx.fillRect(455, 90, 175, 52); txt('PICK-UP', 542, 80, 11, '#8a5a2b');
  // machines
  for (const [k, m] of Object.entries(MACH)) {
    const lv = S.mach[k];
    ctx.globalAlpha = lv ? 1 : 0.28;
    ctx.fillStyle = '#e6c9a8'; ctx.fillRect(m.x - 42, 70, 84, 62);
    emo(m.e, m.x, 96, 40); txt(m.name + (lv ? ' L' + lv : ''), m.x, 124, 11);
    ctx.globalAlpha = 1;
    if (!lv) { txt('🔒 Lv ' + m.unlock, m.x, 96, 12, '#8a6a78'); continue; }
    const q = R.jobs.filter(j => j.item.m === k);
    q.filter(j => j.active).forEach((j, i) => bar(m.x, 66 - i * 6, 60, j.prog / j.item.time, '#37b24d'));
    if (q.length) { ctx.fillStyle = '#e03131'; ctx.beginPath(); ctx.arc(m.x + 40, 72, 9, 0, 7); ctx.fill(); txt(q.length, m.x + 40, 72, 11, '#fff'); }
  }
  // tables with 4 chairs
  R.tables.forEach(t => {
    t.seats.forEach(st => { ctx.fillStyle = '#9a6a3f'; ctx.beginPath(); ctx.arc(st.x, st.y + 4, 11, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#c28b5a'; ctx.beginPath(); ctx.ellipse(t.tx, t.ty + 15, 27, 17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8b887'; ctx.beginPath(); ctx.ellipse(t.tx, t.ty + 12, 27, 17, 0, 0, 7); ctx.fill();
  });
  for (let i = S.tables; i < T.tables; i++) { const { tx, ty } = tablePos(i); ctx.strokeStyle = '#d9a37b88'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx, ty + 12, 27, 17, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); txt('+ table', tx, ty + 12, 10, '#c9a07b'); }
  // dirty dishes left on tables
  R.dirty.forEach(d => { emo('🍽️', d.x, d.y + Math.sin(tm * 4 + d.x) * 1.5, 17); if (d.n > 1) txt('×' + d.n, d.x + 11, d.y - 8, 10, '#c92a2a'); });
  // take-away counter
  ctx.fillStyle = S.take.on ? '#c99a6b' : '#b9b0a8'; ctx.fillRect(585, 262, 52, 26); emo('🛍️', 611, 275, 20); txt(S.take.on ? 'TAKE-AWAY' : 'CLOSED', 611, 296, 9, '#8a5a2b');
  // ready items
  R.ready.forEach(r => drawItem(r.item, r.x, r.y, 26));
  // staff (non-waiters first)
  S.staff.forEach(s => { if (!s.run) return; const w = s.run; const bob = Math.sin(tm * 6 + s.id) * (w.state === 'idle' ? 0 : 2); drawStaffOn(ctx, s, w.x, w.y + bob, 0.95); txt(s.name, w.x, w.y + 33, 10, '#6b4a5a'); (w.load || []).forEach((r, i) => drawItem(r.item, w.x + 16 + i * 12, w.y - 12 - i * 4, 18)); if (w.state === 'taking') emo('📝', w.x + 14, w.y - 12, 16); if (w.trash) { emo('🍽️', w.x - 16, w.y - 14, 16); txt('×' + w.trash, w.x - 16, w.y - 2, 10, '#c92a2a'); } });
  // you
  { const P = R.player, pu = 1 + Math.sin(tm * 5) * 0.12;
    ctx.strokeStyle = '#ff6b9d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(P.x, P.y + 16, 20 * pu, 9 * pu, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ff6b9d44'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 16, 18, 8, 0, 0, 7); ctx.fill();
    emo(P.face, P.x, P.y, 36); ctx.fillStyle = '#d6336c'; ctx.fillRect(P.x - 15, P.y + 26, 30, 13); txt('YOU', P.x, P.y + 32, 10, '#fff');
    if (P.trash) { emo('🍽️', P.x - 20, P.y - 16, 18); txt('×' + P.trash, P.x - 20, P.y - 3, 10, '#c92a2a'); }
    if (P.carry) drawItem(P.carry.item, P.x + 20, P.y - 16, 22);
    // bouncing arrow over what to do next
    const tg = P.carry ? P.carry.cust : (R.custs.find(c => c.state === 'needOrder') || R.ready[0]);
    if (tg) emo('👇', tg.x, tg.y - (tg.cust ? 22 : 58) + Math.sin(tm * 7) * 5, 22); }
  // customers
  R.custs.slice().sort((a, b) => a.y - b.y).forEach(c => {
    ctx.globalAlpha = c.state === 'leaving' ? 0.8 : 1;
    emo(c.state === 'leaving' && c.angry ? '😤' : c.face, c.x, c.y, 28);
    ctx.globalAlpha = 1;
    if (c.state === 'eating') emo(c.item.e, c.x, c.y + 20, 16);
    if (c.bag) emo('🛍️', c.x + 14, c.y + 6, 16);
    if (['queue', 'walkSeat', 'walkTake', 'needOrder', 'waiting'].includes(c.state)) bar(c.x, c.y - 24, 30, c.pat / c.maxPat, c.pat / c.maxPat > 0.5 ? '#37b24d' : c.pat / c.maxPat > 0.25 ? '#f59f00' : '#e03131');
    if (c.state === 'needOrder') { const pulse = 1 + Math.sin(tm * 8) * 0.08; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ff6b9d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x + 4, c.y - 42, 15 * pulse, 0, 7); ctx.fill(); ctx.stroke(); emo(c.item.e, c.x + 4, c.y - 42, 18); emo('🔔', c.x + 20, c.y - 56, 12); }
    if (c.state === 'waiting') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(c.x + 4, c.y - 42, 13, 0, 7); ctx.fill(); emo(c.item.e, c.x + 4, c.y - 42, 16); }
  });
  // drive-in window + cars
  ctx.fillStyle = '#b5835a'; ctx.fillRect(640, 150, 20, 120); emo('🪟', 650, 205, 20);
  if (S.drive.owned) { txt('DRIVE-IN', 700, 135, 12, '#fff'); txt(S.drive.on ? 'OPEN' : 'CLOSED', 700, 150, 11, S.drive.on ? '#8ce99a' : '#ffa8a8'); }
  else { txt('🔒 Drive-in', 700, 140, 12, '#ddd'); txt('Lv4 + $1000 earned', 700, 156, 10, '#ddd'); }
  R.cars.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); emo(c.face, 0, 0, 44); emo(c.item.e, 0, -26, 16); if (!c.left) bar(0, 24, 40, c.pat / 70, '#37b24d'); ctx.restore(); });
  // fertilizer lorry
  if (R.truck) {
    const T = R.truck;
    ctx.fillStyle = '#00000022'; ctx.beginPath(); ctx.ellipse(T.x, T.y + 26, 26, 6, 0, 0, 7); ctx.fill();
    emo('🚚', T.x, T.y, 56);
    if (T.state === 'load') {
      for (let i = 0; i < 3; i++) { const f = ((T.t * 1.6 + i / 3) % 1); emo('🌱', BOOTH.x + 36 + (T.x - 30 - BOOTH.x - 36) * f, BOOTH.y + 6 - Math.sin(f * Math.PI) * 10, 14); }
      bar(T.x, T.y - 40, 50, T.t / T.dur, '#2b8a3e'); txt(`🌱 ${T.take}`, T.x, T.y - 50, 11, '#2b8a3e');
    } else if (T.state === 'arrive') txt('Fertilizer buyer', T.x, T.y - 40, 10, '#fff');
  }
  // floating text
  R.fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4); txt(f.txt, f.x, f.y, 15, f.col); ctx.globalAlpha = 1; });
}

/* ---------------------------  INPUT  --------------------------- */
cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (S.bin.owned && Math.hypot(x - BOOTH.x, y - BOOTH.y) < 44) { callTruck(false); return; }
  let tx = x, ty = y;
  const c = R.custs.find(c => (c.state === 'needOrder' || c.state === 'waiting') && Math.hypot(c.x - x, c.y - 20 - y) < 36);
  if (c) { tx = c.x; ty = c.y + 22; }
  const it = R.ready.find(q => Math.hypot(q.x - x, q.y - y) < 24);
  if (it) { tx = it.x; ty = it.y + 24; }
  R.player.tx = Math.max(14, Math.min(626, tx)); R.player.ty = Math.max(60, Math.min(480, ty));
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
function genCands() {
  R.cands = Array.from({ length: 3 }, () => {
    const role = pick(['waiter', 'waiter', 'chef', 'cashier']);
    const trait = pick(['fast', 'friendly', 'efficient', 'none', 'none']);
    const g = Math.random() < 0.5 ? 'f' : 'm';
    return { role, trait, g, name: pick(g === 'f' ? NAMES_F : NAMES_M), cost: Math.round(ROLES[role].hire * (trait === 'none' ? 1 : 1.15)) };
  });
}
const A = {
  tab: k => { R.ui.tab = k; R.ui.plot = null; },
  upMach: k => { const l = S.mach[k]; if (l >= 9) return; if (spend(machUpCost(k, l))) { S.mach[k]++; toast(`${MACH[k].name} upgraded to L${S.mach[k]}`, 'good'); } },
  buyMach: k => { if (S.level < MACH[k].unlock) return; if (spend(MACH[k].cost)) { S.mach[k] = 1; toast(`${MACH[k].name} installed!`, 'good'); } },
  buyTable: () => { if (S.tables >= tier().tables) return toast('Upgrade the shop for more space first', 'bad'); if (spend(60 * Math.pow(1.6, S.tables))) { S.tables++; rebuildSeats(); } },
  upTier: () => { const n = TIERS[S.tier]; if (!n) return; if (S.level < n.lvl) return toast('Reach level ' + n.lvl, 'bad'); if (spend(n.cost)) { S.tier++; toast(`🏗️ Shop upgraded to ${n.name}!`, 'lv'); } },
  hire: i => { const c = R.cands[i]; if (!c) return; if (S.staff.length >= tier().staff) return toast('Staff limit reached – upgrade the shop', 'bad'); if (spend(c.cost)) { S.staff.push({ id: S.nextId++, role: c.role, name: c.name, g: c.g, lvl: 1, trait: c.trait, served: 0 }); R.cands.splice(i, 1); if (!R.cands.length) genCands(); toast(`${c.name} hired as ${roleName(c)}`, 'good'); } },
  upTray: id => { const s = S.staff.find(x => x.id == id); if (s && (s.tray || 0) < 3 && spend(trayCost(s))) { s.tray = (s.tray || 0) + 1; toast(`🍽️ ${s.name} can now carry ${trayCap(s)} orders per trip`, 'good'); } },
  upStaff: id => { const s = S.staff.find(x => x.id == id); if (s && s.lvl < 8 && spend(upCost(s))) { s.lvl++; toast(`${s.name} is now level ${s.lvl}`, 'good'); } },
  fire: id => { const s = S.staff.find(x => x.id == id); if (s && confirm(`Fire ${s.name}?`)) { S.staff = S.staff.filter(x => x !== s); } },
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
  upBuild: () => { const p = S.plots[R.ui.plot]; if (p.lvl < 5 && spend(Math.round(BUILD[p.b].cost * Math.pow(1.7, p.lvl)))) p.lvl++; },
  demolish: () => { const p = S.plots[R.ui.plot]; if (confirm('Demolish this building? (no refund)')) { p.b = null; p.lvl = 0; } },
  deco: id => { const d = DECOR.find(x => x.id === id); if ((S.deco[id] || 0) >= d.max) return; if (spend(Math.round(d.cost * Math.pow(1.25, S.deco[id] || 0)))) S.deco[id] = (S.deco[id] || 0) + 1; },
  city: id => { const c = CITIES.find(x => x.id === id); if (!S.cities[id]) { if (S.level < c.lvl) return; if (spend(c.cost)) { S.cities[id] = 1; toast(`🌍 Opened a shop in ${c.name}!`, 'lv'); } } else if (S.cities[id] < 5 && spend(Math.round(c.cost * 0.6 * Math.pow(1.8, S.cities[id])))) S.cities[id]++; },
};
$('#body').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  snd('click'); A[b.dataset.a](b.dataset.k); render(true);
});
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { A.tab(b.dataset.k); render(true); } });
$('#pace').addEventListener('input', e => { S.pace = e.target.value / 100; $('#paceV').textContent = e.target.value + '%'; });
function syncBtns() {
  $('#sound').textContent = S.mute ? '🔇' : '🔊';
  $('#daily').style.display = dailyReady() ? '' : 'none';
  const P = R.player, need1 = R.custs.some(c => c.state === 'needOrder');
  $('#hint').textContent = P.carry ? `You are carrying ${P.carry.item.e} ${P.carry.item.name} – walk to the customer waiting for it 👇`
    : P.trash ? `You are carrying ${P.trash} dirty dish(es) – take them to the 🗑️ bin at the back of the shop.`
    : R.dirty.length >= 2 ? 'Tables are getting messy – walk over the 🍽️ icons to collect dishes, then dump them in the bin (messy shop = fewer customers).'
    : need1 ? 'Walk up to a customer with a 🔔 bubble to take their order (waiters help too).'
    : R.ready.length ? 'An order is ready! Walk to the PICK-UP counter, grab it, then serve the customer.'
    : 'You are the 🙋 – move with arrow keys / WASD / the on-screen D-pad. Take orders and serve food yourself!';
  const g = GOALS[S.goal];
  $('#goal').textContent = g ? `🎯 Goal ${S.goal + 1}/${GOALS.length}: ${g.t}  (reward $${fmt(g.r)})` : '🏆 All goals complete - keep growing your empire!';
}
$('#sound').addEventListener('click', () => { S.mute = !S.mute; syncBtns(); snd('click'); });
$('#daily').addEventListener('click', () => { claimDaily(); syncBtns(); });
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
  let h = `<h3>🏗️ Your Shop</h3>`;
  const n = TIERS[S.tier];
  h += `<div class="card"><div class="ic">${tier().sign}</div><div class="tx"><b>${tier().name}</b>
    <small>Tables ${S.tables}/${tier().tables} (4 chairs each = ${S.tables * 4} seats) · Prices ×${tier().price} · Customers ×${tier().rate} · Staff ≤ ${tier().staff}</small></div>
    ${btn('+ Table ' + $$(Math.round(60 * Math.pow(1.6, S.tables))), 'buyTable', undefined, Math.round(60 * Math.pow(1.6, S.tables)), S.tables >= tier().tables ? 'ghost' : '')}</div>`;
  if (n) h += `<div class="card ${S.level < n.lvl ? 'lock' : ''}"><div class="ic">${n.sign}</div><div class="tx"><b>Upgrade → ${n.name}</b>
    <small>Benefits: ${n.tables} tables · prices ×${n.price} · customers ×${n.rate} · more patience · ${n.staff} staff slots</small><small>Needs level ${n.lvl}</small></div>
    ${btn($$(n.cost), 'upTier', undefined, n.cost)}</div>`;
  h += `<div class="card lock"><div class="ic">🛋️</div><div class="tx"><b>Sofa lounge — coming soon</b><small>Big comfy seating for larger groups of friends and families.</small></div></div>`;
  h += `<h3>⚙️ Machines</h3>`;
  for (const [k, m] of Object.entries(MACH)) {
    const l = S.mach[k];
    if (!l) { h += `<div class="card ${S.level < m.unlock ? 'lock' : ''}"><div class="ic">${m.e}</div><div class="tx"><b>${m.name}</b><small>${S.level < m.unlock ? '🔒 Unlocks at level ' + m.unlock : 'Ready to install'}</small></div>${S.level >= m.unlock ? btn($$(m.cost), 'buyMach', k, m.cost) : ''}</div>`; continue; }
    const c = machUpCost(k, l);
    h += `<div class="card"><div class="ic">${m.e}</div><div class="tx"><b>${m.name} L${l}</b><small>Speed ×${machSpeed(l).toFixed(2)} · ${machSlots(l)} parallel slot(s)</small></div>${l < 9 ? btn('⬆ ' + $$(c), 'upMach', k, c) : '<span class="pill">MAX</span>'}</div>`;
  }
  h += `<h3>📋 Menu</h3><div class="row">`;
  ITEMS.forEach(i => { const ok = S.level >= i.lvl && S.mach[i.m]; h += `<span class="pill" style="opacity:${ok ? 1 : .45}">${i.e} ${i.name} ${ok ? $$(Math.round(priceOf(i))) : '🔒L' + i.lvl}</span>`; });
  return h + '</div>';
}
function pStaff() {
  const wt = wageTotal();
  let h = `<h3>👥 Team (${S.staff.length}/${tier().staff})</h3><small>Payday in ${Math.ceil(R.payT)}s · total wages <b>${$$(wt)}</b> (pace ${Math.round(S.pace * 100)}% → wages ×${(S.pace * S.pace).toFixed(2)})</small>`;
  S.staff.forEach(s => {
    h += `<div class="card"><div class="ic"><img src="${staffIcon(s)}" width="44" height="54" alt=""></div><div class="tx"><b>${s.name}</b> · ${roleName(s)} L${s.lvl}
      <small>${ROLES[s.role].desc}${s.trait !== 'none' ? ' · ' + TRAITS[s.trait].name + ' (' + TRAITS[s.trait].d + ')' : ''}</small>
      <small>Wage ${$$(wage(s))}/payday · served ${s.served}</small>${s.role === 'waiter' ? `<small>🍽️ Tray: takes &amp; carries <b>${trayCap(s)}</b> order(s) per trip</small>` : ''}</div>
      <div style="display:flex;flex-direction:column;gap:4px">${s.lvl < 8 ? btn('⬆ ' + $$(upCost(s)), 'upStaff', s.id, upCost(s), 'sm') : '<span class="pill">MAX</span>'}${s.role === 'waiter' ? ((s.tray || 0) < 3 ? btn('🍽️ Tray ' + $$(trayCost(s)), 'upTray', s.id, trayCost(s), 'sm blue') : '<span class="pill">TRAY MAX</span>') : ''}${btn('Fire', 'fire', s.id, undefined, 'sm red')}</div></div>`;
  });
  h += `<h3>🧾 Candidates ${btn('🔄 $15', 'refresh', undefined, 15, 'sm ghost')}</h3>`;
  R.cands.forEach((c, i) => { h += `<div class="card"><div class="ic"><img src="${staffIcon(c)}" width="44" height="54" alt=""></div><div class="tx"><b>${c.name}</b> · ${roleName(c)}<small>${ROLES[c.role].desc}</small><small>${c.trait !== 'none' ? TRAITS[c.trait].name + ' – ' + TRAITS[c.trait].d : 'Steady worker'}</small></div>${btn('Hire ' + $$(c.cost), 'hire', i, c.cost)}</div>`; });
  return h;
}
function pSvc() {
  const D = S.drive, B = S.bin;
  let h = `<h3>🛍️ Dine-in &amp; Take-away</h3>
    <div class="card"><div class="ic">🛍️</div><div class="tx"><b>Take-away counter</b>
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
  if (S.level < 5) return h + `<div class="card lock"><div class="ic">🔒</div><div class="tx">Reach <b>level 5</b> to buy land near your shop and build food-related buildings. (You are level ${S.level})</div></div>` + pDeco();
  const cost = Math.round(400 * Math.pow(1.5, S.plots.filter(x => x.own).length));
  h += `<small>Next space costs ${$$(cost)} · passive income <b>${$$(Math.round(passiveInc() * 10) / 10)}/s</b></small><div class="grid" style="margin-top:6px">`;
  S.plots.forEach((p, i) => { h += `<div class="plot ${p.own ? 'own' : ''} ${R.ui.plot === i ? 'sel' : ''}" data-a="plot" data-k="${i}">${p.b ? `<span class="e">${BUILD[p.b].e}</span>L${p.lvl}` : p.own ? '<span class="e">🟩</span>Empty' : '<span class="e">➕</span>' + $$(cost)}</div>`; });
  h += '</div>';
  const i = R.ui.plot;
  if (i !== null && S.plots[i].own) {
    const p = S.plots[i];
    if (p.b) {
      const d = BUILD[p.b], up = Math.round(d.cost * Math.pow(1.7, p.lvl));
      h += `<div class="card"><div class="ic">${d.e}</div><div class="tx"><b>${d.name} L${p.lvl}</b><small>${d.d} (now ${(d.pv * p.lvl * 100).toFixed(0)}%) · income ${(d.inc * (1 + 0.6 * (p.lvl - 1))).toFixed(1)}/s</small></div>
        <div style="display:flex;flex-direction:column;gap:4px">${p.lvl < 5 ? btn('⬆ ' + $$(up), 'upBuild', undefined, up, 'sm') : '<span class="pill">MAX</span>'}${btn('Demolish', 'demolish', undefined, undefined, 'sm red')}</div></div>`;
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
  let h = `<h3>🗺️ World Map</h3><small>Open branches in other cities & countries. Each branch earns passive income; upgrade to earn more. (Full hands-on management of every branch is coming in a later version.)</small>`;
  CITIES.forEach(c => {
    const l = S.cities[c.id];
    if (c.id === 'home') { h += `<div class="card"><div class="ic">${c.flag}</div><div class="tx"><b>${c.name}</b><small>Your flagship city · you are here</small></div><span class="pill">HOME</span></div>`; return; }
    const up = Math.round(c.cost * 0.6 * Math.pow(1.8, l || 1));
    h += `<div class="card ${!l && S.level < c.lvl ? 'lock' : ''}"><div class="ic">${c.flag}</div><div class="tx"><b>${c.name}</b> – ${c.country}<small>${l ? 'Branch L' + l + ' · income ' + $$(c.inc * l) + '/s' : 'Income ' + $$(c.inc) + '/s · needs level ' + c.lvl}</small></div>
      ${!l ? btn('Open ' + $$(c.cost), 'city', c.id, c.cost) : l < 5 ? btn('⬆ ' + $$(up), 'city', c.id, up) : '<span class="pill">MAX</span>'}</div>`;
  });
  return h;
}
let lastHTML = '', lastTab = '';
function render(force) {
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${R.ui.tab === k ? 'on' : ''}">${l}</button>`).join('');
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
  rebuildSeats(); genCands();
  $('#pace').value = S.pace * 100; $('#paceV').textContent = Math.round(S.pace * 100) + '%';
  const away = Math.min((Date.now() - S.t) / 1000, 7200);
  if (away > 60 && passiveInc() > 0) { const g = Math.round(passiveInc() * away * 0.5); gain(g); toast(`Welcome back! Your buildings & branches earned $${fmt(g)} while you were away.`, 'good'); }
  render(true);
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
