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
    SETTINGS: 'SETTINGS',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER',
    VICTORY: 'VICTORY'
  });
})(window);
