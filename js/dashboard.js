/* ==========================================================================
   MINDEASE — PROGRESS DASHBOARD (CHARTS, CALENDAR HEATMAP & BACKUPS)
   ========================================================================== */

const Dashboard = {
  moodChart: null,
  trendChart: null,
  activePeriod: 14, // days filter for trend charts

  init() {
    this.cacheDom();
    this.bindEvents();
    this.update();
  },

  cacheDom() {
    // Stats
    this.totalLogsText = document.getElementById('stat-total-logs');
    this.streakText = document.getElementById('stat-streak');
    this.avgSleepText = document.getElementById('stat-avg-sleep');
    this.avgEnergyText = document.getElementById('stat-avg-stress'); // Note: element ID maps to 'stat-avg-stress' in HTML
    
    // Insights
    this.insightText = document.getElementById('insight-text');
    
    // Calendar Heatmap Container
    this.heatmapContainer = document.getElementById('calendar-heatmap-container');
    
    // Badges Container
    this.badgesGrid = document.getElementById('dashboard-badges');
    
    // Timeline Container
    this.timelineList = document.getElementById('dashboard-timeline');
    
    // Backup Actions
    this.exportBtn = document.getElementById('btn-export-data');
    this.importBtn = document.getElementById('btn-import-data');
    this.importFileInput = document.getElementById('import-file-input');
    this.clearBtn = document.getElementById('btn-clear-data');
    
    // Trend Period filters
    this.periodButtons = document.querySelectorAll('.time-filter-btn');
  },

  bindEvents() {
    // Backup export
    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => this.exportDataBackup());
    }

    // Backup import
    if (this.importBtn && this.importFileInput) {
      this.importBtn.addEventListener('click', () => this.importFileInput.click());
      this.importFileInput.addEventListener('change', (e) => this.importDataBackup(e));
    }

    // Clear data reset
    if (this.clearBtn) {
      this.clearBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to delete all mood check-ins and history? This cannot be undone.")) {
          State.clearAllData();
          App.showToast("All journal records deleted.", "error");
        }
      });
    }

    // Trend filter periods change
    this.periodButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.periodButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activePeriod = parseInt(btn.getAttribute('data-period'));
        this.renderTrendChart();
      });
    });
  },

  /** Full update redrawing all metrics, timeline list, heatmaps & charts */
  update() {
    const logs = State.data.logs || [];
    
    // 1. Update stats text pills
    this.renderStats(logs);
    
    // 2. Load insights engine text
    this.renderInsights(logs);
    
    // 3. Render charts
    this.renderMoodChart(logs);
    this.renderTrendChart(logs);
    
    // 4. Render Heatmap Calendar Grid
    this.renderHeatmapGrid(logs);
    
    // 5. Compute Milestone achievements
    this.renderMilestoneBadges(logs);
    
    // 6. Populate journal timeline list
    this.renderTimelineHistory(logs);
  },

  renderStats(logs) {
    if (this.totalLogsText) this.totalLogsText.textContent = logs.length;
    if (this.streakText) this.streakText.textContent = `${State.data.streak || 0} days`;

    if (logs.length > 0) {
      const totalSleep = logs.reduce((sum, l) => sum + (l.sleepHours || 0), 0);
      const totalEnergy = logs.reduce((sum, l) => sum + (l.energyLevel || 0), 0);
      
      if (this.avgSleepText) this.avgSleepText.textContent = `${(totalSleep / logs.length).toFixed(1)} hrs`;
      if (this.avgEnergyText) this.avgEnergyText.textContent = `${(totalEnergy / logs.length).toFixed(1)}/10`;
    } else {
      if (this.avgSleepText) this.avgSleepText.textContent = '--';
      if (this.avgEnergyText) this.avgEnergyText.textContent = '--';
    }
  },

  renderInsights(logs) {
    if (!this.insightText) return;
    
    if (logs.length < 3) {
      this.insightText.textContent = "Log at least 3 daily check-ins to unlock pattern insights.";
      return;
    }

    // Simple analysis
    const avgSleep = logs.reduce((sum, l) => sum + (l.sleepHours || 0), 0) / logs.length;
    const avgEnergy = logs.reduce((sum, l) => sum + (l.energyLevel || 0), 0) / logs.length;
    
    // Correlate sleep hours and energy levels
    let correlationMsg = "";
    if (avgSleep < 6.5) {
      correlationMsg = "Your sleep average is low, which correlates with decreased focus and energy ratings. Try targeting 7.5 hours of sleep.";
    } else {
      correlationMsg = "Great sleep habits! Your average of " + avgSleep.toFixed(1) + " hours correlates with high mental focus and composure.";
    }

    // Most common mood
    const moods = logs.map(l => l.mood);
    const modeMood = moods.sort((a,b) =>
      moods.filter(v => v === a).length - moods.filter(v => v === b).length
    ).pop();

    this.insightText.innerHTML = `
      <strong>Mood Pattern:</strong> Your most common mood is <strong>${modeMood.toUpperCase()}</strong>. <br>
      <strong>Sleep-Energy Insights:</strong> ${correlationMsg}
    `;
  },

  /** ChartJS 1: Mood Distribution Donut Chart */
  renderMoodChart(logs) {
    const canvas = document.getElementById('mood-dist-chart');
    if (!canvas) return;

    // Destroy existing chart context
    if (this.moodChart) this.moodChart.destroy();

    if (logs.length === 0) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0,0, canvas.width, canvas.height);
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#888888";
      ctx.textAlign = "center";
      ctx.fillText("No check-in history found.", canvas.width / 2, canvas.height / 2);
      return;
    }

    // Count moods
    const counts = { calm: 0, joyful: 0, content: 0, anxious: 0, stressed: 0, fatigued: 0, sad: 0, angry: 0 };
    logs.forEach(l => {
      const m = l.mood === 'frustrated' ? 'angry' : l.mood;
      if (counts[m] !== undefined) counts[m]++;
    });

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#cbd5e1' : '#475569';

    this.moodChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Calm 😌', 'Joyful ✨', 'Content 😊', 'Anxious 😰', 'Stressed 😫', 'Fatigued 🥱', 'Sad 🥺', 'Frustrated 😤'],
        datasets: [{
          data: [counts.calm, counts.joyful, counts.content, counts.anxious, counts.stressed, counts.fatigued, counts.sad, counts.angry],
          backgroundColor: ['#689e78', '#ecc94b', '#48bb78', '#3182ce', '#e07a5f', '#a089bb', '#e53e3e', '#742a2a'],
          borderWidth: isDark ? 2 : 1,
          borderColor: isDark ? '#121829' : '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              font: { size: 10, family: 'var(--font-sans)' },
              color: textColor
            }
          }
        }
      }
    });
  },

  /** ChartJS 2: Line trends for Sleep & Energy Level */
  renderTrendChart() {
    const canvas = document.getElementById('trend-line-chart');
    if (!canvas) return;

    if (this.trendChart) this.trendChart.destroy();

    const logs = [...(State.data.logs || [])].reverse(); // oldest first for line progression
    
    // Filter to last N days
    const today = new Date();
    const limitDate = new Date();
    limitDate.setDate(today.getDate() - this.activePeriod);

    const filteredLogs = logs.filter(l => new Date(l.date) >= limitDate);

    if (filteredLogs.length === 0) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0,0, canvas.width, canvas.height);
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#888888";
      ctx.textAlign = "center";
      ctx.fillText("Log daily check-ins to see trends.", canvas.width / 2, canvas.height / 2);
      return;
    }

    const labels = filteredLogs.map(l => {
      const date = new Date(l.date);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
    });

    const sleepData = filteredLogs.map(l => l.sleepHours || 0);
    const energyData = filteredLogs.map(l => l.energyLevel || 0);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#cbd5e1' : '#475569';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';

    this.trendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Sleep (Hours) 🌙',
            data: sleepData,
            borderColor: '#3182ce',
            backgroundColor: 'rgba(49, 130, 206, 0.1)',
            tension: 0.3,
            yAxisID: 'y'
          },
          {
            label: 'Energy Rating (1-10) ⚡',
            data: energyData,
            borderColor: '#e07a5f',
            backgroundColor: 'rgba(224, 122, 95, 0.1)',
            tension: 0.3,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 10 } }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            min: 0,
            max: 12,
            grid: { color: gridColor },
            ticks: { color: textColor }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            min: 0,
            max: 10,
            grid: { drawOnChartArea: false }, // avoid double grid lines overlay
            ticks: { color: textColor }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 15,
              color: textColor,
              font: { size: 11 }
            }
          }
        }
      }
    });
  },

  /** 28-Day Consistency Calendar Grid Heatmap */
  renderHeatmapGrid(logs) {
    if (!this.heatmapContainer) return;
    this.heatmapContainer.innerHTML = '';

    const today = new Date();
    const checkInDates = new Set(logs.map(l => l.date));

    // Render 28 boxes working backwards
    for (let i = 27; i >= 0; i--) {
      const dayDate = new Date(today);
      dayDate.setDate(today.getDate() - i);
      const dateStr = dayDate.toISOString().split('T')[0];

      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell';
      
      const dayNum = dayDate.getDate();
      cell.textContent = dayNum;

      const isChecked = checkInDates.has(dateStr);
      if (isChecked) {
        cell.classList.add('checked');
      }

      // Add simple date tooltip on hover
      cell.title = dayDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      this.heatmapContainer.appendChild(cell);
    }
  },

  /** Compute and display achievement rewards */
  renderMilestoneBadges(logs) {
    if (!this.badgesGrid) return;
    this.badgesGrid.innerHTML = '';

    const badges = [
      { id: 'first_step', icon: '🌱', title: 'First Step', desc: 'Complete 1 check-in.', check: () => logs.length >= 1 },
      { id: 'calm_habit', icon: '🧘', title: 'Calm Habit', desc: 'Complete 3 check-ins.', check: () => logs.length >= 3 },
      { id: 'streaker', icon: '🔥', title: 'Streaker', desc: 'Build a 7-day streak.', check: () => State.data.streak >= 7 },
      { id: 'sleep_champ', icon: '💤', title: 'Sleep Champion', desc: 'Log a sleep of 8h+.', check: () => logs.some(l => l.sleepHours >= 8.0) },
      { id: 'self_aware', icon: '📊', title: 'Self Aware', desc: 'Take a stress assessment.', check: () => (State.data.assessments || []).length >= 1 },
      { id: 'gratitude_jar', icon: '🍯', title: 'Gratitude Jar', desc: 'Save gratitude notes.', check: () => {
          const notes = JSON.parse(localStorage.getItem('mindease_gratitude') || '[]');
          return notes.length >= 1;
        } 
      }
    ];

    badges.forEach(b => {
      const isUnlocked = b.check();
      const card = document.createElement('div');
      card.className = `badge-card ${isUnlocked ? 'unlocked' : ''}`;
      
      card.innerHTML = `
        <div class="badge-card-icon">${b.icon}</div>
        <div class="badge-card-title">${b.title}</div>
        <div class="badge-card-desc">${b.desc}</div>
      `;
      
      this.badgesGrid.appendChild(card);
    });
  },

  /** Render timeline journal cards history */
  renderTimelineHistory(logs) {
    if (!this.timelineList) return;
    this.timelineList.innerHTML = '';

    if (logs.length === 0) {
      this.timelineList.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); font-size: 0.95rem; margin: 2rem 0;">
          Your timeline history is empty. Complete a mood check-in to begin your journal journey.
        </div>
      `;
      return;
    }

    logs.forEach(l => {
      const item = document.createElement('div');
      item.className = 'timeline-item';

      const dateObj = new Date(l.timestamp || l.date);
      const timeStr = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
      const dayStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

      // Build tags HTML
      let tagsHtml = '';
      if (l.tags && l.tags.length > 0) {
        tagsHtml = `<div class="timeline-factors">`;
        l.tags.forEach(t => {
          tagsHtml += `<span class="timeline-factor-pill">${t}</span>`;
        });
        tagsHtml += `</div>`;
      }

      // Build notes HTML
      const notesHtml = l.notes ? `<div class="timeline-note">“ ${l.notes} ”</div>` : '';

      item.innerHTML = `
        <div class="timeline-dot">${l.moodEmoji || '😌'}</div>
        <div class="timeline-content">
          <div class="timeline-meta">
            <span class="timeline-date">${dayStr} at ${timeStr}</span>
            <span class="value-pill">${l.moodLabel || 'Calm'}</span>
          </div>
          <div style="font-size: 0.88rem; color: var(--text-main); font-weight: 500;">
            🌙 Sleep: <strong>${l.sleepHours || 0} hrs</strong> | ⚡ Energy: <strong>${l.energyLevel || 0}/10</strong> | 🧠 Focus: <strong>${l.focusLevel || 0}/10</strong>
          </div>
          ${tagsHtml}
          ${notesHtml}
        </div>
      `;

      this.timelineList.appendChild(item);
    });
  },

  /** Export JSON backup file */
  exportDataBackup() {
    const filename = `mindease_backup_${new Date().toISOString().split('T')[0]}.json`;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(State.data));
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    App.showToast("Backup downloaded successfully!", "success");
  },

  /** Read and load imported JSON backup file */
  importDataBackup(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        
        // Basic validity check
        if (importedData.logs && Array.isArray(importedData.logs)) {
          State.data = importedData;
          State.save();
          this.update();
          App.showToast("Backup backup restored successfully!", "success");
        } else {
          App.showToast("Invalid backup JSON format.", "error");
        }
      } catch (err) {
        App.showToast("Failed to read file.", "error");
      }
    };
    reader.readAsText(file);
    this.importFileInput.value = ''; // reset file input
  }
};

// Initialize progress dashboard when DOM completes loading
document.addEventListener('DOMContentLoaded', () => Dashboard.init());
