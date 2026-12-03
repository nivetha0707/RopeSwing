# Rope Swing (G0031) — Technical Architecture & Module Plan

## 1. Core Architectural Rules (Mirrored from Flying Carpet)
- **Offline `file://` Compatibility:** All scripts are loaded via classic `<script defer>` tags in `index.html` under a single global namespace `window.RS`. Never use `<script type="module">` or require a dev server/bundler.
- **Single-Screen 2D Scene:** Fixed logical arena (`1280 × 720`) scaled proportionally with HiDPI (`devicePixelRatio` capped at `2`) inside the `<canvas id="game-canvas">`. No camera scrolling — the entire level (platforms, anchors, blockers, collectibles, goal) is visible simultaneously.
- **Single Source of Truth:**
  - `RS.Game` owns the active `state`, `currentLevelId`, `elapsedTime` / `remainingTime`, `score`, `lives`, and `requestAnimationFrame` loop.
  - `RS.Player` owns player kinematics, grounded/airborne/swinging state, and sprite animation.
  - `RS.Physics` owns substepped movement, platform AABB collision, circle/AABB blocker collision, and pendulum rope constraint math.
- **Update / Render Separation:** Clamped delta time (`dt = Math.min(Math.max(rawDt, 0), 0.05)`) feeds `update(dt)` strictly when `state === RS.STATES.PLAYING`. `render(ctx)` is side-effect free.

---

## 2. Planned Directory & File Structure

```text
Rope Swing/
├── docs/
│   ├── GDD.md              # Game design, mechanics, and 2-level spec
│   ├── architecture.md     # Module contracts, state machine, save schema
│   └── phases.md           # 20-phase step-by-step build & QA plan (12-hour scope)
├── index.html              # Canvas, HUD bar, menu/pause/win/lose overlays
├── style.css               # Responsive theme, HUD styling, modal cards, touch controls
├── game.js                 # RS.Game loop, state transitions, level lifecycle
├── README.md               # Controls, run instructions, project overview
└── js/
    ├── constants.js        # RS.GAME_INFO, RS.STATES, RS.PHYSICS, RS.LEVEL_CATALOG
    ├── save.js             # RS.SaveSystem (localStorage: rs_g0031_save_v1)
    ├── achievements.js     # RS.Achievements (milestone tracking & unlock evaluator)
    ├── audio.js            # RS.AudioManager (procedural Web Audio SFX + music)
    ├── input.js            # RS.Input (keyboard, mouse canvas click, touch controls)
    ├── physics.js          # RS.Physics (AABB, circle, pendulum constraint, substeps)
    ├── world.js            # RS.World (single-screen parallax backdrop, particles)
    ├── entities.js         # RS.Entities (anchors, gems/coins, exit gate)
    ├── obstacles.js        # RS.Obstacles (moving blockers, hazards, timing tracks)
    ├── levels.js           # RS.Levels (Level 1 training & Level 2 moving blockers)
    ├── player.js           # RS.Player (platformer + rope swing state machine & sprite)
    ├── hud.js              # RS.HUD (score, timer, lives, restart/pause, F3 debug)
    └── ui.js               # RS.UI (Menu, Level Select, Instructions, Settings, Win/Lose)
```

---

## 3. State Machine
`MENU` → `LEVEL_SELECT` / `INSTRUCTIONS` / `SETTINGS` → `PLAYING` ⇄ `PAUSED` → `LEVEL_COMPLETE` / `GAME_OVER` / `VICTORY`

- Entering `PLAYING` initializes level entities, platforms, anchors, moving blockers, and resets `RS.Player` to the level spawn ledge.
- Clicking **Restart (`↺`)** or pressing `R` during `PLAYING` (or `PAUSED`) cleanly resets `score` for the run, restores `lives`, resets timer, resets blockers to phase `0`, and respawns the player at the start ledge.

---

## 4. Physics & Collision Contracts
- **Player Hitbox:** Axis-aligned bounding box (`width: 30, height: 44`) decoupled from visual lean/swing rotation angle so sprite collision stays predictable and fair.
- **Platform Collision:** Solid AABB resolution with top-surface landing detection (`grounded = true`), side wall push-out, and ceiling bonk. Includes **coyote time (`0.10s`)** and **jump buffer (`0.12s`)** for crisp platformer feel.
- **Rope Swing Constraint:**
  - Anchor points have `(x, y, range, ropeMinLen, ropeMaxLen)`.
  - On attach, `ropeLength = clamp(dist(player, anchor), ropeMinLen, ropeMaxLen)`.
  - Each physics substep updates velocity under gravity + pump input, constrains `(player.pos - anchor.pos)` to `ropeLength` when taut, and strips outward radial velocity (`v_radial > 0`) while keeping tangential velocity intact.
  - On release, current `(vx, vy)` carries naturally into projectile flight (with slight boost cap to prevent tunneling).
- **Moving Blockers (Level 2):**
  - Defined by path endpoints `(x1, y1) -> (x2, y2)`, `speed`, `phaseOffset`, and `radius` / `size`.
  - Deterministic sinusoidal or ping-pong linear motion driven by `levelElapsedTime` so timings are consistent on restart.
  - Player collision uses AABB-vs-Circle or AABB-vs-AABB with slightly forgiving hitbox inset (`4px`) so near-misses feel fair.

---

## 5. Save Schema (`localStorage` key: `rs_g0031_save_v1`)
```json
{
  "version": 1,
  "highestUnlockedLevel": 1,
  "completedLevels": {},
  "bestScores": {},
  "bestTimes": {},
  "totalGems": 0,
  "settings": {
    "soundEnabled": true,
    "musicEnabled": true,
    "sfxEnabled": true,
    "musicVolume": 0.65,
    "sfxVolume": 0.8
  }
}
```
Corrupted `localStorage` payloads are recovered safely via `try/catch` fallback to defaults.
