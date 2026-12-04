// Whisker Café — mouse and keyboard input: slots, build menu, popups,
// customer cards, HUD buttons, and the title / day-end / profit buttons.
import { BUILDINGS, BUILD_ORDER, HUD_H, VIEW } from './config.js';
import { build, endDay, nextDay, sell, startGame } from './state.js';

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function toGame(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

export function attachInput(canvas, state, statusEl) {
  const announce = () => {
    if (statusEl) statusEl.textContent = `Day ${state.day}, $${state.money}, served ${state.served}`;
  };

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGame(canvas, event.clientX, event.clientY);
    clickAt(state, x, y);
    announce();
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'KeyP') {
      if (state.screen === 'play') {
        state.paused = !state.paused;
        event.preventDefault();
      }
    } else if (event.code === 'Escape') {
      state.selectedSlot = -1;
      state.inspectSlot = -1;
      state.selectedCustomer = null;
    } else if (event.code === 'KeyR' && state.screen === 'profit') {
      startGame(state);
    }
  });
}

function clickAt(state, x, y) {
  // Title screen.
  if (state.screen === 'title') {
    if (inRect(x, y, state._startRect)) startGame(state);
    return;
  }
  // Profit screen.
  if (state.screen === 'profit') {
    if (inRect(x, y, state._againRect)) startGame(state);
    return;
  }
  // Day-end screen.
  if (state.screen === 'dayend') {
    if (inRect(x, y, state._nextRect)) nextDay(state);
    return;
  }
  // Play screen.
  // Customer card closes when clicked.
  if (state._cardRect && inRect(x, y, state._cardRect)) {
    state.selectedCustomer = null;
    return;
  }
  // Build menu: pick a building.
  if (state.selectedSlot >= 0 && state._menuRect) {
    const m = state._menuRect;
    for (let i = 0; i < BUILD_ORDER.length; i += 1) {
      const item = { x: m.x + 10, y: m.y + 34 + i * 46, w: m.w - 20, h: 40 };
      if (inRect(x, y, item)) {
        build(state, state.selectedSlot, BUILD_ORDER[i]);
        return;
      }
    }
    if (!inRect(x, y, m)) state.selectedSlot = -1;
    return;
  }
  // Inspect popup: Sell button.
  if (state.inspectSlot >= 0 && state._inspectRect) {
    const p = state._inspectRect;
    const sellBtn = { x: p.x + 16, y: p.y + 84, w: 110, h: 32 };
    if (inRect(x, y, sellBtn)) {
      sell(state, state.inspectSlot);
      return;
    }
    if (!inRect(x, y, p)) state.inspectSlot = -1;
    return;
  }
  // HUD: End day button.
  if (x >= 876 && x <= 948 && y >= 12 && y <= 48) {
    if (state.phase === 'open') {
      state.phase = 'closing';
      state.closeT = 3;
    }
    return;
  }
  // A customer? Open their card.
  for (const cu of state.customers) {
    if (Math.hypot(cu.x - x, cu.y - y) < 22) {
      state.selectedCustomer = cu.id;
      state.selectedSlot = -1;
      state.inspectSlot = -1;
      return;
    }
  }
  // A slot? Empty opens the build menu, built opens the info popup.
  for (const slot of state.slots) {
    if (inRect(x, y, slot.rect)) {
      state.selectedCustomer = null;
      if (slot.building) {
        state.inspectSlot = slot.index;
        state.selectedSlot = -1;
      } else {
        state.selectedSlot = slot.index;
        state.inspectSlot = -1;
      }
      return;
    }
  }
  // Clicked empty space: close popups.
  state.selectedSlot = -1;
  state.inspectSlot = -1;
  state.selectedCustomer = null;
}
