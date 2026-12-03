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
      gameCompleted: false,
      settings: {
        soundEnabled: true,
        musicEnabled: true,
        sfxEnabled: true,
        musicVolume: 0.65,
        sfxVolume: 0.8,
        fullscreenPreferred: false
      }
    };
  }

  function clampVol(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(1, n));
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
        if (!parsed || typeof parsed !== 'object') {
          this.data = defaults;
          return this.data;
        }
        const rawSettings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
        this.data = {
          ...defaults,
          ...parsed,
          highestUnlockedLevel: Math.max(1, Math.min(2, Number(parsed.highestUnlockedLevel) || 1)),
          completedLevels: parsed.completedLevels && typeof parsed.completedLevels === 'object' ? parsed.completedLevels : {},
          bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
          bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
          bestGems: parsed.bestGems && typeof parsed.bestGems === 'object' ? parsed.bestGems : {},
          bestMedals: parsed.bestMedals && typeof parsed.bestMedals === 'object' ? parsed.bestMedals : {},
          totalGems: Math.max(0, Number(parsed.totalGems) || 0),
          achievements: parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {},
          gameCompleted: Boolean(parsed.gameCompleted),
          settings: {
            ...defaults.settings,
            ...rawSettings,
            musicVolume: clampVol(rawSettings.musicVolume, defaults.settings.musicVolume),
            sfxVolume: clampVol(rawSettings.sfxVolume, defaults.settings.sfxVolume)
          }
        };
      } catch (err) {
        console.warn('[SaveSystem] Failed to parse saved data; using defaults.', err);
        this.data = defaults;
      }
      return this.data;
    },

    save() {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (err) {
        console.warn('[SaveSystem] Unable to persist save data.', err);
      }
    },

    isLevelUnlocked(levelId) {
      return levelId <= (this.data.highestUnlockedLevel || 1);
    },

    isLevelCompleted(levelId) {
      return Boolean(this.data.completedLevels[levelId]);
    },

    getCompletedLevelsCount() {
      let count = 0;
      for (let i = 1; i <= RS.LEVEL_CATALOG.length; i++) {
        if (this.data.completedLevels[i]) count += 1;
      }
      return count;
    },

    getBestTotalScore() {
      let sum = 0;
      for (let i = 1; i <= RS.LEVEL_CATALOG.length; i++) {
        sum += Number(this.data.bestScores[i]) || 0;
      }
      return sum;
    },

    completeLevel(levelId, stats) {
      this.data.completedLevels[levelId] = true;
      if (levelId < RS.LEVEL_CATALOG.length && this.data.highestUnlockedLevel < levelId + 1) {
        this.data.highestUnlockedLevel = levelId + 1;
      }
      if (levelId === RS.LEVEL_CATALOG.length) {
        this.data.gameCompleted = true;
      }

      const prevScore = Number(this.data.bestScores[levelId]) || 0;
      if (stats.score > prevScore) {
        this.data.bestScores[levelId] = stats.score;
      }

      const prevTime = Number(this.data.bestTimes[levelId]);
      if (!Number.isFinite(prevTime) || stats.time < prevTime) {
        this.data.bestTimes[levelId] = stats.time;
      }

      const prevGems = Number(this.data.bestGems[levelId]) || 0;
      if (stats.gems > prevGems) {
        this.data.bestGems[levelId] = stats.gems;
      }

      const medalRank = { BRONZE: 1, SILVER: 2, GOLD: 3 };
      const prevMedal = this.data.bestMedals[levelId];
      if (!prevMedal || (medalRank[stats.medal] || 0) > (medalRank[prevMedal] || 0)) {
        this.data.bestMedals[levelId] = stats.medal;
      }

      let gemSum = 0;
      for (let i = 1; i <= RS.LEVEL_CATALOG.length; i++) {
        gemSum += Number(this.data.bestGems[i]) || 0;
      }
      this.data.totalGems = gemSum;
      this.save();
    },

    unlockAchievement(id) {
      if (!id || this.data.achievements[id]) return false;
      this.data.achievements[id] = true;
      this.save();
      return true;
    },

    updateSettings(partial) {
      this.data.settings = {
        ...this.data.settings,
        ...partial
      };
      this.save();
    },

    resetAll() {
      this.data = createDefaultSave();
      try {
        global.localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        console.warn('[SaveSystem] Unable to clear save key.', err);
      }
      this.save();
    }
  };
})(window);
