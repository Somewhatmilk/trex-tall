# T-Rex Runner

A small endless-runner game in the browser, built with **p5.js** and **p5.play**.
Jump over cacti, survive as long as you can, beat your high score.

![T-Rex Runner, reworked](docs/after.png)

## Play

Open `index.html` through any local web server (browsers block loading images and sounds from plain `file://` pages):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Controls: **Space**, **Up arrow** or **click** to jump (and to restart after a game over).

## What's in it

- Score and a saved high score (stored in the browser)
- Sky that drifts from day to dusk to night as the score climbs, with a sun and moon
- Two layers of parallax hills
- Jump, game-over and checkpoint (every 500 points) sounds
- Speed and obstacle frequency ramp up over time

## Project layout

```
index.html      page and script includes
sketch.js       the game (p5.js setup/draw loop)
style.css       page styling
assets/img/     sprites (T-Rex, cacti, clouds, ground, UI)
assets/sound/   jump, die, checkpoint sounds
lib/            p5.js 0.8.0, p5.dom, p5.sound, p5.play
```

## Timeline

| Date | Stage |
|---|---|
| Feb 2022 | First version: one of my earliest coding projects, written while learning programming basics (game loop, sprites, collisions, game states). |
| Nov 2026 | Rework: same stack and assets; code tidied into small functions with constants, a ready/play/over state machine, visuals and sounds added, files moved into folders. |

The original version is kept in the git history (`git log`), so the progress is visible.

| Before (2022) | After (2026) |
|---|---|
| ![before](docs/before.png) | ![after](docs/after.png) |
