(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Achievements = {
    sessionMaxChain: 0,
    sessionMaxGems: 0,

    resetSession() {
      this.sessionMaxChain = 0;
      this.sessionMaxGems = 0;
    },

    recordChain(chainCount) {
      if (chainCount > this.sessionMaxChain) {
        this.sessionMaxChain = chainCount;
      }
      if (chainCount >= 2) {
        this.tryUnlock('chain_master');
      }
    },

    recordGems(gemsCount, totalInLevel) {
      if (gemsCount > this.sessionMaxGems) {
        this.sessionMaxGems = gemsCount;
      }
      if (totalInLevel > 0 && gemsCount >= totalInLevel) {
        this.tryUnlock('gem_collector');
      }
    },

    tryUnlock(id) {
      if (RS.SaveSystem.unlockAchievement(id)) {
        const entry = RS.ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
        if (entry && RS.HUD && RS.HUD.showNotice) {
          RS.HUD.showNotice('Achievement Unlocked: ' + entry.name + '!', 2.6);
        }
      }
    },

    getProgressValue(id) {
      const save = RS.SaveSystem.data;
      if (save.achievements[id]) {
        const item = RS.ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
        return item ? item.target : 1;
      }
      if (id === 'gem_collector') {
        const g1 = Number(save.bestGems[1]) || 0;
        const g2 = Number(save.bestGems[2]) || 0;
        return Math.max(g1, g2, this.sessionMaxGems);
      }
      return 0;
    },

    evaluateLevelClear(levelId, stats) {
      if (levelId === 1) this.tryUnlock('first_swing');
      if (levelId === 2) {
        this.tryUnlock('gorge_conqueror');
        if (stats.remainingTime >= 20) {
          this.tryUnlock('speed_swinger');
        }
      }
      if (stats.lives === RS.PHYSICS.maxLives) {
        this.tryUnlock('untouchable');
      }
      if (stats.gems >= stats.totalGems && stats.totalGems > 0) {
        this.tryUnlock('gem_collector');
      }
    }
  };
})(window);
