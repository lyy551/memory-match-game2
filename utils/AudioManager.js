/**
 * 心忆配对 - 音频管理器
 * 使用Web Audio API生成音效，无需外部音频文件
 */

class AudioManager {
  constructor() {
    this.audioContext = null;
    this.soundsEnabled = true;
    this.musicEnabled = true;
    this._initAudioContext();
  }

  _initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API 不支持', e);
    }
  }

  _resumeContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  _playTone(frequency, duration, type = 'sine', volume = 0.3) {
    if (!this.soundsEnabled || !this.audioContext) return;

    this._resumeContext();

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  playFlip() {
    if (!this.soundsEnabled) return;
    this._playTone(800, 0.1, 'sine', 0.2);
    setTimeout(() => this._playTone(1000, 0.1, 'sine', 0.15), 50);
  }

  playMatchSuccess() {
    if (!this.soundsEnabled) return;
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.15, 'sine', 0.25), i * 80);
    });
  }

  playMatchFail() {
    if (!this.soundsEnabled) return;
    this._playTone(200, 0.3, 'triangle', 0.3);
    setTimeout(() => this._playTone(150, 0.3, 'triangle', 0.25), 150);
  }

  playWin() {
    if (!this.soundsEnabled) return;
    const melody = [
      { freq: 523, time: 0 },
      { freq: 659, time: 100 },
      { freq: 784, time: 200 },
      { freq: 1047, time: 300 },
      { freq: 784, time: 400 },
      { freq: 1047, time: 500 },
      { freq: 1319, time: 600 }
    ];
    melody.forEach(note => {
      setTimeout(() => this._playTone(note.freq, 0.2, 'sine', 0.3), note.time);
    });
  }

  playLose() {
    if (!this.soundsEnabled) return;
    const notes = [400, 350, 300, 250];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.25, 'sine', 0.2), i * 150);
    });
  }

  playClick() {
    if (!this.soundsEnabled) return;
    this._playTone(600, 0.05, 'sine', 0.15);
  }

  toggleSounds() {
    this.soundsEnabled = !this.soundsEnabled;
    return this.soundsEnabled;
  }

  isSoundsEnabled() {
    return this.soundsEnabled;
  }
}

window.AudioManager = AudioManager;
