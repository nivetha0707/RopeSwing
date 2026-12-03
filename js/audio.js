(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.AudioManager = {
    ctx: null,
    init() {
      this.syncFromSave();
    },
    syncFromSave() {},
    playClick() {},
    startMusic() {},
    pauseMusic() {},
    stopMusic() {}
  };
})(window);
