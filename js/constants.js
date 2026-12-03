(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.GAME_INFO = {
    id: 'G0031',
    title: 'Rope Swing',
    virtualWidth: 1280,
    virtualHeight: 720
  };

  RS.STATES = Object.freeze({
    MENU: 'MENU',
    LEVEL_SELECT: 'LEVEL_SELECT',
    INSTRUCTIONS: 'INSTRUCTIONS',
    ACHIEVEMENTS: 'ACHIEVEMENTS',
    SETTINGS: 'SETTINGS',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER',
    VICTORY: 'VICTORY'
  });

  RS.PHYSICS = {
    playerWidth: 30,
    playerHeight: 44,
    gravity: 1480,
    runAccel: 2300,
    airAccel: 1450,
    maxRunSpeed: 295,
    groundFriction: 14.5,
    airDrag: 1.4,
    jumpVelocity: -545,
    jumpCutMultiplier: 0.55,
    coyoteTime: 0.11,
    jumpBufferTime: 0.13,
    swingPumpAccel: 660,
    swingDamping: 0.12,
    maxSwingSpeed: 760,
    releasePopVy: -45,
    regrabCooldown: 0.18,
    substepDistance: 12,
    invulnDuration: 1.35,
    maxLives: 3,
    pitFallY: 758
  };

  RS.LEVEL_CATALOG = [
    {
      id: 1,
      name: 'Canopy Crossing',
      difficulty: 'Training',
      timeLimit: null,
      targetTime: 35,
      totalGems: 6,
      theme: 'canopy',
      summary: 'Single-screen training layout. Attach to anchors and swing across gaps with zero time pressure.'
    },
    {
      id: 2,
      name: 'Clockwork Gorge',
      difficulty: 'Medium',
      timeLimit: 60,
      targetTime: 38,
      totalGems: 6,
      theme: 'clockwork',
      summary: 'Moving blockers, tighter landing ledges, and a 60s countdown clock.'
    }
  ];
  ];
})(window);
