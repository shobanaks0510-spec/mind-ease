/* ==========================================================================
   MINDEASE — WELLNESS GAMES ARCADE (TIC-TAC-TOE, UNO & HIGHWAY CAR RUNNER)
   ========================================================================== */

const Games = {
  activeGame: 'tictactoe',

  init() {
    this.cacheDom();
    this.bindEvents();
    
    // Lazy load the active game
    this.initGame(this.activeGame);
  },

  cacheDom() {
    this.filterTabs = document.querySelectorAll('.game-tab-btn');
    this.panels = document.querySelectorAll('.game-panel');
  },

  bindEvents() {
    this.filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        this.activeGame = tab.getAttribute('data-act') || tab.getAttribute('data-game');
        
        this.panels.forEach(p => {
          if (p.id === `game-panel-${this.activeGame}`) {
            p.style.display = 'block';
          } else {
            p.style.display = 'none';
          }
        });

        // Initialize the selected game
        this.initGame(this.activeGame);
      });
    });
  },

  initGame(gameId) {
    if (gameId === 'tictactoe') {
      TicTacToe.init();
    } else if (gameId === 'uno') {
      Uno.init();
    } else if (gameId === 'cargame') {
      CarGame.init();
    }
  }
};

/* ==========================================================================
   ❌⭕ GAME 1: MINDFUL TIC-TAC-TOE AI
   ========================================================================== */
const TicTacToe = {
  board: Array(9).fill(''),
  currentPlayer: 'X',
  isGameOver: false,
  mode: 'ai', // 'ai' or 'pvp'
  scores: { x: 0, o: 0, draw: 0 },

  init() {
    this.cacheDom();
    this.bindEvents();
    this.resetGame();
  },

  cacheDom() {
    this.boardContainer = document.getElementById('ttt-board');
    this.statusText = document.getElementById('ttt-status');
    this.modeSelect = document.getElementById('ttt-mode-select');
    this.resetBtn = document.getElementById('ttt-reset-btn');
    
    this.scoreXText = document.getElementById('ttt-score-x');
    this.scoreOText = document.getElementById('ttt-score-o');
    this.scoreDrawText = document.getElementById('ttt-score-draw');
  },

  bindEvents() {
    if (this.modeSelect) {
      // Re-bind to prevent double event listeners
      this.modeSelect.onchange = (e) => {
        this.mode = e.target.value;
        this.resetGame();
      };
    }

    if (this.resetBtn) {
      this.resetBtn.onclick = () => this.resetGame();
    }
  },

  resetGame() {
    this.board = Array(9).fill('');
    this.currentPlayer = 'X';
    this.isGameOver = false;
    
    if (this.statusText) this.statusText.textContent = "Your Turn (X)";
    
    this.renderBoard();
  },

  renderBoard() {
    if (!this.boardContainer) return;
    this.boardContainer.innerHTML = '';

    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'ttt-cell';
      cell.textContent = this.board[i];
      if (this.board[i] === 'X') cell.classList.add('x');
      if (this.board[i] === 'O') cell.classList.add('o');

      cell.onclick = () => this.handleCellClick(i);
      this.boardContainer.appendChild(cell);
    }
  },

  handleCellClick(index) {
    if (this.board[index] !== '' || this.isGameOver) return;
    
    // Player move
    this.makeMove(index, this.currentPlayer);

    if (this.isGameOver) return;

    if (this.mode === 'ai') {
      this.currentPlayer = 'O';
      if (this.statusText) this.statusText.textContent = "Zen Bot's Turn (O)...";
      
      // Bot response delay
      setTimeout(() => {
        this.makeBotMove();
      }, 500);
    } else {
      // Pass and Play
      this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
      if (this.statusText) this.statusText.textContent = `Turn: ${this.currentPlayer}`;
    }
  },

  makeMove(index, player) {
    this.board[index] = player;
    this.renderBoard();
    if (window.SoundEngine) window.SoundEngine.triggerChime();

    // Check winner
    const winningCombo = this.checkWin();
    if (winningCombo) {
      this.isGameOver = true;
      this.highlightWinner(winningCombo);
      this.scores[player.toLowerCase()]++;
      this.updateScoresUI();
      if (this.statusText) this.statusText.textContent = `${player} Wins! ✨`;
      App.showToast(`Player ${player} Won!`, "success");
      return;
    }

    // Check draw
    if (!this.board.includes('')) {
      this.isGameOver = true;
      this.scores.draw++;
      this.updateScoresUI();
      if (this.statusText) this.statusText.textContent = "Game Draw 🤝";
      App.showToast("It's a draw!", "success");
    }
  },

  makeBotMove() {
    if (this.isGameOver) return;

    // AI Select index
    const emptyIndices = [];
    this.board.forEach((val, idx) => {
      if (val === '') emptyIndices.push(idx);
    });

    if (emptyIndices.length === 0) return;

    // Simple heuristic: Try to win, block opponent, else take center/corners, else random
    let botIndex = this.findBestIndex('O') // Bot wants to win
      || this.findBestIndex('X') // Block player from winning
      || (this.board[4] === '' ? 4 : null) // Grab center
      || emptyIndices[Math.floor(Math.random() * emptyIndices.length)]; // Random

    this.makeMove(botIndex, 'O');
    
    if (!this.isGameOver) {
      this.currentPlayer = 'X';
      if (this.statusText) this.statusText.textContent = "Your Turn (X)";
    }
  },

  findBestIndex(player) {
    const wins = [
      [0,1,2], [3,4,5], [6,7,8], // Rows
      [0,3,6], [1,4,7], [2,5,8], // Cols
      [0,4,8], [2,4,6]           // Diag
    ];

    for (let c of wins) {
      const pCount = c.filter(idx => this.board[idx] === player).length;
      const emptyCount = c.filter(idx => this.board[idx] === '').length;

      if (pCount === 2 && emptyCount === 1) {
        // Return the empty index in that column
        return c.find(idx => this.board[idx] === '');
      }
    }
    return null;
  },

  checkWin() {
    const wins = [
      [0,1,2], [3,4,5], [6,7,8],
      [0,3,6], [1,4,7], [2,5,8],
      [0,4,8], [2,4,6]
    ];

    for (let c of wins) {
      if (this.board[c[0]] !== '' && this.board[c[0]] === this.board[c[1]] && this.board[c[0]] === this.board[c[2]]) {
        return c;
      }
    }
    return null;
  },

  highlightWinner(combo) {
    const cells = this.boardContainer.children;
    combo.forEach(idx => {
      cells[idx].style.background = 'var(--primary-subtle)';
      cells[idx].style.borderColor = 'var(--primary)';
    });
  },

  updateScoresUI() {
    if (this.scoreXText) this.scoreXText.textContent = this.scores.x;
    if (this.scoreOText) this.scoreOText.textContent = this.scores.o;
    if (this.scoreDrawText) this.scoreDrawText.textContent = this.scores.draw;
  }
};

