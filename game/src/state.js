// Whisker Café — the game state and its rules: building, customers, cats,
// the barista, the day clock, and the profit report at the end of day 7.
import {
  ARRIVAL_BASE, ARRIVAL_MIN, ARRIVAL_PER_CAT, BASE_PAY, BUILDINGS,
  DAY_SECONDS, DOOR, DOOR_WAIT, FLOOR, LAST_DAY, MAX_WAIT, RENT_PER_DAY,
  SLOT_GAP_X, SLOT_GAP_Y, SLOT_H, SLOT_ORIGIN, SLOT_W, START_MONEY,
  STAY_AFTER_SERVED, WALK_SPEED,
} from './config.js';
import { intRange, mulberry32, pick, range } from './random.js';

const CUSTOMER_COLORS = ['#e07856', '#5b8dd9', '#7fb069', '#c77dff', '#f2a541', '#4ecdc4'];
const CAT_COLORS = ['#e8a34c', '#9a9a9a', '#f0e6d2', '#5c4a3a', '#d97b6c'];
const CUSTOMER_NAMES = ['Mia', 'Leo', 'Zoe', 'Sam', 'Ivy', 'Max', 'Luna', 'Noah', 'Ruby', 'Finn'];

export function slotRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: SLOT_ORIGIN.x + col * (SLOT_W + SLOT_GAP_X),
    y: SLOT_ORIGIN.y + row * (SLOT_H + SLOT_GAP_Y),
    w: SLOT_W,
    h: SLOT_H,
  };
}

export function createState(seed = 1) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    rng,
    screen: 'title', // title | play | dayend | profit
    day: 1,
    money: START_MONEY,
    dayTime: 0, // seconds into the current day
    phase: 'open', // open | closing (no new arrivals, waiting for stragglers)
    closeT: 0,
    served: 0,
    servedToday: 0,
    incomeToday: 0,
    lostToday: 0,
    incomeTotal: 0,
    spentTotal: 0,
    lastDay: null, // { income, rent, net } filled at each day end
    slots: [],
    customers: [],
    cats: [],
    barista: { x: DOOR.x + DOOR.w / 2, y: DOOR.y - 30, tx: 0, ty: 0, home: null, busy: false, serveT: 0, target: null },
    nextCustomerId: 1,
    spawnT: 1.2,
    paused: false,
    selectedSlot: -1, // slot index with the build menu open, or -1
    inspectSlot: -1, // slot index with the info popup open, or -1
    selectedCustomer: null, // customer id with the detail card open
    floaters: [], // { x, y, text, color, t } rising money labels
    message: '',
    messageT: 0,
  };
  for (let i = 0; i < 8; i += 1) state.slots.push({ index: i, rect: slotRect(i), building: null });
  return state;
}

export function counts(state) {
  let seats = 0;
  let service = 0;
  let cats = 0;
  let tip = 0;
  let serviceSeconds = 4;
  for (const slot of state.slots) {
    if (!slot.building) continue;
    const def = BUILDINGS[slot.building.type];
    seats += def.seats;
    service += def.service;
    if (def.service > 0) serviceSeconds = def.serveSeconds;
    if (slot.building.type === 'cat') cats += 1;
    tip += def.tip;
  }
  return { seats, service, cats, tip, serviceSeconds };
}

export function seatedCount(state) {
  return state.customers.filter((c) => c.mode === 'arriving' || c.mode === 'seated' || c.mode === 'waiting' || c.mode === 'served').length;
}

export function build(state, slotIndex, type) {
  const slot = state.slots[slotIndex];
  if (!slot || slot.building) return false;
  const def = BUILDINGS[type];
  if (!def || state.money < def.cost) return false;
  state.money -= def.cost;
  state.spentTotal += def.cost;
  slot.building = { type };
  if (type === 'cat') addCat(state);
  state.selectedSlot = -1;
  state.message = `${def.name} built!`;
  state.messageT = 2;
  return true;
}

export function sell(state, slotIndex) {
  const slot = state.slots[slotIndex];
  if (!slot || !slot.building) return false;
  const def = BUILDINGS[slot.building.type];
  const refund = Math.floor(def.cost / 2);
  state.money += refund;
  if (slot.building.type === 'cat') removeCat(state);
  slot.building = null;
  state.inspectSlot = -1;
  state.message = `Sold for $${refund}`;
  state.messageT = 2;
  return true;
}

function addCat(state) {
  const r = slotRect(0);
  state.cats.push({
    x: FLOOR.x + 60 + state.rng() * (FLOOR.w - 120),
    y: FLOOR.y + FLOOR.h - 120 + state.rng() * 60,
    tx: 0, ty: 0, idleT: range(state.rng, 0, 2),
    color: pick(state.rng, CAT_COLORS),
    name: pick(state.rng, ['Mochi', 'Tofu', 'Bean', 'Pudding', 'Suki', 'Miso']),
    happy: 1,
  });
}

function removeCat(state) {
  state.cats.pop();
}

