/* ==========================================================================
   MINDEASE — DEMO DATA GENERATOR FOR JOURNAL HISTORY & CHART TRENDS
   ========================================================================== */

const DemoData = {
  init() {
    this.cacheDom();
    this.bindEvents();
  },

  cacheDom() {
    this.loadDemoBtn = document.getElementById('btn-load-demo');
  },

  bindEvents() {
    if (this.loadDemoBtn) {
      this.loadDemoBtn.addEventListener('click', () => this.loadDemoData());
    }
  },

  /** Create 14 days of realistic logs to populate dashboards */
  loadDemoData() {
    const today = new Date();
    const demoLogs = [];
    const demoAssessments = [];

    const moodsPool = [
      { mood: 'calm', label: 'Calm', emoji: '😌', tags: ['Self-Care', 'Nature'] },
      { mood: 'joyful', label: 'Joyful', emoji: '✨', tags: ['Social', 'Relationships'] },
      { mood: 'content', label: 'Content', emoji: '😊', tags: ['Sleep', 'Self-Care'] },
      { mood: 'anxious', label: 'Anxious', emoji: '😰', tags: ['Work', 'Finances'] },
      { mood: 'stressed', label: 'Stressed', emoji: '😫', tags: ['Work', 'Academics'] },
      { mood: 'fatigued', label: 'Fatigued', emoji: '🥱', tags: ['Sleep', 'Health'] },
      { mood: 'sad', label: 'Sad', emoji: '🥺', tags: ['Relationships', 'Social'] }
    ];

    const notesPool = [
      "Had a relaxing morning, practiced box breathing.",
      "Lunch meeting went great, feeling optimistic about the team project.",
      "Tired and slightly overwhelmed with deadlines. Need to wind down.",
      "Had a wonderful deep sleep. Woke up refreshed.",
      "A bit anxious about financial planning today, took a walk in the park.",
      "Had a good conversation with a close friend, mood boosted.",
      "Felt calm and composed during a busy work session."
    ];

    // Generate 14 logs (one per day back in history)
    for (let i = 14; i >= 0; i--) {
      const logDate = new Date(today);
      logDate.setDate(today.getDate() - i);
      
      const dateStr = logDate.toISOString().split('T')[0];
      const isWeekend = logDate.getDay() === 0 || logDate.getDay() === 6;
      
      // Determine general mood based on day type
      let moodObj = moodsPool[0]; // default calm
      if (isWeekend) {
        moodObj = moodsPool[Math.floor(Math.random() * 3)]; // calm, joyful, content
      } else {
        moodObj = moodsPool[Math.floor(Math.random() * moodsPool.length)];
      }

      const sleep = isWeekend ? (7.5 + Math.random() * 2) : (5.5 + Math.random() * 2.5);
      const energy = isWeekend ? Math.floor(7 + Math.random() * 3) : Math.floor(4 + Math.random() * 5);
      const focus = isWeekend ? Math.floor(5 + Math.random() * 4) : Math.floor(6 + Math.random() * 4);
      const note = notesPool[Math.floor(Math.random() * notesPool.length)];

      demoLogs.push({
        id: `demo_log_${Date.now()}_${i}`,
        date: dateStr,
        timestamp: new Date(logDate.setHours(9, 0, 0, 0)).toISOString(),
        mood: moodObj.mood,
        moodLabel: moodObj.label,
        moodEmoji: moodObj.emoji,
        sleepHours: parseFloat(sleep.toFixed(1)),
        energyLevel: energy,
        focusLevel: focus,
        tags: moodObj.tags,
        notes: note
      });
    }

    // Generate 3 mock perceived stress assessments
    const datesAssess = [12, 6, 1];
    const scoresAssess = [16, 11, 6];
    const levelsAssess = ["High Stress", "Moderate Stress", "Low Stress"];
    const summariesAssess = [
      "Your stress levels are elevated. You may feel overwhelmed, physically tense, and low on coping resources.",
      "You are experiencing mild cognitive overload and tension. While you are coping relatively well, taking short self-care pauses will help restore full balance.",
      "You have a highly healthy and resilient relationship with stress right now. Your coping mechanisms are solid, and you feel in control of demands."
    ];

    for (let i = 0; i < 3; i++) {
      const logDate = new Date(today);
      logDate.setDate(today.getDate() - datesAssess[i]);
      
      const dateStr = logDate.toISOString().split('T')[0];
      
      demoAssessments.push({
        id: `demo_assess_${Date.now()}_${i}`,
        date: dateStr,
        timestamp: new Date(logDate.setHours(17, 30, 0, 0)).toISOString(),
        score: scoresAssess[i],
        maxScore: 20,
        level: levelsAssess[i],
        summary: summariesAssess[i],
        categoryScores: { overload: Math.floor(scoresAssess[i]/3), control: Math.floor(scoresAssess[i]/3), tension: Math.floor(scoresAssess[i]/3) }
      });
    }

    // Push into State store
    State.data.logs = [...demoLogs, ...State.data.logs];
    State.data.assessments = [...demoAssessments, ...State.data.assessments];
    
    // De-duplicate if needed
    const logIds = new Set();
    State.data.logs = State.data.logs.filter(l => {
      if (logIds.has(l.date)) return false; // keep one log per day
      logIds.add(l.date);
      return true;
    });

    const assessIds = new Set();
    State.data.assessments = State.data.assessments.filter(a => {
      if (assessIds.has(a.id)) return false;
      assessIds.add(a.id);
      return true;
    });

    // Re-sort
    State.data.logs.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
    State.data.assessments.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Set streak
    State.data.streak = 14;
    State.data.lastCheckInDate = today.toISOString().split('T')[0];

    State.save();

    // Trigger dashboard updates
    if (window.Dashboard && typeof window.Dashboard.update === 'function') {
      window.Dashboard.update();
    }

    App.showToast("14-Day Wellness Demo data successfully pre-populated!", "success");
  }
};

// Initialize demo data script on document ready
document.addEventListener('DOMContentLoaded', () => DemoData.init());
