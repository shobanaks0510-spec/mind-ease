/* ==========================================================================
   MINDEASE — AUTHENTICATION & LOGIN CONTROLLER
   ========================================================================== */

const Auth = {
  isSignUpMode: false,

  init() {
    this.cacheDom();
    this.bindEvents();
    this.checkSession();
  },

  cacheDom() {
    this.loginScreen = document.getElementById('login-screen');
    this.loginForm = document.getElementById('login-form');
    this.usernameInput = document.getElementById('login-username');
    this.passwordInput = document.getElementById('login-password');
    
    this.cardTitle = document.getElementById('login-card-title');
    this.submitBtn = document.getElementById('login-submit-btn');
    this.forgotLink = document.getElementById('login-forgot-link');
    
    this.bottomText = document.getElementById('login-bottom-text');
    this.signupToggleBtn = document.getElementById('login-signup-toggle');
    this.guestBtn = document.getElementById('login-guest-btn');
    
    this.socialBtns = document.querySelectorAll('.login-social-btn');
  },

  bindEvents() {
    if (this.loginForm) {
      this.loginForm.addEventListener('submit', (e) => this.handleSubmit(e));
    }
    
    if (this.signupToggleBtn) {
      this.signupToggleBtn.addEventListener('click', () => this.toggleMode());
    }

    if (this.guestBtn) {
      this.guestBtn.addEventListener('click', () => this.handleGuestAccess());
    }

    if (this.forgotLink) {
      this.forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        App.showToast("Password reset link sent to your recovery channel!", "success");
      });
    }

    this.socialBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const provider = btn.getAttribute('data-provider');
        this.handleSocialLogin(provider);
      });
    });
  },

  /** Check if user is already logged in */
  checkSession() {
    State.init();
    if (State.data.user) {
      this.hideLogin();
      App.showLandingView();
      App.hideMainApp();
    } else {
      this.showLogin();
      App.hideLandingView();
      App.hideMainApp();
    }
  },

  /** Toggle between Login and Sign Up views */
  toggleMode() {
    this.isSignUpMode = !this.isSignUpMode;
    
    if (this.isSignUpMode) {
      this.cardTitle.textContent = "Sign Up";
      this.submitBtn.textContent = "SIGN UP";
      this.bottomText.textContent = "Already have an account?";
      this.signupToggleBtn.textContent = "LOGIN";
      if (this.forgotLink) this.forgotLink.style.display = "none";
    } else {
      this.cardTitle.textContent = "Login";
      this.submitBtn.textContent = "LOGIN";
      this.bottomText.textContent = "Or Sign Up Using";
      this.signupToggleBtn.textContent = "SIGN UP";
      if (this.forgotLink) this.forgotLink.style.display = "block";
    }

    this.usernameInput.value = "";
    this.passwordInput.value = "";
  },

  /** Handle standard credential logins & signups */
  handleSubmit(e) {
    e.preventDefault();
    const username = this.usernameInput.value.trim();
    const password = this.passwordInput.value;

    if (!username || !password) {
      App.showToast("Please fill in all fields.", "error");
      return;
    }

    if (this.isSignUpMode) {
      // Mock Sign Up registration
      App.showToast(`Account created for ${username}! Welcome!`, "success");
    } else {
      // Mock Login validation
      App.showToast(`Welcome back, ${username}!`, "success");
    }

    State.setUser({ username: username, isGuest: false });
    State.syncFromServer(); // Try pulling cloud backup
    this.hideLogin();
    App.showLandingView();
    App.hideMainApp();
  },

  /** Sign in user as Guest Explorer */
  handleGuestAccess() {
    App.showToast("Entering as Guest. Data is saved strictly in local storage.", "success");
    State.setUser({ username: "Guest Explorer", isGuest: true });
    this.hideLogin();
    App.showLandingView();
    App.hideMainApp();
  },

  /** Mock social integrations */
  handleSocialLogin(provider) {
    App.showToast(`Connecting to ${provider}...`, "success");
    setTimeout(() => {
      State.setUser({ username: `SocialUser_${provider}`, isGuest: false });
      this.hideLogin();
      App.showLandingView();
      App.hideMainApp();
    }, 800);
  },

  showLogin() {
    if (this.loginScreen) {
      this.loginScreen.classList.remove('hidden');
      this.loginScreen.style.display = 'flex';
    }
  },

  hideLogin() {
    if (this.loginScreen) {
      this.loginScreen.classList.add('hidden');
      this.loginScreen.style.display = 'none';
    }
  },

  logout() {
    State.clearUser();
    this.showLogin();
    App.hideLandingView();
    App.hideMainApp();
    App.showToast("Logged out successfully.", "success");
  }
};

// Initialize authentication UI when the DOM is ready
document.addEventListener('DOMContentLoaded', () => Auth.init());
