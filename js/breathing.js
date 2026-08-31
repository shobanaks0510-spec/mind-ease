/* ==========================================================================
   MINDEASE — WELLNESS HUB (BREATHING VISUALIZER ORB CONTROLLER)
   ========================================================================== */

const Breathing = {
  activeMode: '478',
  isRunning: false,
  timerInterval: null,
  
  cyclesCompleted: 0,
  currentPhaseIdx: 0,
  secondsInPhaseRemaining: 0,

  // Breathing technique patterns (in seconds)
  patterns: {
    '478': [
      { name: 'Inhale', duration: 4, cssClass: 'inhale' },
      { name: 'Hold', duration: 7, cssClass: 'hold' },
      { name: 'Exhale', duration: 8, cssClass: 'exhale' }
    ],
    'box': [
      { name: 'Inhale', duration: 4, cssClass: 'inhale' },
      { name: 'Hold', duration: 4, cssClass: 'hold' },
      { name: 'Exhale', duration: 4, cssClass: 'exhale' },
      { name: 'Hold', duration: 4, cssClass: 'hold' }
    ],
    'resonance': [
      { name: 'Inhale', duration: 5.5, cssClass: 'inhale' },
      { name: 'Exhale', duration: 5.5, cssClass: 'exhale' }
    ],
    'calm': [
      { name: 'Inhale', duration: 4, cssClass: 'inhale' },
      { name: 'Hold', duration: 2, cssClass: 'hold' },
      { name: 'Exhale', duration: 6, cssClass: 'exhale' }
    ]
  },

  descriptions: {
    '478': 'Activates parasympathetic nervous system to quickly alleviate anxiety and invite sleep.',
    'box': 'Used by tactical units to gain composure, improve concentration, and clear cognitive space.',
    'resonance': 'Coaches heart-rate variability and aligns blood pressure oscillations with breath rate.',
    'calm': 'Extended exhalations trigger slow vagus nerve stimulation to decrease high heart rates.'
  },

  init() {
    this.cacheDom();
    this.bindEvents();
    this.updateDescription();
  },

  cacheDom() {
    this.panel = document.getElementById('act-panel-breathing');
    this.modeChips = document.querySelectorAll('.breathing-mode-chip');
    this.descPara = document.getElementById('breathing-technique-desc');
    this.circle = document.getElementById('breathing-circle');
    this.actionText = document.getElementById('breathing-action');
    this.timerText = document.getElementById('breathing-timer');
    this.startBtn = document.getElementById('breathing-start-btn');
    this.cyclesDisplay = document.getElementById('breathing-cycles');
  },

  bindEvents() {
    // Mode toggles
    this.modeChips.forEach(chip => {
      chip.addEventListener('click', () => {
        if (this.isRunning) this.stop();
        this.activeMode = chip.getAttribute('data-mode');
        
        this.modeChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        
        this.updateDescription();
      });
    });

    // Start/Stop button
    if (this.startBtn) {
      this.startBtn.addEventListener('click', () => {
        if (this.isRunning) {
          this.stop();
        } else {
          this.start();
        }
      });
    }
  },

  updateDescription() {
    if (this.descPara) {
      this.descPara.textContent = this.descriptions[this.activeMode];
    }
  },

  /** Start breathing loop */
  start() {
    this.isRunning = true;
    this.cyclesCompleted = 0;
    this.currentPhaseIdx = 0;
    
    if (this.startBtn) {
      this.startBtn.textContent = 'Stop Session';
      this.startBtn.classList.remove('btn-primary');
      this.startBtn.classList.add('btn-secondary');
    }

    if (this.cyclesDisplay) {
      this.cyclesDisplay.textContent = 'Cycles completed: 0';
    }

    this.runPhase();
  },

  /** Handle phase duration loop */
  runPhase() {
    if (!this.isRunning) return;

    const pattern = this.patterns[this.activeMode];
    const currentPhase = pattern[this.currentPhaseIdx];

    // Trigger procedural bell alert
    if (window.SoundEngine && typeof window.SoundEngine.triggerChime === 'function') {
      window.SoundEngine.triggerChime();
    }

    // Set CSS scale animation speed dynamically based on phase duration
    if (this.circle) {
      this.circle.className = `breathing-circle ${currentPhase.cssClass}`;
      this.circle.style.transitionDuration = `${currentPhase.duration}s`;
    }

    if (this.actionText) this.actionText.textContent = currentPhase.name;
    
    this.secondsInPhaseRemaining = currentPhase.duration;
    if (this.timerText) this.timerText.textContent = `${Math.ceil(this.secondsInPhaseRemaining)}s`;

    // Clear previous ticker
    if (this.timerInterval) clearInterval(this.timerInterval);

    // Set 100ms ticker for decimals or 1s ticker for seconds
    const intervalTime = this.activeMode === 'resonance' ? 500 : 1000;
    const decStep = this.activeMode === 'resonance' ? 0.5 : 1;

    this.timerInterval = setInterval(() => {
      this.secondsInPhaseRemaining -= decStep;

      if (this.secondsInPhaseRemaining <= 0) {
        clearInterval(this.timerInterval);
        this.nextPhase();
      } else {
        if (this.timerText) this.timerText.textContent = `${Math.ceil(this.secondsInPhaseRemaining)}s`;
      }
    }, intervalTime);
  },

  /** Move to next breathing state step */
  nextPhase() {
    const pattern = this.patterns[this.activeMode];
    this.currentPhaseIdx++;

    if (this.currentPhaseIdx >= pattern.length) {
      // Completed full cycle!
      this.currentPhaseIdx = 0;
      this.cyclesCompleted++;
      
      if (this.cyclesDisplay) {
        this.cyclesDisplay.textContent = `Cycles completed: ${this.cyclesCompleted}`;
      }

      // Record activity progress logic if logs exist
      if (this.cyclesCompleted === 4) {
        this.recordActivityAchievement();
      }
    }

    this.runPhase();
  },

  /** Stop session and restore default view */
  stop() {
    this.isRunning = false;
    if (this.timerInterval) clearInterval(this.timerInterval);
    
    if (this.startBtn) {
      this.startBtn.textContent = 'Start Breathing';
      this.startBtn.classList.remove('btn-secondary');
      this.startBtn.classList.add('btn-primary');
    }

    if (this.circle) {
      this.circle.className = 'breathing-circle';
      this.circle.style.transitionDuration = '1s';
    }

    if (this.actionText) this.actionText.textContent = 'Ready';
    if (this.timerText) this.timerText.textContent = 'Press Start';
  },

  /** Write completion activity log to database */
  recordActivityAchievement() {
    App.showToast("Mindful breathing session milestone completed! Logged to history.", "success");
    
    // Save to server
    const log = {
      id: `act_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      type: 'Breathing Visualizer',
      duration_minutes: 2,
      feedback: `Completed 4 full cycles of ${this.activeMode.toUpperCase()} breathing.`
    };
    
    // Push via local server sync
    if (State.data.user && !State.data.user.isGuest) {
      fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: log.id,
          date: log.date,
          timestamp: log.timestamp,
          mood: 'calm',
          moodLabel: 'Calm',
          moodEmoji: '😌',
          sleepHours: 7.5,
          energyLevel: 7,
          focusLevel: 8,
          tags: ['Self-Care'],
          notes: log.feedback
        })
      }).catch(err => console.warn(err));
    }
  }
};

// Initialize breathing visualizer when document is ready
document.addEventListener('DOMContentLoaded', () => Breathing.init());
