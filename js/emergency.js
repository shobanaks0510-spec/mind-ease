/* ==========================================================================
   MINDEASE — SOS EMERGENCY & DISTRESS MITIGATION SYSTEM
   ========================================================================== */

const Emergency = {
  init() {
    this.cacheDom();
    this.bindEvents();
  },

  cacheDom() {
    this.sosNavBtn = document.getElementById('sos-nav-btn');
    this.sosModal = document.getElementById('sos-modal');
    this.closeSosBtn = document.getElementById('close-sos-modal');
    
    this.distressModal = document.getElementById('distress-modal');
    this.closeDistressBtn = document.getElementById('close-distress-modal');
    this.distressMsg = document.getElementById('distress-score-msg');
    
    this.groundBtn = document.getElementById('emergency-ground-btn');
  },

  bindEvents() {
    // Open SOS Modal from Navbar
    if (this.sosNavBtn) {
      this.sosNavBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openSosModal();
      });
    }

    // Close SOS Modal
    if (this.closeSosBtn) {
      this.closeSosBtn.addEventListener('click', () => {
        this.closeSosModal();
      });
    }

    // Close Distress Modal
    if (this.closeDistressBtn) {
      this.closeDistressBtn.addEventListener('click', () => {
        this.closeDistressModal();
      });
    }

    // Launch Grounding from SOS Modal
    if (this.groundBtn) {
      this.groundBtn.addEventListener('click', () => {
        this.closeSosModal();
        if (window.Recommendations && typeof window.Recommendations.launchActivity === 'function') {
          window.Recommendations.launchActivity('act_54321_ground');
        }
      });
    }
  },

  openSosModal() {
    if (this.sosModal) {
      this.sosModal.classList.add('active');
      App.showToast("Emergency Support Resources Loaded.", "error");
    }
  },

  closeSosModal() {
    if (this.sosModal) {
      this.sosModal.classList.remove('active');
    }
  },

  /** Pop safety warning if score exceeds threshold (High Stress) */
  openDistressModal(score) {
    if (this.distressModal) {
      if (this.distressMsg) {
        this.distressMsg.innerHTML = `
          Your recent stress assessment returned a high score of <strong>${score} / 20</strong>, indicating clinical symptoms of acute strain.
          We suggest initiating a calming exercise or checking in with a local support line.
        `;
      }
      this.distressModal.classList.add('active');
    }
  },

  closeDistressModal() {
    if (this.distressModal) {
      this.distressModal.classList.remove('active');
    }
  }
};

// Initialize Emergency modules when DOM completes loading
document.addEventListener('DOMContentLoaded', () => Emergency.init());
