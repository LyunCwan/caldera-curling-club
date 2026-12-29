// CALDERA — curling on a volcano rim. Game loop, throwing, sweeping, AI turns, ends and the ladder.
import { HACK, HOUSE, LADDER, SHOT_TYPES, TEAMS, ENDS } from './config.js';
import { makeStone, stepStones, allStopped, settleStones, previewPath, stoneSpeed } from './physics.js';
import { newMatch, startEnd, scoreEnd, nextTurn, liveCount } from './match.js';
import { chooseAiShot } from './ai-skip.js';
import { drawBackdrop, drawSheet, drawBrushTrail, drawStone, drawSweepers, drawParticles, line } from './render-sheet.js';
import { drawTopBar, drawBottomBar, drawBanner, drawLadder, drawEndScorecard } from './render-hud.js';
import { bindInput } from './input.js';
import { ensureAudio, setSlideAudio, playClack, playThrow, playScore, playWhistle } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
let unlocked = Math.min(Number(localStorage.getItem('caldera-unlocked') || 0), LADDER.length - 1);
let game = newMatch(unlocked);
game.unlocked = unlocked; game.sweepKey = false; game.muted = false;
let current = null, last = performance.now(), chargeDir = 1;

function banner(text, ms = 2200) { game.banner = text; game.bannerUntil = performance.now() + ms; }
function throwStone(team, angle, speed, spin, call) {
  current = makeStone(team, HACK.x, HACK.y, Math.cos(angle) * speed, Math.sin(angle) * speed, spin);
  game.stones.push(current); game.thrown[team]++;
  game.mode = 'slide'; game.power = 0; game.charging = false;
  game.message = team === 0
    ? 'Stone away! HOLD mouse / S to sweep — sweeping runs it farther and straightens the curl.'
    : `${LADDER[game.rung].skip} calls ${call}!`;
  if (call) banner(`${call}!`, 1400);
  playThrow();
}
function playerThrow() {
  const speed = 150 + game.power * 360;
  throwStone(0, game.aimAngle, speed, game.spin, SHOT_TYPES[game.shotType].label);
}
function aiThrow() {
  const s = chooseAiShot(game);
  game.spin = s.spin;
  throwStone(1, s.angle, s.speed, s.spin, s.call);
}
function afterShot() {
  const removed = settleStones(game.stones);
  if (removed.length) game.message = 'Stone removed — hog line / out of play.';
  current = null; setSlideAudio(0, false);
  if (nextTurn(game) === 'end') { finishEnd(); return; }
  game.mode = 'aim'; game.power = 0;
  if (game.turn === 1) { game.aiAt = performance.now() + 1100; game.message = `${LADDER[game.rung].skip} is reading the house…`; }
  else {
    const live = liveCount(game.stones);
    game.message = live.team === 1 ? 'Rival counts. Draw around it — or take it out (3).'
      : live.team === 0 ? 'You count. Guard your shot stone (2) or draw another (1).'
      : 'House is open. Draw to the button (1).';
  }
}
function finishEnd() {
  const { team, count } = scoreEnd(game);
  game.mode = 'end-score';
  if (team === -1) { banner('BLANK END', 3000); game.message = 'No score. Hammer stays. Click / Enter for the next end.'; }
  else {
    banner(team === 0 ? `YOU SCORE ${count}!` : `${LADDER[game.rung].skip.split(' ')[0].toUpperCase()} SCORES ${count}`, 3000);
    game.message = `End ${game.end}: ${count} point${count > 1 ? 's' : ''}. Hammer to ${game.hammer === 0 ? 'YOU' : 'rival'}. Click / Enter to continue.`;
    if (team === 0) playScore(count >= 3);
  }
  playWhistle();
}
function continueGame() {
  if (game.mode === 'menu') { game.mode = 'aim'; if (game.turn === 1) game.aiAt = performance.now() + 800; return; }
  if (game.mode !== 'end-score' && game.mode !== 'match-end') return;
  if (game.mode === 'match-end') { startMatch(game.winner === 0 ? Math.min(game.rung + 1, LADDER.length - 1) : game.rung); return; }
  game.end++;
  if (game.end > ENDS && game.score[0] !== game.score[1]) {
    game.mode = 'match-end'; game.winner = game.score[0] > game.score[1] ? 0 : 1;
    if (game.winner === 0) {
      unlocked = Math.max(unlocked, Math.min(game.rung + 1, LADDER.length - 1));
      localStorage.setItem('caldera-unlocked', String(unlocked)); game.unlocked = unlocked;
      banner('MATCH WON — CLIMB THE RIM!', 6000); playScore(true);
      game.message = game.rung >= LADDER.length - 1 ? 'You are Rim Champion! Click to defend the crown.'
        : `Next skip: ${LADDER[game.rung + 1].skip}. Click / Enter to face them.`;
    } else {
      banner(`${LADDER[game.rung].skip.toUpperCase()} WINS`, 6000);
      game.message = 'The rim keeps its champion. Click / Enter for a rematch.';
    }
    return;
  }
  if (game.end > ENDS) game.message = 'Tied after 8 — extra end!';
  startEnd(game);
  if (game.turn === 1) game.aiAt = performance.now() + 900;
}
function startMatch(rung) {
  const keepUnlocked = unlocked;
  Object.assign(game, newMatch(rung)); game.unlocked = keepUnlocked; game.sweepKey = false; game.mode = 'menu';
  startEnd(game); game.mode = 'menu'; current = null;
  game.message = `End 1 vs ${LADDER[rung].skip}. You have the hammer. Click / Enter to play.`;
}
const actions = {
  press() {
    ensureAudio();
    if (game.mode === 'menu' || game.mode === 'end-score' || game.mode === 'match-end') { continueGame(); return; }
    if (game.mode === 'aim' && game.turn === 0) { game.charging = true; chargeDir = 1; }
    if (game.mode === 'slide') game.sweeping = true;
  },
  release() {
    game.sweeping = false;
    if (game.charging && game.mode === 'aim' && game.turn === 0) playerThrow();
    game.charging = false;
  },
  shotType(i) { game.shotType = i; },
  confirm() { ensureAudio(); continueGame(); },
  toggleMute() { game.muted = !game.muted; },
};
bindInput(canvas, game, actions);
// Rebind after startMatch replaces `game`: input closures read the live binding via proxy actions.
setInterval(() => { /* keep HUD message fresh during AI think */ }, 5000);

