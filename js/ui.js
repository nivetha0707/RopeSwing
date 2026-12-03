(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.UI = {
    game: null,
    screens: {},

    init(game) {
      this.game = game;
      this.screens = {
        [RS.STATES.MENU]: document.getElementById('screen-menu'),
        [RS.STATES.LEVEL_SELECT]: document.getElementById('screen-level-select'),
        [RS.STATES.INSTRUCTIONS]: document.getElementById('screen-instructions'),
        [RS.STATES.LEVEL_COMPLETE]: document.getElementById('screen-level-complete'),
        [RS.STATES.GAME_OVER]: document.getElementById('screen-game-over')
      };
      this.bindEvents();
      this.syncSoundButton();
    },

    bind(id, fn) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', () => {
        if (RS.AudioManager && RS.AudioManager.playClick) RS.AudioManager.playClick();
        fn();
      });
    },

    bindEvents() {
      this.bind('btn-play', () => this.game.startLevel(RS.SaveSystem.data.highestUnlockedLevel || 1));
      this.bind('btn-complete-next', () => this.game.startLevel(Math.min(2, this.game.currentLevelId + 1)));
      this.bind('btn-complete-replay', () => this.game.startLevel(this.game.currentLevelId));
      this.bind('btn-complete-menu', () => this.game.setState(RS.STATES.MENU));
      this.bind('btn-gameover-retry', () => this.game.startLevel(this.game.currentLevelId));
      this.bind('btn-gameover-menu', () => this.game.setState(RS.STATES.MENU));
      this.bind('btn-intro-dismiss', () => this.game.dismissIntro());
      this.bind('btn-tutorial-dismiss', () => RS.HUD.hideTutorial());
      this.bind('btn-level-select', () => {
        this.renderLevelCards();
        this.game.setState(RS.STATES.LEVEL_SELECT);
      });
      this.bind('btn-levels-back', () => this.game.setState(RS.STATES.MENU));
      this.bind('btn-instructions', () => this.game.setState(RS.STATES.INSTRUCTIONS));
      this.bind('btn-instructions-back', () => this.game.setState(RS.STATES.MENU));
      this.bind('btn-sound', () => {
        const cur = RS.SaveSystem.data.settings.soundEnabled;
        RS.SaveSystem.updateSettings({ soundEnabled: !cur });
        this.syncSoundButton();
      });
    },

    syncSoundButton() {
      const btn = document.getElementById('btn-sound');
      if (!btn) return;
      const on = Boolean(RS.SaveSystem.data.settings.soundEnabled);
      btn.classList.toggle('is-muted', !on);
      btn.setAttribute('aria-label', on ? 'Sound On' : 'Sound Off');
    },

    refreshMenuSummary() {
      const el = document.getElementById('menu-stats-badge');
      if (!el) return;
      const cleared = RS.SaveSystem.getCompletedLevelsCount();
      const total = RS.LEVEL_CATALOG.length;
      const bestTotal = RS.SaveSystem.getBestTotalScore();
      el.textContent = `LEVELS CLEARED: ${cleared}/${total} · BEST SCORE: ${bestTotal}`;
    },


    renderLevelCards() {
      const grid = document.getElementById('level-cards-grid');
      if (!grid) return;
      const save = RS.SaveSystem.data;
      grid.innerHTML = '';

      for (let i = 0; i < RS.LEVEL_CATALOG.length; i++) {
        const lvl = RS.LEVEL_CATALOG[i];
        const unlocked = RS.SaveSystem.isLevelUnlocked(lvl.id);
        const cleared = RS.SaveSystem.isLevelCompleted(lvl.id);
        const bestScore = Number(save.bestScores[lvl.id]) || 0;
        const bestTime = Number(save.bestTimes[lvl.id]);
        const bestGems = Number(save.bestGems[lvl.id]) || 0;
        const bestMedal = save.bestMedals[lvl.id] || '—';

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'level-card' + (unlocked ? '' : ' locked') + (cleared ? ' cleared' : '');
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">LEVEL ${lvl.id}</span>
            <span class="level-badge ${unlocked ? (cleared ? 'badge-cleared' : 'badge-open') : 'badge-locked'}">
              ${unlocked ? (cleared ? bestMedal : 'UNLOCKED') : 'LOCKED'}
            </span>
          </div>
          <h3 class="level-card-title">${lvl.name}</h3>
          <p class="level-card-desc">${lvl.summary}</p>
          <div class="level-card-meta">
            <span>Score: <strong>${bestScore}</strong></span>
            <span>Gems: <strong>${bestGems}/${lvl.totalGems}</strong></span>
            <span>Best: <strong>${Number.isFinite(bestTime) ? RS.HUD.formatCountUp(bestTime) : '--:--'}</strong></span>
          </div>
        `;

        if (unlocked) {
          card.addEventListener('click', () => {
            if (RS.AudioManager && RS.AudioManager.playClick) RS.AudioManager.playClick();
            this.game.startLevel(lvl.id);
          });
        }
        grid.appendChild(card);
      }
    },


    showLevelComplete(levelInfo, stats) {
      const medalEl = document.getElementById('complete-medal');
      const titleEl = document.getElementById('complete-title');
      const summaryEl = document.getElementById('complete-summary');
      const statsEl = document.getElementById('complete-stats');

      if (medalEl) medalEl.textContent = stats.medal + ' MEDAL';
      if (titleEl) titleEl.textContent = 'LEVEL ' + levelInfo.id + ' COMPLETE';
      if (summaryEl) summaryEl.textContent = levelInfo.name + ' Cleared!';
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="summary-stat"><span>SCORE</span><strong>${stats.score}</strong></div>
          <div class="summary-stat"><span>TIME</span><strong>${RS.HUD.formatCountUp(stats.time)}</strong></div>
          <div class="summary-stat"><span>GEMS</span><strong>${stats.gems} / ${stats.totalGems}</strong></div>
          <div class="summary-stat"><span>LIVES</span><strong>${stats.lives} / ${RS.PHYSICS.maxLives}</strong></div>
        `;
      }
    },

    showGameOver(reason, stats) {
      const summaryEl = document.getElementById('gameover-summary');
      const statsEl = document.getElementById('gameover-stats');
      if (summaryEl) summaryEl.textContent = reason || 'Better luck on your next swing!';
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="summary-stat"><span>SCORE</span><strong>${stats.score}</strong></div>
          <div class="summary-stat"><span>GEMS</span><strong>${stats.gems} / ${stats.totalGems}</strong></div>
        `;
      }
    },


    updateState(newState) {
      Object.keys(this.screens).forEach((key) => {
        const el = this.screens[key];
        if (!el) return;
        const active = key === newState;
        el.classList.toggle('hidden', !active);
        el.classList.toggle('active', active);
      });
    }
  };
})(window);
