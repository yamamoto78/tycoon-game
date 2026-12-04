// The screenshot scenes behind ?shot=start|play|customers|end. Each one plays
// the real rules forward from a fresh world for a fixed stretch, steered by a
// simple autopilot that builds a sensible café and lets customers come and go,
// so the frame is what a real game looks like and the same seed always gives
// the same frame.
import { BUILDINGS } from './config.js';
import { build, createState, nextDay, startGame, tick } from './state.js';

const STEP = 1 / 30;

/** Advance the game by `seconds`, handling day-end transitions on the way. */
function simulate(state, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    tick(state, STEP);
    if (state.screen === 'dayend') nextDay(state);
    if (state.screen === 'profit') break;
  }
}

/** Build `type` into the first empty slot, if the café can afford it. */
function buyFirst(state, type) {
  const empty = state.slots.find((s) => !s.building);
  if (!empty) return false;
  return build(state, empty.index, type);
}

/** The café a mid-game player has: two sofas, two coffee bars, two cat
 *  trees, a bakery and a toy corner, with customers coming and going. */
function midGameCafe(state) {
  state.money = 900;
  buyFirst(state, 'sofa');
  buyFirst(state, 'coffee');
  buyFirst(state, 'cat');
  buyFirst(state, 'bakery');
  buyFirst(state, 'sofa');
  buyFirst(state, 'toy');
  buyFirst(state, 'coffee');
  buyFirst(state, 'cat');
  state.day = 3;
}

export function shotState(shot, seed = 1) {
  if (shot === 'start') {
    return createState(seed);
  }
  if (shot === 'play') {
    const state = createState(seed);
    startGame(state);
    midGameCafe(state);
    simulate(state, 22);
    return state;
  }
  if (shot === 'customers') {
    const state = createState(seed);
    startGame(state);
    midGameCafe(state);
    simulate(state, 28);
    // Open the detail card of a customer who is being served (or any seated
    // one), so the frame shows the customer and staff view.
    const served = state.customers.find((c) => c.beingServed)
      || state.customers.find((c) => c.mode === 'seated')
      || state.customers[0];
    if (served) state.selectedCustomer = served.id;
    return state;
  }
  if (shot === 'end') {
    // A full seven-day playthrough: build at the start of each day when the
    // café can afford it, following a sensible buy order, then let the days
    // run. The profit screen shows the real totals of that playthrough.
    const state = createState(seed);
    startGame(state);
    // Three sofas for seats, two coffee bars and a bakery for service, two
    // cat trees and a toy corner for tips — bought one per day so the café
    // can afford each step from its own income.
    const policy = ['sofa', 'coffee', 'sofa', 'cat', 'bakery', 'coffee', 'cat', 'toy'];
    let policyAt = 0;
    let guard = 0;
    buyFirst(state, 'sofa');
    buyFirst(state, 'coffee');
    while (state.screen !== 'profit' && guard < 40000) {
      tick(state, STEP);
      guard += 1;
      if (state.screen === 'dayend') {
        // Buy up to two policy buildings the café can afford, so it grows
        // quickly once the money is coming in.
        let bought = 0;
        while (bought < 2 && policyAt < policy.length) {
          const type = policy[policyAt];
          if (state.money < BUILDINGS[type].cost) break;
          if (!buyFirst(state, type)) break;
          policyAt += 1;
          bought += 1;
        }
        if (state.screen === 'dayend') nextDay(state);
      }
    }
    return state;
  }
  return createState(seed);
}
