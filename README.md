# Rope Swing (G0031)

- **Game Name:** Rope Swing
- **Game ID:** G0031
- **Genre / Category:** 2D Platformer
- **Difficulty:** Medium
- **Core Mechanic:** Rope Swing (Platformer G0031 Core)
- **Levels:** 2 (Single-Screen 1280×720 HTML5 Canvas Scene)

## Levels Overview
1. **Canopy Crossing (Training Layout)** — Introduces attaching a rope to overhead anchor points, pumping momentum, and chaining swings across gaps **without time pressure**.
2. **Clockwork Gorge** — Escalates rope swinging with **moving blockers** (vertical gate oscillators, patrolling sky-saws, and ledge sweepers), narrower landing pads, and a **60-second countdown timer**.

## How to Play
- **A / D** or **Arrow Left / Right**: Run on platforms and pump pendulum momentum while swinging
- **W** or **Arrow Up**: Jump from ledges (or detach mid-swing with an upward hop)
- **Hold Space / Left-Click** (or Touch **SWING**): Attach rope to the highlighted anchor point; release to launch across the gap
- **R** (or HUD **↺** button): Restart current level cleanly
- **Escape** (or HUD **❚❚** button): Pause / Resume game
- **F3**: Toggle collision & velocity debug overlay

Collect floating **Gems** (`+50`) along swing arcs, chain **2+ anchors** mid-air (`+100+` bonus), avoid moving blockers and canyon abyss falls, and reach the glowing **Exit Gate** (`GOAL`).

## How to Run
### Option 1 — Direct Offline Play (Recommended)
Double-click `index.html` to open it directly in any modern browser (Chrome, Edge, Firefox, Safari). No server, bundler, or internet connection is required.

### Option 2 — Local HTTP Server (Optional)
```powershell
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

## Project Files
- `index.html` — Single-screen Canvas container, HUD bar, and menu/win/lose overlays
- `style.css` — Responsive canyon/clockwork UI theme, HUD, modals, and mobile touch controls
- `game.js` — `RS.Game` main `requestAnimationFrame` loop, `1280×720` scaling, and state machine
- `js/constants.js` — Game info (`G0031`), states, physics tuning, 2-level catalog, 6 achievements
- `js/save.js` — `localStorage` persistence (`rs_g0031_save_v1`) with safe JSON recovery & reset
- `js/achievements.js` — Achievement tracking and toast unlock notifications
- `js/audio.js` — Zero-dependency procedural Web Audio SFX & 2-level music sequencer
- `js/input.js` — Keyboard, canvas pointer click, and touch controls
- `js/physics.js` — Substepped platform AABB resolution, circle/AABB checks, and pendulum rope constraint math
- `js/world.js` — Single-screen themed backdrops, drifting clouds, pooled particles, and screen shake
- `js/entities.js` — Overhead anchor targeting, collectible gems, score popups, and Exit Goal Gate
- `js/obstacles.js` — Deterministic moving blockers (`vertical_oscillator`, `patrol_circle`, `platform_patrol`)
- `js/levels.js` — Complete single-screen layouts for Level 1 & Level 2
- `js/player.js` — Animated explorer sprite with trailing scarf, coyote time, jump buffer, and rope swing state
- `js/hud.js` — Live Score, Gems, Timer, Chain, Lives, Restart/Pause controls, and `F3` debug view
- `js/ui.js` — Main Menu, Level Select, Achievements, Instructions, Settings, Pause, Level Complete, Game Over, Victory
- `docs/` — [GDD.md](docs/GDD.md), [architecture.md](docs/architecture.md), and 20-phase [phases.md](docs/phases.md)
