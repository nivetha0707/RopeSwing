(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Obstacles = {
    platforms: [],
    blockers: [],
    signposts: [],
    animTime: 0,

    reset(levelDef) {
      this.platforms = (levelDef.platforms || []).map((p) => ({ ...p }));
      this.signposts = (levelDef.signposts || []).map((s) => ({ ...s }));
      this.blockers = (levelDef.blockers || []).map((b) => ({
        ...b,
        curX: b.x || b.x1 || 0,
        curY: b.y || b.y1 || 0,
        spin: 0
      }));
      this.animTime = 0;
      this.updatePositions(0);
    },

    updatePositions(t) {
      for (let i = 0; i < this.blockers.length; i++) {
        const b = this.blockers[i];
        const wave = 0.5 - 0.5 * Math.cos(t * b.speed + (b.phase || 0));

        if (b.type === 'vertical_oscillator') {
          b.curX = b.x;
          b.curY = b.minY + (b.maxY - b.minY) * wave;
        } else if (b.type === 'patrol_circle') {
          b.curX = b.x1 + (b.x2 - b.x1) * wave;
          b.curY = b.y1 + (b.y2 - b.y1) * wave;
          b.spin = t * 5.2;
        } else if (b.type === 'platform_patrol') {
          b.curX = b.x1 + (b.x2 - b.x1) * wave;
          b.curY = b.y;
          b.spin = (b.x2 - b.x1) * Math.sin(t * b.speed + (b.phase || 0)) * 0.1;
        }
      }
    },

    update(dt, player) {
      this.animTime += dt;
      this.updatePositions(this.animTime);

      if (player.invulnTimer > 0) return;

      for (let i = 0; i < this.blockers.length; i++) {
        const b = this.blockers[i];
        if (b.type === 'vertical_oscillator') {
          const inset = 4;
          const hitRect = {
            x: b.curX + inset,
            y: b.curY + inset,
            w: Math.max(8, b.w - inset * 2),
            h: Math.max(8, b.h - inset * 2)
          };
          if (RS.Physics.aabbOverlap(player, hitRect)) {
            player.loseLife('Struck by a moving gate blocker!');
            return;
          }
        } else {
          const hitCircle = {
            x: b.curX,
            y: b.curY,
            r: Math.max(6, (b.radius || 18) - 4)
          };
          if (RS.Physics.aabbCircleOverlap(player, hitCircle)) {
            player.loseLife('Hit by a moving blocker!');
            return;
          }
        }
      }
    },

    render(ctx, theme) {
      const isClockwork = theme === 'clockwork';

      // Render platforms
      for (let i = 0; i < this.platforms.length; i++) {
        const p = this.platforms[i];
        ctx.save();

        // Main cliff body
        const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
        if (isClockwork) {
          grad.addColorStop(0, '#4a3556');
          grad.addColorStop(0.25, '#33243f');
          grad.addColorStop(1, '#181022');
        } else {
          grad.addColorStop(0, '#5a4332');
          grad.addColorStop(0.25, '#3d2c22');
          grad.addColorStop(1, '#1a1410');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, [8, 8, 0, 0]);
        ctx.fill();

        // Top ledge cap (lush moss vs bronze plate)
        ctx.fillStyle = isClockwork ? '#c47b47' : '#4fa866';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 12, [8, 8, 2, 2]);
        ctx.fill();

        // Highlight rim
        ctx.fillStyle = isClockwork ? 'rgba(255, 216, 140, 0.35)' : 'rgba(195, 255, 195, 0.35)';
        ctx.fillRect(p.x + 6, p.y + 2, Math.max(0, p.w - 12), 2);

        // Masonry / stone detail lines
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x + 8, p.y + 28);
        ctx.lineTo(p.x + p.w - 8, p.y + 28);
        ctx.stroke();

        ctx.restore();
      }

      // Render in-world training signposts (Level 1)
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      for (let i = 0; i < this.signposts.length; i++) {
        const s = this.signposts[i];
        const tw = ctx.measureText(s.text).width + 20;
        ctx.fillStyle = 'rgba(13, 24, 38, 0.72)';
        ctx.strokeStyle = 'rgba(255, 216, 107, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(s.x - tw * 0.5, s.y - 14, tw, 24, 999);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffd86b';
        ctx.fillText(s.text, s.x, s.y + 2);
      }
      ctx.restore();

      // Render moving blockers & visible guide tracks
      for (let i = 0; i < this.blockers.length; i++) {
        const b = this.blockers[i];
        ctx.save();

        if (b.type === 'vertical_oscillator') {
          const railX = b.curX + b.w * 0.5;
          // Guide rail
          ctx.strokeStyle = 'rgba(255, 170, 59, 0.32)';
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(railX, b.minY);
          ctx.lineTo(railX, b.maxY + b.h);
          ctx.stroke();
          ctx.setLineDash([]);

          // Rail end caps
          ctx.fillStyle = '#ffd86b';
          ctx.beginPath();
          ctx.arc(railX, b.minY, 4, 0, Math.PI * 2);
          ctx.arc(railX, b.maxY + b.h, 4, 0, Math.PI * 2);
          ctx.fill();

          // Blocker body
          ctx.fillStyle = '#2d1c32';
          ctx.strokeStyle = '#ff5d73';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(b.curX, b.curY, b.w, b.h, 6);
          ctx.fill();
          ctx.stroke();

          // Warning hazard stripes
          ctx.fillStyle = 'rgba(255, 93, 115, 0.45)';
          for (let sy = b.curY + 8; sy < b.curY + b.h - 10; sy += 16) {
            ctx.fillRect(b.curX + 5, sy, b.w - 10, 6);
          }
        } else {
          // Track line
          ctx.strokeStyle = 'rgba(255, 93, 115, 0.34)';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([7, 7]);
          ctx.beginPath();
          ctx.moveTo(b.x1, b.type === 'patrol_circle' ? b.y1 : b.y);
          ctx.lineTo(b.x2, b.type === 'patrol_circle' ? b.y2 : b.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Rotating saw/drone blocker
          ctx.translate(b.curX, b.curY);
          ctx.rotate(b.spin || 0);

          const r = b.radius || 18;
          ctx.fillStyle = '#ff5d73';
          const spikes = 8;
          ctx.beginPath();
          for (let k = 0; k < spikes * 2; k++) {
            const ang = (Math.PI * k) / spikes;
            const rad = k % 2 === 0 ? r + 4 : r - 4;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#23152a';
          ctx.strokeStyle = '#ffd86b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ff5d73';
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }
  };
})(window);
