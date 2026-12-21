'use strict';
/* =====================  gfx.js – all procedural artwork (no image files)  ===================== */
const TAU = Math.PI * 2;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- small drawing helpers ---------- */
const gR = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const gC = (c, x, y, r, col, st, lw = 1) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
const gE = (c, x, y, rx, ry, col, st, lw = 1) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
const gP = (c, pts, col, st, lw = 1) => { c.fillStyle = col; c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill(); if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
const gL = (c, x1, y1, x2, y2, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const gT = (c, t, x, y, s, col, al = 'center') => { c.font = `700 ${s}px "Segoe UI",sans-serif`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); };

/* ---------- people ---------- */
const SKINS = ['#f6d5b8', '#eec29a', '#d9a273', '#b97c50', '#8d5a36', '#6b4226'];
const HAIRS = ['#2b1b12', '#4a2c17', '#7a4a21', '#c28a3a', '#e8c872', '#b5382a', '#1d1d1d'];
const TOPS = ['#e8567a', '#4c6ef5', '#37b24d', '#f59f00', '#9c5ac9', '#16a6b6', '#e8590c', '#d6336c', '#495057', '#20c997'];
const BOTS = ['#33334d', '#3d5a80', '#6b4a2f', '#555b66', '#2f5d50', '#7a3b3b'];
function lookFrom(r, kind) {
  const pk = a => a[Math.floor(r() * a.length)], f = r() < 0.5;
  const L = { f, kid: kind === 'kid', elder: kind === 'elder', skin: pk(SKINS), hair: pk(HAIRS), top: pk(TOPS), bot: pk(BOTS), seed: r() * 100,
              glasses: r() < (kind === 'elder' ? 0.5 : 0.15), skirt: f && r() < 0.5 };
  L.hs = f ? pk(['long', 'long', 'pony', 'bun', 'bob', 'curly']) : pk(['short', 'short', 'short', 'curly', 'cap', 'bald']);
  if (kind === 'elder') { L.hair = '#d9d9de'; if (L.hs === 'cap') L.hs = 'short'; }
  if (kind === 'kid') { L.hs = f ? pk(['pony', 'bob', 'curly']) : pk(['short', 'cap', 'curly']); L.skirt = f && r() < 0.6; }
  return L;
}
function randomLook() { const q = Math.random(); return lookFrom(Math.random, q < 0.16 ? 'kid' : q < 0.28 ? 'elder' : 'adult'); }
function staffLook(s) {
  let h = 17; const nm = s.name || 'x'; for (let i = 0; i < nm.length; i++) h = h * 31 + nm.charCodeAt(i);
  const L = lookFrom(mulberry((s.id || 0) * 7919 + h), 'adult');
  L.f = isFemale(s); L.hs = L.f ? ['long', 'pony', 'bun', 'bob'][Math.abs(h) % 4] : ['short', 'short', 'curly'][Math.abs(h) % 3];
  L.glasses = false; L.skirt = L.f; return L;
}
/* track movement so people swing their arms/legs and face where they walk */
function gTrack(e) {
  const dx = e.x - (e.lx === undefined ? e.x : e.lx), dy = e.y - (e.ly === undefined ? e.y : e.ly), d = Math.hypot(dx, dy);
  e.moving = d > 0.12; e.bk = e.moving && dy < -0.1 && Math.abs(dy) > Math.abs(dx) * 1.1;          // walking away from the viewer → show the back of the head
  if (e.moving) { e.ph = (e.ph || 0) + d * 0.3; if (Math.abs(dx) > 0.05) e.fc = dx > 0 ? 1 : -1; }
  const tgt = e.moving && !e.bk && Math.abs(dx) > Math.abs(dy) * 0.7 ? 1 : 0; e.sd = (e.sd || 0) + (tgt - (e.sd || 0)) * 0.22;
  e.lx = e.x; e.ly = e.y;
}
/* o: k scale · face ±1 · moving/ph walk · sit · mood · eat · carry · uni (waiter|chef|cashier|player) · t time */
function drawPerson(c, L, x, y, o = {}) {
  const k = (o.k || 1) * (L.kid ? 0.78 : 1), uni = o.uni || null, f = L.f;
  const sw = o.moving ? Math.sin(o.ph || 0) : 0, sk = o.sitK !== undefined ? o.sitK : (o.sit ? 1 : 0), sit = sk > 0.5, t = o.t || 0, sy = 5 * sk, skin = L.skin;
  c.save(); c.translate(x, y); c.scale(k * (o.face < 0 ? -1 : 1), k);
  gE(c, 0, 27, 11, 3.6, '#00000026');
  const sd = (o.moving || sit) ? (o.side || 0) : 0, ph0 = o.ph || 0, seed = L.seed || 0, backSit = sit && o.back;
  if (sd > 0.02) c.scale(1 - 0.2 * sd, 1);
  if (o.moving) { c.translate(0, -Math.abs(Math.sin(o.ph || 0)) * 1.8); c.translate(0, 27); c.rotate(0.07); c.translate(0, -27); }      // step bounce + lean into the walk
  else if (!sit) c.translate(Math.sin(t * 1.1 + seed * 7) * 0.8, Math.sin(t * 2 + seed) * 0.5);                                        // idle: breathing + weight shift
  else if (o.eat) c.translate(0, 0.8 + Math.sin(t * 6) * 0.5);                                                                         // seated: lean in over the plate
  const dressUni = f && (uni === 'waiter' || uni === 'cashier' || uni === 'chef');
  const skirt = dressUni || (f && L.skirt && uni !== 'player' && uni !== 'packer' && uni !== 'cleaner');
  const topCol = { waiter: '#ffffff', chef: '#ffffff', cashier: '#4c6ef5', player: '#ff6b9d', packer: '#ffffff', cleaner: '#1098ad' }[uni] || L.top;
  const skirtCol = dressUni ? { waiter: '#e8567a', chef: '#ffffff', cashier: '#4c6ef5' }[uni] : L.bot;
  const legCol = skirt ? skin : uni === 'chef' ? '#5a5a6e' : uni ? '#33334d' : L.bot;
  const hipY = 10 + sy, ty0 = -4 + sy, hy0 = -14 + sy;
  // back hair
  if (L.hs === 'long') gE(c, 0, hy0 + 4, 8.6, 11.5, L.hair);
  else if (L.hs === 'bob') gE(c, 0, hy0 + 2, 8.6, 8.8, L.hair);
  else if (L.hs === 'pony') gC(c, 8.4, hy0 + 2, 3.4, L.hair);
  // legs
  if (!sit) {
    for (const s of [-1, 1]) {
      const p = s * sw, phs = ph0 + (s > 0 ? 0 : Math.PI);
      let fx = s * 3.3 + p * 5.6, fy = 25 - Math.max(0, p) * 4.6;
      if (sd > 0.02) { const sx = 7.5 * Math.sin(phs), sfy = 25 - 5.2 * Math.max(0, Math.cos(phs)); fx += (sx - fx) * sd; fy += (sfy - fy) * sd; }
      gL(c, s * 3 * (1 - sd) + s * 0.8 * sd, hipY, fx, fy - 2, legCol, 4.6); gE(c, fx + (s * 0.6) * (1 - sd) + 2 * sd, fy, 3.5 + 1.2 * sd, 2.1, '#3b2a2a');
    }
  } else if (backSit) {
    gR(c, -6.5, hipY, 13, 4, legCol);
  } else {
    gR(c, -6, hipY + 1, 12, 4.5, legCol);
    for (const s of [-1, 1]) { gR(c, s * 3.6 - 1.8, hipY + 3, 3.6, 8, legCol); gE(c, s * 3.6, hipY + 12, 3.4, 2, '#3b2a2a'); }
  }
  // torso / dress
  if (skirt) {
    { const sl = sit ? 15 : 23, sw2 = sit ? 9.5 : 13; gP(c, [[-6, ty0], [6, ty0], [sw2, ty0 + sl], [-sw2, ty0 + sl]], skirtCol, '#00000022'); }
    if (!dressUni) gR(c, -6, ty0, 12, 8, topCol);
  } else {
    gR(c, -6.5, ty0, 13, 15, topCol); gR(c, -6.5, ty0 + 12, 13, 2.5, '#00000026');
  }
  // uniform details
  if (uni === 'waiter') {
    if (f) { gP(c, [[-4, ty0 + 6], [4, ty0 + 6], [7, ty0 + 22], [-7, ty0 + 22]], '#fff', '#0002'); gR(c, -1.5, ty0 + 6, 3, 16, '#ffd6e0'); }
    else { gR(c, -6.5, ty0, 4.5, 15, '#22222e'); gR(c, 2, ty0, 4.5, 15, '#22222e'); gP(c, [[0, ty0 + 1], [-4, ty0 - 1], [-4, ty0 + 3.5]], '#e03131'); gP(c, [[0, ty0 + 1], [4, ty0 - 1], [4, ty0 + 3.5]], '#e03131'); }
  } else if (uni === 'chef') { gC(c, -1.8, ty0 + 5, 1.1, '#bbb'); gC(c, 1.8, ty0 + 5, 1.1, '#bbb'); gC(c, -1.8, ty0 + 10, 1.1, '#bbb'); gC(c, 1.8, ty0 + 10, 1.1, '#bbb'); }
  else if (uni === 'cashier') { if (f) gP(c, [[-4, ty0 + 6], [4, ty0 + 6], [7, ty0 + 22], [-7, ty0 + 22]], '#dbe4ff'); else gP(c, [[0, ty0], [-2, ty0 + 4], [0, ty0 + 12], [2, ty0 + 4]], '#fff'); }
  else if (uni === 'cleaner') { gR(c, -6.5, ty0 + 1, 13, 14, '#ffd43b'); gR(c, -6.5, ty0 + 6, 13, 2, '#ffffffcc'); gR(c, -6.5, ty0 + 11, 13, 2, '#ffffffcc'); gR(c, -1, ty0 + 1, 2, 14, '#1098ad'); }
  else if (uni === 'packer') { gR(c, -5.5, ty0 + 3, 11, 13, '#37b24d'); gR(c, -3, ty0 + 7, 6, 4, '#2b8a3e'); gT(c, '✔', 0, ty0 + 9, 5, '#fff'); }
  else if (uni === 'player') { gR(c, -5.5, ty0 + 5, 11, 11, '#ffffff'); gP(c, [[-5.5, ty0 + 5], [5.5, ty0 + 5], [3, ty0 + 1], [-3, ty0 + 1]], '#fff'); gR(c, -3, ty0 + 8, 6, 3, '#ffd6e0'); }
  // arms
  const shY = ty0 + 2;
  for (const s of [-1, 1]) {
    let hx = s * 9.5 + (o.moving ? s * 0.8 : 0), hy = shY + 9 - s * sw * 4.2;
    if (sd > 0.02) { const as = -7 * Math.sin(ph0 + (s > 0 ? 0 : Math.PI)); hx += (as + s * 1 - hx) * sd; hy += ((shY + 9 - Math.abs(as) * 0.25) - hy) * sd; }
    if (o.carry) { hx = s * 6.5; hy = shY + 8; }
    if (sit) { hx = s * 7.5; hy = shY + 10; if (backSit) { hx = s * 9; hy = shY + 3; } else if (!o.eat) { hx = s * 6 - (s * 1.5); hy = shY + 9; } }
    else if (!o.moving && !o.carry && !uni && !o.eat) {                      // standing around: a few relaxed poses, impatient guests wave
      const pose = Math.floor(seed * 997) % 3;
      if (o.mood === 'sad' && s === 1) { hx = 9.5 + Math.sin(t * 9) * 1.5; hy = shY - 7 + Math.sin(t * 9) * 1.2; }
      else if (pose === 1) { hx = s * 5; hy = shY + 9.5; }                      // hands on hips
      else if (pose === 2) { hx = -s * 3; hy = shY + 6.5; }                      // arms crossed
    }
    if (o.eat && s === 1) { hx = 3.2; hy = hy0 + 4 + Math.sin(t * 6) * 1.2; }
    gL(c, s * 6 * (1 - 0.6 * sd), shY, hx, hy, topCol === '#ffffff' && uni !== 'waiter' && uni !== 'chef' ? '#ddd' : topCol, 4.4); gC(c, hx, hy, 2.5, skin);
  }
  if (uni === 'cleaner' && !o.carry) { gL(c, 11, -14 + sy, 13, 26, '#8a5a2b', 1.8); gE(c, 13, 26, 4.8, 2.2, '#e9ecef', '#00000022'); }     // mop
  // head
  gR(c, -2, -8 + sy, 4, 4, skin);
  gC(c, 0, hy0, 7.2, skin, '#00000022'); gC(c, -7.2, hy0 + 1, 1.6, skin); gC(c, 7.2, hy0 + 1, 1.6, skin);
  if (o.mood === 'angry') gC(c, 0, hy0, 7.2, '#ff2d2d30');
  if (o.back) {                                                   // seen from behind: all hair, no face
    gC(c, 0, hy0 + 0.5, 7.6, L.hs === 'bald' ? skin : (L.hs === 'cap' || uni === 'player') ? L.top : (uni === 'packer' ? '#37b24d' : uni === 'cleaner' ? '#1098ad' : L.hair));
    if (uni === 'player' || uni === 'packer' || L.hs === 'cap') gR(c, -7.6, hy0 - 1, 15.2, 2, '#00000022');
  } else {
  const hc = L.hair;
  const cap = () => { const cc = uni === 'packer' ? '#37b24d' : uni === 'cleaner' ? '#1098ad' : L.top; c.fillStyle = cc; c.beginPath(); c.arc(0, hy0, 7.7, Math.PI, TAU); c.closePath(); c.fill(); gR(c, 1, hy0 - 3.6, 9, 2.4, cc); };
  const top = () => { c.fillStyle = hc; c.beginPath(); c.arc(0, hy0, 7.7, Math.PI, TAU); c.closePath(); c.fill(); };
  if (uni === 'player' || uni === 'packer' || uni === 'cleaner') cap();
  else if (L.hs === 'cap') cap();
  else if (L.hs === 'bald') { gR(c, -7.5, hy0 - 2, 2, 5, hc); gR(c, 5.5, hy0 - 2, 2, 5, hc); }
  else if (L.hs === 'curly') { top(); for (let i = -3; i <= 3; i++) gC(c, i * 2.4, hy0 - 6.8 + Math.abs(i) * 0.6, 3.1, hc); }
  else if (L.hs === 'bun') { top(); gC(c, 0, hy0 - 10, 3.6, hc); gR(c, -7.6, hy0 - 3, 15.2, 3, hc); }
  else if (L.hs === 'long' || L.hs === 'bob' || L.hs === 'pony') { top(); gR(c, -7.6, hy0 - 3, 15.2, 3.2, hc); }
  else { top(); gR(c, -7.7, hy0 - 3, 2, 5, hc); gR(c, 5.7, hy0 - 3, 2, 5, hc); }
  // face
  if (sd > 0.05) c.translate(2.6 * sd, 0);
  const blink = Math.sin(t * 1.3 + (L.seed || 0)) > 0.985, ey = hy0 + 0.8;
  if (blink) { gL(c, -4, ey, -1.6, ey, '#222', 1); gL(c, 1.6, ey, 4, ey, '#222', 1); } else { gC(c, -2.8, ey, 1.1, '#222'); gC(c, 2.8, ey, 1.1, '#222'); }
  if (L.glasses) { c.strokeStyle = '#444'; c.lineWidth = 0.9; c.beginPath(); c.arc(-2.8, ey, 2.4, 0, TAU); c.moveTo(5.2, ey); c.arc(2.8, ey, 2.4, 0, TAU); c.moveTo(-0.4, ey); c.lineTo(0.4, ey); c.stroke(); }
  c.strokeStyle = '#7a2e2e'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath();
  if (o.eat && Math.sin(t * 6) > 0) c.arc(0, hy0 + 3.4, 1.4, 0, TAU);
  else if (o.mood === 'angry') { c.arc(0, hy0 + 5.6, 2.4, 1.15 * Math.PI, 1.85 * Math.PI); }
  else if (o.mood === 'sad') c.arc(0, hy0 + 5.2, 2.2, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (o.mood === 'happy') c.arc(0, hy0 + 2.4, 3, 0.1 * Math.PI, 0.9 * Math.PI);
  else c.arc(0, hy0 + 2.9, 1.9, 0.12 * Math.PI, 0.88 * Math.PI);
  c.stroke();
  if (o.mood === 'angry') { gL(c, -4.8, ey - 2.4, -1.4, ey - 1, '#222', 1.1); gL(c, 4.8, ey - 2.4, 1.4, ey - 1, '#222', 1.1); }
  if (o.mood === 'happy' || L.kid) { gC(c, -4.8, hy0 + 3, 1.4, '#ff8fab66'); gC(c, 4.8, hy0 + 3, 1.4, '#ff8fab66'); }
  if (sd > 0.05) { c.translate(-2.6 * sd, 0); if (sd > 0.4) gC(c, 7.3, hy0 + 1.6, 1.5, skin, '#00000026'); }
  }
  if (uni === 'chef') {
    gR(c, -7.5, hy0 - 9, 15, 6, '#fff'); gC(c, -4.5, hy0 - 10, 4.6, '#fff', '#0002'); gC(c, 4.5, hy0 - 10, 4.6, '#fff', '#0002'); gC(c, 0, hy0 - 13, 5.4, '#fff', '#0002');
    gR(c, -7.5, hy0 - 5, 15, 2.2, '#e0e0e8');
  }
  if (backSit) { gR(c, -9.5, 8, 19, 6, '#8a5a2b'); gR(c, -9.5, 8, 19, 1.8, '#b0743f'); gR(c, -9.5, 13, 19, 1, '#00000030'); }          // seen from behind: the chair back hides the lower body
  c.restore();
}

/* ---------- food & drinks ---------- */
function gFruit(c, type, x, y, r) {
  if (type === 'orange') { gC(c, x, y, r, '#ff922b', '#e8590c', 0.8); gC(c, x, y, r * 0.78, '#ffd8a8'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; gL(c, x - Math.cos(a) * r * 0.78, y - Math.sin(a) * r * 0.78, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, '#ffa94d', 0.8); } }
  else if (type === 'apple') { gC(c, x - r * 0.3, y + r * 0.1, r * 0.75, '#e03131'); gC(c, x + r * 0.3, y + r * 0.1, r * 0.75, '#e03131'); gL(c, x, y - r * 0.5, x + r * 0.2, y - r * 1.1, '#6b4a2f', 1); gE(c, x + r * 0.7, y - r * 0.8, r * 0.5, r * 0.25, '#37b24d'); }
  else if (type === 'pine') { gE(c, x, y + r * 0.2, r * 0.8, r, '#fcc419', '#e67700', 0.8); gL(c, x - r * 0.6, y - r * 0.4, x + r * 0.6, y + r * 0.8, '#e67700', 0.7); gL(c, x + r * 0.6, y - r * 0.4, x - r * 0.6, y + r * 0.8, '#e67700', 0.7); gP(c, [[x, y - r * 0.8], [x - r * 0.6, y - r * 1.6], [x - r * 0.1, y - r * 1.1], [x, y - r * 1.8], [x + r * 0.1, y - r * 1.1], [x + r * 0.6, y - r * 1.6]], '#37b24d'); }
  else if (type === 'straw') { gP(c, [[x - r, y - r * 0.6], [x + r, y - r * 0.6], [x, y + r]], '#e03131'); gC(c, x - r * 0.3, y - r * 0.1, 0.6, '#ffe066'); gC(c, x + r * 0.3, y - r * 0.1, 0.6, '#ffe066'); gP(c, [[x - r * 0.6, y - r * 0.6], [x, y - r * 1.1], [x + r * 0.6, y - r * 0.6]], '#2b8a3e'); }
  else if (type === 'kiwi') { gC(c, x, y, r, '#74b816'); gC(c, x, y, r * 0.5, '#d8f5a2'); }
  else if (type === 'blue') { gC(c, x, y, r * 0.8, '#4263eb'); }
  else if (type === 'banana') { c.strokeStyle = '#fcc419'; c.lineWidth = r; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * 0.6, r * 1.5, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
}
function gScoop(c, x, y, r, col) { gC(c, x, y, r, col, '#00000020'); gC(c, x - r * 0.3, y - r * 0.3, r * 0.28, '#ffffff77'); }
function gCherry(c, x, y, r) { gC(c, x, y, r, '#e03131'); gC(c, x - r * 0.3, y - r * 0.3, r * 0.3, '#ffffff99'); gL(c, x, y - r, x + r * 0.7, y - r * 2.2, '#2b8a3e', 0.9); }
const CUPS = { orange: ['#ffa94d', 'orange'], apple: ['#f6d55c', 'apple'], mixed: ['#ff7aa2', 'pine'] };
function drawItemGfx(c, it, x, y, size = 24) {
  const k = size / 22, id = it.id;
  c.save(); c.translate(x, y); c.scale(k, k);
  const plate = () => { gE(c, 0, 10, 13, 4.5, '#fff', '#d9a37b', 1); };
  if (CUPS[id]) {
    const [col, fr] = CUPS[id];
    gL(c, 2, -4, 6.5, -16, '#e03131', 2.4);
    gP(c, [[-9, -9], [9, -9], [6.5, 11], [-6.5, 11]], col, '#ffffffdd', 1.6);
    gP(c, [[-8, -3], [8, -3], [6.5, 11], [-6.5, 11]], '#ffffff22');
    gR(c, -10, -11, 20, 3, '#fff'); gFruit(c, fr, 0, 2, 4.6);
    gL(c, -5.5, -6, -4.2, 6, '#ffffff88', 1.2);
  } else if (id === 'salad' || id === 'saladic') {
    gE(c, 0, 3, 12, 9, '#fff', '#d9a37b', 1.2); gR(c, -12, -6, 24, 9, '#ffffff00');
    gP(c, [[-12, 1], [12, 1], [8, 11], [-8, 11]], '#fff', '#d9a37b', 1.2);
    gC(c, -6, -1, 3.6, '#e03131'); gC(c, -1, -3, 3.6, '#ff922b'); gC(c, 5, -1, 3.6, '#74b816'); gC(c, 8, 0, 2.6, '#4263eb'); gC(c, -9, 0, 2.6, '#fcc419'); gC(c, 2, 0, 3, '#e64980');
    if (id === 'saladic') { gScoop(c, 0, -6, 5.4, '#ffe3ec'); gCherry(c, 0, -11, 1.8); gR(c, 4, -14, 2.2, 10, '#d9a95b'); }
  } else if (id === 'vanilla') {
    plate(); gP(c, [[-7.5, 0], [7.5, 0], [5.5, 10], [-5.5, 10]], '#ff8fab', '#0002');
    for (let i = -5; i <= 5; i += 3.3) gL(c, i, 1, i * 0.75, 9.5, '#ffb3c6', 1);
    gE(c, 0, -1, 8.5, 4, '#fff3f6', '#0002'); gE(c, 0, -5, 6.5, 3.6, '#ffe3ec', '#0002'); gE(c, 0, -8.5, 4.2, 3, '#fff3f6', '#0002'); gCherry(c, 0, -11, 2);
  } else if (id === 'choco') {
    plate(); gR(c, -10, 2, 20, 7, '#6b3a1e'); gR(c, -10, -2, 20, 4, '#f5deb3'); gR(c, -10, -6, 20, 4, '#6b3a1e'); gR(c, -10, -10, 20, 4, '#4a2511');
    for (let i = -8; i <= 8; i += 5) gR(c, i, -6, 2.2, 4.5, '#4a2511'); gCherry(c, 0, -11.5, 2.2); gE(c, 0, -10, 10, 2.2, '#5c2f17');
  } else if (id === 'berry') {
    plate(); gR(c, -10, 2, 20, 7, '#ffb3c6'); gR(c, -10, -2, 20, 4, '#fff'); gR(c, -10, -6, 20, 4, '#ff8fab'); gR(c, -10, -10, 20, 4, '#fff3f6');
    gFruit(c, 'straw', -4, -12, 3.6); gFruit(c, 'straw', 4, -12, 3.6); gC(c, 0, -13, 1.6, '#4263eb');
  } else if (id === 'donut') {
    plate(); gC(c, 0, 1, 10, '#d9944a', '#0002'); gC(c, 0, 0, 9, '#ff8fab'); gC(c, 0, 0, 3.4, '#fff3e6', '#0002');
    [[-5, -4, '#ffe066'], [4, -5, '#74c0fc'], [6, 2, '#fff'], [-6, 3, '#69db7c'], [0, 6, '#ffe066'], [-2, -7, '#fff']].forEach(([sx, sy, col]) => gR(c, sx, sy, 2.4, 1.1, col));
  } else if (id === 'candy') {
    plate(); gP(c, [[-8, 0], [-13, -5], [-13, 5]], '#ff6b9d'); gP(c, [[8, 0], [13, -5], [13, 5]], '#ff6b9d'); gE(c, 0, 0, 8, 6, '#ff6b9d', '#0002');
    for (let i = -4; i <= 4; i += 4) gL(c, i - 2, -5, i + 2, 5, '#fff', 1.8); gC(c, -3, -2, 1.4, '#ffffffaa');
  } else if (id === 'sundae') {
    gP(c, [[-9, -2], [9, -2], [5, 6], [-5, 6]], '#dff3ff', '#74c0fc', 1.2); gR(c, -1.5, 6, 3, 4, '#a5d8ff'); gE(c, 0, 11, 7, 2.2, '#a5d8ff');
    gScoop(c, -4, -5, 5.2, '#ffb3c6'); gScoop(c, 4.5, -5, 5.2, '#8d5a36'); gScoop(c, 0, -10, 5.2, '#fff3c4'); gCherry(c, 0, -15, 1.8); gR(c, 4, -15, 2.2, 9, '#d9a95b');
    gL(c, -8, -3, 8, -3, '#5c2f17', 1.4);
  } else if (id === 'split') {
    gE(c, 0, 6, 13, 5, '#fff', '#d9a37b', 1.2); gP(c, [[-13, 4], [13, 4], [10, 10], [-10, 10]], '#fff', '#d9a37b', 1.2);
    gFruit(c, 'banana', -6, -2, 3.2); gFruit(c, 'banana', 6, -2, 3.2);
    gScoop(c, -5, -3, 4.4, '#ffb3c6'); gScoop(c, 0, -5, 4.4, '#fff3c4'); gScoop(c, 5, -3, 4.4, '#8d5a36'); gCherry(c, 0, -10, 1.8);
  } else if (id === 'lemon') {                                                        // sparkling lemonade
    gL(c, 3, -5, 7, -17, '#74b816', 2.2);
    gP(c, [[-8.5, -9], [8.5, -9], [7, 11], [-7, 11]], '#fff7b8cc', '#ffffffdd', 1.5);
    gP(c, [[-7.7, -3], [7.7, -3], [7, 11], [-7, 11]], '#ffe566');
    gR(c, -4, 0, 4.2, 4.2, '#ffffffaa'); gR(c, 1.5, 4, 4, 4, '#ffffff99'); gC(c, -3, 6, 1, '#ffffffbb'); gC(c, 4, -1, 1, '#ffffffbb'); gC(c, 0, 2, 0.8, '#ffffffbb');
    gC(c, 8, -9, 5.2, '#ffe14d', '#c9a500'); gC(c, 8, -9, 3.4, '#fff3a3'); gL(c, 8, -12, 8, -6, '#ffe14d', 0.8); gL(c, 5, -9, 11, -9, '#ffe14d', 0.8);
    gP(c, [[-5, -10], [-9, -15], [-2, -13]], '#2f9e44'); gP(c, [[-2, -10], [0, -16], [2, -11]], '#37b24d');
  } else if (id === 'smoothie') {                                                      // berry smoothie
    gL(c, 1, -7, 5, -19, '#e03131', 2.2); gL(c, 2.4, -11, 3.6, -14, '#fff', 2.3);
    gP(c, [[-9, -9], [9, -9], [7, 12], [-7, 12]], '#ffffff88', '#ffffffee', 1.5);
    gP(c, [[-8, -5], [8, -5], [6.6, 12], [-6.6, 12]], '#b5179e'); gP(c, [[-8, -5], [8, -5], [7.5, 1], [-7.5, 1]], '#ff6fb5');
    gE(c, 0, -9, 9.6, 3, '#ffd6ec'); gC(c, -3, -10, 2.4, '#b5179e'); gC(c, 3, -10.5, 2.4, '#e03131'); gC(c, 0, -12, 2.2, '#4263eb');
    gL(c, -5, -3, -4, 9, '#ffffff66', 1.2);
  } else if (id === 'cheese') {                                                        // cheesecake slice
    plate(); gP(c, [[-11, 8], [11, 8], [11, -1], [-11, -1]], '#ffe9b8', '#d9a95b', 1);
    gR(c, -11, 4.5, 22, 3.5, '#d9a95b'); gP(c, [[-11, -1], [11, -1], [7, -6], [-7, -6]], '#fff6dc', '#d9a95b', 1);
    gP(c, [[-8, -1], [8, -1], [6, -5.4], [-6, -5.4]], '#e8567a'); gC(c, -3, -3.6, 1.2, '#ffffff77'); gFruit(c, 'straw', 0, -8, 3.4); gC(c, 5, -6.4, 1.6, '#4263eb'); gC(c, -5, -6.2, 1.6, '#4263eb');
  } else if (id === 'waffle') {                                                        // waffle with syrup
    plate(); gR(c, -10, -5, 20, 14, '#e0a85a', '#b9792d'); c.strokeStyle = '#b9792d'; c.lineWidth = 1;
    for (let i = -6; i <= 6; i += 4) { gL(c, i, -5, i, 9, '#b9792d', 0.9); } for (let j = -1; j <= 7; j += 4) gL(c, -10, j, 10, j, '#b9792d', 0.9);
    gP(c, [[-10, -4], [-2, -5], [4, 2], [10, 3], [10, 9], [-10, 9]], '#8d4a12aa'); gR(c, -4, -9, 7, 4.6, '#fff0a8', '#e0c050'); gFruit(c, 'straw', 5, -6, 3.4); gC(c, -7, -5.6, 1.6, '#4263eb'); gC(c, 8, -3, 1.6, '#4263eb');
  } else if (id === 'macaron') {                                                       // stack of macarons
    gE(c, 0, 10, 13, 4.4, '#fff', '#d9a37b', 1);
    [[-5, 6, '#ff8fab'], [5, 5, '#8ce99a'], [0, -1, '#b197fc']].forEach(([mx, my, col]) => {
      gE(c, mx, my + 2.6, 7.2, 3, col, '#0002'); gR(c, mx - 6.6, my - 0.2, 13.2, 2.8, '#fffaf0'); gE(c, mx, my - 1, 7.2, 3.2, col, '#0002'); gC(c, mx - 2.4, my - 1.8, 1, '#ffffff88');
    });
  } else if (id === 'shake') {                                                         // milkshake with cream & cherry
    gL(c, 2, -9, 7, -20, '#e03131', 2.2); gL(c, 3.6, -13, 5.2, -17, '#fff', 2.3);
    gP(c, [[-9, -8], [9, -8], [7, 12], [-7, 12]], '#ffffff88', '#ffffffee', 1.5); gP(c, [[-8, -4], [8, -4], [6.6, 12], [-6.6, 12]], '#ffc9dc');
    gL(c, -7, 0, 7, 2.5, '#8d4a12', 1.4); gL(c, -6.6, 6, 6.6, 8.5, '#8d4a12', 1.4);
    gE(c, 0, -8, 9.6, 3, '#fff'); gE(c, 0, -11, 7, 3, '#fff6fa', '#0002'); gE(c, 0, -14, 4.4, 2.6, '#fff', '#0002'); gCherry(c, 0, -17, 1.9);
  } else if (id === 'espresso' || id === 'cappu' || id === 'mocha') {            // cup & saucer
    gE(c, 0, 10, 13, 4, '#fff', '#c9b79c', 1);
    gP(c, [[-8, -3], [8, -3], [6, 9], [-6, 9]], '#fff', '#c9b79c', 1.2); c.strokeStyle = '#c9b79c'; c.lineWidth = 1.8; c.beginPath(); c.arc(9, 2, 4, -1.3, 1.3); c.stroke();
    gE(c, 0, -3, 8, 2.6, id === 'espresso' ? '#5a3418' : '#f2dfc4', '#0002');
    if (id === 'espresso') gE(c, 0, -3, 5.6, 1.5, '#b9794a');
    if (id === 'cappu') { gP(c, [[0, 0], [-3.4, -4], [0, -2.8], [3.4, -4]], '#8a5a2b'); }
    if (id === 'mocha') { gE(c, 0, -5.5, 6, 2.6, '#fff'); gL(c, -5, -6, 5, -5, '#5a2d12', 1.2); gL(c, -3, -4.4, 4, -6.4, '#5a2d12', 1); gR(c, 5, -12, 1.8, 7, '#5a2d12'); }
    for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gL(c, -3 + i * 6, -8, -1 + i * 6, -13 - (i ? 2 : 0), '#fff', 1.4); c.globalAlpha = 1; }
  } else if (id === 'iced') {                                                      // tall iced-coffee glass
    gL(c, 2, -6, 6, -17, '#e03131', 2.2);
    gP(c, [[-8, -10], [8, -10], [6, 11], [-6, 11]], '#dff3ff77', '#ffffffdd', 1.5);
    gP(c, [[-7.4, -4], [7.4, -4], [6, 11], [-6, 11]], '#7a4a28'); gP(c, [[-7.8, -9], [7.8, -9], [7.4, -4], [-7.4, -4]], '#f6e6c8');
    gR(c, -5, -2, 4.4, 4.4, '#ffffffaa'); gR(c, 1, 3, 4.4, 4.4, '#ffffffaa'); gR(c, -4, 6, 4, 4, '#ffffff88');
    gL(c, -5, -8, -4, 8, '#ffffff77', 1.1);
  } else if (id === 'coco') {                                                        // coconut with straw & little umbrella
    gC(c, 0, 2, 10, '#7b5430', '#0003'); gE(c, 0, -4, 8.4, 3.2, '#fff8e6', '#0002'); gE(c, 0, -4, 6, 2, '#d9ecc8');
    gL(c, 2, -5, 5, -17, '#ff6b9d', 2.2); gL(c, -3, -5, -6, -15, '#8a5a2b', 1.1); gP(c, [[-10, -15], [-2, -15], [-6, -20]], '#ff6b6b'); gP(c, [[-10, -15], [-6, -15], [-6, -20]], '#fff'); gC(c, -3, 3, 1.2, '#00000022');
  } else if (id === 'tart') {                                                        // pineapple tart
    plate(); gR(c, -9, -1, 18, 9, '#e8b45a', '#b98830'); gR(c, -9, -1, 18, 2.6, '#f6cd7a'); gR(c, -7, -4, 14, 4, '#f2c230', '#c89a10');
    for (let i = -5; i <= 5; i += 3.4) gL(c, i, -4, i + 1.6, 0, '#b98830', 0.8); gP(c, [[-3, -4], [0, -9], [3, -4]], '#2f9e44');
  } else if (id === 'lolly') {                                                       // rainbow ice lolly
    gR(c, -1.4, 4, 2.8, 8, '#d9a95b'); gP(c, [[-6, 5], [6, 5], [6, -9], [0, -14], [-6, -9]], '#ffffff', '#0002');
    [['#ff6b6b', -9], ['#ffa94d', -5], ['#ffe066', -1], ['#69db7c', 3]].forEach(([col, yy]) => gR(c, -6, yy, 12, 4.2, col)); gP(c, [[-6, -9], [0, -14], [6, -9]], '#ff6b6b'); gL(c, -4, -8, -4, 3, '#ffffff77', 1.2);
  } else if (id === 'cocof') {                                                       // coconut latte
    gE(c, 0, 10, 13, 4, '#fff', '#c9b79c', 1); gP(c, [[-8, -3], [8, -3], [6, 9], [-6, 9]], '#fff', '#c9b79c', 1.2); c.strokeStyle = '#c9b79c'; c.lineWidth = 1.8; c.beginPath(); c.arc(9, 2, 4, -1.3, 1.3); c.stroke();
    gE(c, 0, -3, 8, 2.6, '#f2dfc4', '#0002'); gE(c, 0, -4, 6, 2, '#fff'); [[-3, -7], [0, -8], [3, -6.6]].forEach(([cx, cy]) => gE(c, cx, cy, 2.4, 1, '#fff8e6', '#0002')); gC(c, -4, 4, 2, '#7b5430'); gC(c, -4, 4, 1, '#fff8e6');
  } else if (id === 'ramune') {                                                      // ramune bottle with marble
    gP(c, [[-5, 11], [5, 11], [5, -4], [2.4, -9], [2.4, -14], [-2.4, -14], [-2.4, -9], [-5, -4]], '#7fd8ffcc', '#ffffffee', 1.4); gR(c, -2.8, -17, 5.6, 4, '#2b8a3e'); gC(c, 0, -8.6, 1.5, '#dff3ff', '#0003');
    gR(c, -5, -1, 10, 7, '#2f80c8'); gT(c, '♪', 0, 3, 7, '#fff'); gC(c, -2, -3, 0.9, '#fff'); gC(c, 1.4, 8.6, 0.8, '#ffffffbb'); gL(c, -3.4, -4, -3.4, 8, '#ffffff77', 1.1);
  } else if (id === 'taiyaki') {                                                     // fish-shaped pastry
    plate(); gE(c, -1, 2, 10.5, 6, '#e0a24e', '#a8711e'); gP(c, [[8, 2], [14, -3], [14, 7]], '#e0a24e', '#a8711e'); gC(c, -6.4, 0, 1.4, '#3b2a14'); gL(c, -3, -2.4, -3, 6, '#a8711e', 0.9);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) gC(c, 0.6 + i * 3.2, 0.2 + k * 3.4, 1.1, '#c8863a'); gL(c, 9, 0, 13, -1, '#a8711e', 0.8); gL(c, 9, 4, 13, 5.4, '#a8711e', 0.8);
  } else if (id === 'dango') {                                                       // three-colour dango skewer
    gL(c, 0, -14, 0, 12, '#d9a95b', 1.8); gC(c, 0, -9, 5.2, '#ffb3d0', '#0002'); gC(c, 0, -1, 5.2, '#fff8f0', '#0002'); gC(c, 0, 7, 5.2, '#a8d98c', '#0002');
    [-9, -1, 7].forEach(yy => gC(c, -1.8, yy - 1.8, 1.4, '#ffffff88'));
  } else if (id === 'matcha') {                                                      // matcha latte bowl-cup
    gE(c, 0, 10, 13, 4, '#fff', '#c9b79c', 1); gP(c, [[-9, -3], [9, -3], [6, 9], [-6, 9]], '#fff', '#c9b79c', 1.2); gE(c, 0, -3, 9, 2.8, '#8fbf5a', '#0002'); gE(c, 0, -3.2, 6, 1.6, '#b7dd84');
    gP(c, [[0, 0], [-3, -3.4], [0, -2.4], [3, -3.4]], '#5f8f2e'); for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gL(c, -3 + i * 6, -8, -1 + i * 6, -13, '#fff', 1.4); c.globalAlpha = 1; }
  } else if (id === 'citron') {                                                      // citron pressé: glass, lemon wheel, mint
    gP(c, [[-8, -9], [8, -9], [7, 11], [-7, 11]], '#ffffff88', '#ffffffee', 1.5); gP(c, [[-7.4, -5], [7.4, -5], [6.6, 11], [-6.6, 11]], '#fff2a8'); gR(c, -4.4, -1, 4, 4, '#ffffffaa'); gR(c, 1, 4, 4, 4, '#ffffff99');
    gC(c, 7, -10, 5.2, '#ffe14d', '#c9a500'); gC(c, 7, -10, 3.4, '#fff3a3'); gL(c, 7, -13, 7, -7, '#ffe14d', 0.8); gL(c, 4, -10, 10, -10, '#ffe14d', 0.8); gP(c, [[-3, -9], [-6, -15], [0, -13]], '#2f9e44'); gP(c, [[-1, -9], [1, -16], [3, -11]], '#37b24d');
  } else if (id === 'croissant') {                                                   // butter croissant
    plate(); const seg = [[-9, 3, 5, 4], [-5, 0, 6, 5], [0, -2, 6.5, 5.6], [5, 0, 6, 5], [9, 3, 5, 4]]; seg.forEach(([sx, sy, rx, ry]) => gE(c, sx, sy, rx, ry, '#e0a24e', '#a8711e'));
    [[-5, 0], [0, -2], [5, 0]].forEach(([sx, sy]) => gL(c, sx - 1, sy - 4, sx + 1, sy + 4, '#a8711e', 0.9)); gE(c, 0, -4, 4, 1.4, '#f6cd7a');
  } else if (id === 'crepe') {                                                       // crêpe folded with sauce and sugar
    plate(); gP(c, [[-11, 8], [11, 8], [0, -9]], '#f3cf8e', '#c89a4a', 1.2); gP(c, [[-11, 8], [0, 8], [0, -9]], '#e8b865'); gL(c, 0, -9, 0, 8, '#c89a4a', 0.9);
    gP(c, [[-6, 2], [6, 2], [3, 6], [-3, 6]], '#c14a2e99'); gFruit(c, 'straw', 0, -3, 3.2); [[-3, -1], [4, 1], [1, 4], [-5, 5]].forEach(([sx, sy]) => gC(c, sx, sy, 0.8, '#fff'));
  } else if (id === 'aulait') {                                                      // wide café-au-lait bowl
    gE(c, 0, 10, 14, 4, '#fff', '#c9b79c', 1); gP(c, [[-11, -4], [11, -4], [8, 9], [-8, 9]], '#fff', '#c9b79c', 1.2); gR(c, -11, -1, 22, 2.4, '#4a78c2'); gE(c, 0, -4, 11, 3.2, '#d8b48a', '#0002'); gE(c, 0, -4.4, 8, 2, '#f2dfc4');
    for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gL(c, -3 + i * 6, -9, -1 + i * 6, -14, '#fff', 1.4); c.globalAlpha = 1; }
  } else if (id === 'icedtea') {                                                     // peach iced tea
    gL(c, 2, -6, 6, -17, '#e03131', 2.2); gP(c, [[-8, -10], [8, -10], [6, 11], [-6, 11]], '#dff3ff77', '#ffffffdd', 1.5); gP(c, [[-7.4, -6], [7.4, -6], [6, 11], [-6, 11]], '#f0a64d');
    gR(c, -5, -2, 4.4, 4.4, '#ffffffaa'); gR(c, 1, 3, 4.4, 4.4, '#ffffffaa'); gC(c, 7, -9, 4.8, '#ffb36b', '#c86f2a'); gC(c, 7, -9, 2.6, '#ffe0bd'); gL(c, -5, -8, -4, 8, '#ffffff77', 1.1);
  } else if (id === 'elder') {                                                       // elderflower fizz: tall glass, pale green, white blossom
    gR(c, -6, -10, 12, 19, '#e9f7c8cc', '#8fae5a', 1.2); gR(c, -5, -3, 10, 11, '#d6f0a0'); [[-2, -5], [2, -1], [-1, 3], [3, 5]].forEach(([bx, by]) => gC(c, bx, by, 1, '#ffffffcc'));
    gE(c, 0, 9, 7, 2.2, '#b4cf82'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; gC(c, 4 + Math.cos(a) * 3, -12 + Math.sin(a) * 3, 2, '#fff', '#e9ecef', 0.5); } gC(c, 4, -12, 1.4, '#ffd43b'); gL(c, 2, -9, 6, -18, '#e03131', 1.4);
  } else if (id === 'scone') {                                                       // scone with jam and clotted cream on a plate
    plate(); gE(c, 0, 4, 10, 6, '#d9a05b', '#a8671e', 1); gR(c, -9, -4, 18, 7, '#e2b06c'); gE(c, 0, -4, 9, 3.6, '#efc48a', '#b9803f', 0.8); gE(c, 0, -5, 6, 2.6, '#fff4dc'); gC(c, 1, -7.4, 3.6, '#d6336c', '#a61e4d', 0.8); gC(c, -4, -9, 1.2, '#fff');
  } else if (id === 'toffee') {                                                      // sticky toffee pudding drowned in sauce
    plate(); gE(c, 0, 6, 11, 5, '#6b3d1a'); gR(c, -9, -3, 18, 9, '#6b3d1a', '#3b200c', 1); gE(c, 0, -3, 9, 4, '#8a5326');
    gE(c, 0, -2, 12, 5.6, '#b9722f99'); gE(c, 0, -3, 7.4, 3.2, '#d79a52'); gC(c, 3, -6, 1.4, '#fff'); gL(c, -7, 4, -8, 9, '#b9722f', 1.6); gL(c, 6, 5, 7, 10, '#b9722f', 1.6);
  } else if (id === 'earl') {                                                        // Earl Grey latte: patterned cup on saucer, tea leaf
    gE(c, 0, 9, 13, 3.6, '#ffffff', '#9fb4d3', 1); gE(c, 0, 1, 9.6, 8, '#ffffff', '#6d86b1', 1.2); gE(c, 0, -3, 8, 2.6, '#a8805a'); gE(c, 0, -3.4, 5, 1.4, '#f1e0c8');
    c.strokeStyle = '#6d86b1'; c.lineWidth = 1.6; c.beginPath(); c.arc(10.6, 1, 3.4, -Math.PI / 2, Math.PI / 2); c.stroke(); gL(c, -6, 5, 6, 5, '#9fb4d3', 1); gP(c, [[0, -9], [3.4, -13], [0, -17], [-3.4, -13]], '#51a03e', '#2f6b25');
  } else if (id === 'rosep') {                                                       // rose & pomegranate juice: ruby glass, petals
    gR(c, -6, -8, 12, 17, '#ffffffbb', '#c2255c', 1.2); gR(c, -5, -2, 10, 10, '#c2255c'); gE(c, 0, -2, 5, 1.6, '#e64980'); gE(c, 0, 9, 7, 2.2, '#a61e4d');
    [[-3, -4], [2, 0], [-1, 4]].forEach(([sx, sy]) => gC(c, sx, sy, 1.2, '#ff8787')); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; gE(c, 5 + Math.cos(a) * 2.6, -11 + Math.sin(a) * 2.6, 2.1, 1.5, '#ff6b9d'); } gC(c, 5, -11, 1.4, '#ffd43b');
  } else if (id === 'baklava') {                                                     // layered pistachio baklava diamonds
    plate(); [[-5, 3], [5, 3], [0, -4]].forEach(([bx, by]) => { gP(c, [[bx, by - 5], [bx + 6, by], [bx, by + 5], [bx - 6, by]], '#e3a93a', '#a8741b'); gP(c, [[bx, by - 3], [bx + 3.6, by], [bx, by + 3], [bx - 3.6, by]], '#f4c75a'); gC(c, bx, by, 1.4, '#7cab3a'); });
  } else if (id === 'dates') {                                                       // saffron date truffles with gold leaf
    plate(); [[-6, 4], [0, 6], [6, 4], [-3, -2], [3, -2]].forEach(([bx, by], i) => { gE(c, bx, by, 4.8, 3.8, '#5a3418', '#3b200c', 0.8); gC(c, bx - 1, by - 1.2, 1, '#ffffff55'); if (i % 2 === 0) gP(c, [[bx - 2, by - 2], [bx + 1, by - 3], [bx + 2, by]], '#ffd43b'); });
    gE(c, 0, -9, 3, 2, '#ffd43b'); gC(c, 0, -9, 1, '#fff3a3');
  } else if (id === 'arabic') {                                                      // gold Arabic coffee: dallah pot and small cup
    gE(c, 0, 10, 12, 3, '#00000020'); gP(c, [[-8, 9], [-6, -2], [-1, -6], [4, -2], [6, 9]], '#e0a526', '#9a6c0d'); gR(c, -2, -10, 4, 5, '#f4c75a', '#9a6c0d', 1); gC(c, 0, -11, 1.8, '#ffd43b');
    gL(c, 6, -1, 11, -6, '#9a6c0d', 2); gL(c, -6, 0, -11, 3, '#9a6c0d', 2); gC(c, 0, 2, 2.4, '#fff3a366'); gE(c, 10, 9, 4, 2, '#fff', '#d9a05b', 0.8);
  } else if (id === 'pretzel') {                                                     // soft pretzel
    c.strokeStyle = '#a8671e'; c.lineWidth = 4.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 8); c.bezierCurveTo(-13, -2, -7, -11, 0, -4); c.bezierCurveTo(7, -11, 13, -2, 6, 8); c.moveTo(-6, 8); c.bezierCurveTo(-2, 1, 2, 1, 6, 8); c.stroke();
    c.strokeStyle = '#d9954a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, 8); c.bezierCurveTo(-13, -2, -7, -11, 0, -4); c.bezierCurveTo(7, -11, 13, -2, 6, 8); c.stroke(); c.lineCap = 'butt';
    [[-9, -2], [-4, -7], [4, -7], [9, -2], [0, 3]].forEach(([sx, sy]) => gR(c, sx - 1, sy, 2, 1.1, '#fff'));
  } else if (id === 'cookie') {                                                      // giant chocolate-chip cookie
    plate(); gC(c, 0, 1, 11, '#d9a35c', '#a8711e'); gC(c, 0, 0, 9.4, '#e8b56a'); [[-4, -4], [3, -5], [5, 1], [-6, 2], [0, 4], [-1, -1], [4, 6]].forEach(([sx, sy]) => gC(c, sx, sy, 1.8, '#4a2511'));
  } else if (id === 'drip') {                                                        // blue "we are happy to serve you" paper cup
    gP(c, [[-7.4, -6], [7.4, -6], [5.4, 11], [-5.4, 11]], '#ffffff', '#c9b79c', 1.2); gP(c, [[-7, -6], [7, -6], [6.6, -1], [-6.6, -1]], '#2f80c8'); gP(c, [[-6.2, 4], [6.2, 4], [5.6, 11], [-5.6, 11]], '#2f80c8');
    gE(c, 0, -7, 8.4, 2.2, '#f1f3f5', '#0002'); gE(c, 0, -8.4, 6.4, 1.6, '#4a2d18'); gT(c, '☕', 0, 0.8, 6, '#fff'); for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gL(c, -2 + i * 4, -11, -1 + i * 4, -16, '#fff', 1.3); c.globalAlpha = 1; }
  } else if (id === 'detox') {                                                       // green juice with cucumber + leaf
    gP(c, [[-8, -9], [8, -9], [7, 11], [-7, 11]], '#ffffff77', '#ffffffee', 1.5); gP(c, [[-7.4, -5], [7.4, -5], [6.6, 11], [-6.6, 11]], '#8ed15a'); gR(c, -4.4, 0, 4, 4, '#ffffff99'); gR(c, 1, 4, 4, 4, '#ffffff88');
    gC(c, 7, -10, 5, '#a5d86a', '#4f8a1f'); gC(c, 7, -10, 3.2, '#d5f2a8'); for (let i = 0; i < 3; i++) gC(c, 7 + Math.cos(i * 2.1) * 1.6, -10 + Math.sin(i * 2.1) * 1.6, 0.6, '#4f8a1f'); gP(c, [[-3, -9], [-7, -16], [1, -14]], '#2f9e44'); gL(c, -5, -8, -4, 8, '#ffffff66', 1.1);
  } else if (id === 'bubble') {                                                      // mango bubble tea with tapioca pearls
    gL(c, 2, -8, 6, -20, '#ff6b9d', 3); gP(c, [[-8.4, -9], [8.4, -9], [7, 12], [-7, 12]], '#ffffff77', '#ffffffee', 1.5); gP(c, [[-7.6, -5], [7.6, -5], [6.4, 12], [-6.4, 12]], '#ffc23d'); gP(c, [[-7.6, -5], [7.6, -5], [7.2, -1], [-7.2, -1]], '#fff1c4');
    [[-4, 9], [0, 9.6], [4, 9], [-2, 6.4], [2, 6.4], [-5, 5.6]].forEach(([px, py]) => gC(c, px, py, 1.7, '#3a2418')); gE(c, 0, -9, 9, 2.6, '#fff', '#0002'); gL(c, -5, -6, -4, 8, '#ffffff66', 1.1);
  } else if (id === 'tiramisu') {                                                    // layered tiramisu with cocoa dust
    plate(); gR(c, -10, 2, 20, 6, '#f0d9a8', '#c9a56a', 0.8); gR(c, -10, -2, 20, 4, '#7a4a2b'); gR(c, -10, -6, 20, 4, '#fff6e0'); gR(c, -10, -9, 20, 3.4, '#5b3320');
    for (let i = -8; i <= 8; i += 3.4) gC(c, i, -9 + (i % 2 ? 0.8 : 0), 0.9, '#8d5a36'); gFruit(c, 'straw', 5, -12, 2.6);
  } else if (id === 'brulee') {                                                      // crème brûlée ramekin
    gE(c, 0, 10, 12, 4, '#fff', '#d9a37b', 1); gP(c, [[-10, 2], [10, 2], [8, 10], [-8, 10]], '#f8f1e4', '#c9b79c', 1); gE(c, 0, 2, 10, 3.6, '#e0a53c', '#a8711e'); gE(c, -2, 1.4, 6, 1.8, '#ffd27a');
    gC(c, -3, 1, 1, '#7a4a1b'); gC(c, 3, 2.6, 0.8, '#7a4a1b'); gFruit(c, 'straw', 0, -3, 3); gP(c, [[2, -4], [6, -9], [4, -3]], '#2f9e44');
  } else if (id === 'velvet') {                                                      // red velvet slice
    plate(); gP(c, [[-11, 8], [11, 8], [11, -1], [-11, -1]], '#c92a2a', '#7a1414', 1); gR(c, -11, 3, 22, 2.6, '#fff6e8'); gP(c, [[-11, -1], [11, -1], [7, -6], [-7, -6]], '#fff6e8', '#d9c9a8', 1);
    gP(c, [[-8, -1], [8, -1], [5.6, -4.6], [-5.6, -4.6]], '#e8dcc0'); gC(c, 0, -8, 2.6, '#c92a2a'); gC(c, -5, -6.6, 1.2, '#c92a2a'); gC(c, 5, -6.6, 1.2, '#c92a2a');
  } else if (id === 'churro') {                                                      // churros with chocolate dip
    gE(c, 0, 10, 13, 4, '#fff', '#d9a37b', 1); [[-7, -4], [-1, -6], [5, -3]].forEach(([cx, cy], i) => { gL(c, cx - 3, cy + 12, cx + 2, cy - 4, '#e0a24e', 4.4); gL(c, cx - 3, cy + 12, cx + 2, cy - 4, '#f0c37a', 1.4); for (let k = 0; k < 3; k++) gC(c, cx - 2 + k * 1.6, cy + 8 - k * 4.4, 0.7, '#fff'); });
    gE(c, 8, 8, 5.6, 2.6, '#4a2511', '#fff', 1);
  } else if (id === 'gelato') {                                                      // three gelato scoops in a cup
    gP(c, [[-9, -1], [9, -1], [6, 10], [-6, 10]], '#fff', '#c9b79c', 1.2); gR(c, -9, -1, 18, 2.4, '#ff8fab');
    gScoop(c, -5, -5, 5, '#a9d98c'); gScoop(c, 5, -5, 5, '#ff9ebb'); gScoop(c, 0, -10, 5, '#fff08a'); gR(c, 4, -17, 2.2, 8, '#e8c98a'); gR(c, 4, -17, 6, 2, '#e8c98a');
  } else if (id === 'parfait') {                                                     // rainbow parfait glass
    gP(c, [[-8, -8], [8, -8], [5, 10], [-5, 10]], '#ffffff77', '#ffffffee', 1.4); gR(c, -1.6, 10, 3.2, 3, '#dff3ff'); gE(c, 0, 14, 6, 1.8, '#dff3ff');
    [['#ff6b6b', -7, 4], ['#ffa94d', -3, 4], ['#ffe066', 1, 4], ['#69db7c', 5, 3.4]].forEach(([col, yy, h]) => gP(c, [[-7.4 + (yy + 8) * 0.18, yy], [7.4 - (yy + 8) * 0.18, yy], [7.4 - (yy + 8 + h) * 0.18, yy + h], [-7.4 + (yy + 8 + h) * 0.18, yy + h]], col));
    gE(c, 0, -9, 8, 3, '#fff', '#0002'); gE(c, 0, -12, 5, 3, '#fff6fa'); gCherry(c, 0, -15, 1.9);
  } else if (id === 'affogato') {                                                    // vanilla scoop drowned in espresso
    gE(c, 0, 10, 13, 4, '#fff', '#c9b79c', 1); gP(c, [[-8, -1], [8, -1], [6, 9], [-6, 9]], '#fff', '#c9b79c', 1.2); gE(c, 0, -1, 8, 2.6, '#4a2d18'); gScoop(c, 0, -5, 5.4, '#fff3c4'); gP(c, [[-2.6, -3], [2, -3], [0, 3]], '#4a2d18');
    gL(c, 6, -9, 9, -6, '#fff', 1.2); for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gL(c, -3 + i * 6, -12, -1 + i * 6, -17, '#fff', 1.3); c.globalAlpha = 1; }
  } else if (id === 'macchi') {                                                      // layered caramel macchiato
    gL(c, 2, -8, 6, -19, '#e03131', 2.2); gP(c, [[-8, -10], [8, -10], [6, 11], [-6, 11]], '#ffffff77', '#ffffffee', 1.5); gP(c, [[-7.4, -3], [7.4, -3], [6, 11], [-6, 11]], '#4a2d18'); gP(c, [[-7.8, -9], [7.8, -9], [7.4, -3], [-7.4, -3]], '#f3e3c8');
    gL(c, -6, -8, 6, -5, '#d98a2b', 1.4); gL(c, -4, -5, 5, -8, '#d98a2b', 1.2); gL(c, -5, -8, -4, 9, '#ffffff77', 1.1);
  } else if (id === 'hotchoc') {                                                     // hot chocolate mug with marshmallows
    gE(c, 0, 10, 13, 4, '#fff', '#c9b79c', 1); gP(c, [[-8, -4], [8, -4], [7, 9], [-7, 9]], '#e8567a', '#9a2548', 1.2); c.strokeStyle = '#9a2548'; c.lineWidth = 2; c.beginPath(); c.arc(9, 2, 4, -1.3, 1.3); c.stroke();
    gE(c, 0, -4, 8, 2.6, '#4a2511'); gR(c, -3, -9, 5, 4.4, '#fff', '#0002'); gR(c, 1.4, -8, 4.4, 4, '#ffd6e6', '#0002'); gL(c, -6, 1, 6, 1, '#ffffff88', 1.4); gT(c, '♥', 0, 4, 6, '#fff');
    for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gL(c, -3 + i * 6, -11, -1 + i * 6, -16, '#fff', 1.3); c.globalAlpha = 1; }
  } else if (id === 'truffle') {                                                     // box of truffles
    gR(c, -11, -3, 22, 14, '#4a2511', '#2a1409', 1); gR(c, -9, -1, 18, 10, '#2a1409');
    [[-5, 1.5, '#7a4a2b'], [5, 1.5, '#c9a227'], [-5, 6.5, '#d98a8a'], [5, 6.5, '#7a4a2b']].forEach(([tx, ty, col]) => { gC(c, tx, ty, 3.4, col, '#0003'); gC(c, tx - 1, ty - 1, 1, '#ffffff77'); });
    gP(c, [[-11, -3], [11, -3], [8, -8], [-8, -8]], '#c9a227'); gL(c, -11, -3, 11, -3, '#7a5c10', 1);
  } else if (id === 'fondue') {                                                      // fondue pot + strawberry
    gR(c, -9, 3, 18, 8, '#c9a227', '#7a5c10'); gE(c, 0, 3, 9, 2.8, '#5b3320'); gP(c, [[-8, 3], [8, 3], [6, -3], [-6, -3]], '#8a6a12'); gE(c, 0, -3, 6, 2, '#5b3320'); gL(c, 4, -6, 6, -16, '#d9a95b', 1.2); gFruit(c, 'straw', 6, -7, 3.6);
    gL(c, -9, 8, -12, 11, '#7a5c10', 1.4); gL(c, 9, 8, 12, 11, '#7a5c10', 1.4); gC(c, 0, 12, 1.6, '#ff922b'); gC(c, -2, 12, 1.2, '#ffd43b');
  } else if (id === 'lava') {                                                        // molten lava cake
    plate(); gP(c, [[-8, 8], [8, 8], [7, -2], [-7, -2]], '#5b2f18', '#3a1a0b', 1); gE(c, 0, -2, 7, 2.6, '#7a4a2b'); gP(c, [[-3, -2], [3, -2], [4, 6], [-4, 6]], '#3a1a0b'); gE(c, 0, 8, 10, 2.6, '#5a2410');
    gP(c, [[-3, -1], [3, -1], [2, 4], [-2, 4]], '#a8441a'); gC(c, 0, -5.4, 2.4, '#fff', '#0002'); gFruit(c, 'straw', 0, -7.6, 2.6);
  } else if (id === 'bonbon') {                                                      // golden wrapped bonbons
    plate(); [[-6, 4, '#ffd43b'], [5, 5, '#e8567a'], [-1, -3, '#4dabf7']].forEach(([bx, by, col]) => { gE(c, bx, by, 5, 3.6, col, '#0003'); gP(c, [[bx - 5, by], [bx - 9, by - 3], [bx - 9, by + 3]], col, '#0002'); gP(c, [[bx + 5, by], [bx + 9, by - 3], [bx + 9, by + 3]], col, '#0002'); gL(c, bx - 2, by - 1.6, bx + 2, by - 1.6, '#ffffffaa', 0.9); });
  } else { plate(); gC(c, 0, 0, 7, '#f1b36b'); }
  c.restore();
}
function drawDirtyGfx(c, x, y, n, t) {
  c.save(); c.translate(x, y + Math.sin(t * 3 + x) * 1);
  gE(c, 0, 3, 9, 3.4, '#fff', '#c9b79c', 1); gE(c, 0, 2, 6, 2.2, '#f1e7d6'); gC(c, -2, 1.4, 1, '#c9a27a'); gC(c, 2, 2.6, 0.8, '#d9b38c');
  gR(c, 4, -3, 5, 5, '#fff'); gR(c, 4.6, -2.4, 3.8, 1.4, '#a5642b'); gL(c, 9.4, -1.5, 11, -0.5, '#fff', 1);
  if (n > 1) { gC(c, 10, -8, 5, '#e03131'); gT(c, String(n), 10, -8, 8, '#fff'); }
  c.restore();
}

