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
      if (this.elTimer) this.elTimer.textContent = this.formatCountUp(game.elapsedTime || 0);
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

    renderDebug() {}
  };
})(window);
