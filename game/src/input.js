// Keyboard + mouse: aim with the mouse or arrows, hold to charge weight, release to throw, hold to sweep.
import { HACK, W, H } from './config.js';

export function bindInput(canvas, game, actions) {
  const toGame = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  };
  canvas.addEventListener('mousemove', e => {
    const p = toGame(e);
    if (game.mode === 'aim' && game.turn === 0)
      game.aimAngle = Math.max(-0.32, Math.min(0.32, Math.atan2(p.y - HACK.y, Math.max(p.x - HACK.x, 60))));
  });
  canvas.addEventListener('mousedown', e => { actions.press(); });
  window.addEventListener('mouseup', () => actions.release());
  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); actions.press(); }
    else if (k === 's') game.sweepKey = true;
    else if (k === '1' || k === '2' || k === '3') actions.shotType(Number(k) - 1);
    else if (k === 'q' || k === 'a') game.spin = -1;
    else if (k === 'e' || k === 'd') game.spin = 1;
    else if (k === 'arrowup') game.aimAngle = Math.max(-0.32, game.aimAngle - 0.006);
    else if (k === 'arrowdown') game.aimAngle = Math.min(0.32, game.aimAngle + 0.006);
    else if (k === 'enter') actions.confirm();
    else if (k === 'm') actions.toggleMute();
  });
  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if (k === ' ') actions.release();
    if (k === 's') game.sweepKey = false;
  });
}
