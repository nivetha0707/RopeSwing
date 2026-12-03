(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.UI = {
    game: null,
    screens: {},
    settingsReturnState: RS.STATES.MENU,
    achievementsReturnState: RS.STATES.MENU,
    levelsReturnState: RS.STATES.MENU,

    init(game) {
      this.game = game;
      this.screens = {
        [RS.STATES.MENU]: document.getElementById('screen-menu'),
        [RS.STATES.LEVEL_SELECT]: document.getElementById('screen-level-select'),
        [RS.STATES.INSTRUCTIONS]: document.getElementById('screen-instructions'),
        [RS.STATES.ACHIEVEMENTS]: document.getElementById('screen-achievements'),
        [RS.STATES.SETTINGS]: document.getElementById('screen-settings'),
        [RS.STATES.PAUSED]: document.getElementById('screen-pause'),
        [RS.STATES.LEVEL_COMPLETE]: document.getElementById('screen-level-complete'),
        [RS.STATES.GAME_OVER]: document.getElementById('screen-game-over'),
        [RS.STATES.VICTORY]: document.getElementById('screen-victory')
      };

      this.bindEvents();
      this.refreshMenuSummary();
      this.syncSoundButton();
      this.syncSettingsUI();
      this.updateOrientationPrompt();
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
      this.bind('btn-play', () => {
        const startId = RS.SaveSystem.data.highestUnlockedLevel || 1;
        this.game.startLevel(startId);
      });

      this.bind('btn-level-select', () => {
        this.levelsReturnState = RS.STATES.MENU;
        this.renderLevelCards();
        this.game.setState(RS.STATES.LEVEL_SELECT);
      });

      this.bind('btn-levels-back', () => {
        this.game.setState(this.levelsReturnState || RS.STATES.MENU);
      });

      this.bind('btn-achievements', () => {
        this.achievementsReturnState = RS.STATES.MENU;
        this.renderAchievements();
        this.game.setState(RS.STATES.ACHIEVEMENTS);
      });

      this.bind('btn-achievements-back', () => {
        this.game.setState(this.achievementsReturnState || RS.STATES.MENU);
      });

      this.bind('btn-instructions', () => {
        this.game.setState(RS.STATES.INSTRUCTIONS);
      });

      this.bind('btn-instructions-back', () => {
        this.game.setState(RS.STATES.MENU);
      });

      this.bind('btn-settings', () => {
        this.openSettings(RS.STATES.MENU);
      });

      this.bind('btn-settings-back', () => {
        this.toggleResetSaveConfirm(false);
        this.game.setState(this.settingsReturnState || RS.STATES.MENU);
      });

      this.bind('btn-sound', () => {
        const cur = RS.SaveSystem.data.settings.soundEnabled;
        RS.SaveSystem.updateSettings({ soundEnabled: !cur });
        RS.AudioManager.syncFromSave();
        this.syncSoundButton();
      });

      // Pause & HUD controls
      this.bind('btn-hud-pause', () => this.game.togglePause());
      this.bind('btn-hud-restart', () => this.game.restartLevel());
      this.bind('btn-intro-dismiss', () => this.game.dismissIntro());
      this.bind('btn-tutorial-dismiss', () => RS.HUD.hideTutorial());

      this.bind('btn-resume', () => this.game.togglePause());
      this.bind('btn-pause-restart', () => this.toggleRestartConfirm(true));
      this.bind('btn-restart-confirm-yes', () => {
        this.toggleRestartConfirm(false);
        this.game.restartLevel();
      });
      this.bind('btn-restart-confirm-no', () => this.toggleRestartConfirm(false));

      this.bind('btn-pause-settings', () => this.openSettings(RS.STATES.PAUSED));
      this.bind('btn-pause-levels', () => {
        this.levelsReturnState = RS.STATES.PAUSED;
        this.renderLevelCards();
        this.game.setState(RS.STATES.LEVEL_SELECT);
      });
      this.bind('btn-pause-menu', () => {
        this.toggleRestartConfirm(false);
        this.game.setState(RS.STATES.MENU);
      });

      // Level Complete
      this.bind('btn-complete-next', () => {
        const nextId = Math.min(RS.LEVEL_CATALOG.length, this.game.currentLevelId + 1);
        this.game.startLevel(nextId);
      });
      this.bind('btn-complete-replay', () => this.game.startLevel(this.game.currentLevelId));
      this.bind('btn-complete-menu', () => this.game.setState(RS.STATES.MENU));

      // Game Over
      this.bind('btn-gameover-retry', () => this.game.startLevel(this.game.currentLevelId));
      this.bind('btn-gameover-menu', () => this.game.setState(RS.STATES.MENU));

      // Victory
      this.bind('btn-victory-again', () => this.game.startLevel(1));
      this.bind('btn-victory-levels', () => {
        this.levelsReturnState = RS.STATES.VICTORY;
        this.renderLevelCards();
        this.game.setState(RS.STATES.LEVEL_SELECT);
      });
      this.bind('btn-victory-achievements', () => {
        this.achievementsReturnState = RS.STATES.VICTORY;
        this.renderAchievements();
        this.game.setState(RS.STATES.ACHIEVEMENTS);
      });
      this.bind('btn-victory-menu', () => this.game.setState(RS.STATES.MENU));

      // Settings Sliders & Toggles
      const musicSlider = document.getElementById('slider-music-vol');
      const sfxSlider = document.getElementById('slider-sfx-vol');

      if (musicSlider) {
        musicSlider.addEventListener('input', () => {
          const val = Number(musicSlider.value) / 100;
          RS.SaveSystem.updateSettings({ musicVolume: val });
          RS.AudioManager.syncFromSave();
          this.syncSettingsUI();
        });
      }

      if (sfxSlider) {
        sfxSlider.addEventListener('input', () => {
          const val = Number(sfxSlider.value) / 100;
          RS.SaveSystem.updateSettings({ sfxVolume: val });
          RS.AudioManager.syncFromSave();
          this.syncSettingsUI();
        });
      }

      this.bind('btn-toggle-music', () => {
        const cur = RS.SaveSystem.data.settings.musicEnabled;
        RS.SaveSystem.updateSettings({ musicEnabled: !cur });
        RS.AudioManager.syncFromSave();
        this.syncSettingsUI();
      });

      this.bind('btn-toggle-sfx', () => {
        const cur = RS.SaveSystem.data.settings.sfxEnabled;
        RS.SaveSystem.updateSettings({ sfxEnabled: !cur });
        RS.AudioManager.syncFromSave();
        this.syncSettingsUI();
      });

      this.bind('btn-toggle-fullscreen', () => this.toggleFullscreen());
      this.bind('btn-reset-save', () => this.toggleResetSaveConfirm(true));
      this.bind('btn-reset-save-no', () => this.toggleResetSaveConfirm(false));
      this.bind('btn-reset-save-yes', () => {
        RS.SaveSystem.resetAll();
        RS.AudioManager.syncFromSave();
        this.toggleResetSaveConfirm(false);
        this.syncSoundButton();
        this.syncSettingsUI();
        this.refreshMenuSummary();
        this.renderLevelCards();
      });

      this.bind('btn-lock-landscape', () => this.enterLandscapeFullscreen());
    },

    openSettings(returnState) {
      this.settingsReturnState = returnState || RS.STATES.MENU;
      this.toggleResetSaveConfirm(false);
      this.syncSettingsUI();
      this.game.setState(RS.STATES.SETTINGS);
    },

    toggleRestartConfirm(show) {
      const box = document.getElementById('pause-restart-confirm');
      if (box) box.classList.toggle('hidden', !show);
    },

    toggleResetSaveConfirm(show) {
      const box = document.getElementById('reset-save-confirm');
      if (box) box.classList.toggle('hidden', !show);
    },

    requestFull(target) {
      if (!target || !target.requestFullscreen) return Promise.reject();
      try {
        return target.requestFullscreen({ navigationUI: 'hide' });
      } catch (_) {
        return target.requestFullscreen();
      }
    },

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        this.requestFull(document.documentElement).catch(() => {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setTimeout(() => this.syncSettingsUI(), 120);
    },

    enterLandscapeFullscreen() {
      const target = document.documentElement;
      const hint = document.getElementById('rotate-lock-hint');
      if (target.requestFullscreen) {
        this.requestFull(target)
          .then(() => {
            if (global.screen && global.screen.orientation && global.screen.orientation.lock) {
              return global.screen.orientation.lock('landscape').catch(() => {
                document.body.classList.add('virtual-landscape');
                if (hint) hint.classList.remove('hidden');
              });
            }
            document.body.classList.add('virtual-landscape');
          })
          .catch(() => {
            document.body.classList.add('virtual-landscape');
            if (hint) hint.classList.remove('hidden');
          })
          .finally(() => {
            this.game.handleResize();
            this.updateOrientationPrompt();
          });
      } else {
        document.body.classList.add('virtual-landscape');
        if (hint) hint.classList.remove('hidden');
        this.game.handleResize();
        this.updateOrientationPrompt();
      }
    },

    isPortraitGameplayView() {
      const isTouch = document.body.classList.contains('is-touch');
      const isVirtual = document.body.classList.contains('virtual-landscape');
      return isTouch && !isVirtual && global.innerHeight > global.innerWidth && global.innerWidth <= 860;
    },

    isOrientationBlocked() {
      return (
        this.game &&
        this.game.state === RS.STATES.PLAYING &&
        this.isPortraitGameplayView()
      );
    },

    updateOrientationPrompt() {
      const el = document.getElementById('rotate-overlay');
      if (!el) return;
      const blocked = this.isOrientationBlocked();
      el.classList.toggle('hidden', !blocked);
      if (this.game && (this.game.state === RS.STATES.PLAYING || this.game.state === RS.STATES.PAUSED)) {
        RS.HUD.setVisible(!blocked);
      }
    },

    syncSoundButton() {
      const btn = document.getElementById('btn-sound');
      if (!btn) return;
      const on = Boolean(RS.SaveSystem.data.settings.soundEnabled);
      btn.classList.toggle('is-muted', !on);
      btn.setAttribute('aria-label', on ? 'Sound On' : 'Sound Off');
      btn.setAttribute('data-tooltip', on ? 'Sound On' : 'Sound Off');
    },

    syncSettingsUI() {
      const s = RS.SaveSystem.data.settings;
      const musicSlider = document.getElementById('slider-music-vol');
      const sfxSlider = document.getElementById('slider-sfx-vol');
      const musicLabel = document.getElementById('label-music-vol');
      const sfxLabel = document.getElementById('label-sfx-vol');
      const btnMusic = document.getElementById('btn-toggle-music');
      const btnSfx = document.getElementById('btn-toggle-sfx');
      const btnFs = document.getElementById('btn-toggle-fullscreen');

      if (musicSlider) musicSlider.value = Math.round(s.musicVolume * 100);
      if (sfxSlider) sfxSlider.value = Math.round(s.sfxVolume * 100);
      if (musicLabel) musicLabel.textContent = Math.round(s.musicVolume * 100) + '%';
      if (sfxLabel) sfxLabel.textContent = Math.round(s.sfxVolume * 100) + '%';
      if (btnMusic) btnMusic.textContent = s.musicEnabled ? 'MUSIC: ON' : 'MUSIC: OFF';
      if (btnSfx) btnSfx.textContent = s.sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
      if (btnFs) btnFs.textContent = document.fullscreenElement ? 'EXIT FULLSCREEN' : 'ENTER FULLSCREEN';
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

    renderAchievements() {
      const grid = document.getElementById('achievements-grid');
      if (!grid) return;
      const save = RS.SaveSystem.data;
      grid.innerHTML = '';

      for (let i = 0; i < RS.ACHIEVEMENTS_CATALOG.length; i++) {
        const ach = RS.ACHIEVEMENTS_CATALOG[i];
        const unlocked = Boolean(save.achievements[ach.id]);
        const cur = RS.Achievements.getProgressValue(ach.id);
        const card = document.createElement('div');
        card.className = 'achievement-card' + (unlocked ? ' unlocked' : '');
        card.innerHTML = `
          <div class="ach-icon" aria-hidden="true">${unlocked ? '★' : '☆'}</div>
          <div class="ach-body">
            <div class="ach-title">${ach.name}</div>
            <div class="ach-desc">${ach.desc}</div>
            <div class="ach-status">${unlocked ? 'UNLOCKED' : `${Math.min(cur, ach.target)} / ${ach.target}`}</div>
          </div>
        `;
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

    showVictory(stats) {
      const save = RS.SaveSystem.data;
      const statsEl = document.getElementById('victory-stats');
      const levelsEl = document.getElementById('victory-levels-list');
      const achEl = document.getElementById('victory-achievements-list');

      if (statsEl) {
        statsEl.innerHTML = `
          <div class="summary-stat"><span>FINAL LEVEL</span><strong>${stats.score}</strong></div>
          <div class="summary-stat"><span>BEST TOTAL</span><strong>${RS.SaveSystem.getBestTotalScore()}</strong></div>
          <div class="summary-stat"><span>CLEAR TIME</span><strong>${RS.HUD.formatCountUp(stats.time)}</strong></div>
          <div class="summary-stat"><span>TOTAL GEMS</span><strong>${save.totalGems} / 12</strong></div>
        `;
      }

      if (levelsEl) {
        levelsEl.innerHTML = RS.LEVEL_CATALOG.map((lvl) => {
          const bScore = Number(save.bestScores[lvl.id]) || 0;
          const bTime = Number(save.bestTimes[lvl.id]);
          const bMedal = save.bestMedals[lvl.id] || 'CLEAR';
          return `
            <div class="victory-level-pill">
              <strong>L${lvl.id}: ${lvl.name}</strong>
              <span>${bMedal} · ${bScore} pts · ${Number.isFinite(bTime) ? RS.HUD.formatCountUp(bTime) : '--:--'}</span>
            </div>
          `;
        }).join('');
      }

      if (achEl) {
        const unlocked = RS.ACHIEVEMENTS_CATALOG.filter((a) => save.achievements[a.id]);
        achEl.innerHTML = unlocked.length
          ? unlocked.map((a) => `<span class="ach-pill">★ ${a.name}</span>`).join('')
          : '<span class="ach-pill muted">No achievements unlocked yet</span>';
      }
    },

    updateState(newState) {
      const keys = Object.keys(this.screens);
      for (let i = 0; i < keys.length; i++) {
        const stateKey = keys[i];
        const el = this.screens[stateKey];
        if (!el) continue;
        const active = stateKey === newState;
        el.classList.toggle('hidden', !active);
        el.classList.toggle('active', active);
      }

      const showHud = newState === RS.STATES.PLAYING || newState === RS.STATES.PAUSED;
      RS.HUD.setVisible(showHud);
      this.refreshMenuSummary();
      this.updateOrientationPrompt();
    }
  };
})(window);
