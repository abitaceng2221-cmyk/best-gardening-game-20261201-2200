# Sunny Plot — a tiny gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/abitaceng2221-cmyk/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/abitaceng2221-cmyk/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Entry for the [make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200).

Sunny Plot is a small 2D canvas gardening game: tend a garden of beds
through Spring, Summer and Autumn. Plant seeds, water the soil, harvest
ready crops and sell them at the market stall — 30 days to earn as much
as you can. Radishes are quick, carrots steady, sunflowers tall and
pumpkins slow but rich; each crop pays extra in its favourite season.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests, sounds are synthesized
with WebAudio.

- **Mouse:** click a bed to plant / water / harvest with the tool in hand;
  click seeds, tools and buttons in the side panel.
- **Keys 1–4:** select radish, carrot, sunflower or pumpkin seed.
- **Space:** water the focused bed. **E:** harvest it.
- **N:** end the day. **R:** restart the run. **M:** mute sound.

Water carries between days only while the soil stays damp, so keep the
well topped up and mind the season calendar at the top of the screen.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `game/` — the game itself: `index.html` plus `src/` files, one clear
  job each (crops, soil, economy, seasons, audio, input, render, shots,
  game).
- `screenshots/` — four real renders of the game in a browser.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
