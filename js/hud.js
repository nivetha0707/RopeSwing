(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.HUD = {
    elHud: null,
    elLevelNumber: null,
    elLevelName: null,
    elObjective: null,
    elScore: null,
    elGems: null,
    elTimerWrap: null,
    elTimerLabel: null,
    elTimer: null,
    elChainDivider: null,
    elChainWrap: null,
    elChain: null,
    elLives: null,
    elNotice: null,
    noticeQueue: [],
    noticeTimer: 0,
    displayedScore: 0,

    init() {
      this.elHud = document.getElementById('hud');
      this.elLevelNumber = document.getElementById('hud-level-number');
      this.elLevelName = document.getElementById('hud-level-name');
      this.elObjective = document.getElementById('hud-objective-text');
      this.elScore = document.getElementById('hud-score');
      this.elGems = document.getElementById('hud-gems');
      this.elTimerWrap = document.getElementById('hud-timer-wrap');
      this.elTimerLabel = document.getElementById('hud-timer-label');
      this.elTimer = document.getElementById('hud-timer');
      this.elChainDivider = document.getElementById('hud-chain-divider');
      this.elChainWrap = document.getElementById('hud-chain-wrap');
      this.elChain = document.getElementById('hud-chain');
      this.elLives = document.getElementById('hud-lives');
      this.elNotice = document.getElementById('hud-notice');
    },

    resetRun(levelInfo, levelDef) {
      this.noticeQueue = [];
      this.noticeTimer = 0;
      this.displayedScore = 0;
      if (this.elNotice) {
        this.elNotice.classList.add('hidden');
        this.elNotice.textContent = '';
      }
      if (this.elLevelNumber && levelInfo) this.elLevelNumber.textContent = 'LEVEL ' + levelInfo.id;
      if (this.elLevelName && levelInfo) this.elLevelName.textContent = levelInfo.name.toUpperCase();
      if (this.elObjective && levelDef) this.elObjective.textContent = levelDef.objective;
      if (this.elTimerLabel) this.elTimerLabel.textContent = levelDef && levelDef.timeLimit ? 'LIMIT' : 'TIME';
    },

    setVisible(visible) {
      if (!this.elHud) return;
      this.elHud.classList.toggle('hidden', !visible);
      this.elHud.setAttribute('aria-hidden', visible ? 'false' : 'true');
    },

    formatTime(seconds) {
      const s = Math.max(0, Math.ceil(seconds));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    },

    formatCountUp(seconds) {
      const s = Math.max(0, Math.floor(seconds));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    },

    showIntro(title, desc) {
      if (!this.elIntroBanner) return;
      if (this.elIntroTitle) this.elIntroTitle.textContent = title.toUpperCase();
      if (this.elIntroDesc) this.elIntroDesc.textContent = desc;
      this.elIntroBanner.classList.remove('hidden');
    },

    hideIntro() {
      if (this.elIntroBanner) this.elIntroBanner.classList.add('hidden');
    },

    showTutorial(text) {
      if (!this.elTutorialBanner || !this.elTutorialText || !text) return;
      this.elTutorialText.textContent = text;
      this.elTutorialBanner.classList.remove('hidden');
      this.tutorialFadeTimer = 5.5;
    },

    hideTutorial() {
      if (this.elTutorialBanner) this.elTutorialBanner.classList.add('hidden');
      this.tutorialFadeTimer = 0;
    },


    showNotice(text, duration) {
      if (!text) return;
      this.noticeQueue.push({ text, duration: duration || 2.1 });
      if (this.noticeTimer <= 0) this.advanceNotice();
    },

    advanceNotice() {
      if (!this.elNotice) return;
      if (this.noticeQueue.length === 0) {
        this.elNotice.classList.add('hidden');
        this.noticeTimer = 0;
        return;
      }
      const next = this.noticeQueue.shift();
      this.elNotice.textContent = next.text;
      this.elNotice.classList.remove('hidden');
      this.noticeTimer = next.duration;
    },

    update(dt, game, player) {
      this.displayedScore = game.score || 0;
      if (this.elScore) this.elScore.textContent = String(this.displayedScore);
      if (this.elTimer) {
        if (game.currentLevelData && game.currentLevelData.timeLimit) {
          this.elTimer.textContent = this.formatTime(game.remainingTime);
          if (this.elTimerWrap) {
            this.elTimerWrap.classList.toggle('timer-danger', game.remainingTime <= 5);
            this.elTimerWrap.classList.toggle(
              'timer-warn',
              game.remainingTime > 5 && game.remainingTime <= 15
            );
          }
        } else {
          this.elTimer.textContent = this.formatCountUp(game.elapsedTime);
          if (this.elTimerWrap) {
            this.elTimerWrap.classList.remove('timer-warn', 'timer-danger');
          }
        }
      }


      if (this.elLives) {
        let html = '';
        for (let i = 0; i < RS.PHYSICS.maxLives; i++) {
          html += `<span class="heart-icon ${i < player.lives ? 'alive' : 'lost'}" aria-hidden="true">♥</span>`;
        }
        this.elLives.innerHTML = html;
      }
      if (this.noticeTimer > 0) {
        this.noticeTimer -= dt;
        if (this.noticeTimer <= 0) this.advanceNotice();
      }
    },

    renderDebug(ctx, game, player) {
      if (!RS.Input.debugMode) return;
      ctx.save();

      // Platforms AABB
      ctx.strokeStyle = 'rgba(92, 225, 230, 0.75)';
      ctx.lineWidth = 1.5;
      const plats = RS.Obstacles.platforms;
      for (let i = 0; i < plats.length; i++) {
        ctx.strokeRect(plats[i].x, plats[i].y, plats[i].w, plats[i].h);
      }

      // Moving blockers hitboxes
      ctx.strokeStyle = 'rgba(255, 93, 115, 0.9)';
      const blockers = RS.Obstacles.blockers;
      for (let i = 0; i < blockers.length; i++) {
        const b = blockers[i];
        if (b.type === 'vertical_oscillator') {
          ctx.strokeRect(b.curX + 4, b.curY + 4, Math.max(8, b.w - 8), Math.max(8, b.h - 8));
        } else {
          ctx.beginPath();
          ctx.arc(b.curX, b.curY, Math.max(6, (b.radius || 18) - 4), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Player hitbox
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 2;
      ctx.strokeRect(player.x, player.y, player.w, player.h);

      // Velocity vector
      const cx = player.x + player.w * 0.5;
      const cy = player.y + player.h * 0.5;
      ctx.strokeStyle = '#5ce1e6';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + player.vx * 0.2, cy + player.vy * 0.2);
      ctx.stroke();

      // Readout panel
      ctx.fillStyle = 'rgba(8, 12, 24, 0.8)';
      ctx.fillRect(14, 78, 285, 76);
      ctx.fillStyle = '#5ce1e6';
      ctx.font = '12px monospace';
      ctx.fillText(`STATE: ${game.state}  LVL: ${game.currentLevelId}`, 24, 98);
      ctx.fillText(`POS: (${Math.round(player.x)}, ${Math.round(player.y)})  VEL: (${Math.round(player.vx)}, ${Math.round(player.vy)})`, 24, 116);
      ctx.fillText(`GROUNDED: ${player.grounded}  SWING: ${player.isSwinging}  CHAIN: ${player.swingChainCount}`, 24, 134);
      ctx.restore();
    }

  };
})(window);