/* ==========================================================================
   🃏 GAME 2: FAST UNO CARD DUEL
   ========================================================================== */
const Uno = {
  deck: [],
  playerHand: [],
  aiHand: [],
  discardPile: [],
  activeColor: 'red',
  turn: 'player', // 'player' or 'ai'
  isPlaying: false,
  scores: { player: 0, ai: 0 },

  init() {
    this.cacheDom();
    this.bindEvents();
  },

  cacheDom() {
    this.playerHandContainer = document.getElementById('uno-player-hand');
    this.aiHandContainer = document.getElementById('uno-ai-hand');
    
    this.discardCard = document.getElementById('uno-discard-card');
    this.activeColorPill = document.getElementById('uno-active-color-pill');
    this.bannerStatus = document.getElementById('uno-banner-status');
    
    this.dealBtn = document.getElementById('uno-deal-btn');
    this.deckBtn = document.getElementById('uno-deck-btn');
    
    this.scorePlayerText = document.getElementById('uno-score-player');
    this.scoreAiText = document.getElementById('uno-score-ai');
    
    this.colorPickerModal = document.getElementById('uno-color-picker');
  },

  bindEvents() {
    if (this.dealBtn) {
      this.dealBtn.onclick = () => this.startRound();
    }
    if (this.deckBtn) {
      this.deckBtn.onclick = () => this.handlePlayerDraw();
    }

    document.querySelectorAll('.uno-color-choice').forEach(choice => {
      choice.onclick = (e) => {
        const color = e.target.getAttribute('data-color');
        this.selectWildColor(color);
      };
    });
  },

  /** Generate card array structure */
  startRound() {
    this.isPlaying = true;
    this.playerHand = [];
    this.aiHand = [];
    this.discardPile = [];
    
    this.generateDeck();
    this.shuffle(this.deck);
    
    // Deal 7 cards each
    for (let i = 0; i < 7; i++) {
      this.playerHand.push(this.deck.pop());
      this.aiHand.push(this.deck.pop());
    }

    // Set discard card
    let startCard = this.deck.pop();
    // Wild cards cannot start discard pile
    while (startCard.color === 'wild') {
      this.deck.unshift(startCard);
      this.shuffle(this.deck);
      startCard = this.deck.pop();
    }

    this.discardPile.push(startCard);
    this.activeColor = startCard.color;
    
    this.turn = 'player';
    if (this.bannerStatus) this.bannerStatus.textContent = "Your Turn! Play a matching card.";

    this.updateUI();
    App.showToast("UNO round dealt!", "success");
  },

  generateDeck() {
    const colors = ['red', 'blue', 'green', 'yellow'];
    this.deck = [];

    // Numbers 0-9 and special cards
    colors.forEach(col => {
      this.deck.push({ color: col, value: '0' });
      for (let i = 1; i <= 9; i++) {
        this.deck.push({ color: col, value: i.toString() });
        this.deck.push({ color: col, value: i.toString() });
      }
      // Special action cards: Skip & +2 Draw
      for (let k = 0; k < 2; k++) {
        this.deck.push({ color: col, value: 'Skip' });
        this.deck.push({ color: col, value: '+2' });
      }
    });

    // 4 Wild cards
    for (let i = 0; i < 4; i++) {
      this.deck.push({ color: 'wild', value: 'WILD' });
    }
  },

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  },

  updateUI() {
    if (!this.isPlaying) return;

    // 1. Render discard card
    const topCard = this.discardPile[this.discardPile.length - 1];
    if (this.discardCard) {
      this.discardCard.className = `uno-card card-${this.activeColor}`;
      this.discardCard.querySelectorAll('.uno-card-value-corner').forEach(c => c.textContent = topCard.value);
      const center = this.discardCard.querySelector('.uno-card-value-center');
      if (center) center.textContent = topCard.value;
    }
    
    if (this.activeColorPill) {
      this.activeColorPill.textContent = `Active Color: ${this.activeColor.toUpperCase()}`;
      this.activeColorPill.className = `value-pill`;
      this.activeColorPill.style.background = this.activeColor === 'yellow' ? '#ecc94b' : `var(--primary-subtle)`;
      this.activeColorPill.style.color = this.activeColor === 'yellow' ? '#1a202c' : `var(--primary)`;
    }

    // 2. Render Player Hand
    if (this.playerHandContainer) {
      this.playerHandContainer.innerHTML = '';
      this.playerHand.forEach((card, idx) => {
        const cardDiv = document.createElement('div');
        const isPlayable = this.checkCardPlayable(card) && this.turn === 'player';
        cardDiv.className = `uno-card card-${card.color} ${isPlayable ? 'playable' : ''}`;
        
        cardDiv.innerHTML = `
          <span class="uno-card-value-corner">${card.value}</span>
          <span class="uno-card-value-center">${card.value}</span>
          <span class="uno-card-value-corner" style="transform: rotate(180deg); align-self: flex-end;">${card.value}</span>
        `;

        if (isPlayable) {
          cardDiv.onclick = () => this.playPlayerCard(idx);
        }
        this.playerHandContainer.appendChild(cardDiv);
      });
    }

    // 3. Render AI Hand (Face down)
    if (this.aiHandContainer) {
      this.aiHandContainer.innerHTML = '';
      this.aiHand.forEach(() => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'uno-card-back';
        cardDiv.innerHTML = `<span>UNO</span>`;
        this.aiHandContainer.appendChild(cardDiv);
      });
    }

    // 4. Update Scoreboard text
    if (this.scorePlayerText) this.scorePlayerText.textContent = this.scores.player;
    if (this.scoreAiText) this.scoreAiText.textContent = this.scores.ai;
  },

  checkCardPlayable(card) {
    const topCard = this.discardPile[this.discardPile.length - 1];
    return card.color === 'wild' 
      || card.color === this.activeColor 
      || card.value === topCard.value;
  },

  playPlayerCard(idx) {
    if (this.turn !== 'player') return;
    
    const card = this.playerHand.splice(idx, 1)[0];
    this.discardPile.push(card);
    if (window.SoundEngine) window.SoundEngine.triggerChime();

    // Check round win
    if (this.playerHand.length === 0) {
      this.endRound('player');
      return;
    }

    if (card.color === 'wild') {
      this.activeCardIndexForWild = idx; // bookmark reference
      this.openColorPicker();
    } else {
      this.activeColor = card.color;
      this.processCardEffects(card);
    }
  },

  processCardEffects(card) {
    let nextTurn = this.turn === 'player' ? 'ai' : 'player';

    if (card.value === 'Skip') {
      nextTurn = this.turn; // skip next user, stays current
      App.showToast(`${this.turn.toUpperCase()} played SKIP! Extra turn.`, "success");
    } else if (card.value === '+2') {
      const targetHand = this.turn === 'player' ? this.aiHand : this.playerHand;
      for (let i = 0; i < 2; i++) {
        if (this.deck.length === 0) this.repopulateDeck();
        targetHand.push(this.deck.pop());
      }
      nextTurn = this.turn; // Skip target turn
      App.showToast(`${this.turn.toUpperCase()} played +2! Draw 2 cards and Skip.`, "success");
    }

    this.turn = nextTurn;
    this.updateUI();

    if (this.turn === 'ai') {
      if (this.bannerStatus) this.bannerStatus.textContent = "Zen Bot's Turn (AI thinking)...";
      setTimeout(() => this.makeAiMove(), 1200);
    } else {
      if (this.bannerStatus) this.bannerStatus.textContent = "Your Turn! Play a card.";
    }
  },

  openColorPicker() {
    if (this.colorPickerModal) {
      this.colorPickerModal.classList.add('active');
    }
  },

  selectWildColor(color) {
    if (this.colorPickerModal) {
      this.colorPickerModal.classList.remove('active');
    }
    this.activeColor = color;
    this.processCardEffects({ color: 'wild', value: 'WILD' });
  },

  handlePlayerDraw() {
    if (this.turn !== 'player' || !this.isPlaying) return;

    if (this.deck.length === 0) this.repopulateDeck();
    const card = this.deck.pop();
    this.playerHand.push(card);
    if (window.SoundEngine) window.SoundEngine.triggerChime();

    App.showToast("You drew a card.", "success");
    
    // Check if drawn card is playable immediately
    if (this.checkCardPlayable(card)) {
      if (this.bannerStatus) this.bannerStatus.textContent = "You drew a playable card! Click to play it.";
    } else {
      // Pass turn to bot
      this.turn = 'ai';
      if (this.bannerStatus) this.bannerStatus.textContent = "No playable card. Zen Bot's turn...";
      setTimeout(() => this.makeAiMove(), 1200);
    }
    
    this.updateUI();
  },

  makeAiMove() {
    if (!this.isPlaying) return;

    // AI Heuristic: Find first playable card
    const playableIdx = this.aiHand.findIndex(c => this.checkCardPlayable(c));
    
    if (playableIdx >= 0) {
      const card = this.aiHand.splice(playableIdx, 1)[0];
      this.discardPile.push(card);
      if (window.SoundEngine) window.SoundEngine.triggerChime();

      if (this.aiHand.length === 0) {
        this.endRound('ai');
        return;
      }

      if (card.color === 'wild') {
        const colors = ['red', 'blue', 'green', 'yellow'];
        this.activeColor = colors[Math.floor(Math.random() * colors.length)];
        App.showToast(`Zen Bot played WILD and chose: ${this.activeColor.toUpperCase()}`, "success");
      } else {
        this.activeColor = card.color;
      }
      
      this.processCardEffects(card);

    } else {
      // AI draws card
      if (this.deck.length === 0) this.repopulateDeck();
      const card = this.deck.pop();
      this.aiHand.push(card);
      if (window.SoundEngine) window.SoundEngine.triggerChime();

      App.showToast("Zen Bot drew a card.", "success");

      if (this.checkCardPlayable(card)) {
        // AI plays it
        this.aiHand.pop();
        this.discardPile.push(card);
        this.activeColor = card.color === 'wild' ? 'red' : card.color;
        this.processCardEffects(card);
      } else {
        // AI passes
        this.turn = 'player';
        if (this.bannerStatus) this.bannerStatus.textContent = "Zen Bot passed. Your Turn!";
        this.updateUI();
      }
    }
  },

  repopulateDeck() {
    const topCard = this.discardPile.pop();
    this.deck = [...this.discardPile];
    this.shuffle(this.deck);
    this.discardPile = [topCard];
  },

  endRound(winner) {
    this.isPlaying = false;
    if (winner === 'player') {
      this.scores.player++;
      if (this.bannerStatus) this.bannerStatus.textContent = "🏆 You Won the Round! Click 'Deal' for next round.";
      App.showToast("Congratulations! You won the UNO Duel!", "success");
    } else {
      this.scores.ai++;
      if (this.bannerStatus) this.bannerStatus.textContent = "🤖 Zen Bot Won the Round! Click 'Deal' to try again.";
      App.showToast("Zen Bot won this round. Try again!", "error");
    }
    
    // Reset cards render
    this.playerHandContainer.innerHTML = '';
    this.aiHandContainer.innerHTML = '';
    
    this.updateUI();
  }
};

