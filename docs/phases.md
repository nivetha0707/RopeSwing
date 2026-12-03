# Rope Swing (G0031) — 20-Phase Development Plan

> Modeled after `Flying Carpet (G0437)` (`docs/phases.md`), tailored for **Rope Swing (Platformer G0031 Core)** as a single-screen 2D HTML5 Canvas/JS platformer with 2 playable levels, core rope-swing loop, score/timer HUD, restart button, moving blockers, and win/lose states.

---

### Phase 1 – Create the Game Project and Foundation

Copy this complete prompt into Antigravity:

PHASE 1: CREATE THE FOUNDATION OF ROPE SWING GAME

I want to create a complete 2D HTML5 platformer game called **"Rope Swing"** (Game ID: **G0031**).

Game details:
- Genre / Category: Platformer
- Difficulty: Medium
- Core Mechanic: Rope Swing (Platformer G0031 Core)
- Game Description: Attach a rope to anchor points and swing across gaps.
- Gameplay Objective: Successfully attach a rope to anchor points and swing across gaps in Rope Swing.
- 2D Implementation: Single-screen 2D HTML5 Canvas/JS scene with sprite collision and HUD state tracking.
- Total levels planned: 2 (Level 1: Single-screen training without time pressure; Level 2: Moving blockers & tighter timing)
- Development approach: Build the game step by step in 20 phases.

For this first phase, create only the project foundation. Do not create the full levels yet.

PROJECT REQUIREMENTS:

1. Create the following files:
   - `index.html`
   - `style.css`
   - `js/constants.js`
   - `js/input.js`
   - `js/world.js`
   - `game.js`

2. Create a proper HTML5 game page (`index.html` & `style.css`):
   - Set the page title to `Rope Swing`.
   - Load all scripts via classic `<script defer>` tags under a global namespace `window.RS` so the game runs directly via `file://` without a bundler or HTTP server.
   - Add a single-screen `<canvas id="game-canvas">` scaled proportionally to a fixed `1280×720` virtual arena with `devicePixelRatio` capped at `2`.
   - Prevent unwanted page scrolling on `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, and `Space`.

3. Create the atmospheric visual foundation (`js/world.js`):
   - Layered canyon / jungle-ruin sky gradient.
   - Distant mountain/ruin silhouettes.
   - Slowly drifting clouds and subtle floating dust motes.
   - Make the scene look like a polished game environment, not a blank canvas.

4. Create the core game engine (`game.js`):
   - Initialize the Canvas and 2D context.
   - Create a `requestAnimationFrame` loop separating `update(dt)` from `render(ctx)`.
   - Clamp delta time (`Math.min(Math.max(rawDt, 0), 0.05)`) for consistent physics across monitors.
   - Handle window resize and orientation changes cleanly.

5. Create the game state system (`js/constants.js`):
   - `MENU`, `LEVEL_SELECT`, `INSTRUCTIONS`, `SETTINGS`, `PLAYING`, `PAUSED`, `LEVEL_COMPLETE`, `GAME_OVER`, `VICTORY`.

6. Create basic keyboard and pointer input tracking (`js/input.js`):
   - Track `A`/`D` (`ArrowLeft`/`ArrowRight`), `W`/`ArrowUp`, `Space`, `R`, `Escape`, and `F3`.
   - Track canvas pointer/mouse click state for rope attach/release.

7. Add basic development features:
   - Small FPS counter badge (`#fps-counter`).
   - Clean, commented modular code under `window.RS`.

TESTING:
- Open `index.html` directly in a browser via `file://`.
- Confirm the `1280×720` scene renders crisply, resizes cleanly, animates the background, and logs zero console errors.

DELIVERABLE:
A real playable single-screen 2D Canvas game foundation ready to expand across Phases 2–20.

---

### Phase 2 – Create the Main Menu and Navigation Screens

Copy this complete prompt into Antigravity:

PHASE 2: CREATE THE MAIN MENU AND NAVIGATION SCREENS

Continue developing my existing game project **"Rope Swing" (G0031)**.

IMPORTANT:
Phase 1 is already completed. Inspect existing files first and extend them without replacing the game loop or Canvas foundation.

GOAL:
Create a polished, responsive Main Menu, Level Select (2 levels), How to Play, and basic Sound toggle matching the UX polish of Flying Carpet.

REQUIREMENTS:

1. Boot Loader (`#app-loader`):
   - Brief animated splash screen with rope/anchor emblem that transitions smoothly into `#screen-menu`.

2. Main Menu (`#screen-menu`):
   - Game badge: `G0031 · PLATFORMER`
   - Stylized title: `ROPE SWING`
   - Subtitle: `Attach to overhead anchors, build momentum, and swing across dangerous gaps.`
   - Live animated Canvas showcase behind the menu (clouds drifting + silhouette swinging from an anchor).
   - Buttons:
     - `PLAY` (primary CTA — starts Level 1 or current unlocked progress)
     - `LEVELS` (opens Level Select)
     - `HOW TO PLAY` (opens Instructions)
     - `SETTINGS` (opens Settings placeholder/audio toggles)
     - Top-right `SOUND ON / OFF` button.

3. Level Select (`#screen-level-select`):
   - Display 2 level cards:
     - **Level 1: Canopy Crossing** — *Training · No Time Pressure* (Unlocked by default)
     - **Level 2: Clockwork Gorge** — *Medium · Moving Blockers & Tighter Timing* (Locked initially)
   - Clicking a locked level must not start gameplay.
   - Include a `BACK` button.

