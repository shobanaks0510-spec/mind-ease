/* ==========================================================================
   MINDEASE — REACTIVE STATE MANAGER & PERSISTENCE (LOCALSTORAGE & SQLITE)
   ========================================================================== */

const State = {
  data: {
    user: null, // { username: 'john', isGuest: false }
    logs: [], // Mood logs
    assessments: [], // PSS stress assessments
    theme: 'sage',
    streak: 0,
    lastCheckInDate: null
  },

  /** Initialize state from LocalStorage and sync if online */
  init() {
    this.loadFromLocalStorage();
    
    // Auto-sync if user is logged in
    if (this.data.user && !this.data.user.isGuest) {
      this.syncFromServer();
    }
  },

  /** Read state from localStorage */
  loadFromLocalStorage() {
    const saved = localStorage.getItem('mindease_state');
    if (saved) {
      try {
        this.data = JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse local state", e);
      }
    }
    
    // Set theme on HTML node
    document.documentElement.setAttribute('data-theme', this.data.theme || 'sage');
  },

  /** Persist state to localStorage */
  save() {
    localStorage.setItem('mindease_state', JSON.stringify(this.data));
  },

  /** Set active application theme and update document element */
  setTheme(themeName) {
    this.data.theme = themeName;
    this.save();
    document.documentElement.setAttribute('data-theme', themeName);
    
    // Sync to dots UI
    document.querySelectorAll('.theme-dot').forEach(dot => {
      if (dot.getAttribute('data-theme-val') === themeName) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  },

  /** User session sign-in setup */
  setUser(userObj) {
    this.data.user = userObj;
    this.save();
  },

  /** User session log-out */
  clearUser() {
    this.data.user = null;
    this.data.logs = [];
    this.data.assessments = [];
    this.data.streak = 0;
    this.data.lastCheckInDate = null;
    this.save();
  },

  /** Record a new daily mood check-in */
  async addMoodLog(log) {
    this.data.logs.unshift(log); // newest first
    this.updateStreak(log.date);
    this.save();

    // Trigger dashboard updates if on dashboard
    if (window.Dashboard && typeof window.Dashboard.update === 'function') {
      window.Dashboard.update();
    }

    // Sync to backend SQLite if user is not guest
    if (this.data.user && !this.data.user.isGuest) {
      try {
        const response = await fetch('/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...log,
            username: this.data.user.username
          })
        });
        const resData = await response.json();
        console.log('[Sync] Mood log saved to SQLite DB', resData);
      } catch (err) {
        console.warn('[Sync] SQLite DB offline, saving locally only', err);
      }
    }
  },

  /** Record a new perceived stress assessment */
  async addAssessment(assessment) {
    this.data.assessments.unshift(assessment);
    this.save();

    if (window.Dashboard && typeof window.Dashboard.update === 'function') {
      window.Dashboard.update();
    }

    // Sync to backend SQLite
    if (this.data.user && !this.data.user.isGuest) {
      try {
        const response = await fetch('/api/assessments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...assessment,
            username: this.data.user.username
          })
        });
        const resData = await response.json();
        console.log('[Sync] Assessment saved to SQLite DB', resData);
      } catch (err) {
        console.warn('[Sync] SQLite DB offline, saving locally only', err);
      }
    }
  },

  /** Calculate current streak of consecutive wellness check-in days */
  updateStreak(checkInDateStr) {
    const today = new Date().toISOString().split('T')[0];
    
    if (this.data.lastCheckInDate === checkInDateStr) {
      return; // Already checked in today, no change
    }

    if (!this.data.lastCheckInDate) {
      this.data.streak = 1;
    } else {
      const lastDate = new Date(this.data.lastCheckInDate);
      const newDate = new Date(checkInDateStr);
      const diffTime = Math.abs(newDate - lastDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        this.data.streak += 1;
      } else if (diffDays > 1) {
        this.data.streak = 1; // reset streak
      }
    }
    this.data.lastCheckInDate = checkInDateStr;
  },

  /** Pull historical database entries for logged-in user */
  async syncFromServer() {
    try {
      const response = await fetch('/api/logs');
      if (response.ok) {
        const result = await response.json();
        if (result.logs) {
          // Merge server logs (keeping local duplicates resolves safely)
          const localIds = new Set(this.data.logs.map(l => l.id));
          const newLogs = result.logs.filter(l => !localIds.has(l.id));
          
          // Re-map column formats from SQLite row model to Client JS camelCase fields
          const mappedLogs = newLogs.map(l => ({
            id: l.id,
            date: l.date,
            timestamp: l.timestamp,
            mood: l.mood,
            moodLabel: l.mood_label,
            moodEmoji: l.mood_emoji,
            sleepHours: l.sleep_hours,
            energyLevel: l.energy_level,
            focusLevel: l.focus_level,
            tags: JSON.parse(l.tags || '[]'),
            notes: l.notes
          }));

          this.data.logs = [...mappedLogs, ...this.data.logs];
          this.data.logs.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
        }
      }

      const assessResponse = await fetch('/api/assessments');
      if (assessResponse.ok) {
        const result = await assessResponse.json();
        if (result.assessments) {
          const localIds = new Set(this.data.assessments.map(a => a.id));
          const newAssess = result.assessments.filter(a => !localIds.has(a.id));
          
          const mappedAssess = newAssess.map(a => ({
            id: a.id,
            date: a.date,
            timestamp: a.timestamp,
            score: a.score,
            maxScore: a.max_score,
            level: a.level,
            summary: a.summary,
            categoryScores: JSON.parse(a.category_scores || '{}')
          }));

          this.data.assessments = [...mappedAssess, ...this.data.assessments];
          this.data.assessments.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
        }
      }

      this.save();
      
      if (window.Dashboard && typeof window.Dashboard.update === 'function') {
        window.Dashboard.update();
      }
    } catch (e) {
      console.warn('[Sync] Could not pull from SQLite database server.', e);
    }
  },

  /** Reset all local data storage */
  clearAllData() {
    this.data.logs = [];
    this.data.assessments = [];
    this.data.streak = 0;
    this.data.lastCheckInDate = null;
    this.save();
    
    if (window.Dashboard && typeof window.Dashboard.update === 'function') {
      window.Dashboard.update();
    }
  }
};
