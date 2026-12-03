(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.World = {
    viewWidth: RS.GAME_INFO.virtualWidth,
    viewHeight: RS.GAME_INFO.virtualHeight,
    theme: 'canopy',
    time: 0,
    clouds: [],
    motes: [],

    init(w, h) {
      this.viewWidth = w || RS.GAME_INFO.virtualWidth;
      this.viewHeight = h || RS.GAME_INFO.virtualHeight;
      this.clouds = [];
      this.motes = [];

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

    update(dt) {
      this.time += dt;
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
    },

    renderBackground(ctx) {
      const w = this.viewWidth;
      const h = this.viewHeight;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0f2842');
      sky.addColorStop(0.48, '#1e5468');
      sky.addColorStop(0.82, '#4f8c7b');
      sky.addColorStop(1, '#10242c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      const sunGlow = ctx.createRadialGradient(280, 155, 12, 280, 155, 190);
      sunGlow.addColorStop(0, 'rgba(255, 244, 175, 0.65)');
      sunGlow.addColorStop(0.4, 'rgba(130, 235, 210, 0.18)');
      sunGlow.addColorStop(1, 'rgba(130, 235, 210, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(280, 155, 190, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(16, 46, 56, 0.5)';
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
      ctx.restore();

      ctx.save();
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        ctx.fillStyle = `rgba(220, 250, 245, ${c.alpha})`;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - c.w * 0.25, c.y + 6, c.w * 0.32, c.h * 0.4, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.w * 0.28, c.y + 7, c.w * 0.3, c.h * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        const pulse = 0.35 + 0.35 * Math.sin(this.time * 2.2 + m.phase);
        ctx.fillStyle = `rgba(175, 255, 225, ${pulse})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };
})(window);