4. Instructions (`#screen-instructions`):
   - Clearly display controls:
     - `A / D` or `← / →`: Run & Pump Swing Momentum
     - `W` or `↑`: Jump
     - `Space` or `Click`: Attach / Release Rope at Anchor Point
     - `R`: Restart Level · `Esc`: Pause · `F3`: Debug View
   - Include a `BACK` button.

5. Persistence & Audio Stub (`js/save.js`, `js/audio.js`, `js/ui.js`):
   - Save sound preference and unlocked level in `localStorage` (`rs_g0031_save_v1`) with `try/catch` safety.
   - Do not play audio before user interaction.

TESTING:
- Verify all menu buttons, Level Select lock state, Instructions modal, Sound toggle persistence across refresh, and zero console errors.

DELIVERABLE:
A complete, responsive Main Menu and navigation system integrated into `Rope Swing`.

---

### Phase 3 – Create the Explorer Player Character & Platformer Controls

Copy this complete prompt into Antigravity:

PHASE 3: CREATE THE EXPLORER PLAYER CHARACTER & PLATFORMER CONTROLS

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1 and 2 are already completed. Inspect the current codebase and extend it cleanly.

GOAL:
Create the controllable 2D platformer explorer character with responsive run, jump, air control, and expressive Canvas animation.

FILES TO CREATE / UPDATE:
- `js/player.js`
- `js/constants.js` (player physics constants)
- `game.js`

REQUIREMENTS:

1. Player Object (`RS.Player`):
   - Position `(x, y)`, velocity `(vx, vy)`, hitbox dimensions (`width: 30, height: 44`), facing direction (`1` or `-1`), `grounded`, `isSwinging`, `lives` (`3`), `invulnTimer`, `visualAngle`, `animTime`.
   - Keep visual rotation/tilt separate from the upright collision hitbox.

2. Responsive Platformer Controls (active only in `PLAYING` state):
   - `A` / `ArrowLeft` & `D` / `ArrowRight`: Smooth horizontal acceleration, crisp ground friction, and responsive mid-air steering.
   - `W` / `ArrowUp`: Jump when grounded, with **coyote time (`0.10s`)** and **jump buffer (`0.12s`)** so ledge jumps feel fair and responsive.
   - Variable jump height (releasing jump early slightly dampens upward velocity for precise platforming).

3. Expressive Canvas Character Rendering:
   - Draw an original explorer character (never a plain rectangle): adventurer hood/hat, expressive eyes facing movement direction, swinging arms & running legs cycle, airborne tuck pose, and a dynamic multi-segment trailing scarf reacting to `(vx, vy)`.
   - Subtle idle breathing animation when standing still.

4. Single-Screen Bounds:
   - Clamp horizontal position inside `[0, 1280]` so the player cannot walk off the left or right walls.

TESTING:
- Enter gameplay, verify running, jumping, coyote time, jump buffering, scarf trail, and menu isolation (keys in Menu do not move player).

DELIVERABLE:
A smooth, expressive platformer player character ready for collision and rope swinging.

---

### Phase 4 – Platformer Collision System, Abyss Detection & Debug Overlay

Copy this complete prompt into Antigravity:

PHASE 4: IMPLEMENT PLATFORMER COLLISION SYSTEM, ABYSS DETECTION & DEBUG OVERLAY

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–3 are completed. Inspect `js/player.js`, `js/input.js`, and `game.js` before editing.

GOAL:
Create a rock-solid single-screen collision system (`js/physics.js`) with substepped platform resolution, pitfall detection, and `F3` debug tools.

FILES TO CREATE / UPDATE:
- `js/physics.js`
- `js/player.js`, `js/hud.js` (or `game.js` debug renderer)

REQUIREMENTS:

1. Reusable Geometry & Collision Helpers (`RS.Physics`):
   - `aabbOverlap(a, b)`
   - `circleOverlap(a, b)`
   - `aabbCircleOverlap(rect, circle)`
   - `clamp(val, min, max)` and `dist(x1, y1, x2, y2)`

2. Substepped Solid Platform Resolution:
   - Move player in substeps (`substepDistance = 12px`) so fast swing launches never tunnel through thin ledges.
   - Resolve horizontal (X) and vertical (Y) axes separately:
     - Top surface landing sets `grounded = true`, `vy = 0`, and snaps cleanly to platform top.
     - Bottom surface bonk stops upward velocity (`vy = 0`).
     - Side walls stop horizontal penetration without sticking.

3. Abyss / Gap Fall Detection:
   - Detecting `player.y > 720 + 40` triggers a gap-fall life loss event (`onLifeLost` / respawn flow).

4. Collision & Motion Safety:
   - Guard against `NaN` velocities/positions (`sanitizePlayerMotion()`).
   - Keep physics strictly inside `PLAYING` state.

5. Optional `F3` Debug Overlay:
   - Toggleable via `F3` (off by default).
   - Draws player AABB hitbox, platform AABBs, velocity vector arrow, current speed, and `grounded` / `swinging` state readout.

TESTING:
- Test running/jumping onto placeholder ledges at various speeds, verify no wall-sticking or floor-tunneling, confirm pitfall triggers below screen, and test `F3` toggle.

DELIVERABLE:
A reliable substepped platformer physics & collision engine with visual debug tooling.

---

### Phase 5 – Anchor Points & Core Rope-Swing Attach / Release Mechanic

Copy this complete prompt into Antigravity:

