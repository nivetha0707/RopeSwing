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
    onChainIncrement: null,
    lives: RS.PHYSICS.maxLives,
    invulnTimer: 0,
    visualAngle: 0,
    animTime: 0,
    scarfNodes: [],
    spawnX: 80,
    spawnY: 446,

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
      this.invulnTimer = 0;
      this.visualAngle = 0;
      this.animTime = 0;
      if (!keepLives) this.lives = RS.PHYSICS.maxLives;
      this.scarfNodes = [];
      for (let i = 0; i < 5; i++) {
        this.scarfNodes.push({ x: spawnX + this.w * 0.5, y: spawnY + 14 });
      }
    },

    onLifeLost: null,

    attachToAnchor(anchor) {
      if (!anchor) return false;
      const handX = this.x + this.w * 0.5;
      const handY = this.y + 6;
      this.isSwinging = true;
      this.activeAnchor = anchor;
      this.ropeLength = RS.Physics.clamp(Math.hypot(handX - anchor.x, handY - anchor.y), anchor.minLen || 70, anchor.maxLen || 235);
      this.grounded = false;
      if (this.lastAnchorId && this.lastAnchorId !== anchor.id) {
        this.swingChainCount += 1;
        if (this.onChainIncrement) this.onChainIncrement(this.swingChainCount, anchor);
      } else if (!this.lastAnchorId) {
        this.swingChainCount = 1;
      }
      this.lastAnchorId = anchor.id;
      return true;
    },

    releaseRope(withJumpHop) {
      if (!this.isSwinging) return;
      const released = this.activeAnchor;
      this.isSwinging = false;
      this.activeAnchor = null;
      if (released) RS.Entities.markReleasedAnchor(released.id);
      if (withJumpHop) this.vy = Math.min(this.vy, -420);
      else if (this.vy < 70) this.vy += RS.PHYSICS.releasePopVy;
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


    loseLife(reason) {
      if (this.invulnTimer > 0) return false;
      this.lives = Math.max(0, this.lives - 1);
      if (this.onLifeLost) this.onLifeLost(reason);
      return true;
    },

    update(dt, platforms, worldW) {
      this.animTime += dt;
      const moveX = RS.Input.getMoveX();
      if (moveX !== 0) this.facing = moveX;

      if (!this.isSwinging && (RS.Input.swingJustPressed || (RS.Input.swingHeld && !this.grounded)) && RS.Entities.targetAnchor) {
        this.attachToAnchor(RS.Entities.targetAnchor);
      } else if (this.isSwinging && (RS.Input.swingJustReleased || !RS.Input.swingHeld)) {
        this.releaseRope();
      }

      if (RS.Input.jumpJustPressed) {
        this.jumpBufferTimer = RS.PHYSICS.jumpBufferTime;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      if (moveX !== 0) {
        const accel = this.grounded ? RS.PHYSICS.runAccel : RS.PHYSICS.airAccel;
        this.vx += moveX * accel * dt;
        if (Math.abs(this.vx) > RS.PHYSICS.maxRunSpeed && this.grounded) {
          this.vx = Math.sign(this.vx) * RS.PHYSICS.maxRunSpeed;
        }
      } else if (this.grounded) {
        this.vx *= Math.max(0, 1 - RS.PHYSICS.groundFriction * dt);
        if (Math.abs(this.vx) < 8) this.vx = 0;
      } else {
        this.vx *= Math.max(0, 1 - RS.PHYSICS.airDrag * dt);
      }

      this.coyoteTimer = this.grounded ? RS.PHYSICS.coyoteTime : Math.max(0, this.coyoteTimer - dt);
      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.vy = RS.PHYSICS.jumpVelocity;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
      }
      if (RS.Input.jumpJustReleased && this.vy < -150) {
        this.vy *= RS.PHYSICS.jumpCutMultiplier;
      }

      if (this.isSwinging && this.activeAnchor) {
        RS.Physics.stepPendulumSwing(this, this.activeAnchor, this.ropeLength, moveX, platforms || [], dt, worldW);
      } else {
        this.vy = Math.min(920, this.vy + RS.PHYSICS.gravity * dt);
        RS.Physics.moveAndCollidePlatforms(this, platforms || [], dt, worldW);
        if (this.grounded) {
          this.swingChainCount = 0;
          this.lastAnchorId = null;
        }
      }
      RS.Physics.sanitizePlayerMotion(this);

      if (this.y > RS.PHYSICS.pitFallY) {
        this.loseLife('Fell into the canyon abyss!');
      }

      const leanTarget = this.grounded ? (this.vx / RS.PHYSICS.maxRunSpeed) * 0.08 : (this.vx / 450) * 0.16;
      this.visualAngle += (leanTarget - this.visualAngle) * Math.min(1, dt * 10);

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
          if (d > 7) {
            cur.x = prev.x + (dx / d) * 7;
            cur.y = prev.y + (dy / d) * 7;
          }
        }
      }
    },

    renderRope(ctx) {
      if (!this.isSwinging || !this.activeAnchor) return;
      ctx.save();
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(this.activeAnchor.x, this.activeAnchor.y);
      ctx.lineTo(this.x + this.w * 0.5, this.y + 6);
      ctx.stroke();
      ctx.restore();
    },

    render(ctx) {
      this.renderRope(ctx);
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

      ctx.strokeStyle = '#182238';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 10);
      ctx.lineTo(-4 + runCycle * 8, 21);
      ctx.moveTo(4, 10);
      ctx.lineTo(4 - runCycle * 8, 21);
      ctx.stroke();

      ctx.fillStyle = '#256d85';
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-10, -7, 20, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd86b';
      ctx.fillRect(-9, 6, 18, 3);

      ctx.strokeStyle = '#f4d3a1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(-11 - runCycle * 6, 8);
      ctx.moveTo(8, -2);
      ctx.lineTo(11 + runCycle * 6, 8);
      ctx.stroke();

      ctx.fillStyle = '#f4d3a1';
      ctx.beginPath();
      ctx.arc(0, -13, 8.5, 0, Math.PI * 2);
      ctx.fill();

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
