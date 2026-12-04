// Whisker Café — all canvas drawing: title, café, buildings, customers, cats,
// the barista, HUD, build menu, popups, day-end and profit screens.
import {
  BUILDINGS, BUILD_ORDER, COLORS, DAY_SECONDS, DOOR, FLOOR, HUD_H, LAST_DAY,
  SLOT_H, SLOT_W, VIEW,
} from './config.js';
import { counts, seatedCount, starRating } from './state.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawPerson(ctx, x, y, color, scale = 1, mood = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = color;
  rr(ctx, -9, -2, 18, 20, 8);
  ctx.fill();
  // Head.
  circle(ctx, 0, -10, 9, '#f2c9a0');
  // Hair.
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.arc(0, -12, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  // Face.
  ctx.fillStyle = '#3a2a1a';
  circle(ctx, -3.5, -10, 1.3, '#3a2a1a');
  circle(ctx, 3.5, -10, 1.3, '#3a2a1a');
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (mood === 1) ctx.arc(0, -7, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(0, -4, 3.5, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, x, y, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Tail.
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.quadraticCurveTo(-16, -2, -14, -10);
  ctx.stroke();
  // Body.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 2, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + ears.
  circle(ctx, 9, -5, 7, color);
  ctx.beginPath();
  ctx.moveTo(4, -10); ctx.lineTo(6, -16); ctx.lineTo(9, -11); ctx.closePath();
  ctx.moveTo(10, -11); ctx.lineTo(13, -16); ctx.lineTo(15, -10); ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#3a2a1a';
  circle(ctx, 11, -5, 1.2, '#3a2a1a');
  ctx.restore();
}

function drawBuilding(ctx, type, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (type === 'sofa') {
    ctx.fillStyle = COLORS.teal;
    rr(ctx, x + 14, cy - 18, w - 28, 52, 14);
    ctx.fill();
    ctx.fillStyle = COLORS.tealDark;
    rr(ctx, x + 14, cy - 30, w - 28, 22, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff33';
    rr(ctx, x + 26, cy - 8, (w - 64) / 2, 26, 8);
    ctx.fill();
    rr(ctx, x + 38 + (w - 64) / 2, cy - 8, (w - 64) / 2, 26, 8);
    ctx.fill();
  } else if (type === 'coffee') {
    ctx.fillStyle = COLORS.wood;
    rr(ctx, x + 16, cy + 2, w - 32, 40, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.woodDark;
    rr(ctx, x + 16, cy + 2, w - 32, 10, 6);
    ctx.fill();
    // Cups on the counter.
    ctx.fillStyle = '#fff8ec';
    rr(ctx, cx - 34, cy - 12, 16, 14, 3);
    ctx.fill();
    rr(ctx, cx - 6, cy - 12, 16, 14, 3);
    ctx.fill();
    rr(ctx, cx + 22, cy - 12, 16, 14, 3);
    ctx.fill();
    ctx.fillStyle = COLORS.orange;
    rr(ctx, cx - 32, cy - 10, 12, 4, 2);
    ctx.fill();
    rr(ctx, cx - 4, cy - 10, 12, 4, 2);
    ctx.fill();
    rr(ctx, cx + 24, cy - 10, 12, 4, 2);
    ctx.fill();
    // Machine.
    ctx.fillStyle = '#5b6b7a';
    rr(ctx, x + w - 52, cy - 34, 34, 34, 5);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    rr(ctx, x + w - 46, cy - 24, 22, 10, 3);
    ctx.fill();
  } else if (type === 'cat') {
    // Trunk + platforms.
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(cx - 6, cy - 34, 12, 68);
    ctx.fillStyle = COLORS.green;
    rr(ctx, cx - 42, cy - 40, 84, 14, 7);
    ctx.fill();
    rr(ctx, cx - 34, cy + 6, 68, 12, 6);
    ctx.fill();
    rr(ctx, cx - 26, cy + 34, 52, 12, 6);
    ctx.fill();
    drawCat(ctx, cx + 12, cy - 46, '#e8a34c', 0.9);
  } else if (type === 'toy') {
    // Ball.
    circle(ctx, cx - 18, cy + 12, 20, '#e78fb3');
    ctx.strokeStyle = '#fff8ec';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 18, cy + 12, 20, 0.3, 2.4);
    ctx.stroke();
    // Dangling feather on a string.
    ctx.strokeStyle = COLORS.woodDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 34, cy - 34);
    ctx.lineTo(cx + 34, cy - 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.ellipse(cx + 34, cy + 4, 8, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Small mouse toy.
    ctx.fillStyle = '#9a9a9a';
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy + 34, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, cx + 20, cy + 28, 5, '#9a9a9a');
  } else if (type === 'bakery') {
    ctx.fillStyle = COLORS.wood;
    rr(ctx, x + 16, cy + 2, w - 32, 40, 6);
    ctx.fill();
    // Glass display case.
    ctx.fillStyle = '#bfe3ea';
    rr(ctx, x + 26, cy - 26, w - 52, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 26, cy - 26, w - 52, 30);
    // Croissants.
    ctx.fillStyle = COLORS.gold;
    for (const dx of [-38, -6, 26]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 12, 9, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    // Awning.
    ctx.fillStyle = COLORS.orange;
    rr(ctx, x + 20, cy - 44, w - 40, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff8ec';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x + 34 + i * ((w - 68) / 4), cy - 44, 8, 12);
  }
}

function drawSlot(ctx, slot, state) {
  const { x, y, w, h } = slot.rect;
  if (slot.building) {
    ctx.fillStyle = '#ffffff55';
    rr(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffffff88';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 14);
    ctx.stroke();
    drawBuilding(ctx, slot.building.type, x, y, w, h);
    const def = BUILDINGS[slot.building.type];
    text(ctx, def.name, x + w / 2, y + h - 12, 13, COLORS.ink, 'center');
  } else {
    ctx.fillStyle = '#ffffff2e';
    rr(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffffffaa';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    rr(ctx, x, y, w, h, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, '+  Build', x + w / 2, y + h / 2 - 6, 20, '#ffffffcc', 'center');
    text(ctx, 'click an empty plot', x + w / 2, y + h / 2 + 18, 12, '#ffffff99', 'center');
  }
  if (state.selectedSlot === slot.index || state.inspectSlot === slot.index) {
    ctx.strokeStyle = COLORS.orange;
    ctx.lineWidth = 3;
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 16);
    ctx.stroke();
  }
}

function drawHUD(ctx, state) {
  const c = counts(state);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, 0, VIEW.width, HUD_H);
  // Money.
  circle(ctx, 30, HUD_H / 2, 13, COLORS.gold);
  text(ctx, '$', 30, HUD_H / 2 + 1, 16, '#7a5c00', 'center');
  text(ctx, `$${state.money}`, 50, HUD_H / 2, 24, '#fff8ec');
  // Day.
  text(ctx, `Day ${state.day} / ${LAST_DAY}`, 190, HUD_H / 2, 18, '#fff8ec');
  // Day clock.
  const barX = 320;
  const barW = 220;
  ctx.fillStyle = '#ffffff2e';
  rr(ctx, barX, HUD_H / 2 - 9, barW, 18, 9);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  const frac = Math.min(1, state.dayTime / DAY_SECONDS);
  rr(ctx, barX, HUD_H / 2 - 9, Math.max(18, barW * frac), 18, 9);
  ctx.fill();
  text(ctx, state.phase === 'closing' ? 'Closing…' : 'Open', barX + barW / 2, HUD_H / 2, 12, '#3a2a1a', 'center');
  // Served / seats / cats.
  text(ctx, `Served ${state.servedToday}`, 580, HUD_H / 2, 16, '#fff8ec');
  text(ctx, `Seats ${seatedCount(state)}/${c.seats}`, 700, HUD_H / 2, 16, '#fff8ec');
  text(ctx, `Cats ${c.cats}`, 810, HUD_H / 2, 16, '#fff8ec');
  // End-day button.
  ctx.fillStyle = COLORS.orange;
  rr(ctx, 876, 12, 72, 36, 9);
  ctx.fill();
  text(ctx, 'End day »', 912, 30, 14, '#fff8ec', 'center');
  if (state.paused) {
    text(ctx, 'PAUSED — press Space to resume', VIEW.width / 2, HUD_H + 22, 16, COLORS.orange, 'center');
  }
}

function drawFloor(ctx, state) {
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Wood floor.
  ctx.fillStyle = COLORS.floor;
  rr(ctx, FLOOR.x, FLOOR.y, FLOOR.w, FLOOR.h, 18);
  ctx.fill();
  ctx.strokeStyle = COLORS.floorDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(FLOOR.x, FLOOR.y + (FLOOR.h / 8) * i);
    ctx.lineTo(FLOOR.x + FLOOR.w, FLOOR.y + (FLOOR.h / 8) * i);
    ctx.stroke();
  }
  // Door at the bottom.
  ctx.fillStyle = '#6e4525';
  rr(ctx, DOOR.x, DOOR.y, DOOR.w, DOOR.h, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  text(ctx, 'ENTRANCE', DOOR.x + DOOR.w / 2, DOOR.y + DOOR.h / 2, 12, '#f4e3c2', 'center');
  // A rug.
  ctx.fillStyle = '#e78fb355';
  rr(ctx, FLOOR.x + 40, FLOOR.y + FLOOR.h - 96, 300, 64, 12);
  ctx.fill();
}

function drawCustomers(ctx, state) {
  for (const cu of state.customers) {
    drawPerson(ctx, cu.x, cu.y, cu.color, 1, cu.mood);
    if (cu.mode === 'seated' || cu.mode === 'waiting') {
      if (cu.beingServed) {
        text(ctx, '☕…', cu.x + 14, cu.y - 26, 14, COLORS.ink, 'center');
      } else {
        // Order bubble.
        ctx.fillStyle = '#fff8ec';
        circle(ctx, cu.x + 16, cu.y - 26, 11, '#fff8ec');
        ctx.strokeStyle = COLORS.ink;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cu.x + 16, cu.y - 26, 11, 0, Math.PI * 2);
        ctx.stroke();
        text(ctx, cu.order === 'croissant' ? '🥐' : '☕', cu.x + 16, cu.y - 25, 11, COLORS.ink, 'center');
      }
    }
    if (cu.mode === 'served') {
      text(ctx, '♥', cu.x + 14, cu.y - 26, 16, '#e86a33', 'center');
    }
  }
}

function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.t);
    text(ctx, f.text, f.x, f.y - (1.4 - f.t) * 24, 16, f.color, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawBuildMenu(ctx, state) {
  const slot = state.slots[state.selectedSlot];
  if (!slot) return;
  const { x, y } = slot.rect;
  const menuW = 430;
  const menuH = 34 + BUILD_ORDER.length * 46;
  let mx = Math.min(Math.max(20, x - 120), VIEW.width - menuW - 20);
  let my = y + SLOT_H + 10;
  if (my + menuH > VIEW.height - 10) my = y - menuH - 10;
  ctx.fillStyle = '#fff8ec';
  rr(ctx, mx, my, menuW, menuH, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  rr(ctx, mx, my, menuW, menuH, 12);
  ctx.stroke();
  text(ctx, 'Build here — pick a building', mx + 16, my + 18, 16, COLORS.ink);
  BUILD_ORDER.forEach((type, i) => {
    const def = BUILDINGS[type];
    const by = my + 34 + i * 46;
    const afford = state.money >= def.cost;
    ctx.fillStyle = afford ? '#f4e3c2' : '#e8dcc8';
    rr(ctx, mx + 10, by, menuW - 20, 40, 8);
    ctx.fill();
    text(ctx, def.name, mx + 22, by + 12, 15, afford ? COLORS.ink : '#9a8a76');
    text(ctx, def.blurb, mx + 22, by + 28, 11, COLORS.muted);
    text(ctx, `$${def.cost}`, mx + menuW - 24, by + 20, 17, afford ? COLORS.orangeDark : '#9a8a76', 'right');
  });
  state._menuRect = { x: mx, y: my, w: menuW, h: menuH };
}

function drawInspect(ctx, state) {
  const slot = state.slots[state.inspectSlot];
  if (!slot || !slot.building) return;
  const def = BUILDINGS[slot.building.type];
  const { x, y } = slot.rect;
  const pw = 260;
  const ph = 128;
  let px = Math.min(Math.max(20, x - 30), VIEW.width - pw - 20);
  let py = y + SLOT_H + 10;
  if (py + ph > VIEW.height - 10) py = y - ph - 10;
  ctx.fillStyle = '#fff8ec';
  rr(ctx, px, py, pw, ph, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  rr(ctx, px, py, pw, ph, 12);
  ctx.stroke();
  text(ctx, def.name, px + 16, py + 20, 17, COLORS.ink);
  text(ctx, def.blurb, px + 16, py + 44, 12, COLORS.muted);
  text(ctx, `Cost $${def.cost} · sells back for $${Math.floor(def.cost / 2)}`, px + 16, py + 66, 12, COLORS.muted);
  ctx.fillStyle = COLORS.red;
  rr(ctx, px + 16, py + 84, 110, 32, 8);
  ctx.fill();
  text(ctx, 'Sell', px + 71, py + 100, 15, '#fff8ec', 'center');
  state._inspectRect = { x: px, y: py, w: pw, h: ph };
}

function drawCustomerCard(ctx, state) {
  const cu = state.customers.find((c) => c.id === state.selectedCustomer);
  if (!cu) { state.selectedCustomer = null; return; }
  const cw = 250;
  const ch = 150;
  const cx = VIEW.width - cw - 20;
  const cy = 76;
  ctx.fillStyle = '#fff8ec';
  rr(ctx, cx, cy, cw, ch, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  rr(ctx, cx, cy, cw, ch, 12);
  ctx.stroke();
  text(ctx, `Customer — ${cu.name}`, cx + 16, cy + 20, 16, COLORS.ink);
  text(ctx, `Order: ${cu.order}`, cx + 16, cy + 46, 13, COLORS.muted);
  text(ctx, `Mood: ${cu.mood === 1 ? 'Happy 😊' : 'Unhappy 🙁'}`, cx + 16, cy + 68, 13, COLORS.muted);
  text(ctx, `Paid so far: $${cu.paid}`, cx + 16, cy + 90, 13, COLORS.muted);
  text(ctx, cu.mode === 'served' ? 'Served — enjoying the café' : cu.beingServed ? 'Being served…' : 'Waiting for service', cx + 16, cy + 112, 13, COLORS.muted);
  text(ctx, 'click the card to close', cx + 16, cy + 132, 11, '#9a8a76');
  state._cardRect = { x: cx, y: cy, w: cw, h: ch };
}

function drawTitle(ctx, state) {
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Warm café backdrop.
  ctx.fillStyle = COLORS.floor;
  rr(ctx, 60, 120, VIEW.width - 120, 400, 24);
  ctx.fill();
  drawCat(ctx, 200, 210, '#e8a34c', 1.6);
  drawCat(ctx, 760, 210, '#9a9a9a', 1.6);
  drawPerson(ctx, 300, 470, '#5b8dd9', 1.4, 1);
  drawPerson(ctx, 660, 470, '#e07856', 1.4, 1);
  text(ctx, '🐾  Whisker Café  🐾', VIEW.width / 2, 200, 56, COLORS.ink, 'center');
  text(ctx, 'A cat café tycoon', VIEW.width / 2, 252, 24, COLORS.muted, 'center');
  text(ctx, 'Build sofas, coffee bars, cat trees and a bakery.', VIEW.width / 2, 300, 18, COLORS.ink, 'center');
  text(ctx, 'Serve customers, earn money, and finish 7 days in profit!', VIEW.width / 2, 328, 18, COLORS.ink, 'center');
  // Start button.
  ctx.fillStyle = COLORS.orange;
  rr(ctx, VIEW.width / 2 - 130, 380, 260, 56, 14);
  ctx.fill();
  text(ctx, '▶  Start Day 1', VIEW.width / 2, 408, 24, '#fff8ec', 'center');
  text(ctx, 'Click a plot to build · Space pauses · 7 days to a profit', VIEW.width / 2, 548, 14, COLORS.muted, 'center');
  state._startRect = { x: VIEW.width / 2 - 130, y: 380, w: 260, h: 56 };
}

function drawDayEnd(ctx, state) {
  ctx.fillStyle = '#2b2118cc';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const d = state.lastDay;
  const pw = 520;
  const ph = 300;
  const px = (VIEW.width - pw) / 2;
  const py = (VIEW.height - ph) / 2;
  ctx.fillStyle = '#fff8ec';
  rr(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  rr(ctx, px, py, pw, ph, 16);
  ctx.stroke();
  text(ctx, `Day ${d.day} done!`, px + pw / 2, py + 44, 30, COLORS.ink, 'center');
  text(ctx, `Income today:  $${d.income}`, px + 60, py + 104, 19, COLORS.tealDark);
  text(ctx, `Rent:  −$${d.rent}`, px + 60, py + 140, 19, COLORS.red);
  text(ctx, `Net:  ${d.net >= 0 ? '+' : ''}$${d.net}`, px + 60, py + 176, 19, d.net >= 0 ? COLORS.tealDark : COLORS.red);
  text(ctx, `Money now: $${state.money}`, px + 60, py + 212, 19, COLORS.ink);
  ctx.fillStyle = COLORS.orange;
  rr(ctx, px + pw / 2 - 120, py + 232, 240, 48, 12);
  ctx.fill();
  text(ctx, `Start Day ${state.day + 1}  ▶`, px + pw / 2, py + 256, 20, '#fff8ec', 'center');
  state._nextRect = { x: px + pw / 2 - 120, y: py + 232, w: 240, h: 48 };
}

function drawProfit(ctx, state) {
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = COLORS.floor;
  rr(ctx, 60, 80, VIEW.width - 120, 480, 24);
  ctx.fill();
  const stars = starRating(state);
  text(ctx, '7 days are up!', VIEW.width / 2, 140, 36, COLORS.ink, 'center');
  // Stars.
  for (let i = 0; i < 3; i += 1) {
    text(ctx, i < stars ? '★' : '☆', VIEW.width / 2 - 60 + i * 60, 190, 44, COLORS.gold, 'center');
  }
  text(ctx, stars === 3 ? 'Purr-fect tycoon!' : stars === 2 ? 'A cosy little café!' : stars === 1 ? 'The cats kept you afloat.' : 'A tough week — try a new layout!', VIEW.width / 2, 236, 19, COLORS.ink, 'center');
  const spent = state.spentTotal + LAST_DAY * 15;
  text(ctx, `Total income:  $${state.incomeTotal}`, VIEW.width / 2, 300, 21, COLORS.tealDark, 'center');
  text(ctx, `Buildings + rent:  −$${spent}`, VIEW.width / 2, 336, 21, COLORS.red, 'center');
  text(ctx, `Final money:  $${state.money}`, VIEW.width / 2, 372, 24, COLORS.ink, 'center');
  text(ctx, `Customers served: ${state.served}`, VIEW.width / 2, 408, 18, COLORS.muted, 'center');
  ctx.fillStyle = COLORS.orange;
  rr(ctx, VIEW.width / 2 - 120, 448, 240, 52, 12);
  ctx.fill();
  text(ctx, '↻  Play again', VIEW.width / 2, 474, 20, '#fff8ec', 'center');
  state._againRect = { x: VIEW.width / 2 - 120, y: 448, w: 240, h: 52 };
}

export function draw(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  state._menuRect = null;
  state._inspectRect = null;
  state._cardRect = null;
  state._startRect = null;
  state._nextRect = null;
  state._againRect = null;
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    return;
  }
  if (state.screen === 'dayend') {
    drawFloor(ctx, state);
    for (const slot of state.slots) drawSlot(ctx, slot, state);
    drawHUD(ctx, state);
    drawDayEnd(ctx, state);
    return;
  }
  if (state.screen === 'profit') {
    drawProfit(ctx, state);
    return;
  }
  // Play screen.
  drawFloor(ctx, state);
  for (const slot of state.slots) drawSlot(ctx, slot, state);
  for (const cat of state.cats) drawCat(ctx, cat.x, cat.y, cat.color, 1);
  // Barista (staff) — apron + cap.
  const b = state.barista;
  drawPerson(ctx, b.x, b.y, '#2a9d8f', 1.1, 1);
  ctx.fillStyle = '#fff8ec';
  rr(ctx, b.x - 8, b.y - 2, 16, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#fff8ec';
  rr(ctx, b.x - 9, b.y - 20, 18, 6, 3);
  ctx.fill();
  drawCustomers(ctx, state);
  drawFloaters(ctx, state);
  drawHUD(ctx, state);
  if (state.selectedSlot >= 0) drawBuildMenu(ctx, state);
  if (state.inspectSlot >= 0) drawInspect(ctx, state);
  if (state.selectedCustomer !== null) drawCustomerCard(ctx, state);
  if (state.messageT > 0) {
    ctx.fillStyle = '#2b2118dd';
    rr(ctx, VIEW.width / 2 - 130, VIEW.height - 44, 260, 30, 15);
    ctx.fill();
    text(ctx, state.message, VIEW.width / 2, VIEW.height - 28, 14, '#fff8ec', 'center');
  }
}
