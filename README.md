# Grandma’s House: The Last Summer

![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/serauis/best-spot-the-difference-game-20261216-0400/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/serauis/best-spot-the-difference-game-20261216-0400/reward.svg)

A spot-the-difference story game, entered in the make.fun competition
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

The house is sold on Sunday. Before the movers come, walk its six rooms one
last time — kitchen, garden, piano room, attic, porch at dusk, and Grandma’s
bedroom — and put every memory back where it belongs. Each room shows the
house **THEN** and **NOW** side by side; every difference you find (45 in
all, rising from 5 to 10 per room) unlocks one line of her story, and
finishing the bedroom lets you read the letter she left on the dresser.

## How to play

- Click a difference in **either** picture to mark it on both. Wrong taps cost 8 seconds.
- Differences are fair but hidden by design: things missing, added, recoloured,
  moved, recounted, reworded, resized, unlit, opened, or unpatterned.
- **Hint** (limited per room) breathes a warm spotlight around one hiding memory.
- **Magnifier** lens (L) zooms either picture; **arrows/WASD + Enter** play fully by keyboard.
- H hints, P pauses, M mutes. Streaks climb a chime scale; stars reward speed,
  few mistakes, and hints to spare. Progress saves locally.

Everything is drawn in code on canvas — no images, no audio files, no network requests, fully offline.
Sounds are synthesized with WebAudio (a music-box loop, find chimes, a finale waltz).

## Run it

Serve the `game/` folder with any static server and open `index.html`, e.g.
`python3 -m http.server -d game 8080`, then visit the local address it prints.
To hand the entry in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Source layout

- `game/src/difference-catalog.js` — the six rooms, all 45 differences, memory lines
- `game/src/scene-painters.js` — hand-drawn parametric illustration of each room
- `game/src/difference-engine.js` — found set, countdown, streaks, penalties, win/lose
- `game/src/hint-spotlight.js` — the breathing hint spotlight
- `game/src/keyboard-reticle.js` — full keyboard play
- `game/src/sound-synth.js` — WebAudio music box and effects, no audio files
- `game/src/campaign-state.js` — unlocked rooms, stars, local save
- `game/src/main-game.js` — rendering, markers, particles, magnifier, overlays
- `main.ts` — copies the game out and writes the dossier via `vendor/makefun-game.ts`

MIT licensed; see `LICENSE`.