PHASE 5: IMPLEMENT ANCHOR POINTS & CORE ROPE-SWING ATTACH / RELEASE MECHANIC

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–4 are completed. This phase introduces the core **Rope Swing (G0031)** attach and release loop.

FILES TO CREATE / UPDATE:
- `js/entities.js` (Anchor point management & rendering)
- `js/player.js`, `js/physics.js`, `js/input.js`

REQUIREMENTS:

1. Anchor Point System (`RS.Entities.anchors`):
   - Each anchor defines `{ id, x, y, range, minLen, maxLen }`.
   - Render ornate overhead anchor rings (brass/iron ring, glowing core, mounting bracket).
   - When the player is within `anchor.range`, subtly reveal the anchor's dashed circular reach boundary.

2. Smart Anchor Targeting:
   - Automatically evaluate valid anchors within `anchor.range` of the player's grapple hand.
   - Prioritize anchors above or in front of the player's facing/velocity direction (avoid re-grabbing the exact anchor just released for a brief `0.18s` cooldown unless no other anchor is in range).
   - Draw a crisp targeting reticle + faint dashed preview line to the currently locked candidate anchor.

3. Attach & Release Controls:
   - Pressing `Space` (or Left-Clicking on the Canvas) while a candidate anchor is locked attaches the rope (`isSwinging = true`, `activeAnchor = anchor`).
   - Pressing/releasing `Space` (support clean Hold-to-Swing OR Tap-to-Toggle smoothly — document clearly: e.g., **Hold `Space`/Mouse to stay attached, release to launch**, OR **Tap `Space` to attach & tap again / press `W` to release**; choose **Hold-to-Swing with optional Tap-Jump release** or **Toggle-friendly hybrid** so both beginners and platformer veterans find it intuitive!).
   - Render a taut rope from the anchor ring to the player's raised grapple hand, plus an initial attach shockwave ring.

TESTING:
- Jump near an anchor, see targeting reticle lock on, attach rope, render rope cleanly to player hand, release cleanly, and verify no stuck states.

DELIVERABLE:
Working anchor point targeting, visual rope rendering, and responsive attach/release controls.

---

### Phase 6 – Pendulum Momentum, Swing Pumping & Multi-Anchor Chaining

Copy this complete prompt into Antigravity:

PHASE 6: IMPLEMENT PENDULUM MOMENTUM, SWING PUMPING & MULTI-ANCHOR CHAINING

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phase 5 is completed. Now refine the pendulum physics so swinging across wide gaps feels rhythmic, physical, and deeply satisfying.

FILES TO UPDATE:
- `js/physics.js`
- `js/player.js`
- `js/entities.js`

REQUIREMENTS:

1. Pendulum Constraint Physics:
   - On attach, set `ropeLength = clamp(dist(playerHand, anchor), anchor.minLen, anchor.maxLen)`.
   - Each physics substep while `isSwinging`:
     - Apply gravity `(0, gravity * dt)`.
     - Apply horizontal swing-pump force when player holds `A`/`D` (`←`/`→`), projected onto the tangential direction perpendicular to the rope so pumping adds authentic arc height without breaking rope length.
     - Apply gentle angular air damping (`0.996`) so swings feel controlled.
     - Enforce radial constraint: if `dist(playerHand, anchor) >= ropeLength`, project position onto the circle of radius `ropeLength` and strip any outward radial velocity (`dot(v, radialDir) > 0`), converting motion cleanly into tangential speed.

2. Momentum-Preserving Release & Arc Assist:
   - On detach, keep the full tangential `(vx, vy)` velocity vector (clamped to a safe `maxLaunchSpeed`) so releasing on an upswing launches the explorer naturally across gaps.
   - Smoothly rotate the explorer's visual sprite to align along the rope vector while swinging, and smoothly lerp back to upright on release.

3. Mid-Air Multi-Anchor Chaining:
   - Allow attaching directly to a second anchor mid-air after releasing the first, incrementing a `swingChainCount` until the player lands on a platform.
   - Draw a bright rope tension highlight when swinging near peak speed at the bottom of the arc.

TESTING:
- Verify standing/hanging from rest can pump into a full swing with `A`/`D`.
- Verify running jump + attach smoothly converts horizontal speed into swing arc.
- Verify chaining Anchor 1 → Anchor 2 mid-air works seamlessly without touching the ground.

DELIVERABLE:
Authentic, joyful pendulum rope-swing physics and multi-anchor chaining.

---

### Phase 7 – Create the Gameplay HUD & Restart Button

Copy this complete prompt into Antigravity:

PHASE 7: CREATE THE GAMEPLAY HUD & RESTART BUTTON

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–6 are completed. Build the single-screen gameplay HUD and instant Restart control required by the 12-hour scope.

FILES TO CREATE / UPDATE:
- `js/hud.js`
- `index.html`, `style.css`, `game.js`

REQUIREMENTS:

1. Single-Screen Top HUD Bar (`#hud`):
   - Positioned cleanly along the top edge without obstructing overhead anchors or high swing arcs.
   - **Left Cluster:** Level Tag (`LEVEL 1` / `LEVEL 2`), Level Name (`CANOPY CROSSING` / `CLOCKWORK GORGE`), and concise Objective text.
   - **Center Cluster:**
     - `SCORE` (animated counter)
     - `GEMS` (`0 / N`)
     - `TIME` (`MM:SS` format)
     - `CHAIN` badge (lights up during multi-anchor swings)
   - **Right Cluster:**
     - `LIVES` (`♥ ♥ ♥` heart icons)
     - **Restart Button (`↺`)** — also triggered by pressing `R`
     - **Pause Button (`❚❚`)** — also triggered by pressing `Esc`

