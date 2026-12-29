// The rival skip reads the house and calls draw, guard or takeout like a real curler.
import { HOUSE, HACK } from './config.js';
import { weightForDistance, distanceToButton, inHouse } from './physics.js';

export function chooseAiShot(game) {
  const rival = game.ladder[game.rung];
  const mine = game.stones.filter(s => s.team === 1 && inHouse(s)).sort((a, b) => distanceToButton(a) - distanceToButton(b));
  const theirs = game.stones.filter(s => s.team === 0 && inHouse(s)).sort((a, b) => distanceToButton(a) - distanceToButton(b));
  const stonesLeft = game.thrown[1] >= 7; // last stone: hammer thinking
  let call, tx, ty, extra = 0;
  if (theirs.length && (!mine.length || distanceToButton(theirs[0]) < distanceToButton(mine[0]))) {
    if (Math.random() < rival.aggression || stonesLeft) {
      call = 'TAKEOUT'; tx = theirs[0].x; ty = theirs[0].y; extra = 150; // hit weight, roll out
    } else {
      call = 'DRAW'; tx = HOUSE.x - 26; ty = HOUSE.y + (theirs[0].y > HOUSE.y ? -52 : 52);
    }
  } else if (mine.length && game.thrown[1] < 6) {
    call = 'GUARD'; tx = HOUSE.x - 235; ty = HOUSE.y + (mine[0].y - HOUSE.y) * 0.55; // protect shot stone
  } else {
    call = 'DRAW'; tx = HOUSE.x + (Math.random() * 36 - 18); ty = HOUSE.y + (Math.random() * 64 - 32);
  }
  const spin = ty > HOUSE.y ? 1 : -1; // curl toward the called side
  const dist = Math.hypot(tx - HACK.x, ty - HACK.y);
  // Aim off-line so the curl brings it back; error shrinks up the ladder.
  const angle = Math.atan2(ty - HACK.y, tx - HACK.x) - spin * 0.045
    + (Math.random() * 2 - 1) * rival.aimErr;
  const speed = (weightForDistance(dist) + extra) * (1 + (Math.random() * 2 - 1) * rival.weightErr);
  return { call, angle, speed, spin };
}
