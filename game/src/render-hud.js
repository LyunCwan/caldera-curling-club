// Scoreboard in the sport's own spirit: big end, hammer and score, stones left, shot card, ladder.
import { W, H, TEAMS, LADDER, SHOT_TYPES, STONES_PER_END, ENDS } from './config.js';
import { roundRect } from './render-sheet.js';
import { liveCount } from './match.js';

export function drawTopBar(ctx, game) {
  const rival = LADDER[game.rung];
  ctx.fillStyle = 'rgba(16,8,6,0.92)'; ctx.fillRect(0, 0, W, 104);
  ctx.fillStyle = '#ff7a2e'; ctx.fillRect(0, 104, W, 4);
  ctx.textAlign = 'left';
  ctx.font = '900 44px system-ui'; ctx.fillStyle = '#fff3e2';
  ctx.fillText('CALDERA', 28, 52);
  ctx.font = 'bold 16px system-ui'; ctx.fillStyle = '#ffb02e';
  ctx.fillText('VOLCANO CURLING CLUB', 30, 80);
  // End + hammer, huge.
  panel(ctx, 330, 12, 196, 82);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 17px system-ui';
  ctx.fillText('END', 428, 38);
  ctx.fillStyle = '#fff'; ctx.font = '900 42px system-ui';
  ctx.fillText(`${Math.min(game.end, ENDS)} / ${ENDS}`, 428, 82);
  panel(ctx, 540, 12, 250, 82);
  ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 17px system-ui';
  ctx.fillText('🔨 HAMMER (LAST STONE)', 665, 38);
  ctx.fillStyle = game.hammer === 0 ? TEAMS[0].color : TEAMS[1].color;
  ctx.font = '900 36px system-ui';
  ctx.fillText(game.hammer === 0 ? 'YOU' : rival.skip.split(' ').pop().toUpperCase(), 665, 80);
  // Score.
  panel(ctx, 804, 12, 448, 82);
  ctx.font = '900 34px system-ui'; ctx.fillStyle = TEAMS[0].color; ctx.textAlign = 'right';
  ctx.fillText(`YOU ${game.score[0]}`, 1010, 66);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('—', 1032, 66);
  ctx.fillStyle = TEAMS[1].color; ctx.textAlign = 'left';
  ctx.fillText(`${game.score[1]} ${rival.skip.split(' ').pop().toUpperCase()}`, 1054, 66);
  ctx.font = 'bold 15px system-ui'; ctx.fillStyle = '#ffd9a8'; ctx.textAlign = 'center';
  ctx.fillText(`vs ${rival.skip} · ${rival.club}`, 1028, 90);
  ctx.textAlign = 'left';
}

export function drawBottomBar(ctx, game) {
  ctx.fillStyle = 'rgba(16,8,6,0.92)'; ctx.fillRect(0, 622, W, 98);
  ctx.fillStyle = '#ff7a2e'; ctx.fillRect(0, 622, W, 4);
  // Stones remaining as pips, both teams.
  for (let t = 0; t < 2; t++) {
    ctx.font = 'bold 16px system-ui'; ctx.fillStyle = TEAMS[t].color;
    ctx.fillText(t === 0 ? 'YOUR STONES' : 'RIVAL STONES', 28, 652 + t * 36);
    for (let i = 0; i < STONES_PER_END; i++) {
      ctx.beginPath(); ctx.arc(196 + i * 30, 646 + t * 36, 11, 0, 7);
      ctx.fillStyle = i < STONES_PER_END - game.thrown[t] ? TEAMS[t].color : 'rgba(255,255,255,0.14)';
      ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.stroke();
    }
  }
  // Live count in the house.
  const live = liveCount(game.stones);
  ctx.font = '900 24px system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = live.team === -1 ? '#cbb9a4' : TEAMS[live.team].color;
  ctx.fillText(live.team === -1 ? 'HOUSE EMPTY' :
    `${live.team === 0 ? 'YOU COUNT' : 'RIVAL COUNTS'} ${live.count}`, 640, 662);
  ctx.font = 'bold 16px system-ui'; ctx.fillStyle = '#ffe9cf';
  ctx.fillText(game.message, 640, 692);
  ctx.textAlign = 'left';
  drawShotCard(ctx, game);
}

