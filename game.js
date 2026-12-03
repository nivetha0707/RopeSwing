(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.Game = {
    canvas: null,
    ctx: null,
    state: RS.STATES.MENU,
    currentLevelId: 1,
    currentLevelInfo: RS.LEVEL_CATALOG[0],
    currentLevelData: null,
    elapsedTime: 0,
    remainingTime: 0,
    lastCountdownTick: 999,
    score: 0,
    gemsCollected: 0,
    shownTutorialIdx: -1,
    introTimer: 0,
    lastFrameTime: 0,
    viewScale: 1,
    viewOffsetX: 0,
    viewOffsetY: 0,

    init() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      if (!this.canvas || !this.ctx) return;

      RS.SaveSystem.load();
      RS.AudioManager.init();
      RS.HUD.init();
      RS.UI.init(this);
      this.handleResize();
      RS.World.init(RS.GAME_INFO.virtualWidth, RS.GAME_INFO.virtualHeight);
      RS.Player.onLifeLost = (reason) => this.handleLifeLost(reason);
      RS.Player.onChainIncrement = (chainCount, anchor) => {
        const bonus = 100 * Math.max(1, chainCount - 1);
        this.score += bonus;
        RS.Entities.addPopup(anchor.x, anchor.y - 26, 'CHAIN x' + chainCount + '! +' + bonus, '#ffd86b');
        RS.HUD.showNotice('Anchor Chain x' + chainCount + '!', 1.5);
      };
      RS.Input.init();

      global.addEventListener('resize', () => this.handleResize());
      global.addEventListener('orientationchange', () => setTimeout(() => this.handleResize(), 80));

      this.setState(RS.STATES.MENU);
      this.lastFrameTime = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    },

    setState(newState) {
      this.state = newState;
      if (newState !== RS.STATES.PLAYING) RS.Input.clear();
      RS.HUD.setVisible(newState === RS.STATES.PLAYING || newState === RS.STATES.PAUSED);
      RS.UI.updateState(newState);
    },

    startLevel(levelId) {
      this.currentLevelId = levelId || 1;
      this.currentLevelInfo = RS.LEVEL_CATALOG.find((l) => l.id === this.currentLevelId) || RS.LEVEL_CATALOG[0];
      this.currentLevelData = RS.Levels.get(this.currentLevelId);
      RS.World.theme = this.currentLevelData.theme;
      RS.World.clearParticles();
      this.elapsedTime = 0;
      this.remainingTime = this.currentLevelData.timeLimit || 0;
      this.lastCountdownTick = 999;
      this.score = 0;
      RS.Obstacles.reset(this.currentLevelData);
      RS.Entities.reset(this.currentLevelData);
      RS.Player.reset(this.currentLevelData.spawn.x, this.currentLevelData.spawn.y);
      RS.HUD.resetRun(this.currentLevelInfo, this.currentLevelData);
      RS.HUD.showIntro(this.currentLevelInfo.name, this.currentLevelData.introDesc);
      this.introTimer = 3.8;
      if (this.currentLevelData.tutorials && this.currentLevelData.tutorials.length > 0) {
        this.shownTutorialIdx = 0;
        RS.HUD.showTutorial(this.currentLevelData.tutorials[0]);
      }
      this.setState(RS.STATES.PLAYING);
      RS.AudioManager.startMusic(this.currentLevelData.theme);
    },

    handleLifeLost(reason) {
      if (this.state !== RS.STATES.PLAYING) return;
      if (RS.Player.lives > 0) {
        RS.Player.respawnAtSpawn();
        RS.HUD.showNotice('Life Lost — ' + RS.Player.lives + ' Remaining!', 1.8);
      } else {
        this.triggerGameOver(reason || 'Out of Lives!');
      }
    },

    dismissIntro() {
      if (this.state === RS.STATES.PLAYING) {
        this.introTimer = 0;
        RS.HUD.hideIntro();
      }
    },

    triggerGameOver(reason) {
      if (this.state !== RS.STATES.PLAYING) return;
      RS.AudioManager.playGameOver();
      RS.UI.showGameOver(reason, { score: this.score, gems: this.gemsCollected, totalGems: (this.currentLevelData.gems || []).length });
      this.setState(RS.STATES.GAME_OVER);
    },

    computeMedal(timeTaken, gems, totalGems) {
      const target = this.currentLevelInfo.targetTime || 40;
      if (timeTaken <= target && gems >= totalGems) return 'GOLD';
      if (timeTaken <= target * 1.45 || gems >= Math.ceil(totalGems * 0.5)) return 'SILVER';
      return 'BRONZE';
    },

    handlePortalReached() {
      if (this.state !== RS.STATES.PLAYING) return;
      const totalGems = (this.currentLevelData.gems || []).length;
      const stats = { score: this.score, time: this.elapsedTime, gems: this.gemsCollected, totalGems, lives: RS.Player.lives, medal: this.computeMedal(this.elapsedTime, this.gemsCollected, totalGems) };
      RS.SaveSystem.completeLevel(this.currentLevelId, stats);
      RS.AudioManager.playLevelComplete();
      RS.UI.showLevelComplete(this.currentLevelInfo, stats);
      this.setState(RS.STATES.LEVEL_COMPLETE);
    },

    restartLevel() {
      RS.Player.onLifeLost = (reason) => this.handleLifeLost(reason);
      RS.Player.onChainIncrement = (chainCount, anchor) => {
        const bonus = 100 * Math.max(1, chainCount - 1);
        this.score += bonus;
        RS.Entities.addPopup(anchor.x, anchor.y - 26, 'CHAIN x' + chainCount + '! +' + bonus, '#ffd86b');
        RS.HUD.showNotice('Anchor Chain x' + chainCount + '!', 1.5);
      };
      this.elapsedTime = 0;
      this.remainingTime = this.currentLevelData.timeLimit || 0;
      this.lastCountdownTick = 999;
      this.score = 0;
      RS.HUD.showNotice('Level Restarted', 1.2);
    },

    handleResize() {
      const w = Math.max(320, global.innerWidth);
      const h = Math.max(240, global.innerHeight);
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);

      const vw = RS.GAME_INFO.virtualWidth;
      const vh = RS.GAME_INFO.virtualHeight;
      this.viewScale = Math.min(this.canvas.width / vw, this.canvas.height / vh);
      this.viewOffsetX = (this.canvas.width - vw * this.viewScale) * 0.5;
      this.viewOffsetY = (this.canvas.height - vh * this.viewScale) * 0.5;
    },

    update(dt) {
      RS.World.update(dt);
      if (this.state === RS.STATES.PLAYING) {
        this.elapsedTime = (this.elapsedTime || 0) + dt;
        if (this.currentLevelData && this.currentLevelData.timeLimit) {
          this.remainingTime = Math.max(0, this.remainingTime - dt);
          if (this.remainingTime <= 0) {
            this.triggerGameOver("Time's Up! Beat the 60s clock across Clockwork Gorge.");
            return;
          }
        }
        RS.HUD.update(dt, this, RS.Player);
        RS.Player.update(dt, RS.Obstacles.platforms, RS.GAME_INFO.virtualWidth);
      RS.Obstacles.update(dt, RS.Player);
      RS.Entities.update(dt, RS.Player, (gem, bobY) => {
        this.gemsCollected += 1;
        this.score += 50;
        RS.Entities.addPopup(gem.x, bobY - 14, '+50', '#5ce1e6');
      }, () => this.handlePortalReached());
      }
      RS.Input.consumeFrameEdges();
    },

    render() {
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      ctx.save();
      ctx.fillStyle = '#091512';
      ctx.fillRect(0, 0, cw, ch);
      ctx.translate(this.viewOffsetX, this.viewOffsetY);
      ctx.scale(this.viewScale, this.viewScale);
      RS.World.renderBackground(ctx);
      if (this.state === RS.STATES.MENU || this.state === RS.STATES.LEVEL_SELECT) {
        RS.World.renderMenuShowcase(ctx, ch > cw);
      } else if (this.state === RS.STATES.PLAYING) {
        RS.Obstacles.render(ctx, RS.World.theme);
        RS.Entities.render(ctx, RS.Player);
        RS.Player.render(ctx, RS.Obstacles.platforms);
        RS.World.renderParticles(ctx);
      }
      ctx.restore();
    },

    loop(ts) {
      const rawDt = (ts - this.lastFrameTime) / 1000;
      this.lastFrameTime = ts;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.render();
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
  };

  global.addEventListener('DOMContentLoaded', () => {
    RS.Game.init();
  });
})(window);
