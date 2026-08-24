# 🌿 MindEase — Stress Relief & Emotional Wellness Platform

MindEase is an all-in-one, local-first web application designed to help individuals identify, understand, and manage their emotional states and stress levels with ease, privacy, and scientific backing.

---

## ✨ Key Features

1. **Daily Mood Check-In**:
   - Multi-factor check-in with 10 emotional states (Joyful, Calm, Content, Anxious, Stressed, Fatigued, Sad, Frustrated).
   - Sliders for Sleep Duration (hrs), Energy Rating (1-10), and Mental Clarity (1-10).
   - Influencing factor tag chips (Work, Health, Relationships, Finances, etc.) and reflection journal.

2. **Perceived Stress Assessment (PSS-10)**:
   - Validated 10-question evaluation measuring perceived stress, control, and coping confidence.
   - Dynamic gauge visualization with categorized breakdown (Cognitive Overload, Physical Tension, Coping).
   - Immediate tailored recommendations and emergency distress assistance.

3. **Interactive Wellness Practice Hub**:
   - **Breathing Visualizer**: 4 scientifically supported techniques (4-7-8 Relaxing Breath, Box Breathing 4-4-4-4, Resonance 5.5s, Deep Calm 4-2-6) with expanding animated orb and gentle chime audio cues.
   - **Sound Oasis Synthesizer**: Procedural Web Audio engine synthesizing realistic rainfall, ocean wave surges, forest wind, and 432Hz theta binaural drone (100% offline).
   - **5-4-3-2-1 Sensory Grounding Tool**: Step-by-step interactive focus exercise to quickly break panic loops.
   - **CBT Thought Reframer**: Identify cognitive distortions (catastrophizing, mind reading) and create compassionate reframes.
   - **Mindful Body Scan**: Guided somatic tension release timer.
   - **Gratitude Jar**: Interactive jar that collects and stores daily positive reflections.

4. **Progress Dashboard & Analytics**:
   - Donut chart of Mood Distribution.
   - 7/14/30-Day Energy & Sleep Trend Line Charts.
   - 28-day consistency calendar heatmap.
   - Milestone achievement badges.
   - Chronological journal timeline.
   - Automated pattern insights engine.

5. **Safety Guidance & Crisis Resources (SOS)**:
   - 24/7 Crisis helpline directory (988 Lifeline, Crisis Text Line 741741, Trevor Project, International Helplines).
   - Instant "Emergency Ground Me Now" trigger.
   - Clinical checklist on when to seek licensed therapy.

6. **100% Local Privacy & Persistence**:
   - Runs client-side in any modern web browser with `localStorage`.
   - Full JSON Export & Import backup controls.
   - Optional local Python server with SQLite database persistence (`server.py`).

---

## 🚀 How to Run MindEase

### Option A: Quick Open in Browser (Zero Install)
Simply double-click `index.html` or open it with your favorite browser (Chrome, Edge, Firefox, Safari).

### Option B: Local Python Server (Recommended)
MindEase includes a built-in Python server with SQLite persistence:

```powershell
python server.py
```

Then open your browser at:
👉 **`http://localhost:8000`**

To test server health & database initialization:
```powershell
python server.py --test
```

---

## 🎨 Theme Customization
MindEase comes with 4 curated calming color themes accessible via the top navigation bar:
- 🌿 **Gentle Sage** (Default)
- 🌊 **Tranquil Ocean**
- 💜 **Soft Lavender**
- 🌌 **Midnight Calm** (Dark Mode)

---

## 📂 Project Structure

```
mind ease/
├── index.html               # Main semantic HTML5 single-page application
├── server.py                # Python local server + SQLite database API
├── README.md                # Project documentation
├── css/
│   ├── main.css             # Design tokens, typography, reset & theme variables
│   ├── components.css       # Buttons, cards, modals, sliders, and badges
│   ├── activities.css       # Breathing orb, audio mixer, and CBT tool styles
│   └── dashboard.css        # Charts, metrics, calendar, and timeline styles
└── js/
    ├── app.js               # Application orchestration & navigation router
    ├── state.js             # Reactive state manager, local storage & streaks
    ├── sound-engine.js      # Procedural Web Audio ambient synthesizer & chimes
    ├── breathing.js         # Interactive breathing visualizer & cycle counter
    ├── assessment.js        # PSS-10 stress questionnaire & scoring engine
    ├── recommendations.js   # Dynamic personalized recommendation algorithm
    ├── emergency.js         # SOS crisis directory & distress alert modal
    ├── demo-data.js         # 14-day realistic sample data generator
    └── dashboard.js         # Chart.js visualizations, patterns & history
```
