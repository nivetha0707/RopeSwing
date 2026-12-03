(function (global) {
  'use strict';

  const RS = (global.RS = global.RS || {});

  RS.AudioManager = {
    ctx: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    musicTimer: null,
    musicStep: 0,
    activeTheme: 'canopy',
    isPlayingMusic: false,
    isPaused: false,

    init() {
      this.syncFromSave();
    },

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.syncFromSave();
      return true;
    },

    syncFromSave() {
      if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
      const s = RS.SaveSystem.data.settings;
      const now = this.ctx.currentTime;
      const master = s.soundEnabled ? 1 : 0;
      const mVol = s.soundEnabled && s.musicEnabled && !this.isPaused ? s.musicVolume * 0.28 : 0;
      const sVol = s.soundEnabled && s.sfxEnabled ? s.sfxVolume * 0.55 : 0;
      this.masterGain.gain.setTargetAtTime(master, now, 0.02);
      this.musicGain.gain.setTargetAtTime(mVol, now, 0.04);
      this.sfxGain.gain.setTargetAtTime(sVol, now, 0.02);
    },

    playTone(freq, endFreq, duration, type, volume, delay) {
      const s = RS.SaveSystem.data.settings;
      if (!s.soundEnabled || !s.sfxEnabled) return;
      if (!this.ensureContext()) return;

      const t0 = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(volume || 0.25, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    },

    playClick() {
      this.playTone(540, 680, 0.06, 'triangle', 0.16);
    },

    playJump() {
      this.playTone(250, 520, 0.14, 'triangle', 0.22);
    },

    playAttach() {
      this.playTone(620, 920, 0.08, 'square', 0.14);
      this.playTone(390, 440, 0.12, 'triangle', 0.18, 0.02);
    },

    playRelease(speed) {
      const ratio = Math.min(1, (speed || 300) / 650);
      this.playTone(320 + ratio * 160, 170, 0.15, 'sine', 0.18);
    },

    playGem(chainBonus) {
      const base = chainBonus ? 660 : 587;
      this.playTone(base, base * 1.25, 0.12, 'sine', 0.24);
      this.playTone(base * 1.5, base * 1.5, 0.16, 'triangle', 0.18, 0.05);
    },

    playChain() {
      this.playTone(523.25, 523.25, 0.1, 'triangle', 0.2);
      this.playTone(659.25, 659.25, 0.12, 'triangle', 0.2, 0.05);
      this.playTone(783.99, 1046.5, 0.16, 'sine', 0.22, 0.1);
    },

    playHit() {
      this.playTone(190, 65, 0.22, 'sawtooth', 0.28);
    },

    playTick() {
      this.playTone(880, 740, 0.05, 'square', 0.1);
    },

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < notes.length; i++) {
        this.playTone(notes[i], notes[i], 0.22, 'triangle', 0.24, i * 0.09);
      }
    },

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (let i = 0; i < notes.length; i++) {
        this.playTone(notes[i], notes[i], 0.28, 'triangle', 0.26, i * 0.095);
      }
    },

    playGameOver() {
      const notes = [349.23, 311.13, 261.63, 196.0];
      for (let i = 0; i < notes.length; i++) {
        this.playTone(notes[i], notes[i] * 0.96, 0.24, 'sawtooth', 0.18, i * 0.12);
      }
    },

    startMusic(theme) {
      this.stopMusic();
      this.activeTheme = theme || 'canopy';
      this.isPlayingMusic = true;
      this.isPaused = false;
      this.musicStep = 0;

      const s = RS.SaveSystem.data.settings;
      if (!s.soundEnabled || !s.musicEnabled) return;
      if (!this.ensureContext()) return;

      const canopyScale = [261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63];
      const clockworkScale = [220.0, 261.63, 329.63, 311.13, 293.66, 329.63, 261.63, 246.94];
      const intervalMs = this.activeTheme === 'clockwork' ? 240 : 310;

      this.musicTimer = global.setInterval(() => {
        if (!this.isPlayingMusic || this.isPaused) return;
        const st = RS.SaveSystem.data.settings;
        if (!st.soundEnabled || !st.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;

        const scale = this.activeTheme === 'clockwork' ? clockworkScale : canopyScale;
        const freq = scale[this.musicStep % scale.length];
        const t0 = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = this.activeTheme === 'clockwork' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.18, t0 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + intervalMs / 1000 * 0.9);

        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t0);
        osc.stop(t0 + intervalMs / 1000);

        this.musicStep += 1;
      }, intervalMs);
    },

    pauseMusic(paused) {
      this.isPaused = Boolean(paused);
      this.syncFromSave();
    },

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  };
})(window);
