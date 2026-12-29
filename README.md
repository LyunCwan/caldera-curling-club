# CALDERA — Volcano Curling Club

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/LyunCwan/caldera-curling-club/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/LyunCwan/caldera-curling-club/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

Curling on the rim of a volcano: a pebbled ice sheet laid over black obsidian, lava
cracks glowing in the apron, an ember-red house, teal stones against amber. No lanterns,
no aurora — just granite, brooms and the hammer.

## How to play

- **Mouse** aims (the dotted line previews the curl and where the stone stops),
  **hold and release** mouse or Space to set the weight and throw.
- **1 / 2 / 3** calls the shot: Draw, Guard, Takeout. **Q / E** sets in-turn / out-turn curl.
- While your stone slides, **hold mouse or S to sweep**: the brush trail warms the pebble,
  so the stone runs farther and its line straightens — sweep a draw home or let it curl.
- Real curling structure: 8 stones a side per end, 8 ends, hammer (last stone) to the
  team scored against, blank ends keep the hammer, hog-line and out-of-play removal,
  live "who counts" read, extra end if tied.
- Climb the **Rim Ladder**: five named skips (Pippa Ash → Vesna Caldera) who read the
  house and call draws, guards and takeouts, getting sharper as you climb. Progress is
  saved locally.
- All sound is synthesized with WebAudio (stone rumble, granite clack, broom hiss);
  the game is static files with no network requests and no dependencies.

## Run it

Serve `game/` with any static server, or from the repo root: `node serve.ts`, then open
http://localhost:8080. Hand the entry in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Source layout: `game/src/config.js` (sheet, teams, ladder), `physics.js` (slide, curl,
sweeping, collisions), `ai-skip.js` (rival shot-calling), `match.js` (ends, hammer,
scoring), `render-sheet.js` (obsidian sheet, house, stones, brooms), `render-hud.js`
(scoreboard, shot card, ladder), `input.js`, `audio.js`, `main.js` (game loop).

MIT licensed.
