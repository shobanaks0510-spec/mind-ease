/* ==========================================================================
   MINDEASE — APPLICATION CORE ORCHESTRATION & ROUTING
   ========================================================================== */

const App = {
  activeView: 'home',

  init() {
    this.cacheDom();
    this.bindEvents();
    this.initAmbientCanvas();
  },

  cacheDom() {
    this.heroLandingView = document.getElementById('hero-landing-view');
    this.letsStartBtn = document.getElementById('landing-lets-start-btn');
    this.landingThemeBtn = document.getElementById('landing-theme-btn');
    
    this.mainAppContent = document.getElementById('main-app-content');
    
    // Navbar controls
    this.userNavProfile = document.getElementById('user-nav-profile');
    this.navUsername = document.getElementById('nav-username');
    this.navUserAvatar = document.getElementById('nav-user-avatar');
    this.navLogoutBtn = document.getElementById('nav-logout-btn');
    this.sosNavBtn = document.getElementById('sos-nav-btn');
    this.brandLink = document.querySelector('.brand');
    
    // Theme Dots
    this.themeDots = document.querySelectorAll('.theme-dot');
    
    // Sections
    this.sections = document.querySelectorAll('.section');
    
    // Modals
    this.appMenuModal = document.getElementById('app-menu-modal');
    this.closeAppMenuBtn = document.getElementById('close-app-menu-modal');
    
    // Toast
    this.toastContainer = document.getElementById('toast-container');
    
    // Canvas
    this.ambientCanvas = document.getElementById('ambient-canvas');

    // Activity Hub Tabs
    this.activityTabs = document.querySelectorAll('.activity-tab-btn');
    this.activityPanels = document.querySelectorAll('.activity-panel');
  },

  bindEvents() {
    // Landing navigation button
    if (this.letsStartBtn) {
      this.letsStartBtn.addEventListener('click', () => {
        this.hideLandingView();
        this.showMainApp();
        this.navigate('home');
      });
    }

    // Landing screen theme changer
    if (this.landingThemeBtn) {
      this.landingThemeBtn.addEventListener('click', () => {
        const themes = ['sage', 'ocean', 'lavender', 'dark'];
        const currentTheme = State.data.theme || 'sage';
        const nextIndex = (themes.indexOf(currentTheme) + 1) % themes.length;
        State.setTheme(themes[nextIndex]);
        this.showToast(`Theme switched to: ${themes[nextIndex].toUpperCase()}`, "success");
      });
    }

    // Navbar logout click
    if (this.navLogoutBtn) {
      this.navLogoutBtn.addEventListener('click', () => {
        Auth.logout();
      });
    }

    // Brand click redirects to home
    if (this.brandLink) {
      this.brandLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate('home');
      });
    }

    // Theme selector dots
    this.themeDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const selectedTheme = dot.getAttribute('data-theme-val');
        State.setTheme(selectedTheme);
        this.showToast(`Theme switched to: ${selectedTheme.toUpperCase()}`, "success");
      });
    });

    // Activity Hub Tab switching
    this.activityTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.activityTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const target = tab.getAttribute('data-act');
        this.activityPanels.forEach(panel => {
          if (panel.id === `act-panel-${target}`) {
            panel.style.display = 'block';
          } else {
            panel.style.display = 'none';
          }
        });
        
        this.showToast(`Switched to: ${target.toUpperCase()}`, "success");
      });
    });

    // App Menu modal toggles
    // We bind a custom shortcut key for App Menu or let the brand handle it.
    // In index.html, clicking on menu options triggers them.
    // Let's add double click on brand or open menu from dashboard if requested.
    if (this.closeAppMenuBtn) {
      this.closeAppMenuBtn.addEventListener('click', () => this.closeAppMenu());
    }

    // Make modals close on backdrop click
    window.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop')) {
        e.target.classList.remove('active');
      }
    });

    // Add keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(modal => {
          modal.classList.remove('active');
        });
      }
    });
  },

  /** Screen views router */
  navigate(sectionId) {
    this.activeView = sectionId;
    
    // Hide all sections, display the target section
    this.sections.forEach(sec => {
      if (sec.id === `section-${sectionId}`) {
        sec.classList.add('active');
      } else {
        sec.classList.remove('active');
      }
    });

    // Dispatch custom callbacks for specific section loads
    if (sectionId === 'dashboard' && window.Dashboard && typeof window.Dashboard.init === 'function') {
      window.Dashboard.init();
    } else if (sectionId === 'games' && window.Games && typeof window.Games.init === 'function') {
      window.Games.init();
    } else if (sectionId === 'activities' && window.Breathing && typeof window.Breathing.init === 'function') {
      window.Breathing.init();
    }

    // Smooth scroll top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.showToast(`Navigated to ${sectionId.toUpperCase()}`, "success");
  },

  showLandingView() {
    if (this.heroLandingView) {
      this.heroLandingView.classList.remove('hidden');
    }
  },

  hideLandingView() {
    if (this.heroLandingView) {
      this.heroLandingView.classList.add('hidden');
    }
  },

  showMainApp() {
    if (this.mainAppContent) {
      this.mainAppContent.classList.remove('hidden');
      this.mainAppContent.style.display = 'flex';
      
      // Update nav profile text
      if (State.data.user) {
        if (this.userNavProfile) this.userNavProfile.style.display = 'flex';
        if (this.navUsername) this.navUsername.textContent = State.data.user.username;
        if (this.navUserAvatar) this.navUserAvatar.textContent = State.data.user.username.charAt(0).toUpperCase();
      }
    }
  },

  hideMainApp() {
    if (this.mainAppContent) {
      this.mainAppContent.classList.add('hidden');
      this.mainAppContent.style.display = 'none';
    }
  },

  openAppMenu() {
    if (this.appMenuModal) {
      this.appMenuModal.classList.add('active');
    }
  },

  closeAppMenu() {
    if (this.appMenuModal) {
      this.appMenuModal.classList.remove('active');
    }
  },

  /** Toast popup dispatcher */
  showToast(message, type = "success") {
    if (!this.toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === "success" ? "✨" : "⚠️";
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    
    this.toastContainer.appendChild(toast);
    
    // Auto-destruct node after animation concludes
    setTimeout(() => {
      toast.remove();
    }, 4000);
  },

  /** Render gentle floating background ambient bubbles */
  initAmbientCanvas() {
    if (!this.ambientCanvas) return;
    const ctx = this.ambientCanvas.getContext('2d');
    let width = (this.ambientCanvas.width = window.innerWidth);
    let height = (this.ambientCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = this.ambientCanvas.width = window.innerWidth;
      height = this.ambientCanvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = 20;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 80 + 40,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.15 + 0.05
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const color = isDark ? '78, 205, 196' : '74, 124, 89';

      particles.forEach(p => {
        ctx.beginPath();
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(${color}, ${p.opacity})`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.dx;
        p.y += p.dy;

        // Bounce back inside canvas borders
        if (p.x < -p.radius) p.x = width + p.radius;
        if (p.x > width + p.radius) p.x = -p.radius;
        if (p.y < -p.radius) p.y = height + p.radius;
        if (p.y > height + p.radius) p.y = -p.radius;
      });

      requestAnimationFrame(animate);
    };

    animate();
  }
};

// Bind brand link / navbar controls if menu click occurs
document.addEventListener('DOMContentLoaded', () => {
  App.init();

  // Custom trigger: Double-click navbar title reveals application menu
  const brand = document.querySelector('.brand');
  if (brand) {
    brand.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      App.openAppMenu();
    });
  }
});