/* ---------- vehicles ---------- */
function drawCarGfx(c, x, y, col, driver, t, left, braking) {
  c.save(); c.translate(x, y);
  gE(c, 0, 4, 20, 31, '#00000030');
  [[-17, -17], [17, -17], [-17, 17], [17, 17]].forEach(([wx, wy]) => gR(c, wx - 3, wy - 7, 6, 14, '#22222a'));
  gP(c, [[-15, -26], [15, -26], [17, -18], [17, 24], [13, 29], [-13, 29], [-17, 24], [-17, -18]], col, '#00000044', 1.4);
  gP(c, [[-11, -17], [11, -17], [9, -7], [-9, -7]], '#a5d8ff', '#00000044');
  gR(c, -11, -7, 22, 17, col === '#ffffff' ? '#ddd' : '#00000022'); gP(c, [[-10, 12], [10, 12], [11, 20], [-11, 20]], '#7fc3f0', '#00000044');
  gC(c, -9, -26, 2.2, '#fff3a3'); gC(c, 9, -26, 2.2, '#fff3a3'); gC(c, -9, 28, 2, '#e03131'); gC(c, 9, 28, 2, '#e03131');
  if (braking) { gC(c, -9, 29, 5.5, '#ff2d2d55'); gC(c, 9, 29, 5.5, '#ff2d2d55'); gC(c, -9, 28, 2.6, '#ff6b6b'); gC(c, 9, 28, 2.6, '#ff6b6b'); }
  else { c.fillStyle = '#fff3a322'; c.beginPath(); c.moveTo(-12, -28); c.lineTo(-20, -60); c.lineTo(-2, -60); c.lineTo(-6, -28); c.moveTo(12, -28); c.lineTo(20, -60); c.lineTo(2, -60); c.lineTo(6, -28); c.fill(); }   // headlight beams while driving
  if (driver) drawDriverTop(c, driver, -5, 2, t, left);
  c.restore();
}
function drawDriverTop(c, d, x, y, t, happy) {                       // seen from above: seat, shoulders, hands on the wheel and the top of a head
  const bob = Math.sin(t * 1.6 + (d.seed || 0)) * 0.5;
  gR(c, x - 8, y - 6, 16, 17, '#3a3f4a', '#0004', 1); gR(c, x - 8, y + 6, 16, 5, '#2c303a');                // seat + head-rest
  gC(c, x, y - 9, 5.2, '#22222a', '#0006', 1); gC(c, x, y - 9, 3, '#5b5b66');                               // steering wheel
  gL(c, x - 6, y + 1, x - 3.4, y - 8, d.top, 3); gL(c, x + 6, y + 1, x + 3.4, y - 8, d.top, 3);               // arms reaching to the wheel
  gC(c, x - 3.4, y - 8.4, 1.5, d.skin); gC(c, x + 3.4, y - 8.4, 1.5, d.skin);                                // hands
  gE(c, x, y + 2, 8, 4.4, d.top, '#0003', 1);                                                                // shoulders
  gC(c, x, y + 0.6 + bob, 4.6, d.skin, '#0003', 0.8);                                                         // head
  if (d.hs === 'bald') gE(c, x, y + 0.2 + bob, 3.4, 2.2, '#ffffff22');
  else { gE(c, x, y + 1.6 + bob, 4.8, 4.2, d.hair); if (['long', 'bun', 'pony', 'curly', 'bob'].includes(d.hs)) gE(c, x, y + 3.6 + bob, 5.2, 3.4, d.hair); if (d.hs === 'cap') { gE(c, x, y + 0.2 + bob, 5.2, 4, '#3b82c8'); gR(c, x - 4, y - 5.2 + bob, 8, 2.4, '#2f6ba8'); } }
  gE(c, x, y - 2.2 + bob, 3.4, 1.4, d.skin);                                                                  // forehead peeking out in front of the hair
  if (d.glasses) gL(c, x - 3, y - 1.6 + bob, x + 3, y - 1.6 + bob, '#222', 0.8);
  if (d.hs === 'bun') gC(c, x, y + 6.6 + bob, 2, d.hair);
}
function drawTruckGfx(c, x, y, take, t) {
  c.save(); c.translate(x, y);
  gE(c, 0, 6, 24, 40, '#00000030');
  [[-20, -26], [20, -26], [-20, 18], [20, 18], [-20, 34], [20, 34]].forEach(([wx, wy]) => gR(c, wx - 3.5, wy - 7, 7, 14, '#22222a'));
  gP(c, [[-17, -44], [17, -44], [19, -30], [19, -26], [-19, -26], [-19, -30]], '#2f9e44', '#00000055', 1.4);
  gP(c, [[-13, -41], [13, -41], [14, -32], [-14, -32]], '#a5d8ff', '#00000044');
  gR(c, -21, -24, 42, 66, '#f1f3f5'); c.strokeStyle = '#00000055'; c.lineWidth = 1.4; c.strokeRect(-21, -24, 42, 66);
  gR(c, -21, -24, 42, 9, '#2f9e44'); gT(c, 'FERTILIZER', 0, 4, 8, '#2b8a3e'); gT(c, '🌱', 0, 18, 18, '#000');
  gR(c, -21, 30, 42, 7, '#2f9e44');
  for (let i = 0; i < Math.min(5, take || 0); i++) gR(c, -14 + i * 6, -12, 5, 8, '#8d6e4a');
  gC(c, -13, -45, 2, '#fff3a3'); gC(c, 13, -45, 2, '#fff3a3');
  c.restore();
}