function spawnCustomer(state) {
  const id = state.nextCustomerId;
  state.nextCustomerId += 1;
  const c = counts(state);
  const customer = {
    id,
    name: CUSTOMER_NAMES[(id - 1) % CUSTOMER_NAMES.length],
    color: CUSTOMER_COLORS[(id - 1) % CUSTOMER_COLORS.length],
    x: DOOR.x + DOOR.w / 2 + range(state.rng, -20, 20),
    y: DOOR.y + 10,
    tx: 0, ty: 0,
    mode: 'arriving', // arriving | doorwait | seated | waiting | served | leaving
    seat: null,
    waitT: 0,
    serveT: 0,
    stayT: 0,
    doorT: 0,
    mood: 1, // 1 happy, 0 unhappy
    paid: 0,
    order: pick(state.rng, ['latte', 'cappuccino', 'croissant', 'matcha']),
  };
  // Find a free seat (a sofa slot with room). The seat target is the centre
  // of the sofa's slot, so the customer walks onto the sofa.
  const seat = freeSeat(state);
  if (seat) {
    customer.seat = seat;
    customer.tx = seat.rect.x + seat.rect.w / 2 + range(state.rng, -24, 24);
    customer.ty = seat.rect.y + seat.rect.h / 2 + range(state.rng, -10, 10);
  } else {
    customer.mode = 'doorwait';
    customer.doorT = DOOR_WAIT;
  }
  state.customers.push(customer);
  return customer;
}

function freeSeat(state) {
  const c = counts(state);
  if (c.seats <= seatedCount(state)) return null;
  const sofas = state.slots.filter((s) => s.building && s.building.type === 'sofa');
  for (const sofa of sofas) {
    const taken = state.customers.filter((cu) => cu.seat === sofa && (cu.mode === 'arriving' || cu.mode === 'seated' || cu.mode === 'waiting' || cu.mode === 'served')).length;
    if (taken < 2) return sofa;
  }
  return null;
}

// One service point (a coffee bar or bakery) can serve one customer at a time.
// A customer who has waited MAX_WAIT seconds leaves unhappy.
function tickCustomers(state, dt) {
  const c = counts(state);
  // Live count of customers currently being served; updated as the loop starts
  // new services so the service capacity is never exceeded in one tick.
  let busy = state.customers.filter((cu) => cu.mode === 'seated' && cu.beingServed).length;
  for (const cu of state.customers) {
    if (cu.mode === 'arriving') {
      moveToward(cu, dt);
      if (reached(cu)) {
        cu.mode = 'seated';
        cu.waitT = 0;
      }
    } else if (cu.mode === 'doorwait') {
      cu.doorT -= dt;
      const seat = freeSeat(state);
      if (seat) {
        cu.seat = seat;
        cu.tx = seat.rect.x + seat.rect.w / 2 + range(state.rng, -24, 24);
        cu.ty = seat.rect.y + seat.rect.h / 2 + range(state.rng, -10, 10);
        cu.mode = 'arriving';
      } else if (cu.doorT <= 0) {
        cu.mode = 'leaving';
        cu.mood = 0;
        state.lostToday += 1;
        cu.tx = DOOR.x + DOOR.w / 2;
        cu.ty = DOOR.y + 40;
      }
    } else if (cu.mode === 'seated') {
      cu.waitT += dt;
      // Start being served if a service point is free.
      if (!cu.beingServed && busy < c.service && c.service > 0) {
        cu.beingServed = true;
        busy += 1;
        cu.serveT = c.serviceSeconds;
        state.barista.target = cu;
        state.barista.busy = true;
      }
      if (cu.beingServed) {
        cu.serveT -= dt;
        if (cu.serveT <= 0) {
          cu.beingServed = false;
          busy -= 1;
          cu.mode = 'served';
          cu.stayT = STAY_AFTER_SERVED;
          const pay = BASE_PAY + c.tip;
          cu.paid = pay;
          state.money += pay;
          state.incomeToday += pay;
          state.incomeTotal += pay;
          state.served += 1;
          state.servedToday += 1;
          state.floaters.push({ x: cu.x, y: cu.y - 26, text: `+$${pay}`, color: '#2a9d8f', t: 1.4 });
          if (state.barista.target === cu) {
            state.barista.target = null;
            state.barista.busy = false;
          }
        }
      } else if (cu.waitT > MAX_WAIT) {
        cu.mode = 'leaving';
        cu.mood = 0;
        state.lostToday += 1;
        if (state.barista.target === cu) {
          state.barista.target = null;
          state.barista.busy = false;
        }
        cu.tx = DOOR.x + DOOR.w / 2;
        cu.ty = DOOR.y + 40;
      }
    } else if (cu.mode === 'served') {
      cu.stayT -= dt;
      if (cu.stayT <= 0) {
        cu.mode = 'leaving';
        cu.tx = DOOR.x + DOOR.w / 2;
        cu.ty = DOOR.y + 40;
      }
    } else if (cu.mode === 'leaving') {
      moveToward(cu, dt);
      if (reached(cu)) cu.mode = 'gone';
    }
  }
  state.customers = state.customers.filter((cu) => cu.mode !== 'gone');
}