2. Bottom Hint Strip (`#hud-hint`):
   - Subtle non-intrusive bar: `A/D Move & Pump · W/↑ Jump · Space/Click Swing · R Restart · Esc Pause · F3 Debug`.

3. HUD Notice Toast (`#hud-notice`):
   - Centered lightweight status toast for milestones (e.g., `"Anchor Chain x2!"`, `"Gate Reached!"`, `"Respawned!"`).

4. Clean Restart Behavior:
   - Clicking `↺` or pressing `R` immediately resets the current level run (player position, velocity, rope detached, lives restored to 3, timer reset, score for the current run reset, entities/blockers reset) without leaving `PLAYING` state.

TESTING:
- Confirm HUD values update live, never cover playable anchors, and Restart resets every run variable cleanly.

DELIVERABLE:
A crisp, single-screen gameplay HUD with live Score/Timer/Lives tracking and working Restart button.

---

### Phase 8 – Level 1: Canopy Crossing (Single-Screen Training Layout)

Copy this complete prompt into Antigravity:

PHASE 8: IMPLEMENT LEVEL 1 — CANOPY CROSSING (SINGLE-SCREEN TRAINING LAYOUT)

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–7 are completed. Now build the playable single-screen Level 1 training layout.

FILES TO CREATE / UPDATE:
- `js/levels.js`
- `js/entities.js` (Exit Goal Gate)
- `game.js`

REQUIREMENTS:

1. Level 1 Design (`1280×720` Single-Screen Training Layout — No Time Pressure):
   - **Start Platform (Left):** Safe solid stone/moss ledge (`x: 36..220, y: 490`) where the player spawns.
   - **Gap 1 + Anchor 1:** Forgiving gap (`~190px`) with a central overhead anchor (`y: 230`) leading to a wide **Mid-Training Ledge** (`x: 410..600, y: 490`).
   - **Gap 2 + Anchor 2:** Slightly wider gap (`~220px`) leading to a smaller **Stepping Ledge** (`x: 820..920, y: 460`) where the player practices jumping into a rope attach.
   - **Gap 3 + Anchors 3 & 4 (Chain Swing Training):** Final chasm leading to the **Exit Goal Platform** (`x: 1110..1250, y: 430`), spanned by a pair of anchors so the player learns either a long swing or a two-anchor chain to reach the Exit Gate.

2. No Time Pressure:
   - Level 1 timer counts upward (`00:00`, `00:01`, ...) purely for tracking completion time and medal ranking — it never triggers a loss.

3. Animated Exit Goal Gate (`RS.Entities.portal`):
   - Positioned on the right cliff platform (`x: 1185, y: 350`).
   - Draw an ornate glowing temple archway / beacon with swirling particles so the goal is unmistakable from across the screen.

4. Balance & Playability:
   - Every gap and anchor range must be cleanly reachable without pixel-perfect inputs.
   - Include subtle in-world painted signposts/arrows near Gap 1 (`HOLD SPACE / CLICK`) and Gap 3 (`CHAIN SWING!`).

TESTING:
- Play Level 1 from Start Ledge to Exit Gate in a single screen and confirm every jump/swing arc feels natural and forgiving.

DELIVERABLE:
Playable Level 1 (*Canopy Crossing*) single-screen training layout.

---

### Phase 9 – Level 1 Tutorial Prompts, Level Complete & Game Over States

Copy this complete prompt into Antigravity:

PHASE 9: LEVEL 1 TUTORIAL PROMPTS, LEVEL COMPLETE & GAME OVER STATES

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phase 8 is completed. Connect Level 1's Exit Gate and Pitfall outcomes to polished tutorial prompts and Win/Lose overlays.

FILES TO UPDATE:
- `js/hud.js`
- `js/ui.js`
- `index.html`, `style.css`, `game.js`

REQUIREMENTS:

1. Contextual Level 1 Intro & Progressive Tutorial Banner:
   - Brief non-blocking Level Intro banner (`CANOPY CROSSING — Learn to attach, swing, and chain across the canyon gaps without time pressure!`) dismissible via button, `Enter`, or starting movement.
   - Progressive dismissible bottom tutorial tips triggered by player progress (one at a time, never blocking controls):
     - Step 1: `"Walk with A/D or Arrows and jump with W/Up toward the glowing anchor."`
     - Step 2: `"Hold SPACE or Left-Click near a highlighted anchor to attach your rope."`
     - Step 3: `"Use A/D while swinging to build momentum, then release SPACE to launch!"`
     - Step 4: `"Chain two anchors mid-air or reach the glowing Exit Gate on the right!"`

2. Level Complete State (Win Level 1):
   - Touching the Exit Gate freezes hazards/timer, plays completion animation, switches to `LEVEL_COMPLETE`, and unlocks Level 2.
   - Display `#screen-level-complete` with:
     - Medal badge (`GOLD` / `SILVER` / `BRONZE` based on time & gems)
     - Level Name, Score, Time Taken, Gems Collected, Lives Remaining
     - Buttons: **CONTINUE TO LEVEL 2**, **REPLAY LEVEL**, **MAIN MENU**.

