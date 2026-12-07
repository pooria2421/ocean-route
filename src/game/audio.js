export class EngineAudio {
  constructor() {
    this.context = null;
    this.started = false;
    this.rpm = 0;
    this.volume = 0;
    this.nodes = null;
  }

  createNoiseBuffer(context) {
    const length = context.sampleRate * 2;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);

    // Soft, continuous broadband noise for engine airflow and propeller wash.
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = last * 0.82 + white * 0.18;
      data[i] = last;
    }
    return buffer;
  }

  start() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      this.context = new AudioContextClass();
      const ctx = this.context;

      // Main low-frequency diesel body.
      const engine = ctx.createOscillator();
      engine.type = 'sawtooth';
      engine.frequency.value = 48;

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 170;
      engineFilter.Q.value = 0.7;

      const engineGain = ctx.createGain();
      engineGain.gain.value = 0;

      // Sub-bass hull vibration.
      const sub = ctx.createOscillator();
      sub.type = 'triangle';
      sub.frequency.value = 38;
      const subGain = ctx.createGain();
      subGain.gain.value = 0;

      // Higher engine harmonics give the motor a more recognizable diesel tone.
      const harmonic = ctx.createOscillator();
      harmonic.type = 'square';
      harmonic.frequency.value = 96;
      const harmonicFilter = ctx.createBiquadFilter();
      harmonicFilter.type = 'lowpass';
      harmonicFilter.frequency.value = 420;
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0;

      // Repeating firing pulse, kept quiet so it adds texture rather than a beep.
      const firing = ctx.createOscillator();
      firing.type = 'square';
      firing.frequency.value = 13;
      const firingFilter = ctx.createBiquadFilter();
      firingFilter.type = 'lowpass';
      firingFilter.frequency.value = 95;
      const firingGain = ctx.createGain();
      firingGain.gain.value = 0;

      // Filtered noise adds a subtle mechanical / water movement layer.
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx);
      noise.loop = true;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 240;
      noiseFilter.Q.value = 0.55;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0;

      const master = ctx.createGain();
      master.gain.value = 0.72;
      master.connect(ctx.destination);

      engine.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);

      sub.connect(subGain);
      subGain.connect(master);

      harmonic.connect(harmonicFilter);
      harmonicFilter.connect(harmonicGain);
      harmonicGain.connect(master);

      firing.connect(firingFilter);
      firingFilter.connect(firingGain);
      firingGain.connect(master);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(master);

      engine.start();
      sub.start();
      harmonic.start();
      firing.start();
      noise.start();

      this.nodes = {
        engine, engineFilter, engineGain,
        sub, subGain,
        harmonic, harmonicFilter, harmonicGain,
        firing, firingFilter, firingGain,
        noise, noiseFilter, noiseGain,
        master
      };
    }

    this.started = true;
    this.context.resume();
  }

  update(delta, boosting, speed) {
    if (!this.started || !this.context || !this.nodes) return;

    const n = this.nodes;
    const targetRPM = Math.min(Math.max(speed / 0.85, 0), 2.1);
    const desiredRPM = boosting ? 2.35 : targetRPM;
    this.rpm += (desiredRPM - this.rpm) * Math.min(delta * 2.4, 1);

    const now = this.context.currentTime;
    const rpm = this.rpm;
    const engineHz = 43 + rpm * 43;
    const level = (boosting ? 0.115 : 0.045 + rpm * 0.035);
    this.volume += (level - this.volume) * Math.min(delta * 2.5, 1);

    n.engine.frequency.setTargetAtTime(engineHz, now, 0.12);
    n.engineGain.gain.setTargetAtTime(this.volume, now, 0.12);
    n.engineFilter.frequency.setTargetAtTime(145 + rpm * 230, now, 0.15);

    n.sub.frequency.setTargetAtTime(28 + rpm * 17, now, 0.15);
    n.subGain.gain.setTargetAtTime(0.035 + rpm * 0.018, now, 0.15);

    n.harmonic.frequency.setTargetAtTime(engineHz * 2.05, now, 0.12);
    n.harmonicFilter.frequency.setTargetAtTime(300 + rpm * 210, now, 0.15);
    n.harmonicGain.gain.setTargetAtTime(0.006 + rpm * 0.006, now, 0.15);

    n.firing.frequency.setTargetAtTime(10 + rpm * 5.5, now, 0.12);
    n.firingGain.gain.setTargetAtTime(0.006 + rpm * 0.004, now, 0.15);

    n.noiseFilter.frequency.setTargetAtTime(180 + rpm * 170, now, 0.2);
    n.noiseGain.gain.setTargetAtTime(boosting ? 0.025 : 0.009 + rpm * 0.008, now, 0.2);
  }

  stop() {
    if (!this.context || !this.nodes) return;

    const now = this.context.currentTime;
    const n = this.nodes;
    [n.engineGain, n.subGain, n.harmonicGain, n.firingGain, n.noiseGain]
      .forEach((gain) => gain.gain.setTargetAtTime(0, now, 0.18));
    this.started = false;
  }
}

