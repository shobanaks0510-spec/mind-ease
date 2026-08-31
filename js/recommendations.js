/* ==========================================================================
   MINDEASE — CHECK-IN CONTROLLER & TAILORED ACTIVITIES LAUNCHER
   ========================================================================== */

const Recommendations = {
  selectedMood: 'calm',

  init() {
    this.cacheDom();
    this.bindEvents();
  },

  cacheDom() {
    this.form = document.getElementById('mood-checkin-form');
    this.moodBtns = document.querySelectorAll('.mood-btn');
    
    // Sliders & texts
    this.sleepSlider = document.getElementById('sleep-slider');
    this.sleepValText = document.getElementById('sleep-val-text');
    
    this.energySlider = document.getElementById('energy-slider');
    this.energyValText = document.getElementById('energy-val-text');
    
    this.focusSlider = document.getElementById('focus-slider');
    this.notesTextarea = document.getElementById('checkin-notes');
    
    // Tags
    this.tagChips = document.querySelectorAll('.tag-chip');
    
    // Recommendations Container
    this.recContainer = document.getElementById('post-checkin-recommendations');
    this.recCardsGrid = document.getElementById('post-checkin-rec-cards');
  },

  bindEvents() {
    // Mood emojis select
    this.moodBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.moodBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedMood = btn.getAttribute('data-mood');
      });
    });

    // Sleep slider dynamic text
    if (this.sleepSlider) {
      this.sleepSlider.addEventListener('input', (e) => {
        if (this.sleepValText) this.sleepValText.textContent = `${e.target.value} hrs`;
      });
    }

    // Energy slider dynamic text
    if (this.energySlider) {
      this.energySlider.addEventListener('input', (e) => {
        if (this.energyValText) this.energyValText.textContent = `${e.target.value}/10`;
      });
    }

    // Context tags toggle
    this.tagChips.forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('selected');
      });
    });

    // Save Daily Check-In Form Submit
    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  },

  handleSubmit(e) {
    e.preventDefault();

    const selectedBtn = this.form.querySelector('.mood-btn.selected');
    const moodVal = this.selectedMood;
    const moodLabel = selectedBtn ? selectedBtn.querySelector('.mood-label').textContent : 'Calm';
    const moodEmoji = selectedBtn ? selectedBtn.querySelector('.mood-emoji').textContent : '😌';

    const sleepVal = parseFloat(this.sleepSlider.value);
    const energyVal = parseInt(this.energySlider.value);
    const focusVal = parseInt(this.focusSlider.value);

    // Selected tags
    const selectedTags = [];
    this.tagChips.forEach(chip => {
      if (chip.classList.contains('selected')) {
        selectedTags.push(chip.getAttribute('data-tag'));
      }
    });

    const notesVal = this.notesTextarea.value.trim();

    const log = {
      id: `log_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      mood: moodVal,
      moodLabel: moodLabel,
      moodEmoji: moodEmoji,
      sleepHours: sleepVal,
      energyLevel: energyVal,
      focusLevel: focusVal,
      tags: selectedTags,
      notes: notesVal
    };

    State.addMoodLog(log);
    
    // Clear textarea & tags reset
    this.notesTextarea.value = '';
    this.tagChips.forEach(chip => chip.classList.remove('selected'));
    
    // Render tailored recommendations
    this.renderTailoredRecommendations(log);
    
    App.showToast("Daily check-in saved to local journal and synced!", "success");
    
    // Smooth scroll down to recommendations
    if (this.recContainer) {
      this.recContainer.style.display = 'block';
      setTimeout(() => {
        this.recContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    }
  },

  renderTailoredRecommendations(log) {
    if (!this.recCardsGrid) return;
    this.recCardsGrid.innerHTML = '';

    // Generate 3 activities recommendations based on mood profile
    const activities = this.getActivitiesForMood(log.mood);

    activities.forEach(act => {
      const card = document.createElement('div');
      card.className = 'card card-interactive';
      card.style.textAlign = 'center';
      card.style.padding = '1.75rem';
      
      // Execute click launcher action
      card.addEventListener('click', () => {
        this.launchActivity(act.id);
      });

      card.innerHTML = `
        <div style="font-size: 2.2rem; margin-bottom: 0.75rem;">${act.icon}</div>
        <h4 style="margin-bottom: 0.5rem; font-weight: 700;">${act.title}</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.4;">${act.desc}</p>
        <div style="margin-top: 1rem; color: var(--primary); font-weight: 700; font-size: 0.85rem;">Launch Exercise →</div>
      `;

      this.recCardsGrid.appendChild(card);
    });
  },

  getActivitiesForMood(mood) {
    // Basic heuristics
    if (mood === 'anxious' || mood === 'stressed') {
      return [
        { id: 'act_478_breath', icon: '🫁', title: 'Breathing Visualizer', desc: 'Box breathing and 4-7-8 deep vagus nerve cycles.' },
        { id: 'act_54321_ground', icon: '✋', title: '5-4-3-2-1 Grounding', desc: 'Interactive mindfulness de-escalation for panic.' },
        { id: 'act_ocean_sound', icon: '🌊', title: 'Ocean Waves sound', desc: 'Binaural drone and waves surge Web Audio mixer.' }
      ];
    } else if (mood === 'fatigued' || mood === 'sad') {
      return [
        { id: 'act_body_scan', icon: '🧘', title: 'Body Scan PMR', desc: 'Guided muscle groups tension and relaxation cycles.' },
        { id: 'act_gratitude', icon: '🍯', title: 'Gratitude Jar', desc: 'Write positive reflections to collect in a jar.' },
        { id: 'act_cbt_reframing', icon: '🧠', title: 'CBT Thought Reframer', desc: 'Identify cognitive distortions and reframe them.' }
      ];
    } else {
      // joyful, content, calm
      return [
        { id: 'act_gratitude', icon: '🍯', title: 'Gratitude Jar', desc: 'Deepen positive neuroplasticity by logging reflections.' },
        { id: 'act_cbt_reframing', icon: '🧠', title: 'CBT Thought Reframer', desc: 'Strengthen healthy, balanced mind habits.' },
        { id: 'act_games_hub', icon: '🎮', title: 'Zen Games Arcade', desc: 'Playful stress-busters: fast UNO and car racing.' }
      ];
    }
  },

  /** Launch popup modal containing the specific activity interactive interface */
  launchActivity(id) {
    if (id === 'act_478_breath') {
      App.navigate('activities');
      // Set to breathing tab
      const tab = document.querySelector('.activity-tab-btn[data-act="breathing"]');
      if (tab) tab.click();
    } else if (id === 'act_ocean_sound') {
      App.navigate('activities');
      const tab = document.querySelector('.activity-tab-btn[data-act="sound"]');
      if (tab) tab.click();
      
      // Auto-trigger ocean waves surge play
      setTimeout(() => {
        const oceanCard = document.querySelector('.sound-card[data-sound="ocean"]');
        if (oceanCard && !oceanCard.classList.contains('playing')) {
          const btn = oceanCard.querySelector('.sound-toggle-btn');
          if (btn) btn.click();
        }
      }, 500);
    } else if (id === 'act_games_hub') {
      App.navigate('games');
    } else {
      // Open dynamic wellness modals (Grounding, CBT, Body Scan, Gratitude Jar)
      this.openActivityModal(id);
    }
  },

  openActivityModal(id) {
    // Tear down any existing modal first
    const oldModal = document.getElementById('dynamic-activity-modal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'dynamic-activity-modal';
    modal.className = 'modal-backdrop active';
    
    let contentHtml = '';
    
    if (id === 'act_54321_ground') {
      contentHtml = this.getGroundingHtml();
    } else if (id === 'act_cbt_reframing') {
      contentHtml = this.getCbtHtml();
    } else if (id === 'act_body_scan') {
      contentHtml = this.getBodyScanHtml();
    } else if (id === 'act_gratitude') {
      contentHtml = this.getGratitudeHtml();
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 520px;">
        <button class="modal-close-btn" onclick="document.getElementById('dynamic-activity-modal').remove()">✕</button>
        ${contentHtml}
      </div>
    `;

    document.body.appendChild(modal);

    // Bind custom elements callbacks
    if (id === 'act_54321_ground') this.bindGroundingLogic();
    if (id === 'act_cbt_reframing') this.bindCbtLogic();
    if (id === 'act_body_scan') this.bindBodyScanLogic();
    if (id === 'act_gratitude') this.bindGratitudeLogic();
  },

  /* ==========================================================================
     5-4-3-2-1 SENSORY GROUNDING WIZARD
     ========================================================================== */
  getGroundingHtml() {
    return `
      <div style="text-align: center;">
        <span class="badge" style="margin-bottom: 0.5rem;">✋ Sensory Grounding</span>
        <h3 style="margin-bottom: 1rem;">5-4-3-2-1 Grounding</h3>
        
        <div id="grounding-step-container" style="min-height: 180px; display: flex; flex-direction: column; justify-content: center; align-items: center;">
          <div class="grounding-step-circle">5</div>
          <h4 style="margin-bottom: 0.5rem; font-weight: 700;">Acknowledge 5 things you can SEE around you.</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 320px;">
            Let your eyes scan the room. Notice colors, shapes, light reflections, or objects.
          </p>
        </div>

        <button id="grounding-next-btn" class="btn btn-primary" style="margin-top: 1.5rem; min-width: 150px;">
          Next Step →
        </button>
      </div>
    `;
  },

  bindGroundingLogic() {
    let step = 5;
    const stepsData = {
      5: { num: 5, icon: '👁️', title: 'SEE', desc: 'Acknowledge 5 things you can see around you.', hint: 'Notice details, patterns of shadows, or subtle colors.' },
      4: { num: 4, icon: '🖐️', title: 'FEEL', desc: 'Acknowledge 4 things you can physically touch.', hint: 'Your clothing texture, the chair support, or warm air drafts.' },
      3: { num: 3, icon: '👂', title: 'HEAR', desc: 'Acknowledge 3 distinct sounds you can hear.', hint: 'Traffic outside, a hum of air conditioning, or rustling leaves.' },
      2: { num: 2, icon: '👃', title: 'SMELL', desc: 'Acknowledge 2 smells in your environment.', hint: 'Fresh laundry, coffee grounds, paper pages, or wooden table scent.' },
      1: { num: 1, icon: '👅', title: 'TASTE', desc: 'Acknowledge 1 taste you can perceive.', hint: 'Mint toothpaste, lingering tea flavor, or just fresh water.' }
    };

    const container = document.getElementById('grounding-step-container');
    const btn = document.getElementById('grounding-next-btn');

    btn.addEventListener('click', () => {
      if (window.SoundEngine) window.SoundEngine.triggerChime();

      step--;
      if (step >= 1) {
        const d = stepsData[step];
        container.innerHTML = `
          <div class="grounding-step-circle" style="background: var(--primary-subtle); color: var(--primary);">${d.num}</div>
          <h4 style="margin-bottom: 0.5rem; font-weight: 700;">${d.title}: ${d.desc}</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 320px;">
            ${d.hint}
          </p>
        `;
        if (step === 1) {
          btn.textContent = "Finish Grounding";
        }
      } else {
        container.innerHTML = `
          <div style="font-size: 3rem; margin-bottom: 0.5rem;">🌿</div>
          <h4 style="margin-bottom: 0.5rem; color: var(--primary-dark); font-weight: 700;">You are here. You are safe.</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted);">
            Sensory loop completed. Your nervous system is anchoring back to the present moment.
          </p>
        `;
        btn.textContent = "Close Sanctuary";
        btn.onclick = () => {
          document.getElementById('dynamic-activity-modal').remove();
          App.showToast("Grounding complete.", "success");
        };
      }
    });
  },

  /* ==========================================================================
     CBT COGNITIVE THOUGHT REFRAMER
     ========================================================================== */
  getCbtHtml() {
    return `
      <div>
        <div style="text-align: center; margin-bottom: 1.25rem;">
          <span class="badge">🧠 Cognitive Reframer</span>
          <h3 style="margin-top: 0.5rem;">CBT Thought Reframer</h3>
        </div>
        
        <form id="cbt-form" style="display: flex; flex-direction: column; gap: 0.85rem;">
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label" for="cbt-automatic">Automatic Negative Thought (ANT)</label>
            <textarea id="cbt-automatic" class="form-textarea" placeholder="e.g. 'I'm completely messing up my career because I missed this single deadline.'" required style="min-height: 80px;"></textarea>
          </div>

          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label" for="cbt-distortion">Identify Cognitive Distortion</label>
            <select id="cbt-distortion" class="form-input" style="padding: 0.65rem;" required>
              <option value="catastrophizing">Catastrophizing (Assuming worst outcomes)</option>
              <option value="all-or-nothing">All-or-Nothing (Black & White thinking)</option>
              <option value="mind-reading">Mind Reading (Assuming thoughts of others)</option>
              <option value="emotional-reasoning">Emotional Reasoning (Feelings as facts)</option>
              <option value="overgeneralization">Overgeneralization (Unending pattern of defeat)</option>
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label" for="cbt-reframe">Rational & Compassionate Reframe</label>
            <textarea id="cbt-reframe" class="form-textarea" placeholder="e.g. 'Missing a deadline is unfortunate, but it happens. I have a track record of good work. I will communicate the new ETA.'" required style="min-height: 80px;"></textarea>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;">
            Save Reframe & Calm Mind 🌱
          </button>
        </form>
      </div>
    `;
  },

  bindCbtLogic() {
    const form = document.getElementById('cbt-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const aut = document.getElementById('cbt-automatic').value.trim();
      const dist = document.getElementById('cbt-distortion').value;
      const ref = document.getElementById('cbt-reframe').value.trim();

      const log = {
        id: `cbt_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toISOString(),
        type: 'CBT Thought Reframe',
        notes: `Distortion: ${dist.toUpperCase()}\nANT: "${aut}"\nReframe: "${ref}"`
      };

      // Push to State logs
      State.addMoodLog({
        id: log.id,
        date: log.date,
        timestamp: log.timestamp,
        mood: 'calm',
        moodLabel: 'Reframed',
        moodEmoji: '🧠',
        sleepHours: 7.5,
        energyLevel: 6,
        focusLevel: 7,
        tags: ['Self-Care'],
        notes: `Thought Reframed: ANT: "${aut}" -> Reframe: "${ref}"`
      });

      document.getElementById('dynamic-activity-modal').remove();
      App.showToast("CBT reframe saved to journal database!", "success");
    });
  },

  /* ==========================================================================
     🧘 SOMATIC PROGRESSIVE MUSCLE RELAXATION (PMR)
     ========================================================================== */
  getBodyScanHtml() {
    return `
      <div style="text-align: center;">
        <span class="badge" style="margin-bottom: 0.5rem;">🧘 Somatic PMR</span>
        <h3 style="margin-bottom: 1rem;">Mindful Body Scan</h3>
        
        <div style="margin-bottom: 1.25rem;">
          <label class="form-label" style="justify-content: center; margin-bottom: 0.5rem;">Select Focus Area</label>
          <select id="pmr-group-select" class="form-input" style="padding: 0.55rem; max-width: 280px; margin: 0 auto;">
            <option value="Shoulders & Neck">Shoulders & Neck</option>
            <option value="Face & Jaw">Face & Jaw</option>
            <option value="Hands & Arms">Hands & Forearms</option>
            <option value="Chest & Abdomen">Chest & Core</option>
            <option value="Feet & Legs">Legs & Feet</option>
          </select>
        </div>

        <div id="pmr-timer-box" style="background: var(--bg-primary); padding: 1.5rem; border-radius: var(--radius-md); min-height: 140px; display: flex; flex-direction: column; justify-content: center; align-items: center; border: 1px solid var(--border-subtle);">
          <div id="pmr-state-label" style="font-weight: 700; font-size: 1.15rem; margin-bottom: 0.5rem; color: var(--text-main);">Tense muscle group tight...</div>
          <div id="pmr-countdown" style="font-size: 3rem; font-family: var(--font-display); font-weight: 700; color: var(--accent-color); line-height: 1;">8</div>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.5rem; max-width: 260px;">
            Squeeze muscles tightly, holding your breath.
          </p>
        </div>

        <button id="pmr-start-btn" class="btn btn-primary" style="margin-top: 1.5rem; width: 180px;">
          Start Guided Scan
        </button>
      </div>
    `;
  },

  bindBodyScanLogic() {
    const select = document.getElementById('pmr-group-select');
    const startBtn = document.getElementById('pmr-start-btn');
    const stateLabel = document.getElementById('pmr-state-label');
    const countdown = document.getElementById('pmr-countdown');
    const timerBox = document.getElementById('pmr-timer-box');
    const description = timerBox.querySelector('p');

    let isPmrActive = false;
    let pmrInterval = null;

    startBtn.addEventListener('click', () => {
      if (isPmrActive) {
        // Stop
        clearInterval(pmrInterval);
        isPmrActive = false;
        startBtn.textContent = 'Start Guided Scan';
        stateLabel.textContent = 'Select muscle group';
        countdown.textContent = '8';
        description.textContent = 'Squeeze muscles tightly, holding your breath.';
        select.disabled = false;
      } else {
        isPmrActive = true;
        select.disabled = true;
        startBtn.textContent = 'Stop Timer';
        
        let tensePhase = true;
        let count = 8;
        
        stateLabel.textContent = `TENSE your ${select.value}!`;
        countdown.textContent = count;
        countdown.style.color = 'var(--accent-color)';
        description.textContent = 'Squeeze the muscles as hard as you comfortably can, holding breath.';
        
        if (window.SoundEngine) window.SoundEngine.triggerChime();

        pmrInterval = setInterval(() => {
          count--;
          countdown.textContent = count;

          if (count <= 0) {
            if (tensePhase) {
              // Switch to release
              tensePhase = false;
              count = 12;
              stateLabel.textContent = `RELEASE and Relax!`;
              countdown.textContent = count;
              countdown.style.color = '#48bb78';
              description.textContent = 'Exhale fully. Let the muscle group completely melt and sag. Feel the warm blood flow.';
              if (window.SoundEngine) window.SoundEngine.triggerChime();
            } else {
              // Completed
              clearInterval(pmrInterval);
              isPmrActive = false;
              startBtn.textContent = 'Start Guided Scan';
              stateLabel.textContent = 'Scan Completed!';
              countdown.textContent = '✓';
              countdown.style.color = 'var(--primary)';
              description.textContent = 'Check-in: Notice the contrast between tension and deep relaxation.';
              select.disabled = false;

              if (window.SoundEngine) window.SoundEngine.triggerChime();

              // Log achievement
              State.addMoodLog({
                id: `pmr_${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                timestamp: new Date().toISOString(),
                mood: 'calm',
                moodLabel: 'Relaxed',
                moodEmoji: '🧘',
                sleepHours: 7.5,
                energyLevel: 8,
                focusLevel: 8,
                tags: ['Self-Care'],
                notes: `Completed somatic progressive muscle relaxation (PMR) scan on ${select.value}.`
              });
              App.showToast("Muscle scan relaxation saved to journal!", "success");
            }
          }
        }, 1000);
      }
    });

    // Handle closing cleanup
    const modal = document.getElementById('dynamic-activity-modal');
    modal.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-close-btn') || e.target.classList.contains('modal-backdrop')) {
        clearInterval(pmrInterval);
      }
    });
  },

  /* ==========================================================================
     🍯 VIRTUAL GRATITUDE JAR
     ========================================================================== */
  getGratitudeHtml() {
    // Load existing gratitude notes
    const localNotes = JSON.parse(localStorage.getItem('mindease_gratitude') || '[]');
    let notesHtml = '';
    localNotes.forEach(n => {
      notesHtml += `<span class="gratitude-note">${n}</span>`;
    });

    return `
      <div>
        <div style="text-align: center; margin-bottom: 1.25rem;">
          <span class="badge">🍯 Gratitude Sanctuary</span>
          <h3 style="margin-top: 0.5rem;">Virtual Gratitude Jar</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted);">Record the small joys, positive moments, or things you appreciate today.</p>
        </div>

        <div id="gratitude-jar" class="gratitude-jar-view" style="margin-bottom: 1.25rem;">
          ${notesHtml || '<div style="color: var(--text-muted); font-size: 0.85rem; width: 100%; text-align: center; margin: auto;">Your gratitude jar is empty. Add a reflection below to begin!</div>'}
        </div>

        <form id="gratitude-form" style="display: flex; gap: 0.5rem;">
          <input type="text" id="gratitude-input" class="form-input" placeholder="e.g. 'A warm cup of tea this morning'" required autocomplete="off">
          <button type="submit" class="btn btn-primary" style="flex-shrink: 0; min-width: 90px;">
            Add Note
          </button>
        </form>
      </div>
    `;
  },

  bindGratitudeLogic() {
    const form = document.getElementById('gratitude-form');
    const input = document.getElementById('gratitude-input');
    const jar = document.getElementById('gratitude-jar');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      const localNotes = JSON.parse(localStorage.getItem('mindease_gratitude') || '[]');
      localNotes.push(text);
      localStorage.setItem('mindease_gratitude', JSON.stringify(localNotes));

      // Append note to jar DOM
      const emptyDiv = jar.querySelector('div');
      if (emptyDiv) emptyDiv.remove();

      const note = document.createElement('span');
      note.className = 'gratitude-note';
      note.textContent = text;
      jar.appendChild(note);
      
      // Auto scroll to bottom
      jar.scrollTop = jar.scrollHeight;
      input.value = '';

      if (window.SoundEngine) window.SoundEngine.triggerChime();

      // Save to server mood log database as well
      State.addMoodLog({
        id: `grate_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toISOString(),
        mood: 'joyful',
        moodLabel: 'Grateful',
        moodEmoji: '🍯',
        sleepHours: 7.5,
        energyLevel: 8,
        focusLevel: 8,
        tags: ['Social', 'Self-Care'],
        notes: `Gratitude Entry: "${text}"`
      });

      App.showToast("Reflection collected in your gratitude jar!", "success");
    });
  }
};

// Initialize recommendations logic when document is ready
document.addEventListener('DOMContentLoaded', () => Recommendations.init());
