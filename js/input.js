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
    touchLeft: false,
    touchRight: false,
    touchJump: false,
    touchSwing: false,
    touchSwingLatched: false,
    touchSwingDownAt: 0,
    debugMode: false,
    canvasEl: null,
    onTogglePause: null,
    onRestart: null,
    onToggleDebug: null,
    onDismissBanner: null,

    init(callbacks) {
      this.onTogglePause = callbacks && callbacks.onTogglePause ? callbacks.onTogglePause : null;
      this.onRestart = callbacks && callbacks.onRestart ? callbacks.onRestart : null;
      this.onToggleDebug = callbacks && callbacks.onToggleDebug ? callbacks.onToggleDebug : null;
      this.onDismissBanner = callbacks && callbacks.onDismissBanner ? callbacks.onDismissBanner : null;
      this.canvasEl = document.getElementById('game-canvas');

      global.addEventListener('keydown', (e) => {
        if (SCROLL_BLOCK_KEYS.has(e.code)) {
          e.preventDefault();
        }

        if (!e.repeat) {
          if (
            e.code.startsWith('Arrow') ||
            e.code === 'KeyW' ||
            e.code === 'KeyA' ||
            e.code === 'KeyS' ||
            e.code === 'KeyD'
          ) {
            document.body.classList.remove('is-touch');
          }

          if (e.code === 'Escape' && this.onTogglePause) {
            this.onTogglePause();
          } else if (e.code === 'KeyR' && this.onRestart) {
            this.onRestart();
          } else if (e.code === 'F3') {
            e.preventDefault();
            this.debugMode = !this.debugMode;
            if (this.onToggleDebug) this.onToggleDebug(this.debugMode);
          } else if (e.code === 'Enter' && this.onDismissBanner) {
            this.onDismissBanner();
          } else if (e.code === 'Space' || e.code === 'KeyE') {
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
          if (this.swingHeld && !this.touchSwing) {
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
          if (e.pointerType === 'touch') return; // handled by dedicated touch buttons
          if (!this.swingHeld) {
            this.swingHeld = true;
            this.swingJustPressed = true;
          }
        });

        global.addEventListener('pointerup', (e) => {
          if (e.pointerType === 'touch') return;
          if (this.swingHeld && !this.keys.has('Space') && !this.keys.has('KeyE')) {
            this.swingHeld = false;
            this.swingJustReleased = true;
          }
        });
      }

      global.addEventListener('blur', () => this.clear());
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.clear();
      });

      const container = document.getElementById('game-container') || document;
      container.addEventListener('contextmenu', (e) => e.preventDefault());
      container.addEventListener('selectstart', (e) => e.preventDefault());
      container.addEventListener('dragstart', (e) => e.preventDefault());

      this.initTouchControls();
    },

    initTouchControls() {
      const isCoarsePointer = () =>
        Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);

      if (isCoarsePointer() || (navigator.maxTouchPoints > 0 && global.innerWidth <= 960)) {
        document.body.classList.add('is-touch');
      }

      global.addEventListener(
        'pointerdown',
        (e) => {
          if (e.pointerType === 'touch') {
            document.body.classList.add('is-touch');
          } else if (e.pointerType === 'mouse' && !isCoarsePointer()) {
            document.body.classList.remove('is-touch');
          }
        },
        { passive: true }
      );

      const bindHoldBtn = (id, onDown, onUp) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('contextmenu', (e) => e.preventDefault());
        el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (el.setPointerCapture) {
            try { el.setPointerCapture(e.pointerId); } catch (_) {}
          }
          el.classList.add('is-pressed');
          onDown();
        });
        const release = (e) => {
          if (e) e.preventDefault();
          el.classList.remove('is-pressed');
          onUp();
        };
        el.addEventListener('pointerup', release);
        el.addEventListener('pointercancel', release);
      };

      bindHoldBtn(
        'touch-left',
        () => { this.touchLeft = true; },
        () => { this.touchLeft = false; }
      );
      bindHoldBtn(
        'touch-right',
        () => { this.touchRight = true; },
        () => { this.touchRight = false; }
      );
      bindHoldBtn(
        'touch-jump',
        () => {
          if (!this.touchJump) {
            this.touchJump = true;
            this.jumpJustPressed = true;
          }
        },
        () => {
          if (this.touchJump) {
            this.touchJump = false;
            this.jumpJustReleased = true;
          }
        }
      );
      bindHoldBtn(
        'touch-swing',
        () => {
          // If already swinging via tap-latch, tapping Swing again releases cleanly
          if (this.touchSwingLatched && RS.Player && RS.Player.isSwinging) {
            this.touchSwing = false;
            this.touchSwingLatched = false;
            this.swingHeld = false;
            this.swingJustReleased = true;
            return;
          }
          if (!this.touchSwing) {
            this.touchSwing = true;
            this.touchSwingDownAt = performance.now();
            this.swingHeld = true;
            this.swingJustPressed = true;
          }
        },
        () => {
          if (!this.touchSwing) return;
          this.touchSwing = false;
          const heldMs = performance.now() - this.touchSwingDownAt;
          // Quick tap (< 280ms) while attached (or targeting an anchor) latches the rope so thumb is free to tap Jump!
          const canLatch =
            RS.Player &&
            (RS.Player.isSwinging || (this.swingJustPressed && RS.Entities && RS.Entities.targetAnchor));
          if (heldMs < 280 && canLatch) {
            this.touchSwingLatched = true;
            this.swingHeld = true;
          } else {
            this.touchSwingLatched = false;
            this.swingHeld = false;
            this.swingJustReleased = true;
          }
        }
      );
    },

    getMoveX() {
      let x = 0;
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.touchLeft) x -= 1;
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touchRight) x += 1;
      return x;
    },

    isJumpHeld() {
      return this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.touchJump;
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
      this.touchLeft = false;
      this.touchRight = false;
      this.touchJump = false;
      this.touchSwing = false;
      this.touchSwingLatched = false;
    }
  };
})(window);
