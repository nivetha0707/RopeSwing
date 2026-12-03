(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Player = {
    x: 80,
    y: 446,
    w: RS.PHYSICS.playerWidth,
    h: RS.PHYSICS.playerHeight,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    isSwinging: false,
    activeAnchor: null,
    ropeLength: 0,
    lastAnchorId: null,
    swingChainCount: 0,
    lives: RS.PHYSICS.maxLives,
    invulnTimer: 0,
    visualAngle: 0,
    animTime: 0,
    scarfNodes: [],
    trailTimer: 0,
    spawnX: 80,
    spawnY: 446,
    onLifeLost: null,
    onChainIncrement: null,

    reset(spawnX, spawnY, keepLives) {
      this.spawnX = spawnX;
      this.spawnY = spawnY;
      this.x = spawnX;
      this.y = spawnY;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.isSwinging = false;
      this.activeAnchor = null;
      this.ropeLength = 0;
      this.lastAnchorId = null;
      this.swingChainCount = 0;
      this.invulnTimer = 0;
      this.visualAngle = 0;
      this.animTime = 0;
      this.trailTimer = 0;
      if (!keepLives) {
        this.lives = RS.PHYSICS.maxLives;
      }
      this.scarfNodes = [];
      for (let i = 0; i < 5; i++) {
        this.scarfNodes.push({ x: spawnX + this.w * 0.5, y: spawnY + 14 });
      }
    },

    respawnAtSpawn() {
      this.x = this.spawnX;
      this.y = this.spawnY;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.grounded = false;
      this.isSwinging = false;
      this.activeAnchor = null;
      this.lastAnchorId = null;
      this.swingChainCount = 0;
      this.invulnTimer = RS.PHYSICS.invulnDuration;
      this.visualAngle = 0;
      for (let i = 0; i < this.scarfNodes.length; i++) {
        this.scarfNodes[i].x = this.x + this.w * 0.5;
        this.scarfNodes[i].y = this.y + 14;
      }
    },

    attachToAnchor(anchor) {
      if (!anchor) return false;
      const handX = this.x + this.w * 0.5;
      const handY = this.y + 6;
      const dist = Math.hypot(handX - anchor.x, handY - anchor.y);

      this.isSwinging = true;
      this.activeAnchor = anchor;
      this.ropeLength = RS.Physics.clamp(dist, anchor.minLen || 70, anchor.maxLen || 235);
      this.grounded = false;

      if (this.lastAnchorId && this.lastAnchorId !== anchor.id) {
        this.swingChainCount += 1;
        if (this.onChainIncrement) {
          this.onChainIncrement(this.swingChainCount, anchor);
        }
      } else if (!this.lastAnchorId) {
        this.swingChainCount = 1;
      }
      this.lastAnchorId = anchor.id;

      RS.World.emitRing(anchor.x, anchor.y, '#5ce1e6', 36);
      RS.World.emitBurst(anchor.x, anchor.y, '#ffd86b', 6, 95);
      if (RS.AudioManager && RS.AudioManager.playAttach) {
        RS.AudioManager.playAttach();
      }
      return true;
    },

    releaseRope(withJumpHop) {
      if (!this.isSwinging) return;
      const released = this.activeAnchor;
      this.isSwinging = false;
      this.activeAnchor = null;
      if (RS.Input) {
        RS.Input.touchSwingLatched = false;
        if (withJumpHop && !RS.Input.keys.has('Space') && !RS.Input.keys.has('KeyE')) {
          RS.Input.swingHeld = false;
        }
      }
      if (released) {
        RS.Entities.markReleasedAnchor(released.id);
      }

      if (withJumpHop) {
        this.vy = Math.min(this.vy, -420);
      } else if (this.vy < 70) {
        this.vy += RS.PHYSICS.releasePopVy;
      }

      if (RS.AudioManager && RS.AudioManager.playRelease) {
        RS.AudioManager.playRelease(Math.hypot(this.vx, this.vy));
      }
    },

    loseLife(reason) {
      if (this.invulnTimer > 0) return false;
      this.lives = Math.max(0, this.lives - 1);
      if (this.isSwinging) {
        this.isSwinging = false;
        this.activeAnchor = null;
      }
      if (RS.Input) {
        RS.Input.touchSwingLatched = false;
        RS.Input.swingHeld = false;
      }
      RS.World.triggerShake(5.5, 0.24);
      RS.World.emitBurst(this.x + this.w * 0.5, this.y + this.h * 0.5, '#ff5d73', 14, 180);

      if (RS.AudioManager && RS.AudioManager.playHit) {
        RS.AudioManager.playHit();
      }

      if (this.onLifeLost) {
        this.onLifeLost(reason);
      }
      return true;
    },

    update(dt, platforms, worldW) {
      this.animTime += dt;
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }

      const moveX = RS.Input.getMoveX();
      if (moveX !== 0) {
        this.facing = moveX;
      }

      if (RS.Input.jumpJustPressed) {
        this.jumpBufferTimer = RS.PHYSICS.jumpBufferTime;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      // Rope attach / release handling
      if (!this.isSwinging) {
        if ((RS.Input.swingJustPressed || RS.Input.swingHeld) && RS.Entities.targetAnchor) {
          // Attach immediately on explicit press, or if holding while airborne near an anchor
          if (RS.Input.swingJustPressed || !this.grounded) {
            this.attachToAnchor(RS.Entities.targetAnchor);
          }
        }
      } else {
        if (RS.Input.swingJustReleased || !RS.Input.swingHeld) {
          this.releaseRope(false);
        } else if (RS.Input.jumpJustPressed) {
          this.jumpBufferTimer = 0;
          this.releaseRope(true);
        }
      }

      if (this.isSwinging && this.activeAnchor) {
        RS.Physics.stepPendulumSwing(this, this.activeAnchor, this.ropeLength, moveX, platforms, dt, worldW);

        // Visual rotation along rope
        const handX = this.x + this.w * 0.5;
        const handY = this.y + 6;
        const ropeAng = Math.atan2(handX - this.activeAnchor.x, handY - this.activeAnchor.y);
        const targetVisual = RS.Physics.clamp(-ropeAng * 0.72, -0.75, 0.75);
        this.visualAngle += (targetVisual - this.visualAngle) * Math.min(1, dt * 12);

        // Speed trail motes when swinging fast
        const speed = Math.hypot(this.vx, this.vy);
        if (speed > 340) {
          this.trailTimer += dt;
          if (this.trailTimer >= 0.045) {
            this.trailTimer = 0;
            RS.World.spawnParticle({
              kind: 'dot',
              x: this.x + this.w * 0.5,
              y: this.y + this.h * 0.6,
              vx: -this.vx * 0.12,
              vy: -this.vy * 0.12,
              r: 2.5,
              life: 0.25,
              color: '#5ce1e6'
            });
          }
        }
      } else {
        const wasGrounded = this.grounded;

        // Horizontal run / air steering
        if (moveX !== 0) {
          const accel = this.grounded ? RS.PHYSICS.runAccel : RS.PHYSICS.airAccel;
          this.vx += moveX * accel * dt;
          if (Math.abs(this.vx) > RS.PHYSICS.maxRunSpeed && this.grounded) {
            this.vx = Math.sign(this.vx) * RS.PHYSICS.maxRunSpeed;
          }
        } else if (this.grounded) {
          const drop = Math.max(0, 1 - RS.PHYSICS.groundFriction * dt);
          this.vx *= drop;
          if (Math.abs(this.vx) < 8) this.vx = 0;
        } else {
          const airDrop = Math.max(0, 1 - RS.PHYSICS.airDrag * dt);
          this.vx *= airDrop;
        }

        // Coyote timer
        if (this.grounded) {
          this.coyoteTimer = RS.PHYSICS.coyoteTime;
        } else {
          this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
        }

        // Jump execution
        if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
          this.vy = RS.PHYSICS.jumpVelocity;
          this.grounded = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          RS.World.emitBurst(this.x + this.w * 0.5, this.y + this.h, '#d6ece6', 5, 65);
          if (RS.AudioManager && RS.AudioManager.playJump) {
            RS.AudioManager.playJump();
          }
        }

        // Variable jump height cut
        if (RS.Input.jumpJustReleased && this.vy < -150) {
          this.vy *= RS.PHYSICS.jumpCutMultiplier;
        }

        // Gravity
        this.vy += RS.PHYSICS.gravity * dt;
        if (this.vy > 920) this.vy = 920;

        RS.Physics.moveAndCollidePlatforms(this, platforms, dt, worldW);

        // Landing cleanup
        if (this.grounded) {
          this.swingChainCount = 0;
          this.lastAnchorId = null;
          if (!wasGrounded) {
            RS.World.emitBurst(this.x + this.w * 0.5, this.y + this.h, '#cfe8df', 6, 75);
          }
        }

        const leanTarget = this.grounded ? (this.vx / RS.PHYSICS.maxRunSpeed) * 0.08 : (this.vx / 450) * 0.16;
        this.visualAngle += (leanTarget - this.visualAngle) * Math.min(1, dt * 10);
      }

      RS.Physics.sanitizePlayerMotion(this);

      // Update trailing scarf
      const anchorX = this.x + this.w * 0.5 - this.facing * 4;
      const anchorY = this.y + 15;
      if (this.scarfNodes.length > 0) {
        this.scarfNodes[0].x = anchorX;
        this.scarfNodes[0].y = anchorY;
        for (let i = 1; i < this.scarfNodes.length; i++) {
          const prev = this.scarfNodes[i - 1];
          const cur = this.scarfNodes[i];
          cur.x -= this.facing * 26 * dt;
          cur.y += (18 + Math.sin(this.animTime * 9 + i) * 18) * dt;
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const d = Math.hypot(dx, dy);
          const segLen = 7;
          if (d > segLen) {
            cur.x = prev.x + (dx / d) * segLen;
            cur.y = prev.y + (dy / d) * segLen;
          }
        }
      }

      // Abyss pitfall check
      if (this.y > RS.PHYSICS.pitFallY) {
        this.loseLife('Fell into the canyon abyss!');
      }
    },

    renderRope(ctx) {
      if (!this.isSwinging || !this.activeAnchor) return;
      const handX = this.x + this.w * 0.5;
      const handY = this.y + 6;
      const speed = Math.hypot(this.vx, this.vy);
      const tautRatio = Math.min(1, speed / 480);

      ctx.save();
      // Rope outer glow under tension
      if (tautRatio > 0.35) {
        ctx.strokeStyle = `rgba(92, 225, 230, ${tautRatio * 0.45})`;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.activeAnchor.x, this.activeAnchor.y);
        ctx.lineTo(handX, handY);
        ctx.stroke();
      }

      // Main braided rope
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.activeAnchor.x, this.activeAnchor.y);
      ctx.lineTo(handX, handY);
      ctx.stroke();

      // Grapple hook clasp at hand
      ctx.fillStyle = '#5ce1e6';
      ctx.beginPath();
      ctx.arc(handX, handY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    render(ctx, platforms) {
      // Blink while invulnerable
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 1) {
        return;
      }

      // Subtle drop shadow directly onto platform below
      if (!this.grounded && platforms) {
        const cx = this.x + this.w * 0.5;
        let closestTop = Infinity;
        for (let i = 0; i < platforms.length; i++) {
          const p = platforms[i];
          if (cx >= p.x && cx <= p.x + p.w && p.y >= this.y + this.h - 4) {
            if (p.y < closestTop) closestTop = p.y;
          }
        }
        if (closestTop < Infinity && closestTop - (this.y + this.h) < 260) {
          const distRatio = 1 - (closestTop - (this.y + this.h)) / 260;
          ctx.save();
          ctx.fillStyle = `rgba(0, 0, 0, ${0.32 * distRatio})`;
          ctx.beginPath();
          ctx.ellipse(cx, closestTop + 2, 14 * distRatio + 5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      this.renderRope(ctx);

      // Trailing scarf
      if (this.scarfNodes.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#ff5d73';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(this.scarfNodes[0].x, this.scarfNodes[0].y);
        for (let i = 1; i < this.scarfNodes.length; i++) {
          ctx.lineTo(this.scarfNodes[i].x, this.scarfNodes[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      const cx = this.x + this.w * 0.5;
      const cy = this.y + this.h * 0.5;
      const runCycle = this.grounded && Math.abs(this.vx) > 25 ? Math.sin(this.animTime * 16) : 0;
      const idleBob = this.grounded && Math.abs(this.vx) <= 25 ? Math.sin(this.animTime * 4) * 1.2 : 0;

      ctx.save();
      ctx.translate(cx, cy + idleBob);
      ctx.rotate(this.visualAngle);

      // Legs
      ctx.strokeStyle = '#182238';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 10);
      ctx.lineTo(-4 + runCycle * 8, 21);
      ctx.moveTo(4, 10);
      ctx.lineTo(4 - runCycle * 8, 21);
      ctx.stroke();

      // Torso jacket
      ctx.fillStyle = '#256d85';
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-10, -7, 20, 20, 6);
      ctx.fill();
      ctx.stroke();

      // Belt & buckle
      ctx.fillStyle = '#ffd86b';
      ctx.fillRect(-9, 6, 18, 3);

      // Arms (raised when swinging!)
      ctx.strokeStyle = '#f4d3a1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (this.isSwinging) {
        ctx.moveTo(-3, -4);
        ctx.lineTo(0, -18);
        ctx.moveTo(5, -4);
        ctx.lineTo(0, -18);
      } else {
        ctx.moveTo(-8, -2);
        ctx.lineTo(-11 - runCycle * 6, 8);
        ctx.moveTo(8, -2);
        ctx.lineTo(11 + runCycle * 6, 8);
      }
      ctx.stroke();

      // Head
      ctx.fillStyle = '#f4d3a1';
      ctx.beginPath();
      ctx.arc(0, -13, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Explorer goggles / headband
      ctx.fillStyle = '#1b263b';
      ctx.fillRect(-9, -20, 18, 5);
      ctx.fillStyle = '#5ce1e6';
      ctx.beginPath();
      ctx.arc(this.facing * 4, -14, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  };
})(window);
