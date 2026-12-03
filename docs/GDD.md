# Rope Swing (G0031) — Game Design Document

## 1. Overview
- **Game Title:** Rope Swing
- **Game ID:** G0031
- **Genre / Category:** 2D Platformer
- **Difficulty:** Medium
- **Core Mechanic:** Rope Swing (Platformer G0031 Core)
- **Game Description:** Attach a rope to overhead anchor points and swing across hazardous gaps to reach the goal.
- **Gameplay Objective:** Successfully attach a rope to anchor points, build swing momentum, release cleanly across gaps, avoid hazards/moving blockers, and reach the exit goal in each level.
- **2D Implementation:** Single-screen 2D HTML5 Canvas / Vanilla JS scene (`1280 × 720` virtual arena) with sprite/shape collision, pendulum physics, and HUD state tracking.
- **12-Hour Scope:** Two playable single-screen levels, complete core rope-swing loop, score/timer HUD, restart button, pause/settings/help overlays, and clear win/lose states.

---

## 2. Visual & Presentation Direction (Inspired by Flying Carpet)
Rope Swing follows the polished, self-contained browser architecture and presentation quality of **Flying Carpet (`G0437`)**:
- **100% Offline `file://` Playable:** Classic `<script defer>` modules under `window.RS` with zero build step or external CDN dependencies.
- **Rich Atmospheric Canvas Scene:** Layered canyon/jungle-ruin dusk & sky-temple parallax backdrop, animated drifting clouds/motes, glowing anchor rings, taut rope tension line, dynamic character sprite with trailing scarf/cape, and particle feedback.
- **Clean Overlay UI:** Boot splash, animated Main Menu, 2-Level Select, How to Play, Settings (Music/SFX volume, toggles, Fullscreen, Reset Save Data), Pause, Level Complete, Game Over, and Final Victory screen.

---

## 3. Core Mechanic: Rope Swing (Platformer G0031 Core)

### Controls
| Action | Keyboard | Mouse / Touch |
| --- | --- | --- |
| Move Left / Right (Run or Pump Swing) | `A` / `D` or `←` / `→` | On-screen Left / Right buttons |
| Jump (from Ground / Ledge) | `W` or `↑` | On-screen Jump button |
| Attach / Release Rope (Hold or Toggle) | `Space` (or `E`) | Left-Click on Canvas / Touch Swing button |
| Quick Restart Level | `R` | HUD Restart (`↺`) button |
| Pause / Resume | `Esc` | HUD Pause (`❚❚`) button |
| Collision & Physics Debug Overlay | `F3` | — |

### Rope-Swing Loop
1. **Target Acquisition:** Whenever the player is airborne (or within grab range) near an anchor point (`radius <= anchor.range`), the nearest valid anchor highlights with a targeting ring and subtle dashed aim preview.
2. **Attach:** Pressing `Space` (or clicking) attaches a taut rope from the player's grapple hand to the active anchor. Current linear velocity `(vx, vy)` is projected onto the tangent of the rope arc so existing jump/run speed smoothly converts into angular velocity (`omega`).
3. **Pendulum Swing:**
   - Gravity drives pendulum acceleration along the arc (`alpha = -(g / L) * sin(theta)` or tangential projection).
   - Holding `A`/`D` (`←`/`→`) applies gentle angular pumping force so the player can gain height and speed even from a near-vertical hang.
   - Subtle angular damping keeps motion natural and controllable.
4. **Release & Launch:** Releasing `Space` (or pressing Jump/Release) detaches the rope and preserves the player's tangential velocity vector, launching them across the gap toward the next anchor or landing platform.
5. **Chaining Swings:** The player can re-attach mid-air to the next anchor point in range without touching the ground, enabling fluid multi-anchor chains and bonus chain points.

---

## 4. Two-Level Progression (Single-Screen Layouts)

### Level 1 — Canopy Crossing (Training Layout)
- **Focus:** Introduce rope swing in a single-screen training layout where the player learns to attach a rope to anchor points and swing across gaps without time pressure.
- **Time Pressure:** None (count-up timer tracks run time for score/medal only; timer never causes a loss).
- **Layout (`1280 × 720`):**
  - **Left Start Ledge:** Safe platform with clear visual key prompt (`SPACE` / `CLICK` near glowing anchor).
  - **Gap 1 (Single Anchor):** Wide forgiving gap with a large, low-swinging central anchor and wide mid-platform.
  - **Gap 2 (Mid-Air Reach):** Slightly wider gap requiring a short run + jump + attach, with optional bonus coins/gems tracing the ideal swing arc.
  - **Gap 3 (Double-Anchor Chain):** Two sequential anchors over a canyon chasm leading to the final **Exit Goal Gate** on the right cliff.
- **Hazards:** Abyss pitfall below gaps (falling into the pit costs 1 life / triggers respawn or Game Over when lives reach 0).

### Level 2 — Clockwork Gorge (Moving Blockers & Tighter Timing)
- **Focus:** Escalate rope swing by adding moving blockers and tighter timing while the player must attach a rope to anchor points and swing across gaps.
- **Time Pressure:** Active Par/Countdown Timer (e.g., `60s` limit — running out of time triggers Level Failed / Game Over, rewarding clean momentum and timed passes).
- **Layout (`1280 × 720`):**
  - **Tighter Ledges & Anchor Spacing:** Smaller landing pads requiring accurate release arcs.
  - **Moving Blockers:**
    - **Vertical Pendulum/Gate Blocker:** Oscillates up and down between Anchor 1 and Anchor 2, forcing the player to time their swing through the open window.
    - **Horizontal Sweeping Blocker:** Patrols across the mid-gap/high-arc corridor, punishing blind swings.
    - **Platform Patrol Blocker:** Moves back and forth across a narrow stepping ledge, requiring timed landing and immediate re-jump/grapple.
  - **Exit Goal Gate:** Positioned on a raised high cliff requiring a full-momentum release from the final anchor.
- **Hazards:** Contact with a moving blocker deals hazard hit / knocks player off-rope (loses 1 life with brief invulnerability or respawns at start of level), abyss pitfall, and countdown expiration.

---

## 5. HUD, Scoring & Win/Lose States

### Gameplay HUD (Single-Screen Top Bar)
- **Level Badge:** Current level number & title (`LEVEL 1 · CANOPY CROSSING` / `LEVEL 2 · CLOCKWORK GORGE`).
- **Objective Strip:** Short dynamic hint (e.g., `Swing across the gaps to reach the Exit Gate`).
- **Score:** Points from collectibles (`+50` per gem), swing chains (`+100` multi-anchor chain), and level clear time bonus.
- **Timer:** Count-up stopwatch in Level 1 (no time limit); countdown timer with warning pulse below `15s` in Level 2.
- **Lives / Attempts:** 3 Hearts (`♥ ♥ ♥`) per run.
- **Action Buttons:** **Restart (`↺`)** button (immediate clean reset of current level) and **Pause (`❚❚`)** button.

### Win & Lose States
- **Level Complete (Win Level 1):** Triggered upon touching the Exit Gate in Level 1. Shows run time, score, gems collected, medal rank (Gold/Silver/Bronze), and buttons: **Next Level**, **Replay Level**, **Main Menu**.
- **Victory (Win Game / Level 2):** Triggered upon touching the Exit Gate in Level 2. Shows combined score, level stats, and buttons: **Play Again**, **Level Select**, **Main Menu**.
- **Game Over (Lose State):** Triggered when Lives reach `0` (via abyss falls / moving blocker hits) or when Level 2's countdown timer reaches `00:00`. Displays failure reason, run stats, and **Retry Level** / **Main Menu** buttons.
