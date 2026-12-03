(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});
  const STORAGE_KEY = 'rs_g0031_save_v1';

  function createDefaultSave() {
    return {
      version: 1,
      highestUnlockedLevel: 1,
      completedLevels: {},
      bestScores: {},
      bestTimes: {},
      bestGems: {},
      bestMedals: {},
      totalGems: 0,
      achievements: {},
      settings: {
        soundEnabled: true,
        musicEnabled: true,
        sfxEnabled: true,
        musicVolume: 0.65,
        sfxVolume: 0.8
      }
    };
  }

  RS.SaveSystem = {
    data: createDefaultSave(),

    load() {
      const defaults = createDefaultSave();
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          this.data = defaults;
          return this.data;
        }
        const parsed = JSON.parse(raw);
        this.data = {
          ...defaults,
          ...parsed,
          settings: { ...defaults.settings, ...(parsed.settings || {}) }
        };
      } catch (err) {
        this.data = defaults;
      }
      return this.data;
    },

    save() {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (err) {}
    },

    isLevelUnlocked(levelId) {
      return levelId <= (this.data.highestUnlockedLevel || 1);
    },

    updateSettings(partial) {
      this.data.settings = { ...this.data.settings, ...partial };
      this.save();
    }
  };
})(window);
