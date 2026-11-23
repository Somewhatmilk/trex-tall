<div align="center">

<h1>T-Rex Runner</h1>

<p><b>The Chrome offline dinosaur game, rebuilt in the browser with p5.js: jump the cacti, outrun the night.</b></p>

![p5.js](https://img.shields.io/badge/p5.js-0.8-ED225D)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E)
![Status](https://img.shields.io/badge/status-learning%20project%20(2022)%2C%20reworked%202026-6c757d)

[Play locally](#play-locally) · [Features](#features) · [How it works](#how-it-works) · [Timeline](#timeline)

<img src="docs/demo.gif" alt="T-Rex Runner gameplay: the dinosaur jumps cacti while the sky changes colour" width="640">

</div>

## Play locally

Browsers block sprites and sounds on `file://` pages, so serve the folder:

```bash
git clone https://github.com/Somewhatmilk/trex-tall.git
cd trex-tall
python -m http.server 8000      # then open http://localhost:8000
```

**Controls:** Space, Up arrow or click to jump; the same key restarts after a game over.

## Features

- **Endless run:** speed and obstacle frequency rise with the score
- **Score + saved high score** (kept in the browser's localStorage)
- **Day-to-night sky** with sun and moon, two layers of parallax hills
- **Sound:** jump, game over and a checkpoint chime every 500 points
- **Three screens:** ready, playing, game over

## How it works

One p5.js sketch runs a small state machine every frame:

```
READY --jump--> PLAY --hit cactus--> OVER --jump/restart--> PLAY
```

`sketch.js` keeps tuning values (gravity, jump speed, spawn rates) as named constants at the top, and each frame calls `drawSky()`, `drawHills()`, `playStep()` and `drawHud()`. Sprites and collisions come from p5.play.

## Project structure

```
index.html      page and script includes
sketch.js       the game: setup/draw loop and state machine
style.css       page styling
assets/img/     sprites (T-Rex, cacti, clouds, ground, UI)
assets/sound/   jump, die, checkpoint sounds
lib/            p5.js 0.8.0, p5.dom, p5.sound, p5.play (vendored, no build step)
docs/           demo GIF and before/after screenshots
```

## Timeline

| When | Stage |
|---|---|
| Feb 2022 | First version, one of my earliest programs: a game loop, sprites, collisions and game states while learning to code. |
| Nov 2026 | Rework on the same stack and assets: named constants, a ready/play/over state machine, sky and hills, sounds wired in, files sorted into folders. |

The 2022 code is still in the git history, so the progress is visible commit by commit.

| Before (2022) | After (2026) |
|---|---|
| ![before](docs/before.png) | ![after](docs/after.png) |

## Credits

Sprites and sounds follow the Chrome offline dinosaur game. Built with [p5.js](https://p5js.org) and [p5.play](https://molleindustria.github.io/p5.play/).