function drawShotCard(ctx, game) {
  panel(ctx, 918, 632, 334, 78);
  const shot = SHOT_TYPES[game.shotType];
  ctx.font = '900 26px system-ui'; ctx.fillStyle = '#fff';
  ctx.fillText(`${shot.label}`, 936, 664);
  ctx.font = 'bold 15px system-ui'; ctx.fillStyle = '#ffd9a8';
  ctx.textAlign='right'; ctx.fillText(`curl ${game.spin > 0 ? '↷ in-turn' : '↶ out-turn'}`, 1234, 664); ctx.textAlign='left';
  // Power meter with draw / guard / takeout weight marks.
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, 936, 676, 298, 20, 9); ctx.fill();
  const grad = ctx.createLinearGradient(936, 0, 1234, 0);
  grad.addColorStop(0, '#12c2b8'); grad.addColorStop(0.55, '#ffd23e'); grad.addColorStop(1, '#e2481f');
  ctx.fillStyle = grad; roundRect(ctx, 936, 676, 298 * Math.max(game.power, 0.02), 20, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui';
  for (const s of SHOT_TYPES) ctx.fillText(s.label[0], 930 + 298 * s.power, 691);
}

export function drawBanner(ctx, game, now) {
  if (!game.banner || now > game.bannerUntil) return;
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 46px system-ui';
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(20,8,4,0.85)';
  ctx.strokeText(game.banner, W / 2, 188);
  ctx.fillStyle = '#ffd23e'; ctx.fillText(game.banner, W / 2, 188);
  ctx.restore();
}

export function drawLadder(ctx, game) {
  panel(ctx, 56, 150, 330, 420);
  ctx.font = '900 28px system-ui'; ctx.fillStyle = '#fff3e2';
  ctx.fillText('RIM LADDER', 82, 196);
  LADDER.forEach((r, i) => {
    const y = 240 + i * 62, current = i === game.rung, beaten = i < game.unlocked;
    if (current) { ctx.fillStyle = 'rgba(255,122,46,0.28)'; roundRect(ctx, 72, y - 34, 298, 54, 12); ctx.fill(); }
    ctx.font = '900 22px system-ui';
    ctx.fillStyle = current ? '#ffd23e' : beaten ? '#12c2b8' : '#a68f76';
    ctx.fillText(`${i + 1}. ${r.skip}`, 86, y);
    ctx.font = 'bold 15px system-ui'; ctx.fillStyle = '#e8d5ba';
    ctx.fillText(`${r.club}${beaten ? '  ✓ beaten' : current ? '  ← you are here' : ''}`, 86, y + 22);
  });
  ctx.font = 'bold 17px system-ui'; ctx.fillStyle = '#ffe9cf';
  ctx.fillText('Beat a skip to climb the rim.', 82, 552);
}

export function drawEndScorecard(ctx, game) {
  panel(ctx, 78, 150, 300, 356);
  ctx.font = '900 27px system-ui'; ctx.fillStyle = '#fff3e2';
  ctx.fillText('SCORECARD', 104, 192);
  ctx.font = 'bold 18px system-ui'; ctx.fillStyle = '#ffd9a8';
  ctx.fillText('END', 104, 226); ctx.fillText('YOU', 196, 226);
  ctx.fillText(LADDER[game.rung].skip.split(' ').pop().toUpperCase(), 272, 226);
  game.endScores.forEach((s, i) => {
    const y = 256 + i * 24;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px system-ui';
    ctx.fillText(String(i + 1), 110, y);
    ctx.fillStyle = TEAMS[0].color; ctx.fillText(String(s[0]), 204, y);
    ctx.fillStyle = TEAMS[1].color; ctx.fillText(String(s[1]), 292, y);
  });
  ctx.fillStyle = '#fff'; ctx.font = '900 24px system-ui';
  ctx.fillText(`TOTAL  ${game.score[0]} — ${game.score[1]}`, 104, 256 + game.endScores.length * 24 + 8);
}
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(46,24,16,0.92)'; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,60,0.5)'; ctx.lineWidth = 2; ctx.stroke();
}
