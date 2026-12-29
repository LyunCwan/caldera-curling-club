// Match flow: ends, hammer, scoring the house, and climbing the rim ladder.
import { STONES_PER_END, ENDS, LADDER } from './config.js';
import { distanceToButton, inHouse } from './physics.js';

export function newMatch(rung) {
  return {
    rung, ladder: LADDER, stones: [], end: 1, score: [0, 0], endScores: [],
    hammer: 0, thrown: [0, 0], turn: 1, mode: 'aim', banner: '', bannerUntil: 0,
    shotType: 0, spin: 1, aimAngle: 0, power: 0, charging: false, sweeping: false,
    aiAt: 0, message: 'Your stone. Aim, hold to charge, release to throw.',
    particles: [], shake: 0, counting: [], winner: -1,
  };
}
export function startEnd(game) {
  game.stones = []; game.thrown = [0, 0]; game.counting = [];
  game.turn = game.hammer === 0 ? 1 : 0; // non-hammer throws first, hammer has last stone
  game.mode = 'aim';
  game.message = game.turn === 0 ? 'You open the end.' : `${LADDER[game.rung].skip} opens the end.`;
}
// Who is counting right now, and how many — the live "shot stone" read.
export function liveCount(stones) {
  const inH = stones.filter(inHouse).sort((a, b) => distanceToButton(a) - distanceToButton(b));
  if (!inH.length) return { team: -1, count: 0, stones: [] };
  const team = inH[0].team, counting = [];
  for (const s of inH) { if (s.team !== team) break; counting.push(s); }
  return { team, count: counting.length, stones: counting };
}
export function scoreEnd(game) {
  const { team, count, stones } = liveCount(game.stones);
  game.counting = stones;
  game.endScores.push(team === -1 ? [0, 0] : team === 0 ? [count, 0] : [0, count]);
  if (team !== -1) {
    game.score[team] += count;
    game.hammer = team === 0 ? 1 : 0; // team scored against gets the hammer
  } // blank end: hammer stays
  return { team, count };
}
export function endFinished(game) { return game.thrown[0] >= STONES_PER_END && game.thrown[1] >= STONES_PER_END; }
export function matchFinished(game) {
  return game.end > ENDS && game.score[0] !== game.score[1];
}
export function nextTurn(game) {
  if (endFinished(game)) return 'end';
  game.turn = game.thrown[0] <= game.thrown[1] && game.hammer === 1 ? 0
    : game.thrown[1] <= game.thrown[0] && game.hammer === 0 ? 1
    : 1 - game.turn;
  // Strict alternation from the opener guarantees 8 each with hammer last.
  const opener = game.hammer === 0 ? 1 : 0;
  game.turn = (game.thrown[0] + game.thrown[1]) % 2 === 0 ? opener : 1 - opener;
  return 'throw';
}
