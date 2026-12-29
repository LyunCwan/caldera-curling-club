// Drawing the volcano-rim sheet: obsidian apron, lava cracks, pebbled ice, ember house, stones, brooms.
import { W, H, SHEET, HOUSE, HACK, HOG_X, BACK_X, STONE_R, TEAMS, seededRandom } from './config.js';

const rnd = seededRandom(20261229);
const cracks = Array.from({ length: 26 }, () => {
  let x = rnd() * W, y = rnd() < 0.5 ? rnd() * 100 : 618 + rnd() * 92;
  const pts = [{ x, y }];
  for (let i = 0; i < 6; i++) { x += (rnd() - 0.5) * 130; y += (rnd() - 0.5) * 26; pts.push({ x, y }); }
  return pts;
});
const pebble = Array.from({ length: 700 }, () => ({
  x: SHEET.x + rnd() * SHEET.w, y: SHEET.y + rnd() * SHEET.h, r: 0.8 + rnd() * 1.7, a: 0.05 + rnd() * 0.12,
}));
const scratches = Array.from({ length: 46 }, () => ({
  x: SHEET.x + rnd() * SHEET.w, y: SHEET.y + rnd() * SHEET.h, len: 40 + rnd() * 180, a: 0.04 + rnd() * 0.08,
}));

export function drawBackdrop(ctx, time) {
  const g = ctx.createRadialGradient(640, 360, 120, 640, 360, 900);
  g.addColorStop(0, '#2a1710'); g.addColorStop(0.6, '#1a0f0b'); g.addColorStop(1, '#0d0705');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Glowing lava cracks in the obsidian apron around the ice.
  for (const pts of cracks) {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = 'rgba(255,92,26,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = `rgba(255,190,70,${0.35 + 0.2 * Math.sin(time * 2 + pts[0].x)})`;
    ctx.lineWidth = 1; ctx.stroke();
  }
  // Ash motes drifting over the rim.
  ctx.fillStyle = 'rgba(255,220,190,0.5)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + time * 14) % W, y = (i * 97 + Math.sin(time + i) * 8 + 720) % H;
    ctx.fillRect(x, y, 2, 2);
  }
}

export function drawSheet(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x, SHEET.y + SHEET.h);
  ice.addColorStop(0, '#e8f3f2'); ice.addColorStop(0.5, '#cfe6e8'); ice.addColorStop(1, '#b9d6dd');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 26); ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 26); ctx.clip();
  for (const p of pebble) { ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  ctx.lineWidth = 1;
  for (const s of scratches) {
    ctx.strokeStyle = `rgba(90,130,140,${s.a})`;
    ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.len, s.y + 3); ctx.stroke();
  }
  ctx.save(); ctx.translate(400, 392); ctx.rotate(-0.02);
  ctx.font = '900 74px system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(18,90,100,0.10)'; ctx.fillText('CALDERA', 0, 0);
  ctx.font = 'bold 19px system-ui'; ctx.fillStyle = 'rgba(180,70,30,0.28)';
  ctx.fillText('· EST. ON THE RIM ·', 0, 34); ctx.restore(); ctx.textAlign = 'left';
  drawHouse(ctx);
  // Lines: centre, hog, tee, back.
  ctx.strokeStyle = 'rgba(38,90,110,0.55)'; ctx.lineWidth = 3;
  line(ctx, SHEET.x + 14, HOUSE.y, SHEET.x + SHEET.w - 14, HOUSE.y);
  ctx.strokeStyle = '#d8432b'; ctx.lineWidth = 7; line(ctx, HOG_X, SHEET.y + 8, HOG_X, SHEET.y + SHEET.h - 8);
  ctx.strokeStyle = 'rgba(38,90,110,0.7)'; ctx.lineWidth = 3;
  line(ctx, HOUSE.x, SHEET.y + 8, HOUSE.x, SHEET.y + SHEET.h - 8);
  line(ctx, BACK_X, SHEET.y + 8, BACK_X, SHEET.y + SHEET.h - 8);
  ctx.fillStyle = 'rgba(160,40,24,0.9)'; ctx.font = 'bold 17px system-ui';
  ctx.fillText('HOG LINE', HOG_X - 44, SHEET.y + 30);
  ctx.fillStyle = 'rgba(38,90,110,0.9)'; ctx.fillText('BACK LINE', BACK_X - 92, SHEET.y + SHEET.h - 16);
  // Hacks at the throwing end.
  for (const dy of [-26, 26]) {
    ctx.fillStyle = '#17323c'; roundRect(ctx, HACK.x - 34, HACK.y + dy - 7, 46, 14, 6); ctx.fill();
    ctx.fillStyle = '#ffb02e'; ctx.fillRect(HACK.x - 30, HACK.y + dy - 2, 38, 4);
  }
  ctx.fillStyle = 'rgba(23,50,60,0.85)'; ctx.font = 'bold 16px system-ui';
  ctx.fillText('HACK', HACK.x - 26, HACK.y + 66);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,150,60,0.65)'; ctx.lineWidth = 3;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 26); ctx.stroke();
}

