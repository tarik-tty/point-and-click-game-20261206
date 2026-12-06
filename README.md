# The Clockmaker's Apprentice

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tarik-tty/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tarik-tty/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A small original point-and-click adventure in one painted room. Pip the
apprentice has one job tonight: get the Great Clock to strike midnight for
the town festival. Talk to Elias the clockmaker — he remembers what you
have already done — take the oil can from the workbench, oil the rusted
cabinet, take the brass winding key from it, and wind the clock.

Everything is painted in code on a canvas (no image or sound files), the
sounds are a few synthesised WebAudio notes, and the game runs from static
files with no network request.

## How to play

Click a hotspot to walk Pip there: the clock, the cabinet, the workbench,
or Elias. The action fires when Pip arrives. Click an object in the satchel
(or press 1 / 2) to select it, then click a hotspot to use it. P pauses.
The dialogue bar tells the story; the satchel holds at most two objects,
and your best time is kept.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. To take the
screenshots again, open each address in `shots.json` in a desktop browser
at 1280x720 and capture it once the scene is painted.

To hand the entry in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` there with the vendored make.fun library.

## Layout

- `game/index.html` — the page, a 1280x720 canvas and one module script.
- `game/src/config.js` — canvas size, palette, hotspot and walk-target layout.
- `game/src/state.js` — the game state, inventory rules and the best time.
- `game/src/dialogue.js` — Elias's lines (he remembers what you did) and verbs.
- `game/src/audio.js` — WebAudio synth: ticks, bleeps, the hinge, twelve chimes.
- `game/src/paint.js` — the whole room, the clock, the characters, the panels.
- `game/src/actions.js` — what happens when Pip arrives at a hotspot.
- `game/src/input.js` — mouse, keyboard, walking orders, satchel selection.
- `game/src/shots.js` — the four staged states the screenshots are taken from.
- `game/src/main.js` — boot and the frame loop.
