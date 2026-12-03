(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Physics = {
    clamp(val, min, max) {
      return Math.max(min, Math.min(max, val));
    },

    dist(x1, y1, x2, y2) {
      return Math.hypot(x2 - x1, y2 - y1);
    },

    aabbOverlap(a, b) {
      return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
      );
    },

    circleOverlap(a, b) {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const rSum = a.r + b.r;
      return dx * dx + dy * dy <= rSum * rSum;
    },

    aabbCircleOverlap(rect, circle) {
      const closestX = this.clamp(circle.x, rect.x, rect.x + rect.w);
      const closestY = this.clamp(circle.y, rect.y, rect.y + rect.h);
      const dx = circle.x - closestX;
      const dy = circle.y - closestY;
      return dx * dx + dy * dy <= circle.r * circle.r;
    },

    sanitizePlayerMotion(player) {
      if (!Number.isFinite(player.x)) player.x = 80;
      if (!Number.isFinite(player.y)) player.y = 400;
      if (!Number.isFinite(player.vx)) player.vx = 0;
      if (!Number.isFinite(player.vy)) player.vy = 0;
    },

    moveAndCollidePlatforms(player, platforms, dt, worldW) {
      const totalDx = player.vx * dt;
      const totalDy = player.vy * dt;
      const maxMove = Math.max(Math.abs(totalDx), Math.abs(totalDy));
      const steps = Math.max(1, Math.ceil(maxMove / RS.PHYSICS.substepDistance));
      const stepDx = totalDx / steps;
      const stepDy = totalDy / steps;

      player.grounded = false;

      for (let s = 0; s < steps; s++) {
        // Horizontal substep
        player.x += stepDx;
        if (player.x < 0) {
          player.x = 0;
          if (player.vx < 0) player.vx = 0;
        } else if (player.x + player.w > worldW) {
          player.x = worldW - player.w;
          if (player.vx > 0) player.vx = 0;
        }

        for (let i = 0; i < platforms.length; i++) {
          const p = platforms[i];
          if (this.aabbOverlap(player, p)) {
            if (stepDx > 0) {
              player.x = p.x - player.w;
              if (player.vx > 0) player.vx = 0;
            } else if (stepDx < 0) {
              player.x = p.x + p.w;
              if (player.vx < 0) player.vx = 0;
            }
          }
        }

        // Vertical substep
        player.y += stepDy;
        if (player.y < 0) {
          player.y = 0;
          if (player.vy < 0) player.vy = 0;
        }

        for (let i = 0; i < platforms.length; i++) {
          const p = platforms[i];
          if (this.aabbOverlap(player, p)) {
            if (stepDy > 0) {
              player.y = p.y - player.h;
              player.vy = 0;
              player.grounded = true;
            } else if (stepDy < 0) {
              player.y = p.y + p.h;
              if (player.vy < 0) player.vy = 0;
            }
          }
        }
      }
    },

    stepPendulumSwing(player, anchor, ropeLength, moveX, platforms, dt, worldW) {
      const handOffsetX = player.w * 0.5;
      const handOffsetY = 6;
      const steps = 2;
      const subDt = dt / steps;

      for (let s = 0; s < steps; s++) {
        player.vy += RS.PHYSICS.gravity * subDt;
        if (moveX !== 0) {
          player.vx += moveX * RS.PHYSICS.swingPumpAccel * subDt;
        }

        // Gentle air damping keeps swing rhythmic and controllable
        const damp = Math.max(0, 1 - RS.PHYSICS.swingDamping * subDt);
        player.vx *= damp;
        player.vy *= damp;

        // Clamp speed
        const spd = Math.hypot(player.vx, player.vy);
        if (spd > RS.PHYSICS.maxSwingSpeed) {
          const scale = RS.PHYSICS.maxSwingSpeed / spd;
          player.vx *= scale;
          player.vy *= scale;
        }

        player.x += player.vx * subDt;
        player.y += player.vy * subDt;

        // Enforce taut rope constraint from anchor to player grapple hand
        const hx = player.x + handOffsetX;
        const hy = player.y + handOffsetY;
        const dx = hx - anchor.x;
        const dy = hy - anchor.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.001 && dist >= ropeLength) {
          const rx = dx / dist;
          const ry = dy / dist;

          // Project back onto rope arc
          const clampedX = anchor.x + rx * ropeLength;
          const clampedY = anchor.y + ry * ropeLength;
          player.x = clampedX - handOffsetX;
          player.y = clampedY - handOffsetY;

          // Strip outward radial velocity while preserving tangential momentum
          const vRad = player.vx * rx + player.vy * ry;
          if (vRad > 0) {
            player.vx -= vRad * rx;
            player.vy -= vRad * ry;
          }
        }

        // Screen horizontal clamp
        if (player.x < 0) {
          player.x = 0;
          if (player.vx < 0) player.vx = 0;
        } else if (player.x + player.w > worldW) {
          player.x = worldW - player.w;
          if (player.vx > 0) player.vx = 0;
        }

        // Prevent clipping inside platforms while swinging
        for (let i = 0; i < platforms.length; i++) {
          const p = platforms[i];
          if (this.aabbOverlap(player, p)) {
            const overlapLeft = (player.x + player.w) - p.x;
            const overlapRight = (p.x + p.w) - player.x;
            const overlapTop = (player.y + player.h) - p.y;
            const overlapBottom = (p.y + p.h) - player.y;
            const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

            if (minOverlap === overlapTop) {
              player.y = p.y - player.h;
              if (player.vy > 0) player.vy = 0;
            } else if (minOverlap === overlapBottom) {
              player.y = p.y + p.h;
              if (player.vy < 0) player.vy = 0;
            } else if (minOverlap === overlapLeft) {
              player.x = p.x - player.w;
              if (player.vx > 0) player.vx = 0;
            } else {
              player.x = p.x + p.w;
              if (player.vx < 0) player.vx = 0;
            }
          }
        }
      }
    }
  };
})(window);