function update(now, dt) {
  if (game.charging) {
    game.power += chargeDir * dt * 0.85;
    if (game.power >= 1) { game.power = 1; chargeDir = -1; }
    if (game.power <= 0) { game.power = 0; chargeDir = 1; }
  }
  if (game.mode === 'aim' && game.turn === 1 && now >= game.aiAt && game.aiAt > 0) { game.aiAt = 0; aiThrow(); }
  if (game.mode === 'slide') {
    const sweeping = (game.sweeping || game.sweepKey) && current && current.team === 0;
    const aiSweeps = current && current.team === 1 && stoneSpeed(current) > 90 && stoneSpeed(current) < 260;
    const events = [];
    // Sub-step so fast takeouts never tunnel through a stone.
    for (let i = 0; i < 4; i++) stepStones(game.stones, dt / 4, sweeping || aiSweeps, events);
    for (const e of events) {
      if (e.type === 'clack') {
        playClack(e.force); game.shake = Math.min(6, e.force / 60);
        for (let i = 0; i < 14; i++) game.particles.push({
          x: e.x, y: e.y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260,
          r: 2 + Math.random() * 3, life: 0.7, color: '#ffd9a8',
        });
        if (e.force > 170) banner('TAKEOUT!', 1300);
      }
    }
    if (current) setSlideAudio(stoneSpeed(current), sweeping || aiSweeps);
    game.sweepingVisual = sweeping || aiSweeps;
    if (allStopped(game.stones)) afterShot();
  }
  for (const p of game.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.4; }
  game.particles = game.particles.filter(p => p.life > 0);
  game.shake *= 0.86;
}