3. Game Over State (Lose Level):
   - Losing all 3 lives switches to `GAME_OVER`.
   - Display `#screen-game-over` with failure summary (`"Fell into the Canyon!"`), Score, Gems, and **RETRY LEVEL** / **MAIN MENU** buttons.

TESTING:
- Complete Level 1 and verify Level Complete overlay + Level 2 unlock.
- Deliberately fall 3 times and verify Game Over + Retry restores clean gameplay.

DELIVERABLE:
Complete Level 1 onboarding, Win (`LEVEL_COMPLETE`), and Lose (`GAME_OVER`) loop.

---

### Phase 10 – Collectibles, Arc Gems & Swing Chain Scoring

Copy this complete prompt into Antigravity:

PHASE 10: IMPLEMENT COLLECTIBLES, ARC GEMS & SWING CHAIN SCORING

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–9 are completed. Add rewarding collectibles along swing trajectories and multi-anchor chain scoring.

FILES TO UPDATE:
- `js/entities.js`
- `js/levels.js`
- `js/player.js`, `js/hud.js`, `game.js`

REQUIREMENTS:

1. Collectible Gems (`RS.Entities.gems`):
   - Place 5–6 glowing floating Gems in Level 1 positioned along natural pendulum swing arcs (guiding the player visually along the optimal release angle!).
   - Render faceted rotating/bobbing crystal gems with soft aura glow.
   - Circle collision pickup adds `+50` score, spawns sparkle burst particles, updates HUD `GEMS` counter (`X / N`), and triggers a floating `+50` canvas score popup.

2. Multi-Anchor Swing Chain Bonus:
   - Track `swingChainCount` when attaching to consecutive different anchors without touching ground.
   - On chaining `2+` anchors mid-air, award `+100 × (chain - 1)` bonus points and show a floating `"CHAIN x2! +100"` popup.

3. Clear Bonus Scoring:
   - On reaching the Exit Gate, award remaining lives bonus (`+150` per heart) and Level 2 time-remaining bonus (`+10` per second left).

TESTING:
- Verify gems cannot be collected twice, score popups float and fade cleanly, and Restart resets all gems & score.

DELIVERABLE:
Arc-guiding gem collectibles, swing-chain bonuses, and live floating score feedback.

---

### Phase 11 – Moving Blockers & Hazard System Foundation

Copy this complete prompt into Antigravity:

PHASE 11: CREATE MOVING BLOCKERS & HAZARD SYSTEM FOUNDATION

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–10 are completed. Build the reusable moving blocker & hazard system (`js/obstacles.js`) needed to escalate Level 2.

FILES TO CREATE / UPDATE:
- `js/obstacles.js`
- `js/physics.js`, `js/player.js`, `game.js`

REQUIREMENTS:

1. Moving Blocker System (`RS.Obstacles`):
   - Support deterministic, smooth moving blockers driven by `levelElapsedTime` (so restarting resets blocker phases cleanly):
     - **Track Gate / Crusher (`vertical_oscillator`):** Stone/metal hazard block sliding along a visible vertical rail with hazard stripes and end-cap indicators.
     - **Sky-Saw / Drone (`patrol_circle`):** Rotating spiked gear/drone moving back and forth along a visible dashed track line `(x1, y1) ↔ (x2, y2)`.
     - **Ledge Sweeper (`platform_patrol`):** Grounded hazard sentinel patrolling back and forth across a platform.

2. Fair Hitboxes & Visual Readability:
   - Render visible track rails/guides so players can read blocker paths before committing to a swing.
   - Use slightly forgiving collision insets (`4px` inset) on blockers so near-misses feel awesome rather than cheap.

3. Blocker Hit Response:
   - On collision with a blocker (when `invulnTimer <= 0`):
     - Immediately detach rope if swinging (`isSwinging = false`).
     - Deduct `1` life, apply brief hit-flash + knockback impulse + `1.25s` invulnerability blink (or clean respawn at level spawn if knocked into pit).
     - Trigger impact particle burst and subtle camera shake.
     - If lives reach `0`, trigger `GAME_OVER` (`"Hit by a Moving Blocker!"`).

4. Debug Integration:
   - Show moving blocker hitboxes and movement tracks in `F3` debug mode.

TESTING:
- Verify deterministic blocker movement, accurate `aabbCircleOverlap` / `aabbOverlap` detection, single damage per hit (no multi-frame drain), and clean reset on Restart.

DELIVERABLE:
Reusable, readable moving blocker and hazard engine ready for Level 2.

---

### Phase 12 – Level 2: Clockwork Gorge (Moving Blockers & Tighter Timing)

Copy this complete prompt into Antigravity:

PHASE 12: IMPLEMENT LEVEL 2 — CLOCKWORK GORGE (MOVING BLOCKERS & TIGHTER TIMING)

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–11 are completed. Create Level 2 (*Clockwork Gorge*) to escalate the Rope Swing challenge with moving blockers and tighter timing.

FILES TO UPDATE:
- `js/levels.js`
- `js/world.js` (Level 2 distinct dusk/clockwork canyon color theme)
- `game.js`

REQUIREMENTS:

