(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Entities = {
    anchors: [],
    gems: [],
    portal: null,
    popups: [],
    targetAnchor: null,
    lastReleasedAnchorId: null,
    regrabTimer: 0,
    animTime: 0,

    reset(levelDef) {
      this.anchors = (levelDef.anchors || []).map((a) => ({
        ...a,
        pulse: Math.random() * Math.PI * 2
      }));
      this.gems = (levelDef.gems || []).map((g) => ({
        ...g,
        r: g.r || 14,
        collected: false,
        phase: Math.random() * Math.PI * 2
      }));
      this.portal = levelDef.portal ? { ...levelDef.portal, r: levelDef.portal.r || 34 } : null;
      this.popups = [];
      this.targetAnchor = null;
      this.lastReleasedAnchorId = null;
      this.regrabTimer = 0;
      this.animTime = 0;
    },

    addPopup(x, y, text, color) {
      this.popups.push({
        x,
        y,
        vy: -42,
        text,
        color: color || '#ffd86b',
        life: 0.9,
        maxLife: 0.9
      });
    },

    markReleasedAnchor(anchorId) {
      this.lastReleasedAnchorId = anchorId;
      this.regrabTimer = RS.PHYSICS.regrabCooldown;
    },

    findCandidateAnchor(player) {
      const handX = player.x + player.w * 0.5;
      const handY = player.y + 6;
      let best = null;
      let bestScore = Infinity;

      for (let i = 0; i < this.anchors.length; i++) {
        const a = this.anchors[i];
        if (this.regrabTimer > 0 && a.id === this.lastReleasedAnchorId) {
          continue;
        }
        const d = Math.hypot(handX - a.x, handY - a.y);
        if (d <= a.range) {
          // Prefer anchors slightly ahead of facing direction and closer
          const forwardDir = player.vx !== 0 ? Math.sign(player.vx) : player.facing;
          const aheadBonus = (a.x - handX) * forwardDir > -20 ? -38 : 30;
          const score = d + aheadBonus;
          if (score < bestScore) {
            bestScore = score;
            best = a;
          }
        }
      }

      // Fallback: if only the recently released anchor is in range after cooldown, allow it
      this.targetAnchor = best;
      return best;
    },

    update(dt, player, onGemCollected, onPortalReached) {
      this.animTime += dt;
      if (this.regrabTimer > 0) {
        this.regrabTimer = Math.max(0, this.regrabTimer - dt);
      }

      if (!player.isSwinging) {
        this.findCandidateAnchor(player);
      } else {
        this.targetAnchor = player.activeAnchor;
      }

      // Gems pickup
      const px = player.x + player.w * 0.5;
      const py = player.y + player.h * 0.5;
      const pCircle = { x: px, y: py, r: 22 };

      for (let i = 0; i < this.gems.length; i++) {
        const g = this.gems[i];
        if (g.collected) continue;
        const bobY = g.y + Math.sin(this.animTime * 3.4 + g.phase) * 5;
        if (RS.Physics.circleOverlap(pCircle, { x: g.x, y: bobY, r: g.r })) {
          g.collected = true;
          RS.World.emitBurst(g.x, bobY, '#5ce1e6', 10, 130);
          if (onGemCollected) onGemCollected(g, bobY);
        }
      }

      // Portal goal check
      if (this.portal && RS.Physics.aabbCircleOverlap(player, this.portal)) {
        if (onPortalReached) onPortalReached(this.portal);
      }

      // Popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        pop.y += pop.vy * dt;
        if (pop.life <= 0) {
          this.popups.splice(i, 1);
        }
      }
    },

    render(ctx, player) {
      const handX = player.x + player.w * 0.5;
      const handY = player.y + 6;

      // Render anchors
      for (let i = 0; i < this.anchors.length; i++) {
        const a = this.anchors[i];
        const isTarget = this.targetAnchor && this.targetAnchor.id === a.id;
        const isAttached = player.isSwinging && player.activeAnchor && player.activeAnchor.id === a.id;
        const dist = Math.hypot(handX - a.x, handY - a.y);
        const inRange = dist <= a.range;

        ctx.save();
        // Dashed reach ring when player is near or targeting
        if (inRange || isTarget || isAttached) {
          ctx.strokeStyle = isAttached
            ? 'rgba(92, 225, 230, 0.35)'
            : isTarget
              ? 'rgba(255, 216, 107, 0.36)'
              : 'rgba(255, 255, 255, 0.14)';
          ctx.lineWidth = isTarget ? 2 : 1.3;
          ctx.setLineDash([7, 7]);
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.range, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Aim guide line to targeted anchor when not yet swinging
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

        // Mounting bracket beam
        ctx.strokeStyle = 'rgba(255, 216, 107, 0.25)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(a.x, 0);
        ctx.lineTo(a.x, a.y - 12);
        ctx.stroke();

        // Outer target pulse ring
        if (isTarget || isAttached) {
          const pulseR = 19 + Math.sin(this.animTime * 6) * 3;
          ctx.strokeStyle = isAttached ? '#5ce1e6' : '#ffd86b';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(a.x, a.y, pulseR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Anchor ring body
        ctx.fillStyle = '#142033';
        ctx.strokeStyle = isAttached ? '#5ce1e6' : isTarget ? '#ffd86b' : '#c9a65b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing inner jewel
        ctx.fillStyle = isAttached ? '#5ce1e6' : isTarget ? '#ffe89c' : '#8ab4c9';
        ctx.beginPath();
        ctx.arc(a.x, a.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render gems
      for (let i = 0; i < this.gems.length; i++) {
        const g = this.gems[i];
        if (g.collected) continue;
        const bobY = g.y + Math.sin(this.animTime * 3.4 + g.phase) * 5;
        ctx.save();
        ctx.translate(g.x, bobY);

        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        glow.addColorStop(0, 'rgba(92, 225, 230, 0.55)');
        glow.addColorStop(1, 'rgba(92, 225, 230, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5ce1e6';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 12);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(5, -1);
        ctx.lineTo(0, 2);
        ctx.lineTo(-5, -1);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Render Exit Goal Gate
      if (this.portal) {
        const p = this.portal;
        ctx.save();
        ctx.translate(p.x, p.y);

        const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
        aura.addColorStop(0, 'rgba(255, 216, 107, 0.72)');
        aura.addColorStop(0.5, 'rgba(92, 225, 230, 0.28)');
        aura.addColorStop(1, 'rgba(92, 225, 230, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();

        // Outer rotating gate ring
        ctx.save();
        ctx.rotate(this.animTime * 1.6);
        ctx.strokeStyle = '#ffd86b';
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Inner portal core
        ctx.fillStyle = 'rgba(92, 225, 230, 0.28)';
        ctx.strokeStyle = '#5ce1e6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 0.74, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffd86b';
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GOAL', 0, -p.r - 10);
        ctx.restore();
      }

      // Floating score popups
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      for (let i = 0; i < this.popups.length; i++) {
        const pop = this.popups[i];
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.restore();
    }
  };
})(window);
