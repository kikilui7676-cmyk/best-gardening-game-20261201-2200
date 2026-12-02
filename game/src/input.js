// Keyboard + mouse input for Sunnybrook Acres. Keys and clicks become plain actions
// the main loop reads each frame; the canvas reports the plot under the mouse.
import { GRID } from './data.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SHOP = 4;
export const ACTION_KITCHEN = 8;
export const ACTION_HELP = 16;
export const ACTION_RESTART = 32;
export const ACTION_SELL = 64;
export const ACTION_CYCLE_SEED = 128;
export const ACTION_MUTE = 256;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let clicked = null; // {col,row} of the last click, consumed by the loop
  let hover = null;

  function plotFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    const col = Math.floor((x - GRID.x) / (GRID.w + GRID.gap));
    const row = Math.floor((y - GRID.y) / (GRID.h + GRID.gap));
    if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
    const px = GRID.x + col * (GRID.w + GRID.gap);
    const py = GRID.y + row * (GRID.h + GRID.gap);
    if (x < px || x > px + GRID.w || y < py || y > py + GRID.h) return null;
    return { col, row };
  }

  canvas.addEventListener('mousemove', (event) => { hover = plotFromEvent(event); });
  canvas.addEventListener('mouseleave', () => { hover = null; });
  canvas.addEventListener('mousedown', (event) => {
    const plot = plotFromEvent(event);
    if (plot) clicked = plot;
    else actions |= ACTION_CONFIRM; // clicking anywhere else confirms / starts
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    keys.add(k);
    if (k === ' ' || k === 'enter') { actions |= ACTION_CONFIRM; event.preventDefault(); }
    else if (k === 'p' || k === 'escape') actions |= ACTION_PAUSE;
    else if (k === 'b') actions |= ACTION_SHOP;
    else if (k === 'k') actions |= ACTION_KITCHEN;
    else if (k === 'h') actions |= ACTION_HELP;
    else if (k === 'r') actions |= ACTION_RESTART;
    else if (k === 's') actions |= ACTION_SELL;
    else if (k === 'tab') { actions |= ACTION_CYCLE_SEED; event.preventDefault(); }
    else if (k === 'm') actions |= ACTION_MUTE;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

  function direction() {
    let dx = 0, dy = 0;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    // Note: 's' is also the sell key, but as a held movement key it only sells on
    // the keydown action; holding it to walk down does not re-sell.
    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
    return { dx, dy };
  }

  return {
    direction,
    takeActions() { const a = actions; actions = 0; return a; },
    takeClick() { const c = clicked; clicked = null; return c; },
    get hover() { return hover; },
    toolKey() {
      for (let i = 1; i <= 7; i += 1) if (keys.has(String(i))) return i;
      return 0;
    },
  };
}