1. Level 2 Single-Screen Layout (`1280×720`):
   - Distinct atmospheric palette (amber/violet dusk gorge with distant aqueducts/gears).
   - **Start Platform (Left):** `x: 36..170, y: 500`.
   - **Section 1 — Timed Gate Swing:** Anchor 1 over a medium gap, guarded by a **Vertical Gate Blocker** oscillating between the anchor swing arc and the first narrow landing pad (`x: 375..475, y: 470`).
   - **Section 2 — Sweeping Drone Chain:** Two tightly spaced mid-air anchors across a wide central abyss with a **Horizontal/Diagonal Sky-Saw Blocker** patrolling through the center corridor, plus optional high-arc **Gems** rewarding brave high swings.
   - **Section 3 — Patrol Ledge & High Exit Ascent:** Narrow intermediate ledge (`x: 840..955, y: 495`) patrolled by a **Ledge Sweeper Blocker**, followed by a final high anchor launching the player onto the elevated **Exit Gate Cliff** (`x: 1120..1248, y: 360`).

2. Fair Timing Verification:
   - Ensure moving blocker speeds and phase offsets always leave clear, readable open swing windows every ~2–3 seconds.
   - Never overlap a blocker directly onto the player spawn area.

TESTING:
- Play Level 2 end-to-end; verify every blocker track leaves a fair window, high Exit Gate is reachable with good release timing, and Level 1 remains untouched.

DELIVERABLE:
Playable Level 2 (*Clockwork Gorge*) escalating Rope Swing with moving blockers and tighter timing.

---

### Phase 13 – Level 2 Countdown Timer Pressure & Lose State Escalation

Copy this complete prompt into Antigravity:

PHASE 13: IMPLEMENT LEVEL 2 COUNTDOWN TIMER PRESSURE & LOSE STATE ESCALATION

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phase 12 is completed. Add the tighter timing pressure to Level 2 while keeping Level 1 strictly pressure-free.

FILES TO UPDATE:
- `js/constants.js` (`timeLimit` per level: `null` for Level 1, `60` seconds for Level 2)
- `js/hud.js`, `style.css`, `game.js`

REQUIREMENTS:

1. Per-Level Timer Mode:
   - **Level 1 (`timeLimit: null`):** Count-up timer (`00:00+`) — zero time pressure.
   - **Level 2 (`timeLimit: 60`):** Countdown timer (`01:00` → `00:00`) actively ticking during `PLAYING` state.

2. Visual Urgency Feedback in HUD:
   - When Level 2 remaining time `<= 15s`, turn timer pill amber and display `"HURRY!"` subtle warning.
   - When remaining time `<= 5s`, pulse timer red and trigger subtle countdown tick audio cue (once per second).

3. Time-Out Lose State:
   - When Level 2 timer hits `0`, immediately stop gameplay and transition to `GAME_OVER` with clear message: `"Time's Up! Beat the clock across Clockwork Gorge."`
   - Clicking `Retry` resets the full `60s` countdown cleanly.

TESTING:
- Confirm Level 1 counts upward endlessly without losing.
- Confirm Level 2 counts down, shows amber/red warnings at `15s` and `5s`, and triggers `GAME_OVER` at `00:00`.

DELIVERABLE:
Dual timer behavior (pressure-free Level 1 training vs timed pressure Level 2).

---

### Phase 14 – Lives, Respawn Flow & Clean Level Restart

Copy this complete prompt into Antigravity:

PHASE 14: POLISH LIVES, RESPAWN FLOW & CLEAN LEVEL RESTART

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–13 are completed. Harden the life-loss respawn loop and guarantee zero leftover state when restarting.

FILES TO UPDATE:
- `js/player.js`, `js/hud.js`, `js/obstacles.js`, `game.js`

REQUIREMENTS:

1. Safe Respawn on Life Loss (when `lives > 0`):
   - Falling into an abyss or taking a fatal hazard hit deducts `1` life (`lives--`).
   - If `lives > 0`: reset player safely onto the level's starting ledge (or designated checkpoint ledge if added), clear `(vx, vy)`, detach rope, grant `1.5s` invulnerability blink, and show brief `"1 Life Lost — Swing Again!"` toast.
   - Note: In Level 2, the countdown timer continues ticking during respawn (adding real tension without freezing the run), whereas on full `Restart` it resets to `60s`.

2. Guaranteed Clean Restart (`↺` button, `R` key, or `Retry`):
   - Reset `score` for the current run, `lives = 3`, `elapsedTime = 0`, `remainingTime = timeLimit`, `swingChainCount = 0`.
   - Reset all collectibles (`collected = false`), popups, particles, screen shake, and moving blocker phase timers.
   - Clear active input keys (`RS.Input.clear()`) so held keys don't carry across restart.

TESTING:
- Lose 1 life by falling, confirm safe respawn with 2 lives left.
- Press `R` and click HUD `↺` mid-swing and mid-countdown; verify everything resets cleanly with zero ghost rope or stale particles.

DELIVERABLE:
Bulletproof respawn and clean-slate level restart system.

---

### Phase 15 – Level Unlocking, Best Records & Save Persistence

Copy this complete prompt into Antigravity:

PHASE 15: HARDEN LEVEL UNLOCKING, BEST RECORDS & SAVE PERSISTENCE

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–14 are completed. Expand `js/save.js` and `js/ui.js` so level unlocks, best times, best scores, and medals persist reliably.

FILES TO UPDATE:
- `js/save.js`
- `js/ui.js`
- `game.js`

REQUIREMENTS:

1. Hardened `RS.SaveSystem` (`localStorage` key: `rs_g0031_save_v1`):
   - Safe `load()` with `try/catch` recovery if `localStorage` contains malformed JSON or is unavailable.
   - Track per-level records (`completedLevels[id]`, `bestScores[id]`, `bestTimes[id]`, `bestGems[id]`, `bestMedals[id]`) and `highestUnlockedLevel`.
   - Completing Level 1 unlocks Level 2 permanently in save data.

