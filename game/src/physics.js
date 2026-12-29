// Stone physics: slide, curl that bites harder as speed dies, sweeping, collisions.
import { FRICTION, SWEPT_FRICTION, STONE_R, SHEET, BACK_X, HOG_X, HOUSE } from './config.js';

export function makeStone(team, x, y, vx, vy, spin) {
  return { team, x, y, vx, vy, spin, angle: 0, moving: true, out: false, touched: false, trail: [] };
}
export function stoneSpeed(s) { return Math.hypot(s.vx, s.vy); }
// Weight needed to stop after travelling `dist` px on unswept ice.
export function weightForDistance(dist) { return Math.sqrt(2 * FRICTION * Math.max(dist, 1)); }

export function stepStones(stones, dt, sweeping, events) {
  for (const s of stones) {
    if (!s.moving || s.out) continue;
    const sp = stoneSpeed(s);
    if (sp < 7) { s.vx = s.vy = 0; s.moving = false; continue; }
    const ux = s.vx / sp, uy = s.vy / sp;
    // Curl: lateral acceleration grows as the stone slows; sweeping straightens the line.
    const curl = s.spin * Math.min(17, 1050 / Math.max(sp, 70)) * (sweeping ? 0.42 : 1);
    s.vx += -uy * curl * dt;
    s.vy += ux * curl * dt;
    const fric = sweeping ? SWEPT_FRICTION : FRICTION;
    const ns = Math.max(0, stoneSpeed(s) - fric * dt);
    const k = ns / Math.max(stoneSpeed(s), 0.001);
    s.vx *= k; s.vy *= k;
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.angle += s.spin * dt * 1.6;
    if (sweeping || sp > 120) {
      s.trail.push({ x: s.x, y: s.y, a: sweeping ? 0.85 : 0.35, swept: sweeping });
      if (s.trail.length > 90) s.trail.shift();
    }
    if (s.y < SHEET.y + 6 || s.y > SHEET.y + SHEET.h - 6 || s.x > BACK_X + 30) {
      if (!s.out) events.push({ type: 'out', stone: s });
      s.out = true; s.moving = false;
    }
  }
  // Equal-mass elastic collisions with a whisper of spin transfer.
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    if (a.out || b.out) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = STONE_R * 2;
    if (d === 0 || d >= min) continue;
    const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
    const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (p <= 0) continue;
    a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny;
    a.moving = b.moving = true; a.touched = b.touched = true;
    const spinSwap = a.spin * 0.25; a.spin -= spinSwap; b.spin += spinSwap;
    events.push({ type: 'clack', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, force: p });
  }
}
export function allStopped(stones) { return stones.every(s => !s.moving || s.out); }
// After a shot settles: remove out stones and hog-line violations (stopped short, untouched).
export function settleStones(stones) {
  const removed = [];
  for (let i = stones.length - 1; i >= 0; i--) {
    const s = stones[i];
    if (s.out || (s.x < HOG_X && !s.touched && stoneSpeed(s) === 0)) {
      removed.push(s); stones.splice(i, 1);
    }
  }
  return removed;
}
export function distanceToButton(s) { return Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y); }
export function inHouse(s) { return distanceToButton(s) <= HOUSE.rings[0] + STONE_R; }
// Simulate a throw for the dotted aim preview (no collisions).
export function previewPath(angle, speed, spin) {
  const pts = []; let x = 168, y = 364, vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
  for (let t = 0; t < 7; t += 1 / 30) {
    const sp = Math.hypot(vx, vy); if (sp < 10) break;
    const curl = spin * Math.min(17, 1050 / Math.max(sp, 70));
    vx += -(vy / sp) * curl / 30; vy += (vx / sp) * curl / 30;
    const ns = Math.max(0, sp - FRICTION / 30), k = ns / sp; vx *= k; vy *= k;
    x += vx / 30; y += vy / 30;
    if (t % 0.22 < 1 / 30) pts.push({ x, y });
    if (x > 1224 || y < 118 || y > 610) break;
  }
  pts.push({ x, y });
  return pts;
}
