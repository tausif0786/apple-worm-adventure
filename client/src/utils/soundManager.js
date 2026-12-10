class SoundManager {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.vibrationEnabled = true;
    this.musicTimer = null;
    this.noteIndex = 0;
  }

  getContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setPreferences({ soundEnabled, musicEnabled, vibrationEnabled }) {
    if (typeof soundEnabled === "boolean") this.soundEnabled = soundEnabled;
    if (typeof vibrationEnabled === "boolean") {
      this.vibrationEnabled = vibrationEnabled;
    }
    if (typeof musicEnabled === "boolean") {
      const changed = this.musicEnabled !== musicEnabled;
      this.musicEnabled = musicEnabled;
      if (changed) {
        if (this.musicEnabled) this.startMusic();
        else this.stopMusic();
      }
    }
  }

  vibrate(pattern = 18) {
    if (
      this.vibrationEnabled &&
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(pattern);
    }
  }

  playTone({
    freq = 440,
    endFreq = null,
    duration = 0.12,
    type = "sine",
    volume = 0.12,
    delay = 0,
  }) {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 13 Mandatory Game Sound Effects (PDF Section 80)
  playClick() {
    this.playTone({ freq: 520, endFreq: 640, duration: 0.06, volume: 0.08 });
  }

  playMove() {
    this.playTone({
      freq: 210,
      endFreq: 275,
      duration: 0.055,
      type: "triangle",
      volume: 0.06,
    });
  }

  playApple(type = "normal") {
    this.vibrate(22);
    if (type === "golden") {
      this.playTone({ freq: 587, duration: 0.09, volume: 0.13, delay: 0 });
      this.playTone({ freq: 784, duration: 0.11, volume: 0.13, delay: 0.07 });
      this.playTone({ freq: 1046, duration: 0.18, volume: 0.14, delay: 0.14 });
      return;
    }
    this.playTone({ freq: 440, endFreq: 660, duration: 0.09, volume: 0.12 });
    this.playTone({
      freq: 660,
      endFreq: 880,
      duration: 0.11,
      volume: 0.11,
      delay: 0.06,
    });
  }

  playPortal() {
    this.vibrate([25, 30, 40]);
    [392, 494, 587, 784].forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: 0.16,
        type: "sine",
        volume: 0.11,
        delay: idx * 0.06,
      });
    });
  }

  playFailure() {
    this.vibrate([60, 40, 80]);
    this.playTone({
      freq: 320,
      endFreq: 180,
      duration: 0.22,
      type: "sawtooth",
      volume: 0.1,
    });
    this.playTone({
      freq: 220,
      endFreq: 110,
      duration: 0.28,
      type: "sawtooth",
      volume: 0.1,
      delay: 0.16,
    });
  }

  playRevive() {
    this.vibrate(30);
    [330, 440, 554, 659].forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: 0.14,
        type: "triangle",
        volume: 0.12,
        delay: idx * 0.07,
      });
    });
  }

  playBooster() {
    this.playTone({
      freq: 480,
      endFreq: 960,
      duration: 0.18,
      type: "triangle",
      volume: 0.12,
    });
  }

  playHint() {
    this.playTone({ freq: 659, duration: 0.1, volume: 0.1 });
    this.playTone({ freq: 880, duration: 0.16, volume: 0.1, delay: 0.09 });
  }

  playCoinReward() {
    this.playTone({ freq: 988, duration: 0.08, volume: 0.11 });
    this.playTone({ freq: 1319, duration: 0.18, volume: 0.12, delay: 0.07 });
  }

  playDoubleReward() {
    [523, 659, 784, 1046, 1319].forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: 0.12,
        volume: 0.11,
        delay: idx * 0.055,
      });
    });
  }

  playLevelComplete() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: 0.18,
        type: "triangle",
        volume: 0.13,
        delay: idx * 0.09,
      });
    });
  }

  playStarAward(starIndex = 0) {
    const notes = [659, 784, 1046];
    this.playTone({
      freq: notes[starIndex] || 880,
      duration: 0.16,
      volume: 0.11,
    });
  }

  playAchievement() {
    [440, 554, 659, 880].forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: 0.15,
        volume: 0.11,
        delay: idx * 0.07,
      });
    });
  }

  // Gentle Background Music Loop (PDF Section 81)
  startMusic() {
    if (!this.musicEnabled || this.musicTimer) return;
    const melody = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 349.2];

    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || !this.soundEnabled) return;
      const ctx = this.getContext();
      if (!ctx || ctx.state !== "running") return;

      const freq = melody[this.noteIndex % melody.length];
      this.noteIndex += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    }, 650);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundManager = new SoundManager();
