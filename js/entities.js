(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Entities = {
    anchors: [],
    targetAnchor: null,
    lastReleasedAnchorId: null,
    regrabTimer: 0,
    animTime: 0,

    markReleasedAnchor(anchorId) {
      this.lastReleasedAnchorId = anchorId;
      this.regrabTimer = RS.PHYSICS.regrabCooldown;
    },

    reset(levelDef) {
      this.anchors = (levelDef.anchors || []).map((a) => ({ ...a }));
      this.targetAnchor = null;
      this.animTime = 0;
    },

    findCandidateAnchor(player) {
      const handX = player.x + player.w * 0.5;
      const handY = player.y + 6;
      let best = null;
      let bestScore = Infinity;
      for (let i = 0; i < this.anchors.length; i++) {
        const a = this.anchors[i];
        const d = Math.hypot(handX - a.x, handY - a.y);
        if (this.regrabTimer > 0 && a.id === this.lastReleasedAnchorId) continue;
        if (d <= a.range && d < bestScore) {
          bestScore = d;
          best = a;
        }
      }
      this.targetAnchor = best;
      return best;
    },

    update(dt, player) {
      this.animTime += dt;
      if (this.regrabTimer > 0) this.regrabTimer = Math.max(0, this.regrabTimer - dt);
      this.targetAnchor = player.isSwinging ? player.activeAnchor : this.findCandidateAnchor(player);
    },

    render(ctx, player) {
      const handX = player.x + player.w * 0.5;
      const handY = player.y + 6;
      for (let i = 0; i < this.anchors.length; i++) {
        const a = this.anchors[i];
        const isTarget = this.targetAnchor && this.targetAnchor.id === a.id;
        const isAttached = player.isSwinging && player.activeAnchor && player.activeAnchor.id === a.id;
        const inRange = Math.hypot(handX - a.x, handY - a.y) <= a.range;

        ctx.save();
        if (inRange || isTarget || isAttached) {
          ctx.strokeStyle = isAttached ? 'rgba(92, 225, 230, 0.35)' : 'rgba(255, 216, 107, 0.32)';
          ctx.lineWidth = isTarget ? 2 : 1.3;
          ctx.setLineDash([7, 7]);
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.range, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (isTarget && !player.isSwinging) {
          ctx.strokeStyle = 'rgba(255, 216, 107, 0.42)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          ctx.moveTo(handX, handY);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = '#142033';
        ctx.strokeStyle = isAttached ? '#5ce1e6' : isTarget ? '#ffd86b' : '#c9a65b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  };
})(window);
