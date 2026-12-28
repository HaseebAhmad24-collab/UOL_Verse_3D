export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this._stepTimer = 0;
    this._birdTimer = 3;
    this._engineOsc = null;
    this._engineGain = null;
  }

  init() {
    if (this.started) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.35;
    this.master.connect(this.ctx.destination);

    // Subtle wind bed
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const wind = this.ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    wind.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 320;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.08;

    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.master);
    wind.start();

    // Golf cart subtle electric hum
    this._engineOsc = this.ctx.createOscillator();
    this._engineOsc.type = 'triangle';
    this._engineOsc.frequency.value = 65;
    this._engineGain = this.ctx.createGain();
    this._engineGain.gain.value = 0;
    this._engineOsc.connect(this._engineGain);
    this._engineGain.connect(this.master);
    this._engineOsc.start();

    this.started = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.35, this.ctx.currentTime, 0.05);
    }
  }

  update(dt, speed, inVehicle) {
    if (!this.started || !this.ctx || this.muted) return;

    // Engine hum when driving
    if (inVehicle) {
      const targetFreq = 62 + Math.min(speed * 4.5, 110);
      this._engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
      this._engineGain.gain.setTargetAtTime(speed > 0.3 ? 0.1 : 0.03, this.ctx.currentTime, 0.08);
    } else {
      this._engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      if (speed > 0.8) {
        this._stepTimer -= dt * (speed > 9 ? 1.5 : 1.0);
        if (this._stepTimer <= 0) {
          this._playFootstep();
          this._stepTimer = 0.42;
        }
      }
    }

    // Occasional bird chirp
    this._birdTimer -= dt;
    if (this._birdTimer <= 0) {
      this._playBirdChirp();
      this._birdTimer = 5 + Math.random() * 8;
    }
  }

  _playFootstep() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115 + Math.random() * 25, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(45, this.ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  _playBirdChirp() {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, t);
    osc.frequency.exponentialRampToValueAtTime(3200, t + 0.06);
    osc.frequency.exponentialRampToValueAtTime(2400, t + 0.12);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.04, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playChime() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      gain.gain.setValueAtTime(0.12, t + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.3);
    });
  }
}
