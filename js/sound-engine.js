/* ==========================================================================
   MINDEASE — PROCEDURAL WEB AUDIO SOUNDSCAPE ENGINE
   ========================================================================== */

const SoundEngine = {
  ctx: null,
  channels: {
    rain: { active: false, source: null, filter: null, gainNode: null },
    ocean: { active: false, source: null, lfo: null, lfoGain: null, gainNode: null },
    forest: { active: false, source: null, filter: null, lfo: null, gainNode: null },
    drone: { active: false, osc1: null, osc2: null, gainNode: null }
  },
  
  /** Initialize sound cards listeners and volumes */
  init() {
    this.cacheDom();
    this.bindEvents();
  },

  cacheDom() {
    this.soundCards = document.querySelectorAll('.sound-card');
    this.stopAllBtn = document.getElementById('sound-stop-all');
  },

  bindEvents() {
    this.soundCards.forEach(card => {
      const type = card.getAttribute('data-sound');
      const toggleBtn = card.querySelector('.sound-toggle-btn');
      const volSlider = card.querySelector('.sound-volume');

      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => this.toggleChannel(type, card));
      }

      if (volSlider) {
        volSlider.addEventListener('input', (e) => {
          this.setVolume(type, parseFloat(e.target.value));
        });
      }
    });

    if (this.stopAllBtn) {
      this.stopAllBtn.addEventListener('click', () => this.stopAll());
    }
  },

  /** Start or stop a specific ambient channel */
  toggleChannel(name, cardElement) {
    // Lazy initialize AudioContext on user interaction
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }

    // Resume AudioContext if suspended (browser security)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const chan = this.channels[name];
    if (chan.active) {
      this.stopChannel(name);
      cardElement.classList.remove('playing');
      cardElement.querySelector('.sound-toggle-btn').textContent = '▶';
    } else {
      this.startChannel(name);
      cardElement.classList.add('playing');
      cardElement.querySelector('.sound-toggle-btn').textContent = '■';
      
      // Set initial volume from slider
      const vol = parseFloat(cardElement.querySelector('.sound-volume').value);
      this.setVolume(name, vol);
    }
  },

  /** Set up and launch Web Audio API nodes */
  startChannel(name) {
    const chan = this.channels[name];
    chan.active = true;

    chan.gainNode = this.ctx.createGain();
    chan.gainNode.connect(this.ctx.destination);

    if (name === 'rain') {
      // 🌧️ Rain: White noise filtered through lowpass
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      chan.source = this.ctx.createBufferSource();
      chan.source.buffer = noiseBuffer;
      chan.source.loop = true;

      chan.filter = this.ctx.createBiquadFilter();
      chan.filter.type = 'lowpass';
      chan.filter.frequency.setValueAtTime(900, this.ctx.currentTime);
      chan.filter.Q.setValueAtTime(1, this.ctx.currentTime);

      chan.source.connect(chan.filter);
      chan.filter.connect(chan.gainNode);
      chan.source.start(0);

    } else if (name === 'ocean') {
      // 🌊 Ocean: White noise modulated by LFO (Low-frequency oscillator)
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      chan.source = this.ctx.createBufferSource();
      chan.source.buffer = noiseBuffer;
      chan.source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(350, this.ctx.currentTime);
      filter.Q.setValueAtTime(2, this.ctx.currentTime);

      // Volume modulator for waves surge
      const modGain = this.ctx.createGain();
      modGain.gain.setValueAtTime(0.15, this.ctx.currentTime);

      chan.lfo = this.ctx.createOscillator();
      chan.lfo.type = 'sine';
      chan.lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // 8 second cycle

      chan.lfoGain = this.ctx.createGain();
      chan.lfoGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

      chan.lfo.connect(chan.lfoGain);
      chan.lfoGain.connect(modGain.gain); // Modulate volume

      chan.source.connect(filter);
      filter.connect(modGain);
      modGain.connect(chan.gainNode);

      chan.lfo.start(0);
      chan.source.start(0);

    } else if (name === 'forest') {
      // 🍃 Forest Wind: Filtered noise with moving cutoff frequency
      const bufferSize = 2 * this.ctx.sampleRate;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      chan.source = this.ctx.createBufferSource();
      chan.source.buffer = noiseBuffer;
      chan.source.loop = true;

      chan.filter = this.ctx.createBiquadFilter();
      chan.filter.type = 'bandpass';
      chan.filter.frequency.setValueAtTime(450, this.ctx.currentTime);
      chan.filter.Q.setValueAtTime(3, this.ctx.currentTime);

      // LFO modulates filter frequency (wind gusts)
      chan.lfo = this.ctx.createOscillator();
      chan.lfo.type = 'sine';
      chan.lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // Wind speed

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(250, this.ctx.currentTime); // Pitch sweep range

      chan.lfo.connect(lfoGain);
      lfoGain.connect(chan.filter.frequency); // Modulate cutoff frequency

      chan.source.connect(chan.filter);
      chan.filter.connect(chan.gainNode);

      chan.lfo.start(0);
      chan.source.start(0);

    } else if (name === 'drone') {
      // 🧘 Drone: Detuned dual oscillators (432Hz / 436Hz) producing theta binaural beat (4Hz)
      chan.osc1 = this.ctx.createOscillator();
      chan.osc1.type = 'triangle';
      chan.osc1.frequency.setValueAtTime(216, this.ctx.currentTime); // Base octave root

      chan.osc2 = this.ctx.createOscillator();
      chan.osc2.type = 'sine';
      chan.osc2.frequency.setValueAtTime(218.5, this.ctx.currentTime); // Detuned for theta wave

      const lpFilter = this.ctx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.setValueAtTime(280, this.ctx.currentTime); // Keep it deep and muddy

      chan.osc1.connect(lpFilter);
      chan.osc2.connect(lpFilter);
      lpFilter.connect(chan.gainNode);

      chan.osc1.start(0);
      chan.osc2.start(0);
    }
  },

  /** Disconnect and tear down audio nodes */
  stopChannel(name) {
    const chan = this.channels[name];
    if (!chan.active) return;
    
    chan.active = false;
    
    try {
      if (chan.source) {
        chan.source.stop();
        chan.source.disconnect();
      }
      if (chan.osc1) {
        chan.osc1.stop();
        chan.osc1.disconnect();
      }
      if (chan.osc2) {
        chan.osc2.stop();
        chan.osc2.disconnect();
      }
      if (chan.lfo) {
        chan.lfo.stop();
        chan.lfo.disconnect();
      }
      if (chan.filter) chan.filter.disconnect();
      if (chan.gainNode) chan.gainNode.disconnect();
    } catch (e) {
      console.warn("Error stopping audio nodes for: " + name, e);
    }

    chan.source = null;
    chan.osc1 = null;
    chan.osc2 = null;
    chan.lfo = null;
    chan.filter = null;
    chan.gainNode = null;
  },

  /** Set gain value for a channel */
  setVolume(name, value) {
    const chan = this.channels[name];
    if (chan.gainNode) {
      // Smooth volume transition to prevent clicks
      chan.gainNode.gain.setTargetAtTime(value, this.ctx.currentTime, 0.05);
    }
  },

  /** Stop all synthesizers and restore UI */
  stopAll() {
    this.soundCards.forEach(card => {
      const type = card.getAttribute('data-sound');
      const chan = this.channels[type];
      if (chan.active) {
        this.stopChannel(type);
        card.classList.remove('playing');
        card.querySelector('.sound-toggle-btn').textContent = '▶';
      }
    });
    App.showToast("All procedural sounds muted.", "success");
  },

  /** Procedural chime sound for timers/alerts */
  triggerChime() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5 pitch
    osc.frequency.exponentialRampToValueAtTime(1046.50, this.ctx.currentTime + 0.15); // Ramp up to C6
    
    gainNode.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2); // Decay
    
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);
    
    osc.start(0);
    osc.stop(this.ctx.currentTime + 1.3);
  }
};

// Initialize procedural audio controls when page finishes loading
document.addEventListener('DOMContentLoaded', () => SoundEngine.init());