function moveToward(cu, dt) {
  const dx = cu.tx - cu.x;
  const dy = cu.ty - cu.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) { cu.x = cu.tx; cu.y = cu.ty; return; }
  const step = Math.min(dist, WALK_SPEED * dt);
  cu.x += (dx / dist) * step;
  cu.y += (dy / dist) * step;
}

function reached(cu) {
  return Math.abs(cu.tx - cu.x) < 3 && Math.abs(cu.ty - cu.y) < 3;
}

function tickCats(state, dt) {
  for (const cat of state.cats) {
    cat.idleT -= dt;
    if (cat.idleT <= 0) {
      cat.tx = FLOOR.x + 40 + state.rng() * (FLOOR.w - 80);
      cat.ty = FLOOR.y + FLOOR.h - 160 + state.rng() * 110;
      cat.idleT = range(state.rng, 2, 6);
    }
    const dx = cat.tx - cat.x;
    const dy = cat.ty - cat.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const step = Math.min(dist, 55 * dt);
      cat.x += (dx / dist) * step;
      cat.y += (dy / dist) * step;
    }
  }
}

function tickBarista(state, dt) {
  const b = state.barista;
  // Home is beside the first coffee bar or bakery, else by the door.
  const serviceSlot = state.slots.find((s) => s.building && (s.building.type === 'coffee' || s.building.type === 'bakery'));
  const homeX = serviceSlot ? serviceSlot.rect.x + serviceSlot.rect.w + 14 : DOOR.x + DOOR.w / 2 + 60;
  const homeY = serviceSlot ? serviceSlot.rect.y + serviceSlot.rect.h / 2 : DOOR.y - 20;
  const target = b.target && b.target.mode !== 'gone'
    ? { x: b.target.x + 26, y: b.target.y }
    : { x: homeX, y: homeY };
  const dx = target.x - b.x;
  const dy = target.y - b.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 3) {
    const step = Math.min(dist, 170 * dt);
    b.x += (dx / dist) * step;
    b.y += (dy / dist) * step;
  }
}

export function endDay(state) {
  const rent = RENT_PER_DAY;
  const net = state.incomeToday - rent;
  state.money -= rent;
  state.lastDay = { day: state.day, income: state.incomeToday, rent, net };
  state.incomeToday = 0;
  state.servedToday = 0;
  state.lostToday = 0;
  state.dayTime = 0;
  state.phase = 'open';
  state.spawnT = 1.2;
  if (state.day >= LAST_DAY) {
    state.screen = 'profit';
  } else {
    state.screen = 'dayend';
  }
}

export function nextDay(state) {
  state.day += 1;
  state.screen = 'play';
  state.selectedSlot = -1;
  state.inspectSlot = -1;
  state.selectedCustomer = null;
}

export function starRating(state) {
  if (state.money >= 1000) return 3;
  if (state.money >= 600) return 2;
  if (state.money >= 300) return 1;
  return 0;
}

export function tick(state, dt) {
  if (state.screen !== 'play' || state.paused) return;
  if (state.messageT > 0) state.messageT -= dt;
  for (const f of state.floaters) f.t -= dt;
  state.floaters = state.floaters.filter((f) => f.t > 0);
  state.dayTime += dt;
  if (state.phase === 'open') {
    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      const c = counts(state);
      const interval = Math.max(ARRIVAL_MIN, ARRIVAL_BASE - ARRIVAL_PER_CAT * c.cats);
      spawnCustomer(state);
      state.spawnT = interval * range(state.rng, 0.8, 1.25);
    }
    if (state.dayTime >= DAY_SECONDS) {
      state.phase = 'closing';
      state.closeT = 3;
    }
  } else {
    state.closeT -= dt;
    if (state.closeT <= 0 || state.customers.length === 0) {
      state.customers = [];
      endDay(state);
      return;
    }
  }
  tickCustomers(state, dt);
  tickCats(state, dt);
  tickBarista(state, dt);
}

export function startGame(state) {
  state.screen = 'play';
  state.day = 1;
  state.money = START_MONEY;
  state.dayTime = 0;
  state.phase = 'open';
  state.closeT = 0;
  state.served = 0;
  state.servedToday = 0;
  state.incomeToday = 0;
  state.lostToday = 0;
  state.incomeTotal = 0;
  state.spentTotal = 0;
  state.lastDay = null;
  state.customers = [];
  state.cats = [];
  state.floaters = [];
  state.nextCustomerId = 1;
  state.spawnT = 1.2;
  state.selectedSlot = -1;
  state.inspectSlot = -1;
  state.selectedCustomer = null;
  for (const slot of state.slots) slot.building = null;
  state.barista.x = DOOR.x + DOOR.w / 2;
  state.barista.y = DOOR.y - 30;
  state.barista.target = null;
  state.barista.busy = false;
}