/* ---------- machines & furniture ---------- */
function drawMachineGfx(c, kind, x, y, lv, active, t) {
  c.save(); c.translate(x, y + 9); c.scale(0.76, 0.76);
  gR(c, -40, 36, 80, 6, '#00000018');
  if (kind === 'juicer') {                                   // counter + blender jar + fruit basket
    gR(c, -40, 14, 80, 26, '#b07a4c'); gR(c, -40, 14, 80, 5, '#d9a066'); gR(c, -36, 24, 72, 2, '#9a6a3f');
    const sh = active ? Math.sin(t * 40) * 1 : 0;
    gR(c, -26 + sh, 2, 24, 12, '#e03131'); gR(c, -22 + sh, 6, 16, 2, '#ffffff66'); gC(c, -14 + sh, 8, 2, '#222');
    gP(c, [[-24 + sh, 2], [-4 + sh, 2], [-8 + sh, -30], [-20 + sh, -30]], '#dff3ff99', '#74c0fc', 1.4);
    gP(c, [[-23 + sh, -8], [-5 + sh, -8], [-7.5 + sh, -28], [-20.5 + sh, -28]], active ? '#ffa94d' : '#ffa94dcc');
    gR(c, -22 + sh, -34, 16, 5, '#e03131'); gC(c, -14 + sh, -37, 2.5, '#222');
    gE(c, 18, 11, 16, 5, '#8d5a36'); gP(c, [[2, 11], [34, 11], [30, 0], [6, 0]], '#c28b5a', '#8d5a36');
    gFruit(c, 'orange', 12, -1, 5); gFruit(c, 'apple', 22, -1, 5); gFruit(c, 'orange', 17, -6, 5);
  } else if (kind === 'oven') {                              // steel oven with glowing window
    gR(c, -36, -14, 72, 54, '#9aa1ab'); gR(c, -36, -14, 72, 6, '#c3c9d1'); c.strokeStyle = '#6c737d'; c.lineWidth = 1.5; c.strokeRect(-36, -14, 72, 54);
    gR(c, -28, 0, 56, 32, '#2b2b34'); gR(c, -26, 2, 52, 28, active ? '#ff9f1c' : '#554433');
    if (active) { gR(c, -26, 18, 52, 12, '#ffd166'); gC(c, -10 + Math.sin(t * 5) * 3, 24, 3, '#fff3'); }
    gR(c, -24, 10, 48, 5, '#d9d9de'); gR(c, -24, 18, 48, 4, '#d9d9de');
    gC(c, -26, -8, 3, '#e03131'); gC(c, -16, -8, 3, '#f1f3f5'); gC(c, 22, -8, 3, '#f1f3f5'); gR(c, -24, 33, 48, 3, '#6c737d');
    if (active) { gC(c, -12 + Math.sin(t * 3) * 4, -24 - ((t * 20) % 12), 4, '#ffffff55'); gC(c, 8 + Math.sin(t * 4) * 4, -26 - ((t * 17) % 12), 3, '#ffffff44'); }
  } else if (kind === 'coffee') {                            // espresso machine on a counter
    gR(c, -40, 14, 80, 26, '#7b4b2a'); gR(c, -40, 14, 80, 5, '#a8714a');
    gR(c, -32, -22, 64, 38, '#c92a2a'); gR(c, -32, -22, 64, 7, '#e8590c'); c.strokeStyle = '#6b1414'; c.lineWidth = 1.4; c.strokeRect(-32, -22, 64, 38);
    gC(c, -20, -8, 6, '#f1f3f5', '#555'); gL(c, -20, -8, -17, -12, '#c92a2a', 1.4); gC(c, 20, -8, 3, '#ffd43b'); gC(c, 28, -8, 3, '#69db7c');
    gR(c, -23, 3, 10, 5, '#2b2b34'); gR(c, 13, 3, 10, 5, '#2b2b34'); gR(c, -20, 8, 4, 5, '#333'); gR(c, 16, 8, 4, 5, '#333');
    const drip = active ? (t * 26) % 7 : 0; if (active) { gR(c, -18.6, 12, 1.4, 3 + drip, '#5a3418'); gR(c, 17.6, 12, 1.4, 3 + drip, '#5a3418'); }
    gR(c, -28, 12, 24, 3, '#dee2e6'); gR(c, 4, 12, 24, 3, '#dee2e6'); gE(c, -18, 11, 5, 2.5, '#fff', '#c9b79c'); gE(c, 18, 11, 5, 2.5, '#fff', '#c9b79c');
    gT(c, 'COFFEE', 0, -16, 7, '#fff');
    if (active) for (let i = 0; i < 2; i++) { c.globalAlpha = 0.5; gC(c, -18 + i * 36 + Math.sin(t * 4 + i) * 3, 2 - ((t * 18 + i * 6) % 14), 3, '#fff'); c.globalAlpha = 1; }
  } else if (kind === 'choco') {                             // chocolate fountain on a counter
    gR(c, -40, 14, 80, 26, '#4a2c1a'); gR(c, -40, 14, 80, 5, '#7a4a2b'); gR(c, -36, 24, 72, 2, '#3a2013');
    gE(c, 0, 12, 30, 7, '#c9a227', '#7a5c10', 1.2); gE(c, 0, 10, 26, 5.4, '#5b3320');
    const ts = [[-3, 22, 6], [-15, 15, 5], [-26, 9, 4]]; ts.forEach(([ty, rx, ry], i) => { gE(c, 0, ty + 6, rx, ry, '#7a4a2b'); gE(c, 0, ty + 4, rx, ry, '#5b3320', '#3a2013', 1); gE(c, 0, ty + 3.4, rx - 3, ry - 1.6, '#8d5a36'); });
    gR(c, -2, -36, 4, 9, '#c9a227'); gC(c, 0, -38, 3.6, '#ffd43b', '#7a5c10');
    const fl = active ? (t * 22) % 8 : 0;
    [[-22, 1, 9], [22, 1, 9], [-13, -9, 9], [13, -9, 9], [-6, -20, 8], [6, -20, 8]].forEach(([dx, dy, hh], i) => { gR(c, dx - 1.2, dy + 7, 2.4, hh + (active ? ((fl + i * 3) % 6) : 0), '#6b3a1e'); gC(c, dx, dy + 7 + hh + (active ? ((fl + i * 3) % 6) : 0), 1.8, '#6b3a1e'); });
    gR(c, -34, 6, 9, 8, '#e03131'); gC(c, -32, 5, 2.4, '#e03131'); gC(c, -27, 5, 2.4, '#e03131'); gR(c, 26, 8, 8, 6, '#fff'); gC(c, 30, 8, 2.6, '#ffe066');
    gT(c, 'CHOCO', 0, 31, 7, '#ffd43b');
  } else {                                                   // soft-serve dessert maker
    gR(c, -40, 14, 80, 26, '#b07a4c'); gR(c, -40, 14, 80, 5, '#d9a066');
    gR(c, -20, -22, 40, 38, '#ffd6e0'); c.strokeStyle = '#e599b0'; c.lineWidth = 1.5; c.strokeRect(-20, -22, 40, 38);
    gR(c, -20, -22, 40, 8, '#ff8fab'); gT(c, 'ICE CREAM', 0, -18, 7, '#fff');
    gR(c, -13, -8, 10, 14, '#fff'); gR(c, 3, -8, 10, 14, '#fff'); gP(c, [[-13, 6], [-3, 6], [-8, 12]], '#d9a95b'); gP(c, [[3, 6], [13, 6], [8, 12]], '#d9a95b');
    gScoop(c, -8, 16, 4, '#ffb3c6'); gScoop(c, 8, 16, 4, '#8d5a36');
    gC(c, 28, 8, 7, '#fff', '#e599b0'); gR(c, 24, 8, 8, 3, '#74c0fc'); gC(c, -30, 10, 6, '#fff3c4'); gP(c, [[-34, 12], [-26, 12], [-30, 22]], '#d9a95b');
  }
  c.restore();
}
let CITY_STYLE = 'home';                                                    // set once per frame by drawShopBackdrop
function drawChairGfx(c, st) {
  const top = st.y < st.ty + 12;
  gE(c, st.x, st.y + 9, 10, 4, '#00000018');
  if (CITY_STYLE === 'tokyo') { gE(c, st.x, st.y + 6, 11.5, 6, '#b3263e', '#7a1428', 1.2); gE(c, st.x, st.y + 5, 8.4, 4, '#d6455d'); gC(c, st.x, st.y + 5, 1.4, '#ffd6dd'); return; }          // floor cushion (zabuton)
  if (CITY_STYLE === 'paris') { if (top) { c.strokeStyle = '#2b2b33'; c.lineWidth = 1.6; c.beginPath(); c.arc(st.x, st.y - 2, 7, Math.PI, 0); c.stroke(); gL(c, st.x - 7, st.y - 2, st.x - 7, st.y + 6, '#2b2b33', 1.6); gL(c, st.x + 7, st.y - 2, st.x + 7, st.y + 6, '#2b2b33', 1.6); }
    gE(c, st.x, st.y + 5, 9.6, 6.4, '#2b2b33'); gE(c, st.x, st.y + 4.4, 8, 5, '#c9a36b'); c.strokeStyle = '#8a6a3a'; c.lineWidth = 0.7; c.beginPath(); c.ellipse(st.x, st.y + 4.4, 5, 3, 0, 0, TAU); c.stroke();
    if (!top) { c.strokeStyle = '#2b2b33'; c.lineWidth = 1.6; c.beginPath(); c.arc(st.x, st.y + 11, 7, 0, Math.PI); c.stroke(); } return; }                                          // bistro chair (rattan seat)
  if (CITY_STYLE === 'ny') { gR(c, st.x - 1.4, st.y + 6, 2.8, 8, '#adb5bd'); gE(c, st.x, st.y + 14, 6, 2, '#868e96'); gE(c, st.x, st.y + 5, 10.4, 6.6, '#c92a2a', '#e9ecef', 1.8); gE(c, st.x, st.y + 4, 7.6, 4.4, '#e8484a'); gE(c, st.x - 2, st.y + 2.6, 3, 1.4, '#ffffff55'); return; }   // diner stool
  if (CITY_STYLE === 'berry') { gE(c, st.x, st.y + 5, 10.4, 7, '#d9b27c', '#a8844f', 1.2); c.save(); c.beginPath(); c.ellipse(st.x, st.y + 5, 10.4, 7, 0, 0, TAU); c.clip(); for (let i = -10; i <= 10; i += 4) gL(c, st.x + i, st.y - 3, st.x + i + 3, st.y + 13, i % 8 ? '#ff8fab' : '#ffffffaa', 1.6); c.restore(); gE(c, st.x, st.y + 4.4, 10.4, 7, '#00000000', '#a8844f', 1.2); if (top) gR(c, st.x - 8, st.y - 7, 16, 3, '#a8844f'); return; }   // wicker beach chair
  if (top) gR(c, st.x - 9, st.y - 8, 18, 8, '#8a5a2b');
  gE(c, st.x, st.y + 5, 10, 7, '#b5835a', '#8a5a2b', 1.2); gE(c, st.x, st.y + 4, 7.5, 5, '#d9a066');
  if (!top) gR(c, st.x - 9, st.y + 9, 18, 5, '#8a5a2b');
}
function drawSofaGfx(c, t) {                                           // two 3-seat sofas facing each other across the coffee table
  const col = ['#c2557a', '#2f7f86', '#6b5fb5', '#c47a2c'][t.i % 4], dk = col + 'dd', hi = '#ffffff33';
  const sofa = (y, top) => {
    const x0 = t.tx - 54, w = 108;
    gE(c, t.tx, y + 13, 56, 6, '#00000020');
    if (top) gR(c, x0 + 2, y - 17, w - 4, 11, dk, '#0003', 1.2);                      // backrest above the sitters
    gR(c, x0 - 3, y - 8, 9, 24, col, '#0003', 1.2); gR(c, x0 + w - 6, y - 8, 9, 24, col, '#0003', 1.2);   // armrests
    gR(c, x0 + 4, y - 2, w - 8, 16, col, '#0003', 1.2);                                 // seat base
    for (let i = 0; i < 3; i++) { const cx = t.tx - 36 + i * 36; gR(c, cx - 15, y - 2, 30, 13, '#ffffff22', '#0002', 1); gR(c, cx - 13, y - 1, 26, 3, hi); gC(c, cx, y + 4, 1.4, '#0003'); }
    if (!top) gR(c, x0 + 2, y + 12, w - 4, 8, dk, '#0003', 1.2);                      // backrest in front (we see their backs)
    gE(c, x0 + 10, y - (top ? 12 : -16), 5, 4, '#ffd43b', '#0002', 1); gE(c, x0 + w - 10, y - (top ? 12 : -16), 5, 4, '#fff', '#0002', 1);   // cushions
  };
  sofa(t.ty - 4, true); sofa(t.ty + 26, false);
}
function drawTableTopGfx(c, t, tm) {
  drawTableTopBase(c, t, tm);
  const a = typeof skyTint === 'function' ? skyTint()[3] : 0;                       // a tiny candle lights up on every table at dusk
  if (a > 0.1) {
    const k = Math.min(1, (a - 0.1) / 0.2), x = t.tx - (t.kind === 'sofa' ? 10 : 11), y = t.ty + 11, fl = 0.8 + 0.2 * Math.sin(tm * 11 + t.i * 2);
    gR(c, x - 2.2, y - 7, 4.4, 8, '#fff7e0', '#0003', 0.7); gE(c, x, y + 1.6, 4.6, 1.8, '#e9d9b0'); gL(c, x, y - 7, x, y - 8.4, '#3b2a14', 0.8);
    c.globalAlpha = k; gP(c, [[x, y - 8.4 - 7 * fl], [x - 2.6, y - 8.4], [x + 2.6, y - 8.4]], '#ffb347'); gP(c, [[x, y - 8.4 - 5 * fl], [x - 1.2, y - 8.4], [x + 1.2, y - 8.4]], '#fff3a3'); c.globalAlpha = 1;
    if (c.createRadialGradient) { const g = c.createRadialGradient(x, y - 10, 1, x, y - 10, 32); if (g && g.addColorStop) { g.addColorStop(0, `rgba(255,200,110,${(0.7 * k * fl).toFixed(3)})`); g.addColorStop(1, 'rgba(255,200,110,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 34, y - 44, 68, 68); c.restore(); } }
  }
}
function drawTableTopBase(c, t, tm) {
  if (t.kind !== 'sofa' && CITY_STYLE !== 'home') {
    const k = CITY_STYLE, F = { tokyo: ['#5a3418', '#7b4a26', '#3b220f'], paris: ['#f2f0ec', '#d9d5cc', '#2b2b33'], ny: ['#f8f1ee', '#e9ecef', '#adb5bd'], berry: ['#e8cf96', '#d9b27c', '#a8844f'], london: ['#6b4a2b', '#4b3320', '#2e1f12'], dubai: ['#f4d9a0', '#e0b861', '#9a6c0d'] }[k] || ['#e8b887', '#c28b5a', '#a9713f'];
    gE(c, t.tx, t.ty + 20, 27, 15, '#00000018'); if (k === 'paris') { gR(c, t.tx - 2, t.ty + 14, 4, 12, '#2b2b33'); gE(c, t.tx, t.ty + 26, 10, 2.6, '#2b2b33'); } else if (k === 'ny') { gR(c, t.tx - 2, t.ty + 14, 4, 12, '#adb5bd'); gE(c, t.tx, t.ty + 26, 12, 3, '#868e96'); } else gR(c, t.tx - 3, t.ty + 16, 6, 10, F[2]);
    gE(c, t.tx, t.ty + 15, 28, 17, F[2]); gE(c, t.tx, t.ty + 12, 28, 17, F[0], F[2], 1.6); gE(c, t.tx - 6, t.ty + 8, 14, 7, '#ffffff33');
    if (k === 'ny') { c.save(); c.beginPath(); c.ellipse(t.tx, t.ty + 12, 27, 16, 0, 0, TAU); c.clip(); for (let i = -28; i < 28; i += 8) for (let j = -18; j < 18; j += 8) if (((i + j) / 8) % 2 === 0) gR(c, t.tx + i, t.ty + 12 + j, 8, 8, '#e8484a66'); c.restore(); gE(c, t.tx, t.ty + 12, 28, 17, '#00000000', '#adb5bd', 2); gR(c, t.tx - 2, t.ty + 6, 4, 6, '#e03131'); gR(c, t.tx - 5, t.ty + 8, 3, 4, '#fff'); gR(c, t.tx + 3, t.ty + 8, 3, 4, '#f1f3f5'); }
    else if (k === 'paris') { gE(c, t.tx, t.ty + 12, 24, 14, '#00000000', '#d9d5cc', 1); gR(c, t.tx - 1, t.ty + 5, 2, 7, '#37b24d'); gC(c, t.tx, t.ty + 4, 3, ['#ff6b9d', '#da77f2', '#ffd43b', '#74c0fc'][t.i % 4]); gC(c, t.tx, t.ty + 4, 1, '#fff3'); gR(c, t.tx + 8, t.ty + 12, 5, 4, '#fff'); gR(c, t.tx + 8, t.ty + 12, 5, 1.4, '#4a78c2'); }
    else if (k === 'tokyo') { gE(c, t.tx, t.ty + 12, 24, 14, '#00000000', '#7b4a26', 1.4); gR(c, t.tx - 7, t.ty + 5, 8, 6, '#f1f3f5', '#adb5bd', 0.8); gR(c, t.tx - 9, t.ty + 6, 2.4, 3, '#f1f3f5'); gR(c, t.tx + 5, t.ty + 9, 5, 4, '#f1f3f5'); gR(c, t.tx + 5.8, t.ty + 9.8, 3.4, 1.6, '#8fbf5a'); gL(c, t.tx + 4, t.ty + 4, t.tx + 12, t.ty + 7, '#d9a95b', 1); gL(c, t.tx + 5, t.ty + 3, t.tx + 13, t.ty + 6, '#d9a95b', 1); }
    else { gE(c, t.tx, t.ty + 12, 24, 14, '#00000000', '#a8844f', 1); c.strokeStyle = '#a8844f66'; c.lineWidth = 1; for (let i = -18; i <= 18; i += 6) { c.beginPath(); c.moveTo(t.tx + i, t.ty + 12 - 13 * Math.sqrt(Math.max(0, 1 - (i / 26) * (i / 26)))); c.lineTo(t.tx + i, t.ty + 12 + 13 * Math.sqrt(Math.max(0, 1 - (i / 26) * (i / 26)))); c.stroke(); } gR(c, t.tx - 1, t.ty + 6, 2, 6, '#2f9e44'); gC(c, t.tx, t.ty + 5, 3.6, '#ff6b9d'); gC(c, t.tx - 3, t.ty + 7, 2.4, '#ffd43b'); gC(c, t.tx, t.ty + 5, 1, '#fff3'); gR(c, t.tx + 8, t.ty + 12, 5, 4, '#fff'); gR(c, t.tx + 8, t.ty + 12, 5, 1.4, '#e03131'); }
    return;
  }
  if (t.kind === 'sofa') {                                              // low round coffee table with a vase and a cake stand
    gE(c, t.tx, t.ty + 18, 22, 8, '#00000018'); gE(c, t.tx, t.ty + 15, 22, 9, '#a9713f'); gE(c, t.tx, t.ty + 13, 22, 9, '#e8b887', '#c28b5a', 1.4); gE(c, t.tx - 5, t.ty + 11, 9, 3, '#ffffff33');
    gR(c, t.tx - 1, t.ty + 6, 2, 6, '#37b24d'); gC(c, t.tx, t.ty + 5, 3, ['#ff6b9d', '#ffd43b', '#74c0fc', '#da77f2'][t.i % 4]); gC(c, t.tx, t.ty + 5, 1, '#fff3');
    gR(c, t.tx + 9, t.ty + 12, 5, 4, '#fff'); gR(c, t.tx + 9, t.ty + 12, 5, 1.4, '#e03131'); return;
  }
  gE(c, t.tx, t.ty + 20, 27, 15, '#00000018');
  gR(c, t.tx - 3, t.ty + 16, 6, 10, '#8a5a2b');
  gE(c, t.tx, t.ty + 15, 28, 17, '#a9713f'); gE(c, t.tx, t.ty + 12, 28, 17, '#e8b887', '#c28b5a', 1.5); gE(c, t.tx - 6, t.ty + 8, 14, 7, '#ffffff33');
  { const cl = ['#ffd6e0', '#d3f0d0', '#d6e4ff', '#fff3bf'][t.i % 4]; gE(c, t.tx, t.ty + 12, 22, 13, cl + 'dd', '#0001', 1); c.save(); c.beginPath(); c.ellipse(t.tx, t.ty + 12, 22, 13, 0, 0, TAU); c.clip(); c.strokeStyle = '#ffffff99'; c.lineWidth = 2; for (let i = -22; i <= 22; i += 7) { gL(c, t.tx + i, t.ty - 2, t.tx + i, t.ty + 26, '#ffffff77', 2); } for (let j = 0; j <= 24; j += 7) gL(c, t.tx - 24, t.ty + j, t.tx + 24, t.ty + j, '#ffffff66', 2); c.restore(); }
  gR(c, t.tx - 1, t.ty + 5, 2, 7, '#37b24d'); gC(c, t.tx, t.ty + 4, 3, ['#ff6b9d', '#ffd43b', '#74c0fc', '#da77f2'][t.i % 4]); gC(c, t.tx, t.ty + 4, 1, '#fff3');
  gR(c, t.tx + 8, t.ty + 12, 5, 4, '#fff'); gR(c, t.tx + 8, t.ty + 12, 5, 1.4, '#e03131');
}
function drawPlantGfx(c, x, y, s = 1, tm = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  gE(c, 0, 14, 11, 3, '#00000020'); gP(c, [[-8, 0], [8, 0], [6, 14], [-6, 14]], '#c9724a', '#00000033');
  const sw = Math.sin(tm * 1.4 + x) * 1.2;
  [[-9, -14, -5], [0, -20, 0], [9, -14, 5], [-5, -8, -3], [5, -8, 3]].forEach(([lx, ly, dx]) => gE(c, lx + sw * (ly / -20), ly, 4.5, 9, '#37b24d', '#2b8a3e', 0.8));
  c.restore();
}
function drawShopBackdrop(c, T, tm) {
  // dining-room floor: checkered tiles (floor starts at y=132, the kitchen is a slim strip above it)
  CITY_STYLE = T.city || 'home';
  const lv = T.royal ? 6 : T.tables >= 12 ? 5 : T.tables >= 9 ? 4 : T.tables >= 6 ? 3 : T.tables >= 4 ? 2 : 1, cityFloor = CITY_STYLE !== 'home';
  let fA = lv >= 3 ? '#f7f2e9' : '#fff4e6', fB = lv >= 3 ? '#e9e0d1' : '#fbe9d6';
  if (cityFloor) { [fA, fB] = { tokyo: ['#d8d19c', '#cfc78e'], paris: ['#f6f3ee', '#c3c3cf'], ny: ['#fdf3f1', '#f0a3a3'], berry: ['#ecd3a0', '#e2c68c'], london: ['#c9b08e', '#b99c76'], dubai: ['#f6ead0', '#e8d4a2'] }[CITY_STYLE] || [fA, fB]; }
  for (let j = 0, ty = 132; ty < 400; j++, ty += 34) for (let i = 0; i < 19; i++) gR(c, i * 34, ty, 34, Math.min(34, 400 - ty), (i + j) % 2 ? fB : fA);
  if (CITY_STYLE === 'tokyo') { c.strokeStyle = '#8a8240'; c.lineWidth = 1.6; for (let ty = 132; ty < 400; ty += 68) for (let tx = 0; tx < 640; tx += 136) c.strokeRect(tx + 1, ty + 1, 134, 66); c.strokeStyle = '#b9b273'; c.lineWidth = 0.6; for (let ty = 132; ty < 400; ty += 68) for (let tx = 0; tx < 640; tx += 136) for (let k = 8; k < 66; k += 8) { c.beginPath(); c.moveTo(tx + 2, ty + k); c.lineTo(tx + 134, ty + k); c.stroke(); } }
  if (CITY_STYLE === 'berry') { c.strokeStyle = '#c9a66a'; c.lineWidth = 1; for (let ty = 132; ty < 400; ty += 17) { c.beginPath(); c.moveTo(0, ty); c.lineTo(640, ty); c.stroke(); } }
  if (CITY_STYLE === 'ny') { gR(c, 0, 392, 640, 8, '#2f3a40'); for (let x = 0; x < 640; x += 16) gR(c, x, 394, 8, 4, '#f1f3f5'); }
  if (lv >= 3 && !cityFloor) {                                                  // marble veins, a gold skirting board, and (from Grand Bistro) gold inlays
    c.strokeStyle = '#cbbfa955'; c.lineWidth = 1;
    for (let j = 0, ty = 132; ty < 396; j++, ty += 34) for (let i = 0; i < 19; i++) { const ox = i * 34 + ((i * 7 + j * 13) % 18), oy = ty + ((i * 11 + j * 5) % 16); c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + 9, oy + 7); c.lineTo(ox + 14, oy + 5); c.stroke(); }
    gR(c, 0, 396, 640, 4, '#c9a227'); gR(c, 0, 396, 640, 1.4, '#ffe58a');
    if (lv >= 4) for (let j = 1, ty = 166; ty < 396; j++, ty += 68) for (let i = 1; i < 19; i += 2) { c.save(); c.translate(i * 34, ty); c.rotate(Math.PI / 4); c.strokeStyle = '#c9a22799'; c.lineWidth = 1.4; c.strokeRect(-4, -4, 8, 8); c.restore(); }
  }
  // kitchen back-wall: tiled splash-back
  gR(c, 0, 40, 640, 86, '#f7e7d4');
  c.strokeStyle = '#ead7bd'; c.lineWidth = 1;
  for (let tx = 0; tx < 640; tx += 20) for (let ty = 40; ty < 126; ty += 20) c.strokeRect(tx, ty, 20, 20);
  gR(c, 0, 126, 640, 7, '#d9a37b'); gR(c, 0, 133, 640, 3, '#00000014');
  // top wall
  gR(c, 0, 0, 640, 40, T.wall); gR(c, 0, 32, 640, 8, '#00000012');
  // windows with curtains
  [[70, 5], [520, 5]].forEach(([wx, wy]) => {
    drawWindowView(c, wx, wy, 52, 30, tm); gR(c, wx + 24, wy, 3, 30, '#fff'); gR(c, wx, wy + 13, 52, 3, '#fff'); c.strokeStyle = '#8a5a2b'; c.lineWidth = 3; c.strokeRect(wx, wy, 52, 30);
    gP(c, [[wx - 3, wy - 2], [wx + 12, wy - 2], [wx + 6, wy + 31], [wx - 3, wy + 31]], '#ff8fab99'); gP(c, [[wx + 55, wy - 2], [wx + 40, wy - 2], [wx + 46, wy + 31], [wx + 55, wy + 31]], '#ff8fab99'); gR(c, wx - 5, wy - 4, 62, 3, '#8a5a2b'); gWindowLights(c, wx, wy, tm);
  });
  gR(c, 214, 4, 232, 34, lv >= 5 ? '#d4a017' : '#8a5a2b'); gR(c, 217, 7, 226, 28, '#fff3e0'); if (lv >= 5) { c.strokeStyle = '#fff1a8'; c.lineWidth = 1; c.strokeRect(215.5, 5.5, 229, 31); }
  [[70], [520]].forEach(([wx]) => { gR(c, wx - 2, 33, 56, 5, '#8a5a2b'); gR(c, wx - 2, 33, 56, 1.4, '#b0743f'); for (let i = 0; i < 7; i++) { gC(c, wx + 2 + i * 8, 31.6 + Math.sin(tm * 2 + i) * 0.4, 2.6, ['#ff6b9d', '#ffd43b', '#da77f2', '#ff8fab'][i % 4]); gC(c, wx + 2 + i * 8, 31.6, 0.8, '#fff3'); } });
  // pick-up counter with a lit hanging sign
  gR(c, 455, 96, 175, 30, '#b5835a'); gR(c, 452, 92, 181, 8, '#e0b184'); gR(c, 452, 100, 181, 2, '#00000022');
  for (let i = 0; i < 6; i++) gR(c, 462 + i * 28, 106, 22, 16, '#a2713f');
  gR(c, 500, 43, 84, 17, '#5b3a1e'); gR(c, 502, 45, 80, 13, '#ffd43b'); gT(c, 'PICK-UP ▼', 542, 51.5, 10, '#5b3a1e');
  gL(c, 506, 36, 506, 43, '#555', 1); gL(c, 578, 36, 578, 43, '#555', 1);
  // entrance door + rug
  gR(c, 0, 280, 10, 70, '#8a5a2b'); gR(c, 0, 284, 6, 62, '#d9a066'); gC(c, 7, 316, 1.6, '#ffe066');
  gR(c, 12, 296, 46, 38, '#c92a2a'); gR(c, 14, 298, 42, 34, '#e8567a'); for (let i = 0; i < 4; i++) gR(c, 18 + i * 10, 298, 4, 34, '#ffffff55'); gT(c, 'WELCOME', 35, 315, 7, '#fff');
  // bunting garlands, framed pictures, hanging kitchen tools
  gNeonOpen(c, 134, 9, typeof isOpen === 'function' && isOpen(), tm); gBunting(c, 448, 518, 6, 6, tm, 3); gBunting(c, 574, 640, 6, 6, tm, 5);
  gR(c, 14, 7, 18, 22, '#8a5a2b'); gR(c, 16, 9, 14, 18, '#fff3e0'); gC(c, 23, 16, 3.4, '#ff8fab'); gR(c, 19, 21, 8, 4, '#74c0fc');
  gR(c, 38, 11, 20, 15, '#8a5a2b'); gR(c, 40, 13, 16, 11, '#e7f5ff'); gP(c, [[41, 23], [47, 16], [52, 21], [55, 23]], '#69db7c'); gC(c, 52, 16, 1.8, '#ffd43b');
  [88, 184, 280].forEach((rx, n) => {
    gR(c, rx - 16, 47, 32, 3, '#5b3a1e'); const sw = Math.sin(tm * 1.4 + n) * 0.6;
    gL(c, rx - 10, 50, rx - 10 + sw, 60, '#777', 1); gC(c, rx - 10 + sw, 66, 6, '#fff', '#666'); gC(c, rx - 10 + sw, 66, 3.4, '#e9ecef', '#aaa');                                       // whisk
    gL(c, rx + sw, 50, rx + sw, 74, '#8a5a2b', 2); gE(c, rx + sw, 77, 4.6, 3.2, '#9aa1ab', '#555');                                                                                // ladle
    gL(c, rx + 10 + sw, 50, rx + 10 + sw, 62, '#555', 1.4); gC(c, rx + 10 + sw, 70, 7, '#3b3b46', '#222'); gC(c, rx + 10 + sw, 70, 4.6, '#55555f');                                // pan
  });
  if (lv >= 4) { gChandelier(c, 192, 216, tm); gChandelier(c, 442, 216, tm); if (lv >= 5) gChandelier(c, 317, 286, tm); }
  if (lv >= 6) {                                                                // Royal Palace: gold pillars, red-and-gold carpet edge, crown over the sign, extra chandeliers
    [8, 632].forEach(px => { gR(c, px - 7, 136, 14, 262, '#e9d38a', '#b8962e', 1.4); gR(c, px - 9, 136, 18, 7, '#c9a227'); gR(c, px - 9, 391, 18, 7, '#c9a227'); for (let k = 0; k < 8; k++) gL(c, px - 2, 150 + k * 30, px - 2, 170 + k * 30, '#fff3b0aa', 1.2); });
    gT(c, '👑', 330, 3, 14, '#000'); gChandelier(c, 90, 300, tm); gChandelier(c, 545, 300, tm);
    for (let x = 30; x < 610; x += 40) gP(c, [[x, 396], [x + 6, 388], [x + 12, 396]], '#c9a227');
  }
  // furniture: cake showcase, jukebox, umbrella stand, and this season's decoration
  gShowcase(c, 619, 206, tm); gJukebox(c, 26, 207, tm, typeof isOpen === 'function' && isOpen()); gUmbrellaStand(c, 25, 272);
  { const sp = seasonNow(); if (sp === 'xmas') gXmasTree(c, 66, 240, tm); else if (sp === 'halloween') { gPumpkin(c, 62, 246, tm, 1.15); gPumpkin(c, 84, 254, tm + 1, 0.8); } else if (sp === 'spring') gCherryTree(c, 66, 238, tm); }
  for (let i = 0; i < Math.min(T.owned == null ? T.tables : T.owned, 12); i++) gRug(c, 130 + (i % 4) * 125, [168, 344, 256][Math.floor(i / 4)] + 8, i, lv);
  if (!T.city || T.city === 'home') gAquarium(c, 572, 176, tm);
  if (T.city) drawCityDecor(c, T.city, tm);
  // entrance runner carpet + sandwich-board sign
  gR(c, 58, 304, 330, 18, '#e8567a22'); gR(c, 58, 306, 330, 14, '#e8567a88'); gR(c, 58, 306, 330, 2, '#ffd43b'); gR(c, 58, 318, 330, 2, '#ffd43b');
  for (let i = 0; i < 28; i++) gR(c, 62 + i * 12, 311, 6, 3, '#ffffff66');
  for (let i = 0; i < 40; i++) { gL(c, 58, 304 + i * 0.45, 54, 304 + i * 0.45, '#ffd43b', 0.8); }
  c.save(); c.translate(412, 0);
  gP(c, [[84, 366], [104, 366], [109, 396], [79, 396]], '#8a5a2b'); gP(c, [[86, 369], [102, 369], [106, 393], [82, 393]], '#2f4a3a'); gT(c, 'FRESH', 94, 376, 6.5, '#ffe8a3'); gT(c, 'TODAY!', 94, 385, 6.5, '#ffe8a3'); gC(c, 94, 391, 1.6, '#ff8fab');
  c.restore();
  // the cat's cushion by the door
  gE(c, 32, 388, 19, 8.4, '#00000020'); gE(c, 32, 384, 19, 8.4, '#e8567a', '#b83b5e', 1.2); gE(c, 32, 384.5, 14.4, 5.6, '#ffc9dc'); gC(c, 32, 384.4, 2.2, '#e8567a88'); [[-3.6, -3], [0, -4.6], [3.6, -3]].forEach(([dx, dy]) => gC(c, 32 + dx, 384 + dy, 0.9, '#e8567a88'));
  // the dog's basket
  gE(c, 574, 392, 22, 9, '#00000020'); gE(c, 574, 388, 22, 9.4, '#8a5a2b', '#5b3a1e', 1.4); gE(c, 574, 388.4, 17, 6.6, '#9fd3ff'); gE(c, 574, 388.8, 12, 4.2, '#c9e8ff'); gR(c, 566, 392, 16, 1.6, '#00000022'); [[-3.6, -2], [0, -3.4], [3.6, -2]].forEach(([dx, dy]) => gC(c, 574 + dx, 389 + dy, 0.9, '#74a9d6')); gC(c, 574, 389.6, 1.9, '#74a9d6');
  // plants
  drawPlantGfx(c, 24, 152, 1, tm); drawPlantGfx(c, 618, 152, 1, tm); drawPlantGfx(c, 618, 380, 0.9, tm); drawPlantGfx(c, 70, 384, 0.8, tm);
  // upper-tier flair: hanging lamps over every table column
  if (T.tables >= 6) for (const lx of [130, 255, 380, 505]) { gL(c, lx, 134, lx, 146, '#555', 1); gP(c, [[lx - 6, 154], [lx + 6, 154], [lx + 3, 146], [lx - 3, 146]], '#ffd43b', '#b8860b'); gE(c, lx, 156, 7, 2.5, '#fff3a3aa'); }
}
/* ---------- the pet cat ---------- */
/* Real four-legged walk: every leg has a hip, knee and paw; the paw plants on the ground and slides back while the body moves forward, then lifts and swings ahead.
   Legs follow the lateral-sequence gait (hind-near, front-near, hind-far, front-far, a quarter cycle apart). u = gait cycle 0..1 */
function gaitFoot(u, S, lift) {
  const p = ((u % 1) + 1) % 1, B = 0.62;
  if (p < B) return [S / 2 - S * (p / B), 0];                                   // stance: foot is fixed on the ground, so it moves back relative to the body
  const q = (p - B) / (1 - B), e = q * q * (3 - 2 * q);                          // swing: eased arc forward
  return [-S / 2 + S * e, -lift * Math.sin(Math.PI * q)];
}
function gaitLeg(c, hx, hy, u, S, lift, L1, L2, front, col, pawCol, w) {
  let [fx, fy] = gaitFoot(u, S, lift); fx += hx; const gy = fy;                  // foot on the ground line (y = 0), hip above
  let dx = fx - hx, dy = gy - hy, d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05); const ang = Math.atan2(dy, dx);
  const a = (d * d + L1 * L1 - L2 * L2) / (2 * d), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const k1 = [hx + Math.cos(ang) * a - Math.sin(ang) * hh, hy + Math.sin(ang) * a + Math.cos(ang) * hh], k2 = [hx + Math.cos(ang) * a + Math.sin(ang) * hh, hy + Math.sin(ang) * a - Math.cos(ang) * hh];
  const mid = hx + Math.cos(ang) * a, pick = front ? (k1[0] < k2[0] ? k1 : k2) : (k1[0] > k2[0] ? k1 : k2);   // elbows point back, knees point forward
  const kx = pick[0], ky = pick[1];
  const fxx = hx + Math.cos(ang) * d, fyy = hy + Math.sin(ang) * d;
  gL(c, hx, hy, kx, ky, col, w); gL(c, kx, ky, fxx, fyy, col, w * 0.78); gE(c, fxx + 0.9, fyy - 0.2, w * 0.9, w * 0.5, pawCol);
}
function drawCatGfx(c, x, y, state, fc, ph, t, purr) {
  c.save(); c.translate(x, y); c.scale(fc < 0 ? -1 : 1, 1);
  const OR = '#f0a04b', ST = '#c9772a', WH = '#fff6ea', PK = '#ff8fab', DK = '#3b2a2a';
  const tail = (bx, by, amp, sp) => { c.strokeStyle = OR; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.bezierCurveTo(bx - 8, by - 4, bx - 12, by - 14 + Math.sin(t * sp) * amp, bx - 7, by - 19 + Math.sin(t * sp + 1) * amp); c.stroke(); c.strokeStyle = ST; c.lineWidth = 1; c.beginPath(); c.moveTo(bx - 9, by - 8); c.lineTo(bx - 11.5, by - 9); c.moveTo(bx - 10.5, by - 12); c.lineTo(bx - 13, by - 12.5); c.stroke(); };
  const head = (hx, hy, eyes) => {
    gP(c, [[hx - 6, hy - 3], [hx - 4.4, hy - 10], [hx - 0.6, hy - 5]], OR, '#0002'); gP(c, [[hx + 0.6, hy - 5], [hx + 4.4, hy - 10], [hx + 6, hy - 3]], OR, '#0002');
    gP(c, [[hx - 4.8, hy - 4], [hx - 4, hy - 8], [hx - 1.6, hy - 5]], PK); gP(c, [[hx + 1.6, hy - 5], [hx + 4, hy - 8], [hx + 4.8, hy - 4]], PK);
    gE(c, hx, hy, 7, 5.8, OR, '#0002'); gE(c, hx, hy + 2.4, 3.6, 2.6, WH); gR(c, hx - 0.8, hy - 5, 1.6, 3, ST); gR(c, hx - 4, hy - 4.6, 1.2, 2.2, ST); gR(c, hx + 2.8, hy - 4.6, 1.2, 2.2, ST);
    if (eyes) { gC(c, hx - 2.6, hy - 0.6, 1.1, DK); gC(c, hx + 2.6, hy - 0.6, 1.1, DK); gC(c, hx - 2.2, hy - 1, 0.4, '#fff'); gC(c, hx + 3, hy - 1, 0.4, '#fff'); }
    else { gL(c, hx - 3.8, hy - 0.4, hx - 1.4, hy - 0.4, DK, 0.9); gL(c, hx + 1.4, hy - 0.4, hx + 3.8, hy - 0.4, DK, 0.9); }
    gP(c, [[hx - 1, hy + 1], [hx + 1, hy + 1], [hx, hy + 2.2]], PK); gL(c, hx - 5, hy + 1.6, hx - 9, hy + 0.6, '#fff', 0.6); gL(c, hx + 5, hy + 1.6, hx + 9, hy + 0.6, '#fff', 0.6);
    gR(c, hx - 4, hy + 4.4, 8, 1.8, '#e03131'); gC(c, hx, hy + 6.8, 1.3, '#ffd43b', '#b8860b');                               // collar + bell
  };
  gE(c, 0, 1, state === 'sleep' ? 13 : 11, 3.4, '#00000026');
  if (state === 'walk') {                                                         // trotting in profile
    const u = ph / 6, bob = Math.sin(u * TAU * 2) * 0.55, nod = Math.sin(u * TAU * 2 + 1.2) * 0.35;
    gaitLeg(c, -7, -7.5, u + 0.5, 8.5, 2.6, 4.2, 4.2, false, ST, WH, 2.2);         // far legs (darker, behind the body)
    gaitLeg(c, 8, -7.5, u + 0.75, 8.5, 2.6, 4.2, 4.2, true, ST, WH, 2.2);
    tail(-12, -11 + bob, 2.4, 3.2); gE(c, 0, -10 + bob, 13, 6.4, OR, '#0002'); gE(c, -2, -12 + bob, 8, 2, ST + 'aa'); gE(c, 5, -8 + bob, 6, 3.4, WH);
    gaitLeg(c, -7, -7.5, u, 8.5, 2.6, 4.2, 4.2, false, OR, WH, 2.4);                // near legs (in front of the body)
    gaitLeg(c, 8, -7.5, u + 0.25, 8.5, 2.6, 4.2, 4.2, true, OR, WH, 2.4);
    head(13, -13 + bob * 0.5 + nod, true);
  } else if (state === 'sleep') {                                                 // curled up
    gE(c, 0, -5, 12.5, 6.4, OR, '#0002'); gE(c, -2, -8, 8, 2, ST + 'aa'); gE(c, -5, -4, 5, 2.4, ST + '99');
    c.strokeStyle = OR; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, -4, 11, 0.2, Math.PI * 0.9); c.stroke();
    head(7, -5, false); const b = Math.sin(t * 1.6) * 0.5; gE(c, 0, -10 + b, 10, 1.4, '#ffffff22');
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2); gT(c, 'z', 15 + Math.sin(t) * 2, -17 - ((t * 6) % 5), 8, '#6b4a5a'); gT(c, 'Z', 20, -24 - ((t * 5) % 6), 10, '#6b4a5a'); c.globalAlpha = 1;
  } else {                                                                        // sitting (and grooming)
    const gr = state === 'groom', hb = Math.sin(t * 1.5) * 0.4;
    tail(-5, -3, 2.4, 2.4); gE(c, 0, -9 + hb, 7.6, 9.4, OR, '#0002'); gE(c, 1.6, -7, 4, 6.4, WH); gR(c, -6, -13, 2, 5, ST); gR(c, -6.4, -7, 2, 4, ST);
    gE(c, 3, -1.4, 2.6, 1.6, WH); gE(c, 8, -1.4, 2.6, 1.6, WH); gL(c, 3.4, -9, 3.6, -2, WH, 3.6); gL(c, 7.6, -9, 7.8, -2, WH, 3.6);
    if (gr) { const lick = Math.sin(t * 9) * 1.6; gL(c, 9, -10, 11 + lick, -15, OR, 3); gC(c, 11 + lick, -16, 2, WH); }
    head(5.6, -20 + hb, !gr || Math.sin(t * 1.3) > 0.9);
    if (purr) { c.globalAlpha = 0.7; gT(c, '♥', 14 + Math.sin(t * 5) * 2, -30 - ((t * 14) % 10), 9, '#ff4d6d'); c.globalAlpha = 1; }
  }
  c.restore();
}
/* ---------- the pet dog (golden retriever) ---------- */
function drawDogGfx(c, x, y, state, fc, ph, t, happy) {
  c.save(); c.translate(x, y); c.scale(fc < 0 ? -1 : 1, 1);
  const GD = '#e3a857', DK = '#b9792d', CR = '#fff1d0', NS = '#2b2230', PK = '#ff8fab';
  const wag = (bx, by, fast) => { const a = Math.sin(t * (fast ? 16 : 8)) * (fast ? 6 : 3.6); c.strokeStyle = GD; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - 7, by - 4, bx - 10 + a * 0.4, by - 11 + Math.abs(a) * 0.1); c.stroke(); c.strokeStyle = CR; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 8.2, by - 6.5); c.lineTo(bx - 10 + a * 0.4, by - 11 + Math.abs(a) * 0.1); c.stroke(); };
  const head = (hx, hy, tongue, eyesOpen) => {
    gE(c, hx, hy, 7, 5.8, GD, '#0002'); gE(c, hx + 6.4, hy + 1.8, 5.2, 3.5, CR, '#0002'); gC(c, hx + 10.8, hy + 0.8, 1.7, NS); gC(c, hx + 11.3, hy + 0.2, 0.5, '#fff');
    gE(c, hx - 3.4, hy + 2.2, 3.1, 5.8, DK, '#0002'); gE(c, hx - 3.4, hy + 3, 2.1, 4.2, '#c98a3e');
    if (eyesOpen) { gC(c, hx + 2.4, hy - 1.6, 1.3, NS); gC(c, hx + 2.8, hy - 2, 0.45, '#fff'); gL(c, hx + 0.6, hy - 3.8, hx + 4, hy - 3.4, DK, 0.9); } else gL(c, hx + 1, hy - 1.4, hx + 3.6, hy - 1.2, NS, 1);
    if (tongue) { gP(c, [[hx + 7, hy + 4.4], [hx + 10, hy + 4.4], [hx + 8.6, hy + 8.6 + Math.sin(t * 9) * 0.8]], PK, '#c9506d'); }
    gR(c, hx - 3.5, hy + 4.8, 9, 1.9, '#2f6fe4'); gC(c, hx + 2.4, hy + 8.2, 1.5, '#ffd43b', '#b8860b');                           // collar + tag
  };
  gE(c, 0, 1, state === 'sleep' ? 15 : 12.5, 3.6, '#00000026');
  if (state === 'walk') {                                                         // trotting in profile
    const u = ph / 7.5, bob = Math.sin(u * TAU * 2) * 0.6, nod = Math.sin(u * TAU * 2 + 1) * 0.5;
    gaitLeg(c, -8, -10, u + 0.5, 10, 3.2, 5.4, 5.4, false, DK, CR, 3);              // far legs
    gaitLeg(c, 9, -10, u + 0.75, 10, 3.2, 5.4, 5.4, true, DK, CR, 3);
    wag(-13, -15 + bob, false); gE(c, 0, -13 + bob, 14.6, 7.2, GD, '#0002'); gE(c, -3, -16 + bob, 9, 2.2, DK + '88'); gE(c, 8, -10 + bob, 6, 4.2, CR);
    gaitLeg(c, -8, -10, u, 10, 3.2, 5.4, 5.4, false, GD, CR, 3.2);                   // near legs
    gaitLeg(c, 9, -10, u + 0.25, 10, 3.2, 5.4, 5.4, true, GD, CR, 3.2);
    gL(c, 10, -16 + bob, 14, -21 + bob * 0.6 + nod, GD, 5.5); head(16, -21 + bob * 0.6 + nod, true, true);
  } else if (state === 'sleep') {                                                 // lying down, head on paws
    gE(c, 0, -5.4, 14, 5.8, GD, '#0002'); gE(c, -4, -8.4, 9, 2, DK + '88'); gE(c, 3, -3.4, 8, 3, CR);
    c.strokeStyle = GD; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, -4); c.quadraticCurveTo(-19, -3, -17, 2); c.stroke();
    gE(c, 12.5, -1.4, 5.4, 2.4, DK); gE(c, 16, -1.2, 4.2, 2.2, CR);
    head(14, -7.4, false, false); const b = Math.sin(t * 1.5) * 0.5; gE(c, 0, -10.6 + b, 11, 1.4, '#ffffff22');
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2); gT(c, 'z', 22 + Math.sin(t) * 2, -17 - ((t * 6) % 5), 8, '#6b4a5a'); gT(c, 'Z', 27, -24 - ((t * 5) % 6), 10, '#6b4a5a'); c.globalAlpha = 1;
  } else {                                                                        // sitting, tail thumping
    wag(-9, -3, happy);
    gE(c, -3, -6.4, 8.4, 6.8, GD, '#0002'); gE(c, 4, -14, 6.2, 10.4, GD, '#0002'); gE(c, 6.6, -12, 3.6, 7.4, CR);
    gL(c, 7.4, -12, 7.6, -1.4, GD, 3.2); gL(c, 10.6, -12, 10.8, -1.4, GD, 3.2); gE(c, 8.6, -0.8, 3.2, 1.5, CR); gE(c, 12, -0.8, 3.2, 1.5, CR); gE(c, -4, -1.2, 4.6, 1.8, DK);
    head(8.8, -26, true, true);
    if (happy) { c.globalAlpha = 0.7; gT(c, '♥', 19 + Math.sin(t * 5) * 2, -35 - ((t * 14) % 10), 9, '#ff4d6d'); c.globalAlpha = 1; }
  }
  c.restore();
}
/* what you see through the shop windows: sky by time of day, sun/moon, skyline, a passing car */
function drawWindowView(c, x, y, w, h, tm) {
  const hr = typeof hourNow === 'function' ? hourNow() : 12;
  let top, bot, dark = false;
  if (hr < 5 || hr >= 21.5) { top = '#0b1445'; bot = '#26367a'; dark = true; } else if (hr < 7) { top = '#ff9a8b'; bot = '#ffd6a5'; } else if (hr < 17) { top = '#7fc4ff'; bot = '#d9f1ff'; }
  else if (hr < 19.5) { top = '#ff9a5a'; bot = '#ffe0b0'; } else { top = '#2f3a82'; bot = '#e08a6b'; dark = true; }
  const g = c.createLinearGradient ? c.createLinearGradient(0, y, 0, y + h) : null;
  if (g && g.addColorStop) { g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(x, y, w, h); } else gR(c, x, y, w, h, bot);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (dark) { for (let i = 0; i < 7; i++) { const sx = x + ((i * 53) % w), sy = y + 3 + ((i * 29) % 12); c.globalAlpha = 0.5 + 0.5 * Math.sin(tm * 2 + i); gR(c, sx, sy, 1.2, 1.2, '#fff'); } c.globalAlpha = 1; }
  const t01 = Math.max(0, Math.min(1, ((hr + 24 - 6) % 24) / 15.5));                                 // sun rises 06:00, moon from the evening
  if (hr >= 6 && hr < 19.5) { const sx = x + 6 + (w - 12) * t01 / 0.84, sy = y + 15 - Math.sin(Math.min(1, t01 / 0.84) * Math.PI) * 10; gC(c, sx, sy, 3.6, '#ffe066'); gC(c, sx, sy, 5.4, '#ffe06655'); }
  else { gC(c, x + w - 13, y + 8, 3.4, '#fff7c9'); gC(c, x + w - 14.4, y + 7.2, 3, top); }
  if (!dark) { [[0, 7, 9], [1, 13, 7]].forEach(([i, cy, cw]) => { const cx = x + ((tm * (3 + i * 2) + i * 26) % (w + 24)) - 12; gE(c, cx, y + cy, cw, 2.4, '#ffffffcc'); gE(c, cx + 4, y + cy - 1.4, cw * 0.6, 2, '#ffffffcc'); }); }
  const bc = dark ? '#1a2250' : '#8d9bc4', B = [[0, 11, 8], [8, 16, 7], [15, 9, 8], [23, 19, 6], [29, 13, 9], [38, 17, 7], [45, 10, 8]];
  B.forEach(([bx, bh, bw], i) => { gR(c, x + bx, y + h - 4 - bh, bw, bh + 1, bc); if (dark) for (let j = 0; j < 3; j++) if ((i + j) % 2) gR(c, x + bx + 2 + (j % 2) * 3, y + h - 4 - bh + 3 + j * 4, 1.6, 1.8, '#ffe58a'); });
  gR(c, x, y + h - 4, w, 4, dark ? '#2a2f55' : '#8c8f9a'); gR(c, x, y + h - 2.4, w, 0.8, '#ffffff66');
  const carX = x + ((tm * 9 + (x > 300 ? 20 : 0)) % (w + 24)) - 12; gR(c, carX, y + h - 4.6, 8, 2.6, '#e8567a'); gR(c, carX + 2, y + h - 6.2, 4.4, 2, '#e8567a'); gC(c, carX + 1.8, y + h - 2.2, 0.9, '#222'); gC(c, carX + 6.2, y + h - 2.2, 0.9, '#222'); if (dark) gC(c, carX + 8.4, y + h - 3.8, 1.2, '#fff3a3');
  c.restore();
}
/* ---------- seasons follow the real calendar (window.__season overrides it for testing) ---------- */
function seasonNow() {
  if (typeof window !== 'undefined' && window.__season !== undefined) return window.__season;
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if ((m === 12) || (m === 1 && day <= 6)) return 'xmas';
  if ((m === 10 && day >= 15) || (m === 11 && day <= 1)) return 'halloween';
  if (m >= 3 && m <= 5) return 'spring';
  return null;
}
const SEASON_PAL = { xmas: ['#e03131', '#2f9e44', '#ffffff', '#ffd43b'], halloween: ['#ff922b', '#7048e8', '#343a40', '#ff922b'] };
function gShowcase(c, x, y, tm) {                                    // glass cake display fridge
  gE(c, x, y + 28, 19, 4, '#00000022'); gR(c, x - 17, y - 28, 34, 56, '#dfe3e8'); c.strokeStyle = '#8f98a3'; c.lineWidth = 1.4; c.strokeRect(x - 17, y - 28, 34, 56);
  gR(c, x - 19, y - 32, 38, 7, '#d6336c'); gT(c, 'CAKES', x, y - 28.5, 6.5, '#fff');
  gR(c, x - 13.5, y - 21, 27, 42, '#cfe9ffaa'); gR(c, x - 13.5, y - 21, 27, 2.2, '#fff7c2');
  [[-8, 'berry'], [6, 'choco']].forEach(([dx, id]) => drawItemGfx(c, { id }, x + dx, y - 11, 11)); [[-8, 'macaron'], [6, 'cheese']].forEach(([dx, id]) => drawItemGfx(c, { id }, x + dx, y + 2, 11)); [[-8, 'vanilla'], [6, 'donut']].forEach(([dx, id]) => drawItemGfx(c, { id }, x + dx, y + 15, 11));
  [-1, 12].forEach(sy => gR(c, x - 13.5, y + sy + 5, 27, 1.6, '#adb5bd')); gR(c, x - 13.5, y + 20, 27, 1.6, '#adb5bd');
  gP(c, [[x - 12, y - 19], [x - 5, y - 19], [x - 13, y + 8], [x - 13, y + 2]], '#ffffff44'); gC(c, x + 12, y + 24, 1.2, '#69db7c'); gR(c, x - 15, y + 28, 6, 3, '#555'); gR(c, x + 9, y + 28, 6, 3, '#555');
}
function gJukebox(c, x, y, tm, on) {
  gE(c, x, y + 27, 17, 4, '#00000022'); gR(c, x - 14, y - 8, 28, 35, '#b02a37'); c.beginPath(); c.arc(x, y - 8, 14, Math.PI, 0); c.fillStyle = '#b02a37'; c.fill();
  c.strokeStyle = '#ffd43b'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 8, 12, Math.PI, 0); c.moveTo(x - 12, y - 8); c.lineTo(x - 12, y + 24); c.moveTo(x + 12, y - 8); c.lineTo(x + 12, y + 24); c.stroke();
  c.beginPath(); c.arc(x, y - 8, 10, Math.PI, 0); c.lineTo(x + 10, y + 3); c.lineTo(x - 10, y + 3); c.closePath(); c.fillStyle = '#15101c'; c.fill();
  for (let i = 0; i < 5; i++) { const hue = on ? (tm * 90 + i * 55) % 360 : 220, hh = on ? 5 + 5 * Math.abs(Math.sin(tm * 4 + i)) : 4; gR(c, x - 8.4 + i * 3.6, y + 1 - hh, 2.6, hh, `hsl(${hue},85%,${on ? 60 : 35}%)`); }
  gC(c, x, y - 12, 4.4, '#222'); gC(c, x, y - 12, 1.6, '#e8567a'); if (on) { const a = tm * 6; gL(c, x, y - 12, x + Math.cos(a) * 3.8, y - 12 + Math.sin(a) * 3.8, '#fff', 0.8); }
  gR(c, x - 9, y + 6, 18, 12, '#3b2230'); for (let i = 0; i < 4; i++) gL(c, x - 8, y + 8 + i * 3, x + 8, y + 8 + i * 3, '#6b4a5a', 1); gC(c, x + 6, y + 21, 1.6, '#ffd43b'); gC(c, x - 6, y + 21, 1.6, '#ffd43b');
  if (on) for (let i = 0; i < 2; i++) { c.globalAlpha = 0.8 - ((tm * 0.5 + i * 0.5) % 1) * 0.8; gT(c, i ? '♫' : '♪', x + 17 + Math.sin(tm * 3 + i) * 3, y - 14 - ((tm * 0.5 + i * 0.5) % 1) * 22, 10, '#d6336c'); c.globalAlpha = 1; }
}
function gUmbrellaStand(c, x, y) {
  [['#e8567a', -4, -5], ['#4c6ef5', 0, 0], ['#ffd43b', 4, 5]].forEach(([col, dx, lean]) => { gL(c, x + dx, y - 1, x + dx + lean * 0.6, y - 25, '#555', 1.2); gP(c, [[x + dx + lean * 0.6, y - 30], [x + dx + lean * 0.6 - 2.6, y - 20], [x + dx + lean * 0.6 + 2.6, y - 20]], col, '#0003'); });
  gE(c, x, y + 8, 9, 3, '#00000022'); gR(c, x - 8, y - 4, 16, 14, '#8a5a2b'); gR(c, x - 8, y, 16, 1.6, '#5b3a1e'); gR(c, x - 8, y + 6, 16, 1.6, '#5b3a1e'); gE(c, x, y - 4, 8, 2.4, '#5b3a1e');
}
function gXmasTree(c, x, y, tm) {
  gE(c, x, y + 26, 22, 5, '#00000022'); gR(c, x - 3, y + 17, 6, 9, '#6b4a2b');
  [[-27, -6, 12, '#2f9e44'], [-17, 6, 16, '#37b24d'], [-5, 20, 20, '#2f9e44']].forEach(([top, bot, hw, col]) => gP(c, [[x, y + top], [x - hw, y + bot], [x + hw, y + bot]], col, '#0003'));
  [[-5, -2, '#e03131'], [6, 6, '#ffd43b'], [-11, 12, '#4c6ef5'], [10, 14, '#e03131'], [0, 15, '#ffd43b'], [-4, 3, '#da77f2'], [-15, 19, '#ffd43b'], [14, 20, '#4c6ef5']].forEach(([dx, dy, col]) => { gC(c, x + dx, y + dy, 2.2, col, '#0002'); gC(c, x + dx - 0.6, y + dy - 0.6, 0.6, '#fff9'); });
  for (let i = 0; i < 9; i++) { const lx = x - 16 + i * 4, ly = y + 1 + (i % 3) * 6 + (i > 4 ? 4 : 0); c.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(tm * 3 + i * 1.3)); gC(c, lx, ly, 1.4, ['#fff3a3', '#ff8fab', '#74c0fc'][i % 3]); gC(c, lx, ly, 3.2, '#ffffff33'); c.globalAlpha = 1; }
  gT(c, '★', x, y - 31, 13, '#ffd43b');
  gR(c, x + 14, y + 20, 10, 8, '#e03131'); gR(c, x + 18, y + 20, 2, 8, '#ffd43b'); gR(c, x + 14, y + 23, 10, 2, '#ffd43b'); gR(c, x - 28, y + 22, 9, 6, '#4c6ef5'); gR(c, x - 24.6, y + 22, 2, 6, '#fff');
}
function gPumpkin(c, x, y, tm, s) {
  const k = s || 1; c.save(); c.translate(x, y); c.scale(k, k); gE(c, 0, 9, 13, 3.4, '#00000022');
  gE(c, -5, 0, 8, 8.4, '#f76707', '#c2410c', 1); gE(c, 5, 0, 8, 8.4, '#f76707', '#c2410c', 1); gE(c, 0, 0, 7, 9, '#ff922b', '#c2410c', 1); gR(c, -1.4, -12, 3, 4, '#2f9e44');
  const fl = 0.7 + 0.3 * Math.sin(tm * 9); gP(c, [[-5, -2], [-1.6, -2], [-3.4, -5.4]], `rgba(255,236,120,${fl})`); gP(c, [[1.6, -2], [5, -2], [3.4, -5.4]], `rgba(255,236,120,${fl})`);
  c.fillStyle = `rgba(255,236,120,${fl})`; c.beginPath(); c.moveTo(-6, 2); for (let i = 0; i <= 6; i++) c.lineTo(-6 + i * 2, 2 + (i % 2 ? 3.6 : 0)); c.lineTo(6, 2); c.closePath(); c.fill(); c.restore();
}
function gCherryTree(c, x, y, tm) {
  gE(c, x, y + 26, 20, 4.4, '#00000022'); gR(c, x - 2.4, y + 4, 5, 22, '#6b4a2b'); gL(c, x, y + 8, x - 11, y - 4, '#6b4a2b', 3); gL(c, x, y + 10, x + 11, y - 2, '#6b4a2b', 3);
  [[-12, -8, 10], [0, -14, 12], [12, -6, 10], [-3, -3, 11], [8, -14, 8], [-14, 2, 7], [14, 3, 7]].forEach(([dx, dy, r], i) => gC(c, x + dx + Math.sin(tm * 1.4 + i) * 0.5, y + dy, r, ['#ffc9dc', '#ffb3cd', '#ffd6e6'][i % 3]));
  for (let i = 0; i < 4; i++) { const f = (tm * 0.35 + i * 0.25) % 1; c.globalAlpha = 1 - f; gE(c, x - 14 + i * 9 + Math.sin(tm * 2 + i) * 3, y + 10 + f * 20, 1.8, 1.1, '#ffc9dc'); c.globalAlpha = 1; }
}
/* ---------- city-specific decor (Sakura Town = Tokyo, Paris Pâtisserie) ---------- */
function gLanternRow(c, x1, x2, y, tm) {                             // strung paper lanterns
  const n = Math.round((x2 - x1) / 52); gL(c, x1, y - 2, x2, y - 2, '#6b4a2b', 1);
  for (let i = 0; i <= n; i++) { const x = x1 + i * (x2 - x1) / n + Math.sin(tm * 1.3 + i) * 1.2, col = i % 2 ? '#ff6b6b' : '#ffa94d';
    gL(c, x, y - 2, x, y + 3, '#6b4a2b', 1); gE(c, x, y + 10, 6.4, 8, col, '#0003', 1); gR(c, x - 3.4, y + 2, 6.8, 2.2, '#333'); gR(c, x - 3.4, y + 16, 6.8, 2.2, '#333');
    gL(c, x - 3, y + 6, x - 3.4, y + 14, '#ffffff55', 0.8); gL(c, x + 3, y + 6, x + 3.4, y + 14, '#ffffff55', 0.8); gC(c, x, y + 10, 2.6, '#fff3a3aa'); }
}
function gBonsai(c, x, y, tm) {
  gE(c, x, y + 11, 13, 3.4, '#00000022'); gR(c, x - 11, y + 3, 22, 8, '#8a5a3b'); gR(c, x - 12, y + 1, 24, 3, '#a8734a'); gR(c, x - 1.6, y - 8, 3.2, 10, '#6b4a2b'); gL(c, x, y - 4, x + 9, y - 10, '#6b4a2b', 2.4);
  [[-6, -16, 8], [7, -13, 7], [10, -20, 6], [0, -22, 7]].forEach(([dx, dy, r], i) => gC(c, x + dx + Math.sin(tm + i) * 0.4, y + dy, r, i % 2 ? '#40a85a' : '#2f9e44'));
  [[-3, -14], [4, -18], [9, -16]].forEach(([dx, dy]) => gC(c, x + dx, y + dy, 1.5, '#ffb3cd'));
}
function gManeki(c, x, y, tm) {                                       // lucky beckoning cat
  gE(c, x, y + 11, 9, 2.6, '#00000022'); gR(c, x - 7, y - 1, 14, 11, '#fff'); gC(c, x, y - 8, 7, '#fff'); gP(c, [[x - 6, y - 12], [x - 3, y - 17], [x - 1, y - 13]], '#fff', '#0002'); gP(c, [[x + 6, y - 12], [x + 3, y - 17], [x + 1, y - 13]], '#fff', '#0002');
  gC(c, x - 2.6, y - 9, 1, '#333'); gC(c, x + 2.6, y - 9, 1, '#333'); gC(c, x, y - 6.4, 0.9, '#f783ac'); gR(c, x - 5, y - 2, 10, 2.4, '#e03131'); gC(c, x, y + 1.2, 1.8, '#ffd43b');
  const w = Math.sin(tm * 4) * 3; gL(c, x + 6, y + 2, x + 10 + w * 0.4, y - 8 + w * 0.3, '#fff', 3.6); gC(c, x + 10 + w * 0.4, y - 9 + w * 0.3, 2.4, '#fff', '#0002');
}
function gStoneLantern(c, x, y, tm) {
  gE(c, x, y + 14, 11, 3, '#00000022'); gR(c, x - 8, y + 10, 16, 4, '#9aa0a6'); gR(c, x - 3, y + 1, 6, 10, '#adb5bd'); gR(c, x - 8, y - 4, 16, 6, '#9aa0a6'); gR(c, x - 4.4, y - 3, 8.8, 4.4, '#ffe08a'); gR(c, x - 10, y - 8, 20, 4, '#868e96'); gP(c, [[x - 12, y - 8], [x, y - 16], [x + 12, y - 8]], '#6c757d'); gC(c, x, y - 17, 2, '#adb5bd');
  c.globalAlpha = 0.15 + 0.08 * Math.sin(tm * 3); gC(c, x, y - 1, 13, '#ffe08a'); c.globalAlpha = 1;
}
function gFlagGarland(c, x1, x2, y, tm) {                             // tricolour bunting
  const n = Math.round((x2 - x1) / 13); gL(c, x1, y - 2, x2, y - 2, '#6b4a2b', 1);
  for (let i = 0; i < n; i++) { const x = x1 + (i + 0.5) * (x2 - x1) / n, w = Math.sin(tm * 2 + i) * 0.8, col = ['#2b50aa', '#ffffff', '#e03131'][i % 3]; gP(c, [[x - 5, y - 2], [x + 5, y - 2], [x + w, y + 10]], col, '#0002'); }
}
function gEiffel(c, x, y) {                                           // little Eiffel Tower statue on a plinth
  gE(c, x, y + 14, 13, 3.4, '#00000022'); gR(c, x - 11, y + 8, 22, 6, '#d9cfc1'); gR(c, x - 8, y + 12, 16, 2.4, '#b9ad9c');
  c.strokeStyle = '#3b3f58'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 9, y + 8); c.lineTo(x - 1.6, y - 14); c.moveTo(x + 9, y + 8); c.lineTo(x + 1.6, y - 14); c.moveTo(x - 1.6, y - 14); c.lineTo(x, y - 26); c.lineTo(x + 1.6, y - 14); c.stroke();
  c.lineWidth = 1.2; [[2, 4], [-5, -4]].forEach(([yy]) => { c.beginPath(); c.moveTo(x - 6 + (yy < 0 ? 2.4 : 0), y + yy + 2); c.lineTo(x + 6 - (yy < 0 ? 2.4 : 0), y + yy + 2); c.stroke(); });
  c.beginPath(); c.moveTo(x - 7, y + 4); c.lineTo(x + 2, y - 6); c.moveTo(x + 7, y + 4); c.lineTo(x - 2, y - 6); c.stroke(); gR(c, x - 4, y - 14, 8, 2, '#3b3f58'); gR(c, x - 6.4, y - 2, 12.8, 1.6, '#3b3f58');
}
function gFlowerStand(c, x, y, tm) {
  gE(c, x, y + 13, 14, 3.4, '#00000022'); gR(c, x - 12, y + 2, 24, 11, '#2f5d62'); gR(c, x - 12, y + 2, 24, 2.2, '#47848c'); gR(c, x - 8, y + 13, 3, 5, '#2f5d62'); gR(c, x + 5, y + 13, 3, 5, '#2f5d62');
  [[-8, '#e8567a'], [-2, '#ffd43b'], [4, '#da77f2'], [9, '#ff922b'], [-5, '#fff'], [1, '#ff6b9d']].forEach(([dx, col], i) => { const sy = -8 - (i % 3) * 4 + Math.sin(tm * 1.5 + i) * 0.4; gL(c, x + dx, y + 2, x + dx, y + sy, '#2f9e44', 1.2); gC(c, x + dx, y + sy, 3.2, col, '#0002'); gC(c, x + dx, y + sy, 1, '#ffe066'); });
}
function gBaguettes(c, x, y) {
  gE(c, x, y + 10, 11, 3, '#00000022'); gR(c, x - 9, y - 1, 18, 11, '#a8743f'); gR(c, x - 9, y - 1, 18, 2.2, '#c08a4f'); for (let i = 0; i < 3; i++) gL(c, x - 9, y + 3 + i * 2.6, x + 9, y + 3 + i * 2.6, '#8a5a2b', 0.8);
  [[-5, -4], [0, -7], [5, -3]].forEach(([dx, dy], i) => { gL(c, x + dx - 1, y + 1, x + dx + 3 * (i - 1), y + dy - 9, '#d9a066', 3.6); for (let k = 0; k < 3; k++) gC(c, x + dx + 3 * (i - 1) * (k / 3) - 0.6, y + dy - 3 - k * 2.2, 0.7, '#a8743f'); });
}
/* Berry Beach */
function gSurfboard(c, x, y, col, lean) {
  c.save(); c.translate(x, y); c.rotate(lean); c.fillStyle = col; c.strokeStyle = '#0003'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 5.4, 19, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  gL(c, 0, -18, 0, 18, '#ffffffcc', 1.4); gP(c, [[-1.6, 8], [1.6, 8], [0, 15]], '#ffffff88'); c.restore();
}
function gSurfRack(c, x, y) {
  gE(c, x, y + 20, 18, 3.6, '#00000022'); gR(c, x - 17, y + 15, 34, 4, '#8a5a2b'); gR(c, x - 15, y + 17, 3, 6, '#6b4a2b'); gR(c, x + 12, y + 17, 3, 6, '#6b4a2b');
  gSurfboard(c, x - 9, y - 2, '#ff6b9d', -0.12); gSurfboard(c, x + 1, y - 3, '#ffd43b', 0.02); gSurfboard(c, x + 11, y - 1, '#4dabf7', 0.14);
}
function gLifebuoy(c, x, y) {
  gC(c, x, y, 11, '#fff', '#0003'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.fillStyle = '#e03131'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 11, a - 0.4, a + 0.4); c.closePath(); c.fill(); }
  gC(c, x, y, 5.2, '#e8f4ff', '#0003'); gC(c, x, y, 5.2, '#e8f4ff00', '#0002');
}
function gBeachUmbrella(c, x, y, tm) {
  gE(c, x, y + 20, 15, 3.4, '#00000022'); gL(c, x, y + 20, x + 1, y - 20, '#8a5a2b', 2.2);
  const cols = ['#ff6b6b', '#fff', '#ff6b6b', '#fff', '#ff6b6b']; for (let i = 0; i < 5; i++) { const a1 = Math.PI + i * Math.PI / 5, a2 = a1 + Math.PI / 5; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(x + 1, y - 20); c.arc(x + 1, y - 20, 24, a1, a2); c.closePath(); c.fill(); }
  c.strokeStyle = '#0002'; c.lineWidth = 1; c.beginPath(); c.arc(x + 1, y - 20, 24, Math.PI, 0); c.stroke();
}
function gSandBucket(c, x, y) {
  gE(c, x, y + 8, 12, 3, '#00000022'); gE(c, x, y + 6, 10, 3, '#f2d9a6'); gP(c, [[x - 5, y - 6], [x + 5, y - 6], [x + 4, y + 5], [x - 4, y + 5]], '#4dabf7', '#0003'); gL(c, x - 5, y - 6, x - 2, y - 11, '#fff', 1); gL(c, x + 5, y - 6, x + 2, y - 11, '#fff', 1);
  gE(c, x + 13, y + 6, 6, 3.4, '#f2d9a6'); gP(c, [[x + 9, y + 4], [x + 17, y + 4], [x + 13, y - 6]], '#ffb3cd', '#0003'); gC(c, x + 13, y - 7, 1.6, '#fff');
}
function gShellGarland(c, x1, x2, y, tm) {
  const n = Math.round((x2 - x1) / 30); gL(c, x1, y - 2, x2, y - 2, '#c8a96a', 1);
  for (let i = 0; i <= n; i++) { const x = x1 + i * (x2 - x1) / n; gL(c, x, y - 2, x, y + 4, '#c8a96a', 1); if (i % 2) { gP(c, [[x, y + 12], [x - 5, y + 4], [x + 5, y + 4]], '#ffd6e6', '#0003'); for (let k = -1; k <= 1; k++) gL(c, x, y + 12, x + k * 3, y + 5, '#ff9ec2', 0.7); } else { gC(c, x, y + 8, 4, '#4dabf7', '#0003'); gL(c, x - 3, y + 8, x + 3, y + 8, '#fff9', 1); } }
}
/* New York */
function gTaxiSign(c, x, y, tm) {
  gR(c, x - 15, y - 6, 30, 12, '#ffd43b', '#0003'); gR(c, x - 15, y - 6, 30, 3, '#111'); for (let i = 0; i < 6; i++) gR(c, x - 15 + i * 5, y - 6, 2.5, 3, '#fff'); gT(c, 'TAXI', x, y + 2, 9, '#222'); gR(c, x - 6, y - 10, 12, 4, '#f59f00'); gL(c, x - 9, y - 6, x - 9, 127, '#6b4a2b', 1); gL(c, x + 9, y - 6, x + 9, 127, '#6b4a2b', 1);
}
function gSkylinePoster(c, x, y, label) {
  gR(c, x - 17, y - 24, 34, 48, '#fff6e0', '#8a5a2b'); gR(c, x - 14, y - 21, 28, 34, '#243b6b'); [[-12, 4, 6, 18], [-6, 0, 5, 22], [0, 6, 6, 16], [6, -2, 6, 24], [12, 6, 4, 14]].forEach(([dx, h0, w, h]) => gR(c, x + dx - w / 2, y + 13 - h, w, h, '#0e1a36'));
  for (let i = 0; i < 9; i++) gR(c, x - 11 + (i % 5) * 5.4, y - 6 + (i % 3) * 6, 1.4, 1.6, '#ffe08a'); gP(c, [[x + 4, y - 20], [x + 6, y - 20], [x + 5, y - 24]], '#ffd43b');
  gT(c, label || 'NEW YORK', x, y + 18, 6.5, '#8a5a2b');
}
function gPosterEasel(c, x, y, label) {
  gE(c, x, y + 28, 15, 3.4, '#00000022'); gL(c, x - 12, y + 28, x - 4, y - 10, '#8a5a2b', 2.4); gL(c, x + 12, y + 28, x + 4, y - 10, '#8a5a2b', 2.4); gL(c, x, y + 2, x, y + 28, '#6b4a2b', 2); gR(c, x - 15, y + 10, 30, 3, '#8a5a2b');
  gSkylinePoster(c, x, y - 12, label);
}
function gLifebuoyPost(c, x, y) {
  gE(c, x, y + 26, 10, 3, '#00000022'); gR(c, x - 3, y - 12, 6, 38, '#8a5a2b'); gR(c, x - 3, y - 12, 6, 3, '#a8734a'); gR(c, x - 8, y + 24, 16, 3, '#6b4a2b'); gL(c, x - 3, y - 6, x - 10, y - 6, '#8a5a2b', 2.4); gL(c, x + 3, y - 6, x + 10, y - 6, '#8a5a2b', 2.4);
  gLifebuoy(c, x, y + 4);
}
function gHydrant(c, x, y) {
  gE(c, x, y + 11, 8, 2.6, '#00000022'); gR(c, x - 5, y - 4, 10, 14, '#e03131', '#0003'); gR(c, x - 6.4, y + 7, 12.8, 3.4, '#c92a2a'); gC(c, x, y - 4, 5, '#e03131', '#0003'); gR(c, x - 1.4, y - 11, 2.8, 4, '#c92a2a'); gR(c, x - 9, y, 5, 4, '#c92a2a'); gR(c, x + 4, y, 5, 4, '#c92a2a'); gC(c, x - 9, y + 2, 1.6, '#ffd43b'); gC(c, x + 9, y + 2, 1.6, '#ffd43b');
}
function gPretzelCart(c, x, y, tm) {
  gE(c, x, y + 15, 17, 3.4, '#00000022'); gR(c, x - 14, y, 28, 12, '#1971c2', '#0003'); gR(c, x - 14, y, 28, 3, '#e03131'); gC(c, x - 9, y + 14, 3.4, '#333'); gC(c, x + 9, y + 14, 3.4, '#333');
  gL(c, x - 12, y, x - 12, y - 17, '#555', 1.4); gL(c, x + 12, y, x + 12, y - 17, '#555', 1.4);
  [['#ff6b6b', -12], ['#fff', -4], ['#ff6b6b', 4], ['#fff', 12]].forEach(([col, dx]) => gP(c, [[x + dx - 4, y - 17], [x + dx + 4, y - 17], [x + dx, y - 9]], col, '#0002'));
  gT(c, '🥨', x, y - 1, 10, '#000'); gT(c, 'PRETZELS', x, y + 9.5, 5.4, '#fff');
  const s = (tm * 0.4) % 1; c.globalAlpha = 0.5 * (1 - s); gE(c, x - 3 + Math.sin(tm * 3) * 2, y - 12 - s * 10, 2.2, 1.6, '#ffffff'); c.globalAlpha = 1;
}
function gRedPhoneBox(c, x, y) {                                       // classic red telephone box
  gE(c, x, y + 16, 12, 3, '#00000022'); gR(c, x - 9, y - 16, 18, 32, '#d62828', '#7a1414', 1.2); gR(c, x - 10, y - 18, 20, 3, '#b01e1e'); gR(c, x - 6, y - 12, 12, 20, '#ffe8a3cc', '#7a1414', 0.8);
  gL(c, x, y - 12, x, y + 8, '#7a1414', 0.8); gL(c, x - 6, y - 4, x + 6, y - 4, '#7a1414', 0.8); gL(c, x - 6, y + 2, x + 6, y + 2, '#7a1414', 0.8); gT(c, 'TELEPHONE', x, y - 14.6, 3.4, '#fff');
}
function gClockTower(c, x, y, tm) {                                     // little Big-Ben style tower
  gE(c, x, y + 14, 12, 3, '#00000022'); gR(c, x - 7, y - 8, 14, 22, '#c9a66a', '#8a6d3b', 1); gR(c, x - 9, y - 14, 18, 7, '#b9955a', '#8a6d3b', 1); gC(c, x, y - 2, 5, '#fff8e1', '#6b4a2b', 1);
  const a = tm * 0.2; gL(c, x, y - 2, x + Math.cos(a) * 3.4, y - 2 + Math.sin(a) * 3.4, '#333', 0.9); gL(c, x, y - 2, x + Math.cos(a * 12) * 4.2, y - 2 + Math.sin(a * 12) * 4.2, '#333', 0.6);
  gP(c, [[x - 6, y - 14], [x, y - 28], [x + 6, y - 14]], '#4b6d5a', '#2d4a3b'); gL(c, x, y - 28, x, y - 33, '#ffd43b', 1.2);
}
function gBunting(c, x1, x2, y, tm) {                                   // Union-flag colour bunting
  const n = Math.round((x2 - x1) / 36); gL(c, x1, y - 2, x2, y - 2, '#6b4a2b', 1);
  for (let i = 0; i < n; i++) { const x = x1 + (i + 0.5) * (x2 - x1) / n + Math.sin(tm * 1.5 + i) * 1.2; gP(c, [[x - 7, y - 1], [x + 7, y - 1], [x, y + 11]], ['#c8102e', '#ffffff', '#1d3a8a'][i % 3], '#0003'); }
}
function gBurj(c, x, y, tm) {                                           // golden tower statue on a plinth
  gE(c, x, y + 16, 13, 3.4, '#00000022'); gR(c, x - 12, y + 9, 24, 7, '#f1e3bd', '#c9a85a', 1);
  gP(c, [[x - 5, y + 9], [x - 2, y - 14], [x + 2, y - 14], [x + 5, y + 9]], '#e0b861', '#9a6c0d'); gP(c, [[x - 2, y - 14], [x, y - 32], [x + 2, y - 14]], '#f4d98a', '#9a6c0d');
  gR(c, x - 8, y - 2, 4, 11, '#c9a24a'); gR(c, x + 4, y - 2, 4, 11, '#c9a24a'); gL(c, x, y - 32, x, y - 38, '#ffd43b', 1.2); gC(c, x, y - 38, 1.6 + Math.sin(tm * 3) * 0.4, '#fff3a3');
}
function gDatePalm(c, x, y, tm) {                                       // potted date palm
  gR(c, x - 7, y + 8, 14, 9, '#c9a24a', '#9a6c0d', 1); gR(c, x - 2, y - 14, 4, 24, '#8a5a2b'); for (let i = 0; i < 6; i++) { const a = -Math.PI + i * 0.62 + Math.sin(tm * 1.2 + i) * 0.04; gL(c, x, y - 14, x + Math.cos(a) * 15, y - 14 + Math.sin(a) * 9 + 4, '#2f9e44', 2.4); }
  gC(c, x - 2, y - 11, 1.8, '#8a5326'); gC(c, x + 2, y - 11, 1.8, '#8a5326');
}
function gGoldLanterns(c, x1, x2, y, tm) {                              // hanging gold Arabic lanterns
  const n = Math.round((x2 - x1) / 70);
  for (let i = 0; i <= n; i++) { const x = x1 + i * (x2 - x1) / n, sw = Math.sin(tm * 1.4 + i) * 1.4; gL(c, x, y - 6, x + sw, y + 6, '#9a6c0d', 1); gP(c, [[x + sw - 5, y + 8], [x + sw + 5, y + 8], [x + sw + 3, y + 22], [x + sw - 3, y + 22]], '#e0b861', '#9a6c0d'); gP(c, [[x + sw - 5, y + 8], [x + sw, y + 3], [x + sw + 5, y + 8]], '#f4d98a', '#9a6c0d'); gC(c, x + sw, y + 15, 2.4, '#fff3a3cc'); }
}
function drawCityDecor(c, city, tm) {
  if (city === 'tokyo') { gLanternRow(c, 140, 560, 132, tm); gStoneLantern(c, 512, 338, tm); gBonsai(c, 566, 334, tm); gManeki(c, 560, 276, tm); }
    else if (city === 'berry') { gShellGarland(c, 140, 560, 132, tm); gSurfRack(c, 520, 326); gBeachUmbrella(c, 572, 334, tm); gSandBucket(c, 540, 276); gLifebuoyPost(c, 66, 262); }
  else if (city === 'london') { gBunting(c, 140, 560, 132, tm); gClockTower(c, 518, 326, tm); gRedPhoneBox(c, 568, 330); gPosterEasel(c, 66, 262, 'LONDON'); }
  else if (city === 'dubai') { gGoldLanterns(c, 150, 560, 130, tm); gBurj(c, 530, 328, tm); gDatePalm(c, 586, 326, tm); gPosterEasel(c, 66, 262, 'DUBAI'); }
  else if (city === 'ny') { gTaxiSign(c, 470, 136, tm); gHydrant(c, 508, 336); gPretzelCart(c, 556, 330, tm); gPosterEasel(c, 66, 262); }
  else if (city === 'paris') { gFlagGarland(c, 140, 560, 132, tm); gEiffel(c, 552, 340); gFlowerStand(c, 592, 332, tm); gBaguettes(c, 540, 276); }
}
/* table rugs + street furniture */
const RUG_COLS = [['#f3c9d5', '#e8a0b8'], ['#cfe7d3', '#9fcfae'], ['#cde3f5', '#9bc4e8'], ['#f6e3b4', '#e8c97a']];
function gRug(c, x, y, i, lv) {
  const [a, b] = RUG_COLS[i % 4]; gE(c, x, y, 66, 41, a, '#0001', 1); gE(c, x, y, 58, 34, b + '66'); c.strokeStyle = '#ffffffaa'; c.lineWidth = 1.2; c.setLineDash([3, 3]); c.beginPath(); c.ellipse(x, y, 61, 37, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  if (lv >= 3) { c.strokeStyle = '#d4a63a99'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, 54, 31, 0, 0, Math.PI * 2); c.stroke(); }
}
function gBench(c, x, y) {
  gE(c, x, y + 10, 24, 3.6, '#00000022'); gR(c, x - 22, y - 2, 44, 5, '#a8734a', '#0003'); gR(c, x - 22, y - 12, 44, 3.4, '#a8734a'); gR(c, x - 22, y - 7, 44, 3.4, '#a8734a'); gR(c, x - 19, y + 3, 3.4, 9, '#3b3f48'); gR(c, x + 16, y + 3, 3.4, 9, '#3b3f48'); gR(c, x - 20, y - 12, 3, 12, '#3b3f48'); gR(c, x + 17, y - 12, 3, 12, '#3b3f48');
}
function gBike(c, x, y) {
  gE(c, x, y + 11, 22, 3, '#00000022'); c.strokeStyle = '#2b2b33'; c.lineWidth = 2; [-13, 13].forEach(dx => { c.beginPath(); c.arc(x + dx, y + 4, 8, 0, Math.PI * 2); c.stroke(); gC(c, x + dx, y + 4, 1.4, '#888'); });
  c.strokeStyle = '#e8567a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 13, y + 4); c.lineTo(x - 3, y - 6); c.lineTo(x + 9, y - 6); c.lineTo(x + 13, y + 4); c.moveTo(x - 3, y - 6); c.lineTo(x + 1, y + 4); c.lineTo(x - 13, y + 4); c.stroke();
  gL(c, x - 4, y - 8, x - 6, y - 8, '#222', 3); gL(c, x + 9, y - 6, x + 8, y - 12, '#222', 1.6); gL(c, x + 6, y - 12, x + 11, y - 12, '#222', 1.6); gR(c, x - 4, y + 7, 9, 2, '#222'); gR(c, x + 5, y - 17, 11, 6, '#c8a96a', '#0003'); gL(c, x + 6, y - 17, x + 15, y - 12, '#8a6a3a', 0.8);
}
function gLampPost(c, x, y, glow) {
  c.save(); c.translate(x, y); c.scale(0.58, 0.58); c.translate(-x, -y);
  gE(c, x, y + 2, 8, 2.4, '#00000022'); gR(c, x - 3, y - 4, 6, 6, '#2f3a40'); gR(c, x - 1.4, y - 42, 2.8, 40, '#3b4650'); gR(c, x - 6, y - 50, 12, 9, '#ffe9a8', '#2f3a40'); gP(c, [[x - 8, y - 50], [x, y - 57], [x + 8, y - 50]], '#2f3a40'); gC(c, x, y - 58, 1.6, '#2f3a40');
  if (glow > 0.01 && c.createRadialGradient) { const g = c.createRadialGradient(x, y - 46, 2, x, y - 46, 46); if (g && g.addColorStop) { g.addColorStop(0, `rgba(255,226,140,${(0.5 * glow).toFixed(3)})`); g.addColorStop(1, 'rgba(255,226,140,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 50, y - 96, 100, 100); c.restore(); } }
  c.restore();
}
/* working effects over machines + an aquarium */
function gWorkFx(c, kind, x, y, tm) {
  const puff = (px, py, r, col, ph, rise) => { const f = (tm * 0.7 + ph) % 1; c.globalAlpha = 0.6 * (1 - f); gC(c, px + Math.sin(tm * 3 + ph * 9) * 2.4, py - f * rise, r + f * 3, col); c.globalAlpha = 1; };
  if (kind === 'coffee') for (let i = 0; i < 3; i++) puff(x + 4 + i * 4, y - 20, 2.4, '#ffffff', i / 3, 22);
  else if (kind === 'oven') { for (let i = 0; i < 3; i++) puff(x - 6 + i * 7, y - 28, 3, '#e9ecef', i / 3, 20); c.globalAlpha = 0.18 + 0.1 * Math.sin(tm * 8); gC(c, x, y - 4, 20, '#ff922b'); c.globalAlpha = 1; }
  else if (kind === 'juicer') for (let i = 0; i < 4; i++) { const f = (tm * 1.2 + i / 4) % 1; c.globalAlpha = 1 - f; gC(c, x - 10 + Math.sin(i * 2.4 + tm * 5) * 8, y - 24 - f * 16, 1.6, ['#ffa94d', '#ff6b6b', '#69db7c', '#ffd43b'][i]); c.globalAlpha = 1; }
  else if (kind === 'choco') for (let i = 0; i < 4; i++) { const f = (tm * 0.8 + i / 4) % 1; c.globalAlpha = 1 - f; gT(c, i % 2 ? '♥' : '✦', x - 10 + i * 7 + Math.sin(tm * 3 + i) * 2, y - 22 - f * 20, 8, i % 2 ? '#ff6b9d' : '#ffd43b'); c.globalAlpha = 1; }
  else if (kind === 'candy') for (let i = 0; i < 4; i++) { const f = (tm * 0.9 + i / 4) % 1, a = f * 6.28 + i; c.globalAlpha = 1 - f; gT(c, '✦', x + Math.cos(a) * 14, y - 12 - f * 18, 8, ['#ff8fab', '#ffd43b', '#74c0fc', '#da77f2'][i]); c.globalAlpha = 1; }
}
function gAquarium(c, x, y, tm) {
  gE(c, x, y + 22, 25, 4, '#00000022'); gR(c, x - 22, y + 10, 44, 12, '#6b4a2b', '#0003'); gR(c, x - 22, y + 10, 44, 2.4, '#8a5a2b'); gR(c, x - 3, y + 14, 6, 3, '#d9a066');
  gR(c, x - 22, y - 18, 44, 28, '#9be5ff88', '#7fa8b4'); gR(c, x - 21, y - 17, 42, 26, '#5fc7e8aa'); gR(c, x - 21, y + 5, 42, 4, '#e8d8a8');
  [[-14, 2, '#2f9e44'], [-9, 4, '#37b24d'], [15, 3, '#2f9e44']].forEach(([dx, h, col], i) => { gL(c, x + dx, y + 5, x + dx + Math.sin(tm * 2 + i) * 2.4, y + 5 - 10 - i * 2, col, 1.8); });
  gE(c, x + 6, y + 5, 4, 2.4, '#a8a29e'); gE(c, x + 6, y + 4, 2, 1, '#cfcac3');
  [['#ff922b', 0.0, 11, 7], ['#ffd43b', 0.4, 8, 10], ['#f06595', 0.7, 13, -3]].forEach(([col, ph, sp, yo]) => { const f = (tm * (0.1 + ph * 0.05) + ph) % 1, dir = (Math.floor(tm * (0.1 + ph * 0.05) + ph) % 2) ? -1 : 1, fx = x - 14 + (dir > 0 ? f : 1 - f) * 28, fy = y - 5 + yo * 0.5 + Math.sin(tm * 2 + ph * 7) * 2.4;
    gE(c, fx, fy, 3.6, 2.2, col); gP(c, [[fx - dir * 3.4, fy], [fx - dir * 6.4, fy - 2.4], [fx - dir * 6.4, fy + 2.4]], col); gC(c, fx + dir * 1.6, fy - 0.6, 0.6, '#222'); });
  for (let i = 0; i < 4; i++) { const f = (tm * 0.5 + i * 0.27) % 1; c.globalAlpha = 0.8 * (1 - f); gC(c, x + 6 + Math.sin(f * 9 + i) * 1.4, y + 4 - f * 20, 1 + (i % 2) * 0.6, '#fff', '#ffffff88'); c.globalAlpha = 1; }
  gR(c, x - 22, y - 20, 44, 3, '#8a5a2b'); gR(c, x - 10, y - 17.5, 20, 1.2, '#ffe7a0');
}
function gBalloons(c, x, y, tm, seed) {                                  // bunch of party balloons tied to a chair
  const cols = ['#ff6b9d', '#ffd43b', '#4dabf7', '#69db7c', '#da77f2'];
  for (let i = 0; i < 3; i++) {
    const sw = Math.sin(tm * 1.6 + seed + i * 1.7) * 3, bx = x + (i - 1) * 7 + sw, by = y - 26 - (i % 2) * 7 + Math.sin(tm * 2 + i + seed) * 1.6, col = cols[(seed + i) % 5];
    gL(c, x, y, bx, by + 9, '#ffffffbb', 0.8); gE(c, bx, by, 5.4, 6.6, col, '#0003', 1); gE(c, bx - 1.8, by - 2.4, 1.5, 2.2, '#ffffff88'); gP(c, [[bx, by + 6.4], [bx - 1.4, by + 8.4], [bx + 1.4, by + 8.4]], col);
  }
  gC(c, x, y, 1.6, '#e8567a');
}
function gWindowLights(c, wx, wy, tm) {                                   // fairy lights framing a window
  const pts = [], add = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
  add(wx - 6, wy + 34, wx - 6, wy - 6, 5); add(wx - 6, wy - 6, wx + 58, wy - 6, 8); add(wx + 58, wy - 6, wx + 58, wy + 34, 5);
  c.strokeStyle = '#3b4a3a'; c.lineWidth = 0.9; c.beginPath(); pts.forEach(([x, y], i) => { i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  const night = typeof skyTint === 'function' ? Math.min(1, Math.max(0, (skyTint()[3] - 0.04) / 0.2)) : 0;
  pts.forEach(([x, y], i) => { const col = ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7', '#da77f2'][i % 5], tw = 0.55 + 0.45 * Math.sin(tm * 3 + i * 1.3); c.globalAlpha = 0.55 + 0.45 * night * tw; gC(c, x, y, 1.7, col, '#0002'); c.globalAlpha = 1; if (night > 0.05) { c.globalAlpha = 0.22 * night * tw; gC(c, x, y, 4.6, col); c.globalAlpha = 1; } });
}
function gNeonOpen(c, x, y, on, tm) {
  gR(c, x - 2, y - 1, 70, 25, '#2b2230'); gR(c, x, y + 1, 66, 21, '#15101c'); gL(c, x + 14, y - 8, x + 14, y - 1, '#555', 1); gL(c, x + 52, y - 8, x + 52, y - 1, '#555', 1);
  const col = on ? '#39ff88' : '#ff4d6d', fl = on ? 1 : (0.55 + 0.45 * Math.abs(Math.sin(tm * 3)));
  c.save(); c.shadowColor = col; c.shadowBlur = on ? 9 : 5; c.globalAlpha = fl; gT(c, on ? 'OPEN' : 'CLOSED', x + 33, y + 11.5, on ? 15 : 12.5, col); c.restore();
  c.strokeStyle = col + '88'; c.lineWidth = 1; c.strokeRect(x + 2.5, y + 3.5, 61, 15);
}
function gChandelier(c, x, y, tm) {
  gL(c, x, y - 16, x, y - 5, '#8a6a30', 1.2); gE(c, x, y, 17, 4.4, '#c9a227', '#7a5c10', 1.2); gE(c, x, y - 1.2, 15, 3, '#ffe58a');
  for (let i = -2; i <= 2; i++) { const bx = x + i * 7, by = y - 4 - (2 - Math.abs(i)) * 0.7; gL(c, bx, y - 1, bx, by, '#c9a227', 1.4); gC(c, bx, by - 2, 2.2, '#fff3a3'); gC(c, bx, by - 2, 4.6, '#ffe06644'); }
  for (let i = -3; i <= 3; i++) { const cx = x + i * 5, tw = 0.5 + 0.5 * Math.sin(tm * 3 + i * 1.7); gL(c, cx, y + 3, cx, y + 7 + (3 - Math.abs(i)) * 0.8, '#bfe6ff', 1.4); gC(c, cx, y + 8.5 + (3 - Math.abs(i)) * 0.8, 1.7, '#e7f5ffcc'); if (tw > 0.9) gT(c, '✦', cx, y + 12, 6, '#fff'); }
}
function gBunting(c, x1, x2, y, sag, tm, off) {
  const sp = seasonNow(), n = Math.max(3, Math.round((x2 - x1) / 12)), cols = SEASON_PAL[sp] || ['#ff6b9d', '#ffd43b', '#74c0fc', '#69db7c', '#da77f2'];
  c.strokeStyle = '#8a6a50'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1, y);
  for (let i = 1; i <= 20; i++) { const t = i / 20; c.lineTo(x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)); } c.stroke();
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, px = x1 + (x2 - x1) * t, py = y + sag * 4 * t * (1 - t), sw = Math.sin(tm * 2 + i + off) * 1.2; gP(c, [[px - 4, py], [px + 4, py], [px + sw, py + 9]], cols[(i + off) % cols.length], '#0002'); }
}
function drawMenuBoard(c, entries, title) {
  gR(c, 366, 46, 86, 72, '#5b3a1e'); gR(c, 369, 49, 80, 66, '#2f4a3a'); gT(c, title || "TODAY'S MENU", 409, 56, 7.5, '#ffe8a3');
  entries.slice(0, 4).forEach((e, i) => { const yy = 70 + i * 12; drawItemGfx(c, e.it, 380, yy, 10); gT(c, '$' + e.price, 428, yy, 9, '#fff'); });
}
function drawTakeCounter(c, on, tm) {
  gR(c, 586, 266, 52, 22, on ? '#b5835a' : '#b9b0a8'); gR(c, 584, 262, 56, 6, on ? '#e0b184' : '#d9d2cc');
  for (let i = 0; i < 7; i++) gR(c, 584 + i * 8, 246, 8, 12, i % 2 ? '#fff' : '#ff6b9d'); gP(c, [[584, 258], [640, 258], [640, 262], [584, 262]], '#e8567a');
  gE(c, 611, 262, 6, 2.5, '#00000022'); gR(c, 604, 252, 14, 10, '#f1b36b'); gR(c, 606, 248, 10, 5, '#d9944a'); gL(c, 607, 250, 615, 250, '#fff', 1);
  gR(c, 589, 256, 13, 9, '#3b3b46'); gR(c, 590.5, 257.4, 10, 4, '#7fe0a8'); gR(c, 590, 262, 11, 2, '#c9ced6'); gC(c, 592, 260, 0.7, '#0006'); gR(c, 596, 252, 5, 4, '#e03131'); gR(c, 597, 250.4, 3, 2, '#ffd43b');
  gE(c, 627, 261, 7, 2.2, '#e9ecef', '#0002'); gP(c, [[620, 261], [634, 261], [632, 253], [622, 253]], '#ffc9dc'); c.beginPath(); c.arc(627, 258, 7.4, Math.PI, TAU); c.fillStyle = '#dff3ff88'; c.fill(); c.strokeStyle = '#a5d8ffcc'; c.lineWidth = 1; c.stroke(); gC(c, 627, 250, 1.2, '#a5d8ff');
  gR(c, 596, 271, 30, 12, '#2f4a3a', '#8a5a2b', 1.2); gT(c, on ? 'ORDER HERE' : 'CLOSED', 611, 277, 5.4, '#fff7c2'); gC(c, 631, 276, 3.4, '#ffd43b', '#0003'); gR(c, 629, 278.6, 4, 1.3, '#c99a10');
  gT(c, on ? 'TAKE-AWAY' : 'CLOSED', 611, 296, 9, '#8a5a2b');
}
function drawDriveWindow(c, owned, on) {
  gR(c, 640, 140, 20, 140, '#b5835a'); gR(c, 642, 160, 16, 70, '#bfe6ff'); gR(c, 641, 156, 18, 6, '#e8567a'); for (let i = 0; i < 4; i++) gR(c, 641 + i * 4.5, 150, 4.5, 6, i % 2 ? '#fff' : '#ff6b9d');
  gR(c, 640, 232, 20, 5, '#8a5a2b');
}
function drawBubble(c, x, y, r, pulse) { c.fillStyle = '#fff'; c.strokeStyle = '#ff6b9d'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * pulse, 0, TAU); c.fill(); c.stroke(); gP(c, [[x - 4, y + r * pulse - 1], [x + 4, y + r * pulse - 1], [x, y + r * pulse + 6]], '#fff'); }
