(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});
  const MAX_PARTICLES = 120;

  RS.World = {
    viewWidth: RS.GAME_INFO.virtualWidth,
    viewHeight: RS.GAME_INFO.virtualHeight,
    theme: 'canopy',
    time: 0,
    shakeTime: 0,
    shakeDuration: 0,
    shakeIntensity: 0,
    clouds: [],
    motes: [],
    particles: [],

    init(w, h) {
      this.viewWidth = w || RS.GAME_INFO.virtualWidth;
      this.viewHeight = h || RS.GAME_INFO.virtualHeight;
      this.clouds = [];
      this.motes = [];
      this.particles = [];

      for (let i = 0; i < 6; i++) {
        this.clouds.push({
          x: i * 240 + (i % 2) * 45,
          y: 85 + (i % 3) * 58,
          w: 130 + (i % 3) * 35,
          h: 34 + (i % 2) * 10,
          speed: 9 + (i % 3) * 5,
          alpha: 0.14 + (i % 2) * 0.06
        });
      }

      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: ((i * 197) % this.viewWidth),
          y: ((i * 131) % this.viewHeight),
          r: 1.3 + (i % 3) * 0.7,
          vx: 8 + (i % 4) * 4,
          vy: -6 - (i % 3) * 3,
          phase: i * 0.7
        });
      }
    },

    triggerShake(intensity, duration) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity || 4);
      this.shakeDuration = Math.max(this.shakeDuration, duration || 0.22);
      this.shakeTime = this.shakeDuration;
    },

    spawnParticle(opts) {
      let slot = null;
      for (let i = 0; i < this.particles.length; i++) {
        if (!this.particles[i].active) {
          slot = this.particles[i];
          break;
        }
      }
      if (!slot) {
        if (this.particles.length < MAX_PARTICLES) {
          slot = {};
          this.particles.push(slot);
        } else {
          slot = this.particles[0];
        }
      }

      slot.active = true;
      slot.kind = opts.kind || 'dot';
      slot.x = opts.x || 0;
      slot.y = opts.y || 0;
      slot.vx = opts.vx || 0;
      slot.vy = opts.vy || 0;
      slot.r = opts.r || 3;
      slot.maxR = opts.maxR || 34;
      slot.life = opts.life || 0.45;
      slot.maxLife = slot.life;
      slot.color = opts.color || '#ffd86b';
      slot.gravity = opts.gravity || 0;
    },

    emitBurst(x, y, color, count, speed) {
      const n = count || 10;
      const spd = speed || 140;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
        const mag = spd * (0.45 + Math.random() * 0.65);
        this.spawnParticle({
          kind: 'dot',
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - 25,
          r: 2.2 + Math.random() * 2.4,
          life: 0.35 + Math.random() * 0.25,
          color,
          gravity: 260
        });
      }
    },

    emitRing(x, y, color, maxR) {
      this.spawnParticle({
        kind: 'ring',
        x,
        y,
        r: 6,
        maxR: maxR || 38,
        life: 0.32,
        color
      });
    },

    clearParticles() {
      for (let i = 0; i < this.particles.length; i++) {
        this.particles[i].active = false;
      }
      this.shakeTime = 0;
    },

    update(dt) {
      this.time += dt;

      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }

      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        c.x += c.speed * dt;
        if (c.x - c.w > this.viewWidth + 40) {
          c.x = -c.w - 40;
        }
      }

      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x > this.viewWidth + 10) m.x = -10;
        if (m.y < -10) m.y = this.viewHeight + 10;
      }

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    },

    getShakeOffset() {
      if (this.shakeTime <= 0 || this.shakeDuration <= 0) return { x: 0, y: 0 };
      const ratio = this.shakeTime / this.shakeDuration;
      const mag = this.shakeIntensity * ratio;
      return {
        x: (Math.random() * 2 - 1) * mag,
        y: (Math.random() * 2 - 1) * mag
      };
    },

    renderBackground(ctx) {
      const w = this.viewWidth;
      const h = this.viewHeight;
      const isClockwork = this.theme === 'clockwork';

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (isClockwork) {
        sky.addColorStop(0, '#181432');
        sky.addColorStop(0.45, '#3b2452');
        sky.addColorStop(0.82, '#8b434b');
        sky.addColorStop(1, '#1a1126');
      } else {
        sky.addColorStop(0, '#0f2842');
        sky.addColorStop(0.48, '#1e5468');
        sky.addColorStop(0.82, '#4f8c7b');
        sky.addColorStop(1, '#10242c');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sun / Moon glow
      ctx.save();
      const sunX = isClockwork ? 980 : 280;
      const sunY = isClockwork ? 185 : 155;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 190);
      if (isClockwork) {
        sunGlow.addColorStop(0, 'rgba(255, 190, 110, 0.55)');
        sunGlow.addColorStop(0.4, 'rgba(255, 115, 90, 0.22)');
        sunGlow.addColorStop(1, 'rgba(255, 115, 90, 0)');
      } else {
        sunGlow.addColorStop(0, 'rgba(255, 244, 175, 0.65)');
        sunGlow.addColorStop(0.4, 'rgba(130, 235, 210, 0.18)');
        sunGlow.addColorStop(1, 'rgba(130, 235, 210, 0)');
      }
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant background arches / clockwork silhouettes or canopy ridges
      ctx.save();
      ctx.fillStyle = isClockwork ? 'rgba(30, 18, 45, 0.55)' : 'rgba(16, 46, 56, 0.5)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, 440);
      ctx.lineTo(180, 355);
      ctx.lineTo(350, 420);
      ctx.lineTo(540, 315);
      ctx.lineTo(740, 415);
      ctx.lineTo(950, 330);
      ctx.lineTo(1140, 395);
      ctx.lineTo(w, 345);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      if (isClockwork) {
        // Subtle giant distant gears in Clockwork Gorge
        this.drawDistantGear(ctx, 260, 360, 92, 12, this.time * 0.18);
        this.drawDistantGear(ctx, 975, 315, 118, 14, -this.time * 0.14);
      } else {
        // Subtle distant jungle canopy pillars
        ctx.fillStyle = 'rgba(14, 38, 44, 0.42)';
        const pillars = [120, 460, 790, 1080];
        for (let i = 0; i < pillars.length; i++) {
          ctx.fillRect(pillars[i], 280, 36, h - 280);
        }
      }
      ctx.restore();

      // Drifting clouds
      ctx.save();
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        ctx.fillStyle = isClockwork
          ? `rgba(255, 195, 165, ${c.alpha})`
          : `rgba(220, 250, 245, ${c.alpha})`;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - c.w * 0.25, c.y + 6, c.w * 0.32, c.h * 0.4, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.w * 0.28, c.y + 7, c.w * 0.3, c.h * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Ambient motes
      ctx.save();
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        const pulse = 0.35 + 0.35 * Math.sin(this.time * 2.2 + m.phase);
        ctx.fillStyle = isClockwork
          ? `rgba(255, 198, 120, ${pulse})`
          : `rgba(175, 255, 225, ${pulse})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Deep canyon abyss fog at bottom
      const abyss = ctx.createLinearGradient(0, h - 125, 0, h);
      abyss.addColorStop(0, 'rgba(8, 12, 22, 0)');
      abyss.addColorStop(1, 'rgba(8, 10, 18, 0.9)');
      ctx.fillStyle = abyss;
      ctx.fillRect(0, h - 125, w, 125);
    },

    drawDistantGear(ctx, cx, cy, radius, teeth, angle) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.strokeStyle = 'rgba(255, 175, 115, 0.12)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 175, 115, 0.08)';
      for (let i = 0; i < teeth; i++) {
        const a = (Math.PI * 2 * i) / teeth;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(-7, -radius, 14, 22);
        ctx.restore();
      }
      ctx.restore();
    },

    renderMenuShowcase(ctx, isPortrait) {
      // Left-side (landscape) or top-centered (portrait) live pendulum rope-swing showcase
      const ax = isPortrait ? 640 : 345;
      const ay = isPortrait ? -420 : 165;
      const len = isPortrait ? 245 : 195;
      const swingAng = Math.sin(this.time * 2.05) * 0.72;
      const px = ax + Math.sin(swingAng) * len;
      const py = ay + Math.cos(swingAng) * len;

      ctx.save();

      if (!isPortrait) {
        // Flanking showcase canyon ledges on left side of landscape
        const drawShowcaseLedge = (x, y, w, h) => {
          ctx.fillStyle = '#3a2a20';
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, [8, 8, 0, 0]);
          ctx.fill();
          ctx.fillStyle = '#38b36d';
          ctx.beginPath();
          ctx.roundRect(x, y, w, 12, [8, 8, 2, 2]);
          ctx.fill();
        };
        drawShowcaseLedge(85, 485, 130, 235);
        drawShowcaseLedge(470, 455, 145, 265);
      }

      // Anchor beam & range arc
      ctx.strokeStyle = 'rgba(244, 182, 67, 0.32)';
      ctx.lineWidth = isPortrait ? 4.5 : 3;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 700);
      ctx.lineTo(ax, ay - 12);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 211, 153, 0.28)';
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = isPortrait ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.arc(ax, ay, len + 25, 0.22 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);

      // Rope
      ctx.strokeStyle = '#f4b643';
      ctx.lineWidth = isPortrait ? 5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Anchor ring
      ctx.fillStyle = '#10221c';
      ctx.strokeStyle = '#38d399';
      ctx.lineWidth = isPortrait ? 5 : 3.5;
      ctx.beginPath();
      ctx.arc(ax, ay, isPortrait ? 18 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f4b643';
      ctx.beginPath();
      ctx.arc(ax, ay, isPortrait ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Swinging explorer with trailing scarf
      ctx.translate(px, py);
      if (isPortrait) ctx.scale(1.45, 1.45);
      ctx.rotate(-swingAng * 0.85);

      // Scarf trail
      const dir = Math.cos(this.time * 2.05) >= 0 ? -1 : 1;
      ctx.strokeStyle = '#ff5c6c';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(dir * 16, 10 + Math.sin(this.time * 7) * 5, dir * 28, 18);
      ctx.stroke();

      // Explorer body
      ctx.fillStyle = '#1f5e53';
      ctx.strokeStyle = '#f4b643';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-10, 0, 20, 22, 6);
      ctx.fill();
      ctx.stroke();

      // Head & goggles
      ctx.fillStyle = '#f4d3a1';
      ctx.beginPath();
      ctx.arc(0, -7, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38d399';
      ctx.fillRect(-7, -11, 14, 4);

      ctx.restore();
    },

    renderParticles(ctx) {
      ctx.save();
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        const t = 1 - p.life / p.maxLife;
        const alpha = Math.max(0, 1 - t);
        if (p.kind === 'ring') {
          const rad = p.r + (p.maxR - p.r) * t;
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha * 0.85;
          ctx.lineWidth = 2.5 * (1 - t * 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  };
})(window);
