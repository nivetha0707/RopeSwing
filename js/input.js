(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  const SCROLL_BLOCK_KEYS = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space'
  ]);

  RS.Input = {
    keys: new Set(),
    swingHeld: false,
    swingJustPressed: false,
    swingJustReleased: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
    debugMode: false,
    canvasEl: null,

    init() {
      this.canvasEl = document.getElementById('game-canvas');

      global.addEventListener('keydown', (e) => {
        if (SCROLL_BLOCK_KEYS.has(e.code)) {
          e.preventDefault();
        }
        if (!e.repeat) {
          if (e.code === 'Space' || e.code === 'KeyE') {
            if (!this.swingHeld) {
              this.swingHeld = true;
              this.swingJustPressed = true;
            }
          } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
            this.jumpJustPressed = true;
          }
        }
        this.keys.add(e.code);
      });

      global.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
        if (e.code === 'Space' || e.code === 'KeyE') {
          if (this.swingHeld) {
            this.swingHeld = false;
            this.swingJustReleased = true;
          }
        } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
          this.jumpJustReleased = true;
        }
      });

      if (this.canvasEl) {
        this.canvasEl.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          if (!this.swingHeld) {
            this.swingHeld = true;
            this.swingJustPressed = true;
          }
        });
        global.addEventListener('pointerup', () => {
          if (this.swingHeld && !this.keys.has('Space') && !this.keys.has('KeyE')) {
            this.swingHeld = false;
            this.swingJustReleased = true;
          }
        });
      }
    },

    getMoveX() {
      let x = 0;
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) x -= 1;
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) x += 1;
      return x;
    },

    consumeFrameEdges() {
      this.swingJustPressed = false;
      this.swingJustReleased = false;
      this.jumpJustPressed = false;
      this.jumpJustReleased = false;
    },

    clear() {
      this.keys.clear();
      this.swingHeld = false;
      this.swingJustPressed = false;
      this.swingJustReleased = false;
      this.jumpJustPressed = false;
      this.jumpJustReleased = false;
    }
  };
})(window);
