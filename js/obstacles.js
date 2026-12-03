(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Obstacles = {
    platforms: [],
    blockers: [],
    signposts: [],

    reset(levelDef) {
      this.platforms = (levelDef.platforms || []).map((p) => ({ ...p }));
      this.signposts = (levelDef.signposts || []).map((s) => ({ ...s }));
      this.blockers = [];
    },

    update() {},

    render(ctx) {
      for (let i = 0; i < this.platforms.length; i++) {
        const p = this.platforms[i];
        ctx.save();
        const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
        grad.addColorStop(0, '#5a4332');
        grad.addColorStop(0.25, '#3d2c22');
        grad.addColorStop(1, '#1a1410');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, [8, 8, 0, 0]);
        ctx.fill();

        ctx.fillStyle = '#4fa866';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 12, [8, 8, 2, 2]);
        ctx.fill();
        ctx.restore();
      }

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
    }
  };
})(window);
