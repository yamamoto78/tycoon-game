// Whisker Café — boot, the game loop, and screenshot mode.
//
// Normal play: requestAnimationFrame drives the game at the display's rate,
// the state advancing in real seconds (clamped so a tab switch does not jump
// the café forward). Screenshot mode: ?shot=start|play|customers|end&seed=N
// renders one deterministic frame of that scene and stops, so a screenshot
// tool captures exactly the frame the scene describes.
import { VIEW } from './config.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { shotState } from './shots.js';
import { createState, tick } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

if (shot) {
  const state = shotState(shot, seed);
  draw(ctx, state);
  if (statusEl) statusEl.textContent = `Whisker Café screenshot: ${shot}`;
} else {
  const state = createState(seed);
  attachInput(canvas, state, statusEl);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(state, dt);
    draw(ctx, state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