2. Enhanced Level Select Cards (`#level-cards-grid`):
   - Display each level's name, focus summary, lock/unlocked badge, Best Score, Best Time, Gems collected (`best / total`), and earned Medal.
   - Main Menu summary badge shows overall completion (`LEVELS CLEARED: X / 2 · BEST TOTAL SCORE: Y`).

TESTING:
- Clear Level 1, refresh browser, verify Level 2 remains unlocked and best score/time are displayed on the Level Select card.
- Corrupt `localStorage` manually in DevTools and verify graceful fallback to defaults without crashing.

DELIVERABLE:
Persistent progression, level unlocking, and record tracking across browser sessions.

---

### Phase 16 – Procedural Web Audio Music & Sound Effects

Copy this complete prompt into Antigravity:

PHASE 16: IMPLEMENT PROCEDURAL WEB AUDIO MUSIC & SOUND EFFECTS

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–15 are completed. Add zero-asset procedural Web Audio API sound effects and atmospheric background music (`js/audio.js`).

FILES TO UPDATE:
- `js/audio.js`
- `game.js`, `js/player.js`, `js/entities.js`, `js/obstacles.js`, `js/ui.js`

REQUIREMENTS:

1. Web Audio Bus Architecture (`RS.AudioManager`):
   - Lazy `AudioContext` initialization on first user gesture.
   - Separate `musicGain` and `sfxGain` nodes connected to master gain, synced to `SaveSystem` settings.

2. Procedural Sound Effects Suite:
   - `playJump()`: Crisp upward pitch sweep.
   - `playAttach()`: Snappy metallic grapple latch click + taut string ping.
   - `playRelease()`: Filtered airy whoosh scaled subtly by swing release speed.
   - `playGem()`: Bright harmonic chime (pitch ascends on chain pickups).
   - `playChain()`: Crisp dual-tone sparkle chord on multi-anchor chains.
   - `playHit()` / `playFall()`: Low thud / descending whistle.
   - `playTick()`: Subtle countdown tick for Level 2's final `5s`.
   - `playLevelComplete()` / `playVictory()` / `playGameOver()` / `playClick()`.

3. Procedural Level Music Loops:
   - Light rhythmic adventure pulse for Level 1 (*Canopy Crossing*).
   - Faster, tenser clockwork marimba/synth pulse for Level 2 (*Clockwork Gorge*).
   - Automatically pause music when `PAUSED` or `SETTINGS` opens, resume on `PLAYING`, and stop cleanly on `MENU`.

TESTING:
- Verify all SFX fire at the right gameplay moments, no overlapping duplicate music loops occur on Restart, and Mute/Pause silences audio immediately.

DELIVERABLE:
Complete zero-dependency Web Audio SFX and dynamic 2-level music engine.

---

### Phase 17 – Visual Polish, Rope Effects, Particles & Performance

Copy this complete prompt into Antigravity:

PHASE 17: ADD GRAPHICS, ROPE EFFECTS, PARTICLES & PERFORMANCE POLISH

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–16 are completed. Elevate visual feedback, particle effects, and frame-rate smoothness.

FILES TO UPDATE:
- `js/world.js`
- `js/player.js`, `js/entities.js`, `js/obstacles.js`

REQUIREMENTS:

1. Pooled Particle System (`RS.World.particles`, capped at `MAX_PARTICLES = 120`):
   - Landing dust puffs when feet touch a platform.
   - Anchor attach shockwave ring + metallic sparks.
   - Swing speed trail motes when moving fast near the bottom of an arc.
   - Gem collection burst & Exit Gate ambient sparkles.
   - Blocker hit spark burst + subtle damped screen shake (`4px`, `0.2s`).

2. Rope & Environment Polish:
   - Rope visual shifts slightly in color/glow based on tension/speed, with subtle sag when slack right after attach.
   - Subtle drop shadow cast onto platforms directly beneath the player when airborne above a ledge.
   - Distinct Level 1 (sunlit emerald/gold canopy) vs Level 2 (twilight bronze/violet clockwork gorge) background details.

3. Laptop Performance Guardrails:
   - Avoid per-frame gradient or object allocations inside tight loops where reusable objects/pools work.
   - Keep `devicePixelRatio` capped at `2`.

TESTING:
- Confirm steady 60 FPS on desktop/laptop, crisp visual readability of anchors/ropes/blockers against backgrounds, and zero particle array memory growth.

DELIVERABLE:
Polished, responsive visuals and high-FPS particle/rope feedback.

---

### Phase 18 – Pause Menu, Settings Screen & Mobile Touch Controls

Copy this complete prompt into Antigravity:

PHASE 18: IMPLEMENT PAUSE MENU, SETTINGS SCREEN & MOBILE TOUCH CONTROLS

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–17 are completed. Complete the Pause Menu, full Settings modal, and responsive mobile/touch controls.

FILES TO UPDATE:
- `index.html`, `style.css`
- `js/input.js`, `js/ui.js`, `game.js`

REQUIREMENTS:

1. Pause Menu (`#screen-pause`, triggered via `Esc` or HUD `❚❚`):
   - Freezes gameplay physics, blocker motion, and timer completely.
   - Buttons: **RESUME**, **RESTART LEVEL** (with inline Confirm/Cancel box), **SETTINGS**, **LEVEL SELECT**, **MAIN MENU**.

