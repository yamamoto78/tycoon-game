// Whisker Café — constants: canvas, layout, buildings, economy.
export const VIEW = { width: 960, height: 640 };
export const HUD_H = 60;
export const DAY_SECONDS = 45;
export const LAST_DAY = 7;
export const START_MONEY = 220;
export const RENT_PER_DAY = 12;

// The café floor and its 8 buildable slots (4 columns x 2 rows).
export const FLOOR = { x: 24, y: 72, w: 912, h: 488 };
export const SLOT_W = 190;
export const SLOT_H = 120;
export const SLOT_GAP_X = 20;
export const SLOT_GAP_Y = 32;
export const SLOT_ORIGIN = { x: 48, y: 96 };
export const DOOR = { x: 430, y: 528, w: 100, h: 32 };

// Five building types. seats: customers it can hold; service: customers it can
// serve at once (and how long one service takes, seconds); tip: extra dollars
// each served customer pays while this building exists.
export const BUILDINGS = {
  sofa: {
    name: 'Cozy Sofa', cost: 80, seats: 2, service: 0, serveSeconds: 0, tip: 0,
    blurb: 'Seats 2 customers',
  },
  coffee: {
    name: 'Coffee Bar', cost: 110, seats: 0, service: 1, serveSeconds: 3, tip: 0,
    blurb: 'Serves drinks',
  },
  cat: {
    name: 'Cat Tree', cost: 60, seats: 0, service: 0, serveSeconds: 0, tip: 2,
    blurb: 'A cat moves in — faster arrivals, +$2 tips',
  },
  toy: {
    name: 'Toy Corner', cost: 50, seats: 0, service: 0, serveSeconds: 0, tip: 1,
    blurb: 'Cats play here — +$1 tips',
  },
  bakery: {
    name: 'Bakery Counter', cost: 150, seats: 0, service: 1, serveSeconds: 4, tip: 4,
    blurb: 'Sells pastries — serves +$4 per customer',
  },
};
export const BUILD_ORDER = ['sofa', 'coffee', 'cat', 'toy', 'bakery'];

// Economy.
export const BASE_PAY = 12;           // dollars a served customer pays
export const ARRIVAL_BASE = 2.6;      // seconds between customers, no cats
export const ARRIVAL_PER_CAT = 0.35;  // seconds faster per cat
export const ARRIVAL_MIN = 1.2;
export const WALK_SPEED = 150;        // px per second
export const MAX_WAIT = 12;           // seconds a seated customer waits to be served
export const STAY_AFTER_SERVED = 3;   // seconds a served customer lingers
export const DOOR_WAIT = 4;           // seconds a customer waits at the door for a seat

export const COLORS = {
  wall: '#fdf3e0',
  floor: '#c89b6d',
  floorDark: '#b98a5c',
  floorLight: '#d9b183',
  wood: '#8a5a33',
  woodDark: '#6e4525',
  cream: '#fff8ec',
  ink: '#3a2a1a',
  muted: '#7a5c40',
  orange: '#e86a33',
  orangeDark: '#c94f1e',
  teal: '#2a9d8f',
  tealDark: '#1f7a6e',
  gold: '#f4b942',
  pink: '#e78fb3',
  green: '#6a994e',
  red: '#c0392b',
};
