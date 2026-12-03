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

      if (!this.canvas || !this.ctx) {
        console.error('[Game] Canvas or 2D context failed to initialize.');
        return;
      }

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
        RS.Achievements.recordChain(chainCount);
        if (RS.AudioManager && RS.AudioManager.playChain) RS.AudioManager.playChain();
      };

      RS.Input.init({
        onTogglePause: () => this.togglePause(),
        onRestart: () => {
          if (this.state === RS.STATES.PLAYING || this.state === RS.STATES.PAUSED) {
            this.restartLevel();
          }
        },
        onToggleDebug: () => {},
        onDismissBanner: () => this.dismissIntro()
      });

      global.addEventListener('resize', () => this.handleResize());
      global.addEventListener('orientationchange', () => setTimeout(() => this.handleResize(), 80));
      if (global.visualViewport) {
        global.visualViewport.addEventListener('resize', () => this.handleResize());
      }

      this.setState(RS.STATES.MENU);
      this.lastFrameTime = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    },

    handleResize() {
      const rawW = (global.visualViewport && global.visualViewport.width) || global.innerWidth;
      const rawH = (global.visualViewport && global.visualViewport.height) || global.innerHeight;
      // If user physically rotated phone to landscape, exit virtual-landscape automatically
      if (rawW > rawH && document.body.classList.contains('virtual-landscape')) {
        document.body.classList.remove('virtual-landscape');
      }
      const isVirtualLs = document.body.classList.contains('virtual-landscape');
      const w = Math.max(320, isVirtualLs ? rawH : rawW);
      const h = Math.max(240, isVirtualLs ? rawW : rawH);
      const dpr = Math.min(global.devicePixelRatio || 1, 2);

      const container = document.getElementById('game-container');
      if (container) {
        if (isVirtualLs) {
          container.style.width = w + 'px';
          container.style.height = h + 'px';
        } else {
          container.style.width = '';
          container.style.height = '';
        }
      }

      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);

      const vw = RS.GAME_INFO.virtualWidth;
      const vh = RS.GAME_INFO.virtualHeight;
      this.viewScale = Math.min(this.canvas.width / vw, this.canvas.height / vh);
      this.viewOffsetX = (this.canvas.width - vw * this.viewScale) * 0.5;
      this.viewOffsetY = (this.canvas.height - vh * this.viewScale) * 0.5;

      if (RS.UI && RS.UI.updateOrientationPrompt) {
        RS.UI.updateOrientationPrompt();
      }
    },

    setState(newState) {
      this.state = newState;
      if (newState !== RS.STATES.PLAYING) {
        RS.Input.clear();
      }

      if (newState === RS.STATES.MENU || newState === RS.STATES.LEVEL_SELECT) {
        if (newState === RS.STATES.MENU) {
          RS.World.theme = 'canopy';
        }
        RS.HUD.hideIntro();
        RS.HUD.hideTutorial();
        RS.AudioManager.stopMusic();
      } else if (newState === RS.STATES.PAUSED || newState === RS.STATES.SETTINGS) {
        RS.AudioManager.pauseMusic(true);
      } else if (newState === RS.STATES.PLAYING) {
        RS.AudioManager.pauseMusic(false);
      } else if (
        newState === RS.STATES.LEVEL_COMPLETE ||
        newState === RS.STATES.GAME_OVER ||
        newState === RS.STATES.VICTORY
      ) {
        RS.AudioManager.stopMusic();
      }

      RS.UI.updateState(newState);
    },

    startLevel(levelId) {
      const id = RS.LEVEL_CATALOG.some((l) => l.id === levelId) ? levelId : 1;
      this.currentLevelId = id;
      this.currentLevelInfo = RS.LEVEL_CATALOG.find((l) => l.id === id) || RS.LEVEL_CATALOG[0];
      this.currentLevelData = RS.Levels.get(id);

      RS.World.theme = this.currentLevelData.theme;
      RS.World.clearParticles();
      RS.Achievements.resetSession();

      this.elapsedTime = 0;
      this.remainingTime = this.currentLevelData.timeLimit || 0;
      this.lastCountdownTick = 999;
      this.score = 0;
      this.gemsCollected = 0;
      this.shownTutorialIdx = -1;

      RS.Obstacles.reset(this.currentLevelData);
      RS.Entities.reset(this.currentLevelData);
      RS.Player.reset(this.currentLevelData.spawn.x, this.currentLevelData.spawn.y, false);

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

    restartLevel() {
      RS.UI.toggleRestartConfirm(false);
      this.startLevel(this.currentLevelId);
      RS.HUD.showNotice('Level Restarted', 1.2);
    },

    dismissIntro() {
      if (this.state === RS.STATES.PLAYING) {
        this.introTimer = 0;
        RS.HUD.hideIntro();
      }
    },

    togglePause() {
      if (this.state === RS.STATES.PLAYING) {
        RS.UI.toggleRestartConfirm(false);
        this.setState(RS.STATES.PAUSED);
      } else if (this.state === RS.STATES.PAUSED) {
        RS.UI.toggleRestartConfirm(false);
        this.setState(RS.STATES.PLAYING);
      }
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

    triggerGameOver(reason) {
      if (this.state !== RS.STATES.PLAYING) return;
      RS.AudioManager.playGameOver();
      RS.UI.showGameOver(reason, {
        score: this.score,
        gems: this.gemsCollected,
        totalGems: (this.currentLevelData.gems || []).length
      });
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
      const lifeBonus = RS.Player.lives * 150;
      const timeBonus = this.currentLevelData.timeLimit
        ? Math.max(0, Math.round(this.remainingTime) * 10)
        : 0;
      this.score += lifeBonus + timeBonus;

      const medal = this.computeMedal(this.elapsedTime, this.gemsCollected, totalGems);
      const stats = {
        score: this.score,
        time: this.elapsedTime,
        remainingTime: this.remainingTime,
        gems: this.gemsCollected,
        totalGems,
        lives: RS.Player.lives,
        medal
      };

      RS.SaveSystem.completeLevel(this.currentLevelId, stats);
      RS.Achievements.evaluateLevelClear(this.currentLevelId, stats);

      if (this.currentLevelId === RS.LEVEL_CATALOG.length) {
        RS.AudioManager.playVictory();
        RS.UI.showVictory(stats);
        this.setState(RS.STATES.VICTORY);
      } else {
        RS.AudioManager.playLevelComplete();
        RS.UI.showLevelComplete(this.currentLevelInfo, stats);
        this.setState(RS.STATES.LEVEL_COMPLETE);
      }
    },

    updateLevel1TutorialProgression() {
      if (this.currentLevelId !== 1 || !this.currentLevelData) return;
      const tips = this.currentLevelData.tutorials;
      if (!tips || tips.length < 4) return;
      const px = RS.Player.x;

      if (this.shownTutorialIdx < 1 && px > 155) {
        this.shownTutorialIdx = 1;
        RS.HUD.showTutorial(tips[1]);
      } else if (this.shownTutorialIdx < 2 && RS.Player.isSwinging) {
        this.shownTutorialIdx = 2;
        RS.HUD.showTutorial(tips[2]);
      } else if (this.shownTutorialIdx < 3 && px > 760) {
        this.shownTutorialIdx = 3;
        RS.HUD.showTutorial(tips[3]);
      }
    },

    update(dt) {
      RS.World.update(dt);

      if (this.state !== RS.STATES.PLAYING) {
        RS.Input.consumeFrameEdges();
        return;
      }

      if (RS.UI.isOrientationBlocked()) {
        RS.Input.consumeFrameEdges();
        return;
      }

      // Intro auto-dismiss timer or dismiss on action
      if (this.introTimer > 0) {
        this.introTimer -= dt;
        if (
          this.introTimer <= 0 ||
          RS.Input.getMoveX() !== 0 ||
          RS.Input.jumpJustPressed ||
          RS.Input.swingJustPressed
        ) {
          this.dismissIntro();
        }
      }

      this.elapsedTime += dt;

      // Level 2 active countdown timer
      if (this.currentLevelData && this.currentLevelData.timeLimit) {
        this.remainingTime = Math.max(0, this.remainingTime - dt);
        const ceilSec = Math.ceil(this.remainingTime);
        if (ceilSec <= 5 && ceilSec > 0 && ceilSec < this.lastCountdownTick) {
          this.lastCountdownTick = ceilSec;
          RS.AudioManager.playTick();
        }
        if (this.remainingTime <= 0) {
          RS.Input.consumeFrameEdges();
          this.triggerGameOver("Time's Up! Beat the 60s clock across Clockwork Gorge.");
          return;
        }
      }

      RS.Player.update(dt, RS.Obstacles.platforms, RS.GAME_INFO.virtualWidth);
      RS.Obstacles.update(dt, RS.Player);

      RS.Entities.update(
        dt,
        RS.Player,
        (gem, bobY) => {
          this.gemsCollected += 1;
          this.score += 50;
          RS.Entities.addPopup(gem.x, bobY - 14, '+50', '#5ce1e6');
          RS.AudioManager.playGem(RS.Player.swingChainCount >= 2);
          RS.Achievements.recordGems(
            this.gemsCollected,
            (this.currentLevelData.gems || []).length
          );
        },
        () => this.handlePortalReached()
      );

      this.updateLevel1TutorialProgression();
      RS.HUD.update(dt, this, RS.Player);
      RS.Input.consumeFrameEdges();
    },

    render() {
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const vw = RS.GAME_INFO.virtualWidth;
      const vh = RS.GAME_INFO.virtualHeight;
      const isMenuBg =
        this.state === RS.STATES.MENU ||
        this.state === RS.STATES.LEVEL_SELECT ||
        this.state === RS.STATES.INSTRUCTIONS ||
        this.state === RS.STATES.ACHIEVEMENTS ||
        this.state === RS.STATES.SETTINGS;

      ctx.save();
      ctx.fillStyle = '#091512';
      ctx.fillRect(0, 0, cw, ch);

      if (isMenuBg) {
        // Fill entire screen (portrait or landscape) for menu backdrops
        const coverScale = Math.max(cw / vw, ch / vh);
        const cx = (cw - vw * coverScale) * 0.5;
        const cy = (ch - vh * coverScale) * 0.5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(coverScale, coverScale);
        RS.World.renderBackground(ctx);
        ctx.restore();

        // Keep animated rope-swinger positioned cleanly on both portrait & landscape
        ctx.save();
        ctx.translate(this.viewOffsetX, this.viewOffsetY);
        ctx.scale(this.viewScale, this.viewScale);
        if (this.state === RS.STATES.MENU || this.state === RS.STATES.LEVEL_SELECT) {
          const isPortrait = ch > cw;
          RS.World.renderMenuShowcase(ctx, isPortrait);
        }
        ctx.restore();

        ctx.restore();
        return;
      }

      const shake = this.state === RS.STATES.PLAYING ? RS.World.getShakeOffset() : { x: 0, y: 0 };

      // Draw atmospheric sky, mountains, clouds, and abyss fog edge-to-edge (no letterbox bars)
      const coverScale = Math.max(cw / vw, ch / vh);
      const bgX = (cw - vw * coverScale) * 0.5 + shake.x * coverScale * 0.35;
      const bgY = (ch - vh * coverScale) * 0.5 + shake.y * coverScale * 0.35;
      ctx.save();
      ctx.translate(bgX, bgY);
      ctx.scale(coverScale, coverScale);
      RS.World.renderBackground(ctx);
      ctx.restore();

      // Draw 1280x720 gameplay arena centered proportionally on top without black sidebars
      ctx.translate(
        this.viewOffsetX + shake.x * this.viewScale,
        this.viewOffsetY + shake.y * this.viewScale
      );
      ctx.scale(this.viewScale, this.viewScale);

      RS.Obstacles.render(ctx, RS.World.theme);
      RS.Entities.render(ctx, RS.Player);
      RS.Player.render(ctx, RS.Obstacles.platforms);
      RS.World.renderParticles(ctx);
      RS.HUD.renderDebug(ctx, this, RS.Player);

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