function drawAim() {
  if (game.mode !== 'aim' || game.turn !== 0) return;
  const speed = 150 + (game.charging ? game.power : SHOT_TYPES[game.shotType].power) * 360;
  const pts = previewPath(game.aimAngle, speed, game.spin);
  ctx.fillStyle = 'rgba(11,95,99,0.85)';
  pts.forEach((p, i) => { ctx.beginPath(); ctx.arc(p.x, p.y, i === pts.length - 1 ? 9 : 4.5, 0, 7); ctx.fill(); });
  const end = pts[pts.length - 1];
  ctx.strokeStyle = '#0b5f63'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(end.x, end.y, 20, 0, 7); ctx.stroke();
  ctx.font = 'bold 17px system-ui'; ctx.fillStyle = '#0b5f63'; ctx.textAlign = 'center';
  ctx.fillText('stops here', end.x, end.y - 30); ctx.textAlign = 'left';
  // Stone waiting in the hack + broom call.
  drawStone(ctx, { team: 0, x: HACK.x, y: HACK.y, angle: 0 }, false, 0);
  ctx.strokeStyle = 'rgba(11,95,99,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
  line(ctx, HACK.x, HACK.y, HACK.x + Math.cos(game.aimAngle) * 190, HACK.y + Math.sin(game.aimAngle) * 190);
  ctx.setLineDash([]);
}
function drawControls() {
  ctx.fillStyle = 'rgba(16,8,6,0.82)';
  ctx.beginPath(); ctx.roundRect(196, 578, 888, 30, 15); ctx.fill();
  ctx.font = 'bold 16px system-ui'; ctx.fillStyle = '#ffe9cf'; ctx.textAlign = 'center';
  ctx.fillText('Mouse aim · HOLD + release = throw weight · 1 Draw  2 Guard  3 Takeout · Q/E curl · HOLD while sliding = SWEEP',
    640, 599);
  ctx.textAlign = 'left';
}
function render(now) {
  const t = now / 1000;
  ctx.save();
  if (game.shake > 0.3) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  drawBackdrop(ctx, t);
  drawSheet(ctx);
  drawBrushTrail(ctx, game.stones);
  drawAim();
  const counting = new Set(game.counting || []);
  // Live shot stone ring too, so the count is readable mid-end.
  const live = liveCount(game.stones);
  for (const s of game.stones) if (!s.out) drawStone(ctx, s, counting.has(s) || live.stones.includes(s), t);
  if (game.mode === 'slide' && current && !game.hideSweepers) drawSweepers(ctx, current, t, game.sweepingVisual);
  drawParticles(ctx, game.particles);
  ctx.restore();
  drawTopBar(ctx, game);
  drawBottomBar(ctx, game);
  drawControls();
  if (game.mode === 'menu') drawLadder(ctx, game);
  if (game.mode === 'end-score' || game.mode === 'match-end') drawEndScorecard(ctx, game);
  drawBanner(ctx, game, now);
}
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  if (!scene) update(now, dt);
  render(now);
  requestAnimationFrame(frame);
}
// --- Seeded mid-match scenes (also used for the entry screenshots): real states of this game. ---
function place(team, x, y, angle = 0.4) {
  const s = makeStone(team, x, y, 0, 0, 1); s.moving = false; s.touched = true; s.angle = angle;
  game.stones.push(s); return s;
}
function trailFor(s, fromX, bend) {
  for (let i = 0; i <= 42; i++) {
    const k = i / 42;
    s.trail.push({ x: fromX + (s.x - fromX) * k, y: s.y + Math.sin(k * Math.PI) * bend * (1 - k), a: k, swept: k > 0.45 });
  }
}
function setupScene(n) {
  Object.assign(game, newMatch(3)); game.unlocked = 3; game.sweepKey = false;
  game.end = 7; game.score = [6, 5]; game.hammer = 0;
  game.endScores = [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [1, 2]];
  if (n === 1) { // Cover: your draw curling in, sweepers working, house full of both colours.
    game.thrown = [6, 6]; game.turn = 0; game.mode = 'slide'; game.power = 0.45; game.shotType = 0;
    place(1, HOUSE.x + 8, HOUSE.y - 34); place(0, HOUSE.x - 42, HOUSE.y + 30);
    place(1, HOUSE.x + 74, HOUSE.y + 44); place(0, HOUSE.x - 96, HOUSE.y - 58);
    place(1, HOUSE.x - 210, HOUSE.y + 66); place(0, HOUSE.x - 300, HOUSE.y - 92);
    place(1, HOUSE.x + 118, HOUSE.y - 70); place(0, HOUSE.x + 30, HOUSE.y + 104);
    current = makeStone(0, 806, 452, 210, -64, 1); current.angle = 0.8;
    game.stones.push(current); trailFor(current, 190, -46);
    game.sweepingVisual = true;
    game.message = 'Your draw is curling in — SWEEP to carry it to the button!';
    banner('SWEEP IT HOME!', 999999);
  } else if (n === 2) { // Aiming a guard around their shot stone.
    game.thrown = [3, 4]; game.turn = 0; game.mode = 'aim'; game.shotType = 1; game.spin = -1;
    game.aimAngle = -0.055; game.power = 0.32; game.charging = true;
    place(1, HOUSE.x - 6, HOUSE.y + 16); place(0, HOUSE.x + 58, HOUSE.y - 48);
    place(1, HOUSE.x - 128, HOUSE.y - 84); place(0, HOUSE.x - 238, HOUSE.y + 30);
    place(1, HOUSE.x + 96, HOUSE.y + 72);
    game.message = 'Aim with the mouse — dotted line is the curl. Hold to charge weight.';
    banner('CALL: GUARD', 999999);
  } else if (n === 3) { // Takeout impact.
    game.end = 5; game.score = [4, 4]; game.hammer = 1; game.thrown = [7, 6]; game.turn = 0;
    game.mode = 'slide'; game.shotType = 2; game.power = 0.86;
    place(0, HOUSE.x - 30, HOUSE.y + 58); place(1, HOUSE.x + 66, HOUSE.y - 88);
    place(0, HOUSE.x - 240, HOUSE.y - 40);
    const hit = place(1, HOUSE.x + 86, HOUSE.y - 52); hit.vx = 210; hit.vy = -90; game.hideSweepers = true; hit.moving = true;
    current = makeStone(0, HOUSE.x - 34, HOUSE.y + 18, 150, 40, 1); current.angle = 1.2;
    game.stones.push(current); trailFor(current, 260, 30);
    for (let i = 0; i < 16; i++) game.particles.push({
      x: HOUSE.x + 20 + (Math.random() - 0.5) * 70, y: HOUSE.y + (Math.random() - 0.5) * 70,
      vx: 0, vy: 0, r: 2 + Math.random() * 4, life: 0.9, color: '#ffd9a8',
    });
    game.message = 'Granite on granite — their shot stone is leaving the house!';
    banner('TAKEOUT!', 999999);
  } else { // Final end, scorecard + ladder context, counting stones ringed.
    game.end = 8; game.score = [7, 6]; game.hammer = 0; game.thrown = [8, 8]; game.turn = 0;
    game.mode = 'end-score'; game.shotType = 0; game.power = 0.45;
    game.endScores = [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [1, 1]];
    const a = place(0, HOUSE.x - 14, HOUSE.y - 10), b = place(0, HOUSE.x + 44, HOUSE.y + 38);
    place(1, HOUSE.x + 88, HOUSE.y - 60); place(1, HOUSE.x - 104, HOUSE.y + 74);
    place(0, HOUSE.x - 252, HOUSE.y - 30); place(1, HOUSE.x + 128, HOUSE.y + 66);
    game.counting = [a, b];
    game.message = 'You score 2 with the hammer — match to Caldera!';
    banner('YOU SCORE 2!', 999999);
  }
}
if (scene) setupScene(Number(scene));
else startMatch(unlocked);
requestAnimationFrame(frame);