2. Settings Modal (`#screen-settings`):
   - Music Volume slider (`0–100%`) + Music On/Off toggle.
   - SFX Volume slider (`0–100%`) + SFX On/Off toggle.
   - **ENTER / EXIT FULLSCREEN** toggle (using Fullscreen API with graceful fallback).
   - **RESET SAVE DATA** button with two-step confirmation (`ERASE DATA` / `CANCEL`) to clear `localStorage` safely.

3. Responsive Mobile & Touch Support:
   - Touch controls bar visible on coarse-pointer / touch devices during `PLAYING`: Left (`◀`), Right (`▶`), Jump (`▲`), and large ergonomic **SWING** hold/tap button.
   - Portrait orientation prompt (`#rotate-overlay`) nudging mobile users to rotate to landscape for the `1280×720` single-screen layout.

TESTING:
- Verify Pause freezes Level 2 timer & moving blockers identically and resumes seamlessly.
- Verify volume sliders, Reset Save Data confirmation, and touch buttons work without duplicate listeners.

DELIVERABLE:
Complete Pause, Settings, Reset Save, and responsive mobile/touch experience.

---

### Phase 19 – Achievements & Final Victory Ending

Copy this complete prompt into Antigravity:

PHASE 19: ADD ACHIEVEMENTS & FINAL VICTORY ENDING

Continue developing my existing game project **"Rope Swing" (G0031)**.

Phases 1–18 are completed. Reward completing Level 2 with achievements and a celebratory Victory screen.

FILES TO CREATE / UPDATE:
- `js/achievements.js`
- `js/constants.js` (`RS.ACHIEVEMENTS_CATALOG`)
- `js/ui.js`, `index.html`, `style.css`, `game.js`

REQUIREMENTS:

1. Achievements System (`RS.Achievements`, 6 focused achievements):
   - `first_swing`: Complete Level 1: Canopy Crossing.
   - `gorge_conqueror`: Complete Level 2: Clockwork Gorge.
   - `chain_master`: Perform a 2+ anchor mid-air swing chain.
   - `gem_collector`: Collect all gems in either level.
   - `untouchable`: Complete any level without losing a life.
   - `speed_swinger`: Clear Level 2 with at least 20 seconds remaining on the clock.
   - Show unlocked achievement toast notifications during gameplay and add an **ACHIEVEMENTS** modal accessible from Main Menu / Victory.

2. Final Victory Ending (`#screen-victory`):
   - Triggered only when completing **Level 2** (Level 1 continues to use `#screen-level-complete`).
   - Display celebratory title **"VICTORY!"**, subtitle `"You mastered every gap and conquered Rope Swing!"`, combined Level 1 & Level 2 stats (Total Score, Best Times, Gems, Achievements Earned).
   - Buttons: **PLAY AGAIN** (starts Level 1 without erasing saves), **LEVEL SELECT**, **MAIN MENU**.

TESTING:
- Complete Level 2 and verify Victory modal, achievement unlocks, and Play Again preserving saved records.

DELIVERABLE:
Complete achievement tracking and satisfying Level 2 Victory finale.

---

### Phase 20 – Final Testing, Bug Fixes, README & Game Packaging

Copy this complete prompt into Antigravity:

PHASE 20: FINAL TESTING, BUG FIXES, DOCUMENTATION & PACKAGING

Continue developing my existing game project **"Rope Swing" (G0031)**.

This is the final phase. Inspect the entire project, fix any remaining edge-case bugs, verify every requirement of the 12-hour scope, and prepare the shareable package.

FILES TO CREATE / UPDATE:
- `README.md`
- Any targeted fixes in `js/*.js`, `game.js`, `index.html`, `style.css`

REQUIREMENTS:

1. Full 2-Level Playthrough & Requirements Audit:
   - **Core Mechanic:** Attaching a rope to anchor points, swinging with momentum, and releasing across gaps feels smooth and reliable.
   - **Level 1 Focus:** Single-screen training layout teaches rope swinging across gaps **without time pressure**.
   - **Level 2 Focus:** Escalates with moving blockers and tighter countdown timing while swinging across gaps.
   - **2D Implementation:** Single-screen `1280×720` HTML5 Canvas/JS scene with sprite/shape collision and HUD state tracking.
   - **12-Hour Scope Checklist:** Two playable levels, core mechanic loop, score/timer HUD, restart button, and win/lose states all verified.

2. Edge-Case Bug Hunt & Fix:
   - Check for player getting stuck on ledge corners or inside moving blockers.
   - Check for double gem collection or double Exit Gate triggers.
   - Check that pressing `Space` in menus/modals doesn't trigger rope attach.
   - Check that Restart (`↺` / `R`) and Retry reset all transient state without touching permanent save data.
   - Check offline `file://` opening directly in browser (zero CORS/module errors).

3. Create `README.md`:
   - Game Name (`Rope Swing`), Game ID (`G0031`), Genre (`Platformer`), Difficulty (`Medium`), Levels (`2`), How to Play controls, How to Run (`index.html` offline or `python -m http.server`), and Project Files summary.

4. Create Shareable ZIP Package:
   - Package all runtime files (`index.html`, `style.css`, `game.js`, `js/`, `README.md`) into `Rope_Swing_G0031_Final.zip` without modifying or deleting the source project.

FINAL DELIVERABLE:
A thoroughly verified, offline-ready, polished 2-level HTML5 Canvas platformer **Rope Swing (G0031)** ready to play and share.
