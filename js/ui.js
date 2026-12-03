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
        [RS.STATES.INSTRUCTIONS]: document.getElementById('screen-instructions')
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
      this.bind('btn-play', () => {
        this.game.setState(RS.STATES.PLAYING);
      });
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

    renderLevelCards() {
      const grid = document.getElementById('level-cards-grid');
      if (!grid) return;
      const levels = [
        { id: 1, name: 'Canopy Crossing', desc: 'Training · No Time Pressure' },
        { id: 2, name: 'Clockwork Gorge', desc: 'Medium · Moving Blockers & Tighter Timing' }
      ];
      grid.innerHTML = '';
      levels.forEach((lvl) => {
        const unlocked = RS.SaveSystem.isLevelUnlocked(lvl.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'level-card' + (unlocked ? '' : ' locked');
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">LEVEL ${lvl.id}</span>
            <span class="level-badge ${unlocked ? 'badge-open' : 'badge-locked'}">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
          </div>
          <h3 class="level-card-title">${lvl.name}</h3>
          <p class="level-card-desc">${lvl.desc}</p>
        `;
        if (unlocked) {
          card.addEventListener('click', () => this.game.setState(RS.STATES.PLAYING));
        }
        grid.appendChild(card);
      });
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
