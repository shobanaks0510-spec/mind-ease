/* ==========================================================================
   MINDEASE — PERCEIVED STRESS ASSESSMENT (PSS-5 SCORING & VISUALIZATION)
   ========================================================================== */

const Assessment = {
  questions: [
    {
      id: 'q1',
      text: 'In the last month, how often have you felt nervous and "stressed"?',
      reverse: false
    },
    {
      id: 'q2',
      text: 'In the last month, how often have you felt that you were unable to control the important things in your life?',
      reverse: false
    },
    {
      id: 'q3',
      text: 'In the last month, how often have you felt confident about your ability to handle your personal problems?',
      reverse: true
    },
    {
      id: 'q4',
      text: 'In the last month, how often have you felt that things were going your way?',
      reverse: true
    },
    {
      id: 'q5',
      text: 'In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?',
      reverse: false
    }
  ],

  options: [
    { label: 'Never', value: 0 },
    { label: 'Almost Never', value: 1 },
    { label: 'Sometimes', value: 2 },
    { label: 'Fairly Often', value: 3 },
    { label: 'Very Often', value: 4 }
  ],

  init() {
    this.cacheDom();
    this.bindEvents();
    this.renderQuestions();
  },

  cacheDom() {
    this.form = document.getElementById('assessment-form');
    this.questionsContainer = document.getElementById('assessment-questions-container');
    this.resultsCard = document.getElementById('assessment-results-card');
    
    this.scoreText = document.getElementById('assessment-score-value');
    this.levelBadge = document.getElementById('assessment-level-badge');
    this.gaugeFill = document.getElementById('assessment-gauge-fill');
    this.summaryText = document.getElementById('assessment-summary-text');
    this.recList = document.getElementById('assessment-rec-list');
    
    this.retakeBtn = document.getElementById('assessment-retake-btn');
  },

  bindEvents() {
    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    if (this.retakeBtn) {
      this.retakeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.resetAssessment();
      });
    }
  },

  /** Dynamically generate radio buttons structures */
  renderQuestions() {
    if (!this.questionsContainer) return;
    this.questionsContainer.innerHTML = '';

    this.questions.forEach((q, idx) => {
      const qGroup = document.createElement('div');
      qGroup.className = 'form-group card';
      qGroup.style.marginBottom = '1.5rem';
      qGroup.style.padding = '1.5rem';
      qGroup.style.background = 'var(--bg-secondary)';

      const qLabel = document.createElement('div');
      qLabel.className = 'form-label';
      qLabel.style.fontSize = '1.05rem';
      qLabel.style.marginBottom = '1rem';
      qLabel.innerHTML = `<span><strong>Question ${idx + 1}:</strong> ${q.text}</span>`;
      qGroup.appendChild(qLabel);

      const optionsWrap = document.createElement('div');
      optionsWrap.style.display = 'flex';
      optionsWrap.style.flexDirection = 'column';
      optionsWrap.style.gap = '0.5rem';

      this.options.forEach(opt => {
        const optLabel = document.createElement('label');
        optLabel.style.display = 'flex';
        optLabel.style.alignItems = 'center';
        optLabel.style.gap = '0.75rem';
        optLabel.style.cursor = 'pointer';
        optLabel.style.padding = '0.5rem 0.75rem';
        optLabel.style.borderRadius = 'var(--radius-sm)';
        optLabel.style.transition = 'background-color var(--transition-fast)';
        
        optLabel.addEventListener('mouseenter', () => {
          optLabel.style.backgroundColor = 'var(--bg-primary)';
        });
        optLabel.addEventListener('mouseleave', () => {
          optLabel.style.backgroundColor = 'transparent';
        });

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = q.id;
        input.value = opt.value;
        input.required = true;
        input.style.accentColor = 'var(--primary)';

        const span = document.createElement('span');
        span.textContent = opt.label;
        span.style.fontSize = '0.95rem';

        optLabel.appendChild(input);
        optLabel.appendChild(span);
        optionsWrap.appendChild(optLabel);
      });

      qGroup.appendChild(optionsWrap);
      this.questionsContainer.appendChild(qGroup);
    });
  },

  /** Compute results score & launch suggestions list */
  handleSubmit(e) {
    e.preventDefault();
    
    let totalScore = 0;
    const categoryScores = {
      overload: 0,
      control: 0,
      tension: 0
    };

    // Calculate answers
    for (const q of this.questions) {
      const selected = this.form.querySelector(`input[name="${q.id}"]:checked`);
      if (!selected) {
        App.showToast("Please answer all questions.", "error");
        return;
      }
      
      const val = parseInt(selected.value);
      const score = q.reverse ? (4 - val) : val;
      totalScore += score;

      // Group into specific clinical dimensions
      if (q.id === 'q1' || q.id === 'q5') {
        categoryScores.overload += score;
      } else if (q.id === 'q2') {
        categoryScores.tension += score;
      } else {
        categoryScores.control += score;
      }
    }

    // Determine Stress Category Level
    let level = "Low Stress";
    let summary = "";
    let levelClass = "green";

    if (totalScore <= 8) {
      level = "Low Stress";
      levelClass = "green";
      summary = "You have a highly healthy and resilient relationship with stress right now. Your coping mechanisms are solid, and you feel in control of life's demands.";
    } else if (totalScore <= 14) {
      level = "Moderate Stress";
      levelClass = "orange";
      summary = "You are experiencing mild cognitive overload and tension. While you are coping relatively well, taking short self-care pauses will help restore full balance.";
    } else {
      level = "High Stress";
      levelClass = "red";
      summary = "Your stress levels are elevated. You may feel overwhelmed, physically tense, and low on coping resources. We strongly recommend immediate mindfulness grounding.";
      
      // Auto-trigger safety warning popup
      setTimeout(() => {
        if (window.Emergency && typeof window.Emergency.openDistressModal === 'function') {
          window.Emergency.openDistressModal(totalScore);
        }
      }, 1500);
    }

    // Save assessment to State store
    const assessment = {
      id: `assess_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      score: totalScore,
      maxScore: 20,
      level: level,
      summary: summary,
      categoryScores: categoryScores
    };

    State.addAssessment(assessment);
    
    // Update Results Display UI
    this.displayResults(assessment, levelClass);
  },

  displayResults(assess, levelClass) {
    if (this.form) this.form.style.display = 'none';
    if (this.resultsCard) {
      this.resultsCard.style.display = 'block';
      this.resultsCard.style.animation = 'scale-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    }

    if (this.scoreText) {
      this.scoreText.textContent = `${assess.score} / 20`;
      this.scoreText.style.color = `var(--primary)`;
    }

    if (this.levelBadge) {
      this.levelBadge.textContent = `${assess.level} (${assess.score}/20)`;
      this.levelBadge.className = `badge`;
      
      if (levelClass === 'green') {
        this.levelBadge.style.background = 'rgba(72, 187, 120, 0.15)';
        this.levelBadge.style.color = '#2f855a';
      } else if (levelClass === 'orange') {
        this.levelBadge.style.background = 'rgba(236, 201, 75, 0.15)';
        this.levelBadge.style.color = '#b7791f';
      } else {
        this.levelBadge.style.background = 'rgba(229, 62, 62, 0.15)';
        this.levelBadge.style.color = '#c53030';
      }
    }

    if (this.gaugeFill) {
      // Calculate width percentage
      const pct = (assess.score / 20) * 100;
      this.gaugeFill.style.width = `${pct}%`;
      
      if (levelClass === 'green') {
        this.gaugeFill.style.background = '#48bb78';
      } else if (levelClass === 'orange') {
        this.gaugeFill.style.background = '#ecc94b';
      } else {
        this.gaugeFill.style.background = '#e53e3e';
      }
    }

    if (this.summaryText) {
      this.summaryText.textContent = assess.summary;
    }

    // Populate tailored actionable checklists
    if (this.recList) {
      this.recList.innerHTML = '';
      const recs = this.getTailoredRecommendations(assess.score);
      recs.forEach(r => {
        const item = document.createElement('div');
        item.style.padding = '0.75rem';
        item.style.borderBottom = '1px solid var(--border-subtle)';
        item.style.fontSize = '0.9rem';
        item.style.display = 'flex';
        item.style.gap = '0.5rem';
        item.innerHTML = `<span>⚡</span><span>${r}</span>`;
        this.recList.appendChild(item);
      });
    }

    App.showToast("Stress calculation completed successfully!", "success");
  },

  getTailoredRecommendations(score) {
    if (score <= 8) {
      return [
        "Continue your current routine; it seems to serve your mental well-being effectively.",
        "Add a 5-minute breathing session in the morning to cement your calm focus.",
        "Log a gratitude journal entry to capture your positive momentum."
      ];
    } else if (score <= 14) {
      return [
        "Take a Box Breathing pause now to slow down mental chatter.",
        "Spend 10 minutes listening to Forest Wind or Ocean Waves procedurally synthesized in the Sound Oasis.",
        "Try to write down one stressful thought and reframe it with the CBT Thought Reframer."
      ];
    } else {
      return [
        "Stop what you are doing and run the 5-4-3-2-1 Sensory Grounding exercise to break active panic loops.",
        "Initiate a 4-7-8 deep relaxation breathing session to trigger parasympathetic vagal recovery.",
        "Consider turning off digital notifications for the next 2 hours."
      ];
    }
  },

  resetAssessment() {
    if (this.form) {
      this.form.reset();
      this.form.style.display = 'block';
    }
    if (this.resultsCard) this.resultsCard.style.display = 'none';
    App.showToast("Assessment reset.", "success");
  }
};

// Initialize perceived stress logic when document is ready
document.addEventListener('DOMContentLoaded', () => Assessment.init());