/* ==========================================================================
   🏎️ GAME 3: ZEN HIGHWAY CRUISE (2-D CANVAS PERSPECTIVE RUNNER)
   ========================================================================== */
const CarGame = {
  canvas: null,
  ctx: null,
  animationId: null,
  
  // Game parameters
  gameActive: false,
  score: 0,
  distance: 0,
  coins: 0,
  bestScore: 0,
  
  speed: 0,
  targetSpeed: 60, // km/h base
  maxSpeed: 180,
  
  roadYOffset: 0,
  laneCount: 3,
  playerLane: 1, // center lane (0 = left, 1 = center, 2 = right)
  playerX: 0, // dynamic slide x
  playerTargetX: 0,
  
  obstacles: [],
  sparks: [], // coin pickups
  shields: [],
  
  // Touch key trackers
  keys: { Left: false, Right: false, Boost: false },

  init() {
    this.cacheDom();
    this.bindEvents();
    
    // Restore best score
    this.bestScore = parseInt(localStorage.getItem('mindease_car_best') || '0');
    if (this.bestValText) this.bestValText.textContent = this.bestScore;
    
    // Canvas sizing setup
    this.resizeCanvas();
  },

  cacheDom() {
    this.canvas = document.getElementById('car-canvas');
    if (this.canvas) this.ctx = this.canvas.getContext('2d');
    
    this.startOverlay = document.getElementById('car-start-overlay');
    this.gameoverOverlay = document.getElementById('car-gameover-overlay');
    
    this.startBtn = document.getElementById('car-start-btn');
    this.restartBtn = document.getElementById('car-restart-btn');
    
    // Stats HUD text
    this.distValText = document.getElementById('car-dist-val');
    this.speedValText = document.getElementById('car-speed-val');
    this.coinsValText = document.getElementById('car-coins-val');
    this.bestValText = document.getElementById('car-best-val');
    
    this.finalDistText = document.getElementById('car-final-dist');
    this.finalScoreText = document.getElementById('car-final-score');
    
    // On-screen buttons
    this.btnLeft = document.getElementById('car-btn-left');
    this.btnRight = document.getElementById('car-btn-right');
    this.btnBoost = document.getElementById('car-btn-boost');
  },

  bindEvents() {
    // Start buttons
    if (this.startBtn) {
      this.startBtn.onclick = () => this.startGame();
    }
    if (this.restartBtn) {
      this.restartBtn.onclick = () => this.startGame();
    }

    // Arrow controls
    window.onkeydown = (e) => {
      if (!this.gameActive) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') this.steerLeft();
      if (e.key === 'ArrowRight' || e.key === 'd') this.steerRight();
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') this.keys.Boost = true;
    };

    window.onkeyup = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') this.keys.Boost = false;
    };

    // HUD button controls
    if (this.btnLeft) {
      this.btnLeft.onmousedown = () => this.steerLeft();
      this.btnLeft.ontouchstart = (e) => { e.preventDefault(); this.steerLeft(); };
    }

    if (this.btnRight) {
      this.btnRight.onmousedown = () => this.steerRight();
      this.btnRight.ontouchstart = (e) => { e.preventDefault(); this.steerRight(); };
    }

    if (this.btnBoost) {
      this.btnBoost.onmousedown = () => { this.keys.Boost = true; };
      this.btnBoost.onmouseup = () => { this.keys.Boost = false; };
      this.btnBoost.ontouchstart = (e) => { e.preventDefault(); this.keys.Boost = true; };
      this.btnBoost.ontouchend = (e) => { e.preventDefault(); this.keys.Boost = false; };
    }
  },

  resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = 360;
    this.canvas.height = 512;
  },

  startGame() {
    this.gameActive = true;
    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.speed = 40;
    this.targetSpeed = 60;
    
    this.playerLane = 1;
    this.playerX = 180; // center of canvas
    this.playerTargetX = 180;
    
    this.obstacles = [];
    this.sparks = [];

    // Hide overlays
    if (this.startOverlay) this.startOverlay.style.display = 'none';
    if (this.gameoverOverlay) this.gameoverOverlay.style.display = 'none';

    // Start requestAnimationFrame loop
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = requestAnimationFrame(() => this.gameLoop());
    
    App.showToast("Cruise started! Press Boost to accelerate.", "success");
  },

  steerLeft() {
    if (this.playerLane > 0) {
      this.playerLane--;
      if (window.SoundEngine) window.SoundEngine.triggerChime();
    }
  },

  steerRight() {
    if (this.playerLane < 2) {
      this.playerLane++;
      if (window.SoundEngine) window.SoundEngine.triggerChime();
    }
  },

  gameLoop() {
    if (!this.gameActive) return;

    this.updatePhysics();
    this.drawScene();

    this.animationId = requestAnimationFrame(() => this.gameLoop());
  },

  updatePhysics() {
    // 1. Handle Speed acceleration
    const speedInc = this.keys.Boost ? 4 : 1.5;
    this.targetSpeed = this.keys.Boost ? this.maxSpeed : 60 + Math.floor(this.distance / 10);
    if (this.targetSpeed > this.maxSpeed) this.targetSpeed = this.maxSpeed;

    if (this.speed < this.targetSpeed) {
      this.speed += speedInc;
    } else if (this.speed > this.targetSpeed) {
      this.speed -= 2;
    }

    // 2. Increment distance
    this.distance += (this.speed / 3600) * 10; // delta scale approx
    if (this.distValText) this.distValText.textContent = `${Math.floor(this.distance * 10)}m`;
    if (this.speedValText) this.speedValText.textContent = `${Math.floor(this.speed)} km/h`;

    // 3. Smooth lane interpolation
    const laneWidth = 100;
    const targetX = 80 + this.playerLane * laneWidth;
    this.playerX += (targetX - this.playerX) * 0.25;

    // 4. Generate obstacles & coins
    this.roadYOffset += (this.speed / 10);
    if (this.roadYOffset > 50) this.roadYOffset = 0;

    // Add obstacles randomly
    if (Math.random() < 0.015 && this.obstacles.length < 3) {
      const lane = Math.floor(Math.random() * this.laneCount);
      // Ensure no collision overlaps on immediate spawn
      if (!this.obstacles.some(o => o.lane === lane && o.y < 120)) {
        this.obstacles.push({
          lane: lane,
          y: -100,
          speed: 3 + Math.random() * 4,
          color: ['#e53e3e', '#3182ce', '#805ad5', '#ecc94b'][Math.floor(Math.random() * 4)]
        });
      }
    }

    // Add Sparks/Coins
    if (Math.random() < 0.025 && this.sparks.length < 5) {
      const lane = Math.floor(Math.random() * this.laneCount);
      if (!this.sparks.some(s => s.lane === lane && s.y < 80)) {
        this.sparks.push({
          lane: lane,
          y: -50,
          collected: false
        });
      }
    }

    // 5. Update and filter obstacles
    this.obstacles.forEach(o => {
      o.y += (this.speed / 30) - o.speed; // moving relative to player
    });
    this.obstacles = this.obstacles.filter(o => o.y < 600);

    // Update and filter sparks
    this.sparks.forEach(s => {
      s.y += (this.speed / 30);
    });
    this.sparks = this.sparks.filter(s => s.y < 600 && !s.collected);

    // 6. Collision detection
    // Player bounds approx: width 35, height 65, center at playerX, y = 410
    const playerRect = { x: this.playerX - 17, y: 410, w: 35, h: 65 };

    this.obstacles.forEach(o => {
      const obstacleX = 80 + o.lane * laneWidth;
      const obsRect = { x: obstacleX - 17, y: o.y - 30, w: 34, h: 60 };

      if (this.checkOverlap(playerRect, obsRect)) {
        this.triggerCrash();
      }
    });

    // Coin collection checks
    this.sparks.forEach(s => {
      if (s.collected) return;
      const sparkX = 80 + s.lane * laneWidth;
      const sparkRect = { x: sparkX - 12, y: s.y - 12, w: 24, h: 24 };

      if (this.checkOverlap(playerRect, sparkRect)) {
        s.collected = true;
        this.coins += 10;
        this.score += 25;
        if (this.coinsValText) this.coinsValText.textContent = this.coins;
        if (window.SoundEngine) window.SoundEngine.triggerChime();
      }
    });
  },

  checkOverlap(r1, r2) {
    return r1.x < r2.x + r2.w &&
           r1.x + r1.w > r2.x &&
           r1.y < r2.y + r2.h &&
           r1.y + r1.h > r2.y;
  },

  triggerCrash() {
    this.gameActive = false;
    if (this.animationId) cancelAnimationFrame(this.animationId);

    // Update best score
    const finalScore = Math.floor(this.distance * 10) + this.score;
    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
      localStorage.setItem('mindease_car_best', this.bestScore);
      if (this.bestValText) this.bestValText.textContent = this.bestScore;
    }

    // Populate final values
    if (this.finalDistText) this.finalDistText.textContent = `${Math.floor(this.distance * 10)}m`;
    if (this.finalScoreText) this.finalScoreText.textContent = finalScore;

    if (this.gameoverOverlay) this.gameoverOverlay.style.display = 'flex';
    App.showToast("Road cruise completed!", "error");

    // Write activity log
    State.addMoodLog({
      id: `car_game_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      mood: 'joyful',
      moodLabel: 'Mindful',
      moodEmoji: '🏎️',
      sleepHours: 7.5,
      energyLevel: 9,
      focusLevel: 9,
      tags: ['Self-Care'],
      notes: `Spent time cruising in Zen Car game, scoring: ${finalScore} points.`
    });
  },

  drawScene() {
    if (!this.ctx) return;
    
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    // Clear
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, w, h);

    // Draw perspective lines road
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(w - 30, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Lanes lines separator
    ctx.strokeStyle = '#ecc94b';
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 30]);
    ctx.lineDashOffset = -this.roadYOffset;

    // Left separator
    ctx.beginPath();
    ctx.moveTo(130, 0);
    ctx.lineTo(130, h);
    ctx.stroke();

    // Right separator
    ctx.beginPath();
    ctx.moveTo(230, 0);
    ctx.lineTo(230, h);
    ctx.stroke();

    ctx.setLineDash([]); // Reset line dash

    // Draw Sparks (Coins)
    this.sparks.forEach(s => {
      if (s.collected) return;
      const x = 80 + s.lane * 100;
      
      ctx.fillStyle = '#ecc94b';
      ctx.shadowColor = '#ecc94b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, s.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // reset glow
    });

    // Draw Obstacle Cars
    this.obstacles.forEach(o => {
      const x = 80 + o.lane * 100;
      
      // Car Body
      ctx.fillStyle = o.color;
      ctx.fillRect(x - 15, o.y - 25, 30, 50);
      
      // Roof / Cabin
      ctx.fillStyle = '#111';
      ctx.fillRect(x - 11, o.y - 12, 22, 25);
      
      // Lights
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 12, o.y + 22, 5, 3);
      ctx.fillRect(x + 7, o.y + 22, 5, 3);
    });

    // Draw Player Car
    // Base coordinates playerX, y = 410
    ctx.fillStyle = 'var(--primary)';
    ctx.fillRect(this.playerX - 17, 410, 34, 65);
    
    // Wheels
    ctx.fillStyle = '#000';
    ctx.fillRect(this.playerX - 21, 418, 4, 12);
    ctx.fillRect(this.playerX + 17, 418, 4, 12);
    ctx.fillRect(this.playerX - 21, 450, 4, 12);
    ctx.fillRect(this.playerX + 17, 450, 4, 12);

    // Windshield
    ctx.fillStyle = '#111';
    ctx.fillRect(this.playerX - 11, 430, 22, 14);

    // Headlights (glow if boosting)
    ctx.fillStyle = this.keys.Boost ? '#ffeb3b' : '#ff9800';
    if (this.keys.Boost) {
      ctx.shadowColor = '#ffeb3b';
      ctx.shadowBlur = 15;
    }
    ctx.fillRect(this.playerX - 13, 408, 6, 3);
    ctx.fillRect(this.playerX + 7, 408, 6, 3);
    ctx.shadowBlur = 0; // reset glow
  }
};

// Hook games launcher
document.addEventListener('DOMContentLoaded', () => Games.init());