function drawHouse(ctx) {
  const ringColors = ['#e2481f', '#f6ead2', '#12838a', '#f6ead2'];
  HOUSE.rings.forEach((r, i) => {
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7);
    ctx.fillStyle = ringColors[i]; ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,20,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 7, 0, 7); ctx.fillStyle = '#c22e12'; ctx.fill();
  ctx.fillStyle = 'rgba(90,30,16,0.75)'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('THE HOUSE', HOUSE.x, HOUSE.y - HOUSE.rings[0] - 12);
  ctx.textAlign = 'left';
}

export function drawBrushTrail(ctx, stones) {
  for (const s of stones) {
    for (let i = 1; i < s.trail.length; i++) {
      const p = s.trail[i], q = s.trail[i - 1], fade = i / s.trail.length;
      ctx.strokeStyle = p.swept
        ? `rgba(255,255,255,${0.95 * fade})` : `rgba(90,150,165,${0.55 * fade})`;
      ctx.lineWidth = p.swept ? 21 * fade + 4 : 9 * fade + 2; ctx.lineCap = 'round';
      line(ctx, q.x, q.y, p.x, p.y);
      if (p.swept) { // broom bristle streaks inside the swept lane
        ctx.strokeStyle = `rgba(18,131,138,${0.5 * fade})`; ctx.lineWidth = 2;
        line(ctx, q.x, q.y - 6, p.x, p.y - 6); line(ctx, q.x, q.y + 6, p.x, p.y + 6);
      }
    }
  }
}

export function drawStone(ctx, s, counting, time) {
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.fillStyle = 'rgba(20,40,50,0.35)';
  ctx.beginPath(); ctx.ellipse(4, 7, STONE_R, STONE_R * 0.72, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 2);
  g.addColorStop(0, '#9fb4ba'); g.addColorStop(0.55, '#5d7278'); g.addColorStop(1, '#33444a');
  ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, 7); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#22333a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, STONE_R - 5, 0, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  // Coloured handle, rotating with the stone's curl.
  ctx.rotate(s.angle);
  ctx.fillStyle = TEAMS[s.team].handle;
  roundRect(ctx, -13, -4.5, 26, 9, 4.5); ctx.fill();
  ctx.fillStyle = TEAMS[s.team].dark; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(11, 0, 2.6, 0, 7); ctx.fill();
  ctx.restore();
  if (counting) {
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 6 + Math.sin(time * 5) * 2, 0, 7);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4; ctx.stroke();
  }
}

// Two sweepers skating ahead of a sliding stone, brooms working the ice.
export function drawSweepers(ctx, s, time, active) {
  if (!s || s.out) return;
  const sp = Math.hypot(s.vx, s.vy); if (sp < 12) return;
  const ux = s.vx / sp, uy = s.vy / sp, px = -uy, py = ux;
  for (const side of [-1, 1]) {
    const bx = s.x + ux * 34 + px * side * 20, by = s.y + uy * 34 + py * side * 20;
    const scrub = active ? Math.sin(time * 26 + side * 2) * 9 : Math.sin(time * 6 + side) * 3;
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    line(ctx, bx, by - 16, bx + px * scrub, by + 14);
    ctx.fillStyle = active ? '#ffd23e' : '#c9a86a';
    ctx.save(); ctx.translate(bx + px * scrub, by + 17); ctx.rotate(Math.atan2(uy, ux));
    roundRect(ctx, -18, -6, 36, 12, 5); ctx.fill(); ctx.restore();
    // Skater body seen from above: shoulders, head, team jacket.
    ctx.fillStyle = TEAMS[s.team].dark;
    ctx.beginPath(); ctx.ellipse(bx, by - 24, 17, 13, Math.atan2(uy, ux), 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(bx + ux * 6, by - 24 + uy * 6, 8.5, 0, 7); ctx.fill();
    ctx.fillStyle = TEAMS[s.team].color; ctx.beginPath(); ctx.arc(bx + ux * 6, by - 26 + uy * 6, 8.5, Math.PI, 7); ctx.fill();
  }
  if (active) {
    ctx.font = 'bold 21px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = '#0b5f63'; ctx.fillText('SWEEP! SWEEP!', s.x + ux * 40, s.y - 58);
    ctx.textAlign = 'left';
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
