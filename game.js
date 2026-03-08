// game.js — Main game logic

const PLAYER_COLORS = ['#f44336','#2196f3','#4caf50','#ff9800'];
const PLAYER_EMOJIS = ['😎','🤠','🤩','😈'];
const PLAYER_NAMES  = ['Hùng','Lan','Minh','Hoa'];

let G = null; // global game state

// ===== SCREEN NAV =====
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('screen-' + name);
  if (el) el.classList.add('active');
  if (name === 'menu') spawnMenuCoins();
  if (name === 'setup-players') renderPlayerSetup();
}

// ===== MENU COINS =====
function spawnMenuCoins() {
  const container = document.getElementById('menuCoins');
  if (!container) return;
  container.innerHTML = '';
  const coins = ['💰','🪙','💵','💴','💶'];
  for (let i = 0; i < 12; i++) {
    const fc = document.createElement('div');
    fc.className = 'fc';
    fc.textContent = coins[Math.floor(Math.random() * coins.length)];
    fc.style.left = Math.random() * 100 + '%';
    fc.style.animationDelay = Math.random() * 4 + 's';
    fc.style.animationDuration = (3 + Math.random() * 3) + 's';
    container.appendChild(fc);
  }
}

// ===== SETUP =====
let setupPlayers = [];
let gameMode = 'fast';
let diceCount = 2;

function renderPlayerSetup() {
  if (setupPlayers.length === 0) {
    setupPlayers = [{ name: 'Bạn', type: 'human', id: 0 }];
  }
  const list = document.getElementById('players-list');
  list.innerHTML = '';
  setupPlayers.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'player-item';
    div.innerHTML = `
      <div class="player-avatar" style="background:${PLAYER_COLORS[i]}">${PLAYER_EMOJIS[i]}</div>
      <div class="player-info">
        <div class="player-name">${p.name}</div>
        <div class="player-type">${typeLabel(p.type)}</div>
      </div>
      ${i > 0 ? `<button class="player-remove" onclick="removePlayer(${i})">✕</button>` : ''}
    `;
    list.appendChild(div);
  });
}

function typeLabel(t) {
  return { human: '👤 Người', easy: '🤖 Robot Dễ', medium: '🤖 Robot Vừa', hard: '🤖 Robot Khó' }[t] || t;
}

function addPlayer(type) {
  if (setupPlayers.length >= 4) { showToast('Tối đa 4 người chơi!'); return; }
  const i = setupPlayers.length;
  setupPlayers.push({ name: type === 'human' ? `Người ${i+1}` : `Robot ${i+1}`, type, id: i });
  renderPlayerSetup();
}

function removePlayer(idx) {
  if (setupPlayers.length <= 2) { showToast('Cần ít nhất 2 người chơi!'); return; }
  setupPlayers.splice(idx, 1);
  setupPlayers.forEach((p, i) => p.id = i);
  renderPlayerSetup();
}

function selectMode(mode) {
  gameMode = mode;
  document.getElementById('mode-fast').classList.toggle('selected', mode === 'fast');
  document.getElementById('mode-long').classList.toggle('selected', mode === 'long');
}

function selectDice(n) {
  diceCount = n;
  document.getElementById('dice-1').classList.toggle('selected', n === 1);
  document.getElementById('dice-2').classList.toggle('selected', n === 2);
}

// ===== START GAME =====
function startGame() {
  if (setupPlayers.length < 2) { showToast('Cần ít nhất 2 người chơi!'); return; }
  
  const params = gameMode === 'fast'
    ? { startMoney: 12500, salary: 1000, creditLimit: 3000, rentMax: 5.0 }
    : { startMoney: 10000, salary: 200, creditLimit: 1000, rentMax: 1.16 };
  
  // Init game state
  G = {
    players: setupPlayers.map((p, i) => ({
      id: i, name: p.name, type: p.type, emoji: PLAYER_EMOJIS[i], color: PLAYER_COLORS[i],
      money: params.startMoney, position: 0, inJail: false, jailTurns: 0,
      jailCard: false, bankDebt: 0, bankrupt: false,
      ai: p.type !== 'human' ? new RobotAI(p.type) : null,
    })),
    squares: BOARD_SQUARES.map((sq, i) => ({
      ...sq, id: i, owner: null, level: 0,
    })),
    params,
    diceCount,
    currentPlayer: 0,
    phase: 'roll', // 'roll' | 'action'
    rolling: false,
    log: [],
    aiSpeed: document.getElementById('ai-speed')?.value || 'normal',
    lastDice: [1, 1],
    turnCount: 0,
  };
  
  showScreen('game');
  setTimeout(() => initBoard(), 50);
}

function initBoard() {
  const board = document.getElementById('board');
  const size = board.offsetWidth;
  renderBoard(document.getElementById('board-cells'), size);
  renderTokens();
  renderScoreboard();
  updateDiceDisplay([1, 1]);
  addLog('🎮 Trò chơi bắt đầu!', 'log-start');
  startTurn();
}

// ===== TURN MANAGEMENT =====
function startTurn() {
  const p = currentPlayer();
  document.getElementById('current-player-name').textContent = p.name;
  renderScoreboard();
  
  if (p.bankrupt) { nextTurn(); return; }
  
  G.phase = 'roll';
  document.getElementById('btn-roll').disabled = false;
  
  addLog(`🎯 Lượt của ${p.name}`, 'log-start');
  
  if (p.type !== 'human' && p.ai) {
    document.getElementById('btn-roll').disabled = true;
    p.ai.takeTurn(p, G, {
      roll: rollDice,
      handleJail: (pl, decision) => handleJailDecision(pl, decision),
      nextTurn,
    });
  }
}

function nextTurn() {
  if (checkWinner()) return;
  
  do {
    G.currentPlayer = (G.currentPlayer + 1) % G.players.length;
  } while (currentPlayer().bankrupt);
  
  G.turnCount++;
  setTimeout(() => startTurn(), 300);
}

function currentPlayer() {
  return G.players[G.currentPlayer];
}

// ===== DICE =====
function rollDice() {
  if (G.rolling || G.phase !== 'roll') return;
  G.rolling = true;
  document.getElementById('btn-roll').disabled = true;
  
  const p = currentPlayer();
  
  // Handle jail
  if (p.inJail) {
    showJailModal(p);
    G.rolling = false;
    return;
  }
  
  // Animate dice
  const d1 = document.getElementById('die1');
  const d2 = document.getElementById('die2');
  d1.classList.add('rolling');
  if (G.diceCount === 2) d2.classList.add('rolling');
  
  playSound('dice');
  
  setTimeout(() => {
    const r1 = Math.ceil(Math.random() * 6);
    const r2 = G.diceCount === 2 ? Math.ceil(Math.random() * 6) : 0;
    G.lastDice = [r1, r2];
    
    updateDiceDisplay([r1, r2]);
    d1.classList.remove('rolling');
    d2.classList.remove('rolling');
    
    const total = r1 + r2;
    addLog(`🎲 Tung được: ${r1}${G.diceCount === 2 ? '+'+r2+'='+total : ''}`);
    
    const isDouble = G.diceCount === 2 && r1 === r2;
    if (isDouble) addLog('🎊 Double! Tung thêm lượt', 'log-chance');
    
    movePlayer(p, total, false, isDouble);
  }, 700);
}

function updateDiceDisplay(dice) {
  const faces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  document.querySelector('#die1 .die-face').textContent = faces[dice[0]] || '';
  document.querySelector('#die2 .die-face').textContent = G.diceCount === 2 ? (faces[dice[1]] || '') : '';
  document.getElementById('die2').style.display = G.diceCount === 2 ? 'flex' : 'none';
}

// ===== MOVEMENT =====
function movePlayer(player, steps, silent = false, extraTurn = false) {
  const oldPos = player.position;
  let newPos = (oldPos + steps + 40) % 40;
  
  // Check passing START
  const passedStart = steps > 0 && newPos < oldPos;
  if (passedStart && !silent) {
    player.money += G.params.salary;
    addLog(`🏁 ${player.name} qua START, nhận lương +${G.params.salary}$`, 'log-buy');
    showToast(`+${G.params.salary}$ lương!`);
  }
  
  animateToken(player, oldPos, newPos, () => {
    player.position = newPos;
    G.rolling = false;
    renderScoreboard();
    landOnSquare(player, G.squares[newPos], extraTurn);
  });
}

function animateToken(player, from, to, callback) {
  // Move step by step
  const steps = [];
  let cur = from;
  while (cur !== to) {
    cur = (cur + 1) % 40;
    steps.push(cur);
  }
  
  let i = 0;
  function step() {
    if (i >= steps.length) { callback(); return; }
    player.position = steps[i];
    updateTokenPosition(player);
    i++;
    setTimeout(step, 60);
  }
  step();
}

function moveToStart(player) {
  player.money += G.params.salary;
  player.position = 0;
  updateTokenPosition(player);
  addLog(`✈️ ${player.name} bay về START`, 'log-chance');
}

function moveToJail(player) {
  sendToJail(player);
}

function sendToJail(player) {
  player.position = 10;
  player.inJail = true;
  player.jailTurns = 0;
  updateTokenPosition(player);
  addLog(`⛓️ ${player.name} vào tù!`, 'log-jail');
  showToast(`${player.name} vào tù!`);
}

function countPlayerHouses(player) {
  return G.squares.filter(s => s.owner === player.id).reduce((sum, s) => sum + s.level, 0);
}

function collectFromAll(recipient, amount) {
  G.players.forEach(p => {
    if (p.id !== recipient.id && !p.bankrupt) {
      p.money -= amount;
      recipient.money += amount;
    }
  });
}

// ===== LANDING =====
function landOnSquare(player, square, extraTurn = false) {
  G.phase = 'action';
  
  switch (square.type) {
    case 'prop':
    case 'train':
      handlePropertyLand(player, square, extraTurn);
      break;
    case 'chance':
      handleChance(player, extraTurn);
      break;
    case 'chest':
      handleChest(player, extraTurn);
      break;
    case 'tax':
      handleTax(player, square, extraTurn);
      break;
    case 'special':
      if (square.name === 'Tên Trộm') handleRobber(player, extraTurn);
      else endAction(player, extraTurn);
      break;
    case 'corner':
      if (square.name === 'ĐI TÙ') {
        sendToJail(player);
        setTimeout(() => endAction(player, false), 500);
      } else {
        endAction(player, extraTurn);
      }
      break;
    default:
      endAction(player, extraTurn);
  }
}

function handlePropertyLand(player, square, extraTurn) {
  if (!square.owner) {
    // Unowned — can buy
    if (player.type !== 'human' && player.ai) {
      if (player.ai.shouldBuy(player, square, G)) {
        confirmBuySquare(player, square);
        addLog(`🏠 ${player.name} mua ${square.name} ($${square.price})`, 'log-buy');
        playSound('buy');
        spawnCoins();
      }
      endAction(player, extraTurn);
    } else {
      showBuyModal(player, square, extraTurn);
    }
  } else if (square.owner === player.id) {
    // Own property
    addLog(`🏠 ${player.name} đứng trên đất của mình`);
    endAction(player, extraTurn);
  } else {
    // Owned by another — pay rent
    const owner = G.players[square.owner];
    const rent = calculateRent(square, owner);
    payRent(player, owner, rent, square.name, extraTurn);
  }
}

function calculateRent(square, owner) {
  if (square.type === 'train') {
    const trainsOwned = G.squares.filter(s => s.type === 'train' && s.owner === owner.id).length;
    return TRAIN_RENT[trainsOwned] || 250;
  }
  const baseRent = square.rent[square.level] || square.rent[0];
  return Math.min(baseRent, baseRent * G.params.rentMax);
}

function payRent(player, owner, rent, propName, extraTurn) {
  const actualRent = Math.min(rent, player.money + G.params.creditLimit);
  player.money -= actualRent;
  owner.money += actualRent;
  
  addLog(`💸 ${player.name} trả ${actualRent}$ thuê cho ${owner.name} (${propName})`, 'log-rent');
  playSound('rent');
  
  if (player.type === 'human') {
    document.getElementById('rent-desc').textContent = `${owner.name} sở hữu ${propName}`;
    document.getElementById('rent-amount').textContent = `-${actualRent}$`;
    document.getElementById('rent-modal').classList.remove('hidden');
    window._rentCallback = () => { endAction(player, extraTurn); };
  } else {
    checkBankruptcy(player);
    endAction(player, extraTurn);
  }
  
  renderScoreboard();
}

function closeRentModal() {
  document.getElementById('rent-modal').classList.add('hidden');
  checkBankruptcy(currentPlayer());
  if (window._rentCallback) { window._rentCallback(); window._rentCallback = null; }
}

function handleChance(player, extraTurn) {
  const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
  const result = card.effect(player, { squares: G.squares, movePlayer, sendToJail, moveToStart, countPlayerHouses, collectFromAll });
  
  addLog(`🎴 CƠ HỘI: ${result}`, 'log-chance');
  playSound('chance');
  renderScoreboard();
  
  if (player.type === 'human') {
    document.getElementById('chance-text').textContent = card.text;
    document.getElementById('chance-modal').classList.remove('hidden');
    window._chanceCallback = () => { endAction(player, extraTurn); };
  } else {
    setTimeout(() => endAction(player, extraTurn), 300);
  }
}

function closeChanceModal() {
  document.getElementById('chance-modal').classList.add('hidden');
  if (window._chanceCallback) { window._chanceCallback(); window._chanceCallback = null; }
}

function handleChest(player, extraTurn) {
  const card = CHEST_CARDS[Math.floor(Math.random() * CHEST_CARDS.length)];
  const result = card.effect(player, { squares: G.squares, collectFromAll });
  addLog(`📦 NGÂN KHỐ: ${result}`, 'log-chance');
  renderScoreboard();
  if (player.type === 'human') {
    document.getElementById('chance-text').textContent = card.text;
    document.getElementById('chance-modal').classList.remove('hidden');
    window._chanceCallback = () => { endAction(player, extraTurn); };
  } else {
    setTimeout(() => endAction(player, extraTurn), 300);
  }
}

function handleTax(player, square, extraTurn) {
  const fee = square.fee || 200;
  player.money -= fee;
  addLog(`💸 ${player.name} nộp thuế ${fee}$`, 'log-rent');
  renderScoreboard();
  checkBankruptcy(player);
  endAction(player, extraTurn);
}

function handleRobber(player, extraTurn) {
  // Rob from richest player
  const richest = G.players.filter(p => p.id !== player.id && !p.bankrupt)
    .sort((a, b) => b.money - a.money)[0];
  if (richest && richest.money > 0) {
    const amount = Math.min(200, richest.money);
    richest.money -= amount;
    player.money += amount;
    addLog(`🦹 ${player.name} cướp ${amount}$ từ ${richest.name}!`, 'log-rent');
    showToast(`Cướp ${amount}$ từ ${richest.name}!`);
    renderScoreboard();
  }
  endAction(player, extraTurn);
}

function endAction(player, extraTurn) {
  G.phase = 'roll';
  
  // AI build decision
  if (player.type !== 'human' && player.ai) {
    const buildId = player.ai.buildDecision(player, G);
    if (buildId !== null) {
      const sq = G.squares[buildId];
      if (sq && canBuildOn(player, sq)) {
        buildHouse(player, sq);
      }
    }
    const sellId = player.ai.sellDecision(player, G);
    if (sellId !== null) {
      const sq = G.squares[sellId];
      if (sq) sellProperty(player, sq);
    }
  }
  
  checkBankruptcy(player);
  renderScoreboard();
  
  if (extraTurn && !player.bankrupt) {
    addLog(`🎊 ${player.name} tung lại!`, 'log-start');
    document.getElementById('btn-roll').disabled = false;
    if (player.type !== 'human' && player.ai) {
      document.getElementById('btn-roll').disabled = true;
      setTimeout(() => rollDice(), 800);
    }
  } else {
    document.getElementById('btn-roll').disabled = false;
    if (player.type === 'human') {
      // wait for player to end turn manually or auto
      // For simplicity auto-proceed after a delay if no modals
      // Player clicks ROLL to proceed to next turn
    } else {
      setTimeout(() => nextTurn(), 300);
    }
  }
}

// ===== BUY MODAL =====
let _buyContext = null;

function showBuyModal(player, square, extraTurn) {
  _buyContext = { player, square, extraTurn };
  document.getElementById('buy-header').textContent = `MUA ${square.name.toUpperCase()}?`;
  const preview = document.getElementById('buy-preview');
  preview.style.background = square.color ? BOARD_COLORS[square.color] : '#e0e0e0';
  preview.textContent = square.type === 'train' ? '🚂' : '🏠';
  document.getElementById('buy-desc').textContent = `Tiền thuê cơ bản: $${square.rent ? square.rent[0] : 'N/A'}`;
  document.getElementById('buy-price').textContent = `$${square.price}`;
  document.getElementById('buy-modal').classList.remove('hidden');
}

function confirmBuy() {
  if (!_buyContext) return;
  const { player, square, extraTurn } = _buyContext;
  confirmBuySquare(player, square);
  addLog(`🏠 ${player.name} mua ${square.name} ($${square.price})`, 'log-buy');
  playSound('buy');
  spawnCoins();
  document.getElementById('buy-modal').classList.add('hidden');
  renderScoreboard();
  endAction(player, extraTurn);
  _buyContext = null;
}

function declineBuy() {
  if (!_buyContext) return;
  const { player, extraTurn } = _buyContext;
  addLog(`❌ ${player.name} từ chối mua`);
  document.getElementById('buy-modal').classList.add('hidden');
  endAction(player, extraTurn);
  _buyContext = null;
}

function confirmBuySquare(player, square) {
  player.money -= square.price;
  square.owner = player.id;
  square.level = 0;
  renderScoreboard();
}

// ===== JAIL =====
function showJailModal(player) {
  document.getElementById('jail-desc').textContent = `${player.name} đang ở tù (lượt ${player.jailTurns + 1}/3). Trả 500$ để ra, hoặc ở lại.`;
  document.getElementById('jail-modal').classList.remove('hidden');
}

function closeJailModal() {
  const player = currentPlayer();
  document.getElementById('jail-modal').classList.add('hidden');
  player.jailTurns++;
  if (player.jailTurns >= 3) {
    player.money -= 500;
    player.inJail = false;
    player.jailTurns = 0;
    addLog(`⛓️ ${player.name} hết thời gian tù, trả 500$`, 'log-jail');
    G.rolling = false;
    rollDice();
  } else {
    G.rolling = false;
    nextTurn();
  }
}

function payJail() {
  const player = currentPlayer();
  if (player.money < 500 && !player.jailCard) { showToast('Không đủ tiền!'); return; }
  document.getElementById('jail-modal').classList.add('hidden');
  handleJailDecision(player, player.jailCard ? 'card' : 'pay');
}

function handleJailDecision(player, decision) {
  if (decision === 'card') {
    player.jailCard = false;
    addLog(`🃏 ${player.name} dùng thẻ thoát tù`, 'log-jail');
  } else {
    player.money -= 500;
    addLog(`💰 ${player.name} trả 500$ để ra tù`, 'log-jail');
  }
  player.inJail = false;
  player.jailTurns = 0;
  G.rolling = false;
  rollDice();
}

// ===== BUILD =====
function canBuildOn(player, sq) {
  if (sq.type !== 'prop' || sq.owner !== player.id || sq.level >= 3) return false;
  // Check if player owns all of the color group
  const group = G.squares.filter(s => s.type === 'prop' && s.color === sq.color);
  return group.every(s => s.owner === player.id);
}

function buildHouse(player, sq) {
  const cost = Math.floor(sq.price * 0.5);
  if (player.money < cost) return;
  player.money -= cost;
  sq.level++;
  updateBuildingDisplay(sq.id, sq.level);
  addLog(`🏗️ ${player.name} xây nhà trên ${sq.name} (Level ${sq.level})`, 'log-build');
  playSound('build');
  renderScoreboard();
}

function showBuild() {
  const player = currentPlayer();
  const body = document.getElementById('build-body');
  const buildable = G.squares.filter(sq => canBuildOn(player, sq));
  
  if (buildable.length === 0) {
    body.innerHTML = '<p style="text-align:center;color:#333">Chưa đủ điều kiện xây nhà.<br>Cần sở hữu cả bộ màu!</p>';
  } else {
    body.innerHTML = buildable.map(sq => {
      const cost = Math.floor(sq.price * 0.5);
      const levels = ['Trống', 'Nhà nhỏ', 'Nhà lớn', 'Tòa nhà'];
      const can = player.money >= cost && sq.level < 3;
      return `<div class="prop-action-item">
        <div class="prop-action-icon" style="color:${BOARD_COLORS[sq.color]}">🏠</div>
        <div class="prop-action-info">
          <div class="prop-action-name">${sq.name}</div>
          <div class="prop-action-detail">Hiện tại: ${levels[sq.level]} | Chi phí: $${cost}</div>
        </div>
        <button class="prop-action-btn" ${can ? '' : 'disabled'} onclick="buildHouseById(${sq.id})">XÂY</button>
      </div>`;
    }).join('');
  }
  document.getElementById('build-modal').classList.remove('hidden');
}

function buildHouseById(id) {
  const player = currentPlayer();
  const sq = G.squares[id];
  if (canBuildOn(player, sq)) {
    buildHouse(player, sq);
    showBuild(); // refresh
  }
}

function closeBuildModal() { document.getElementById('build-modal').classList.add('hidden'); }

// ===== SELL =====
function sellProperty(player, sq) {
  const val = Math.floor(sq.price * 0.5) + sq.level * Math.floor(sq.price * 0.25);
  player.money += val;
  sq.owner = null;
  sq.level = 0;
  updateBuildingDisplay(sq.id, 0);
  addLog(`💸 ${player.name} bán ${sq.name} (+$${val})`, 'log-rent');
  renderScoreboard();
}

function showSell() {
  const player = currentPlayer();
  const body = document.getElementById('sell-body');
  const owned = G.squares.filter(sq => sq.owner === player.id);
  
  if (owned.length === 0) {
    body.innerHTML = '<p style="text-align:center;color:#333">Bạn chưa có tài sản nào!</p>';
  } else {
    body.innerHTML = owned.map(sq => {
      const val = Math.floor(sq.price * 0.5) + sq.level * Math.floor(sq.price * 0.25);
      return `<div class="prop-action-item">
        <div class="prop-action-icon" style="color:${BOARD_COLORS[sq.color] || '#999'}">${sq.type === 'train' ? '🚂' : '🏠'}</div>
        <div class="prop-action-info">
          <div class="prop-action-name">${sq.name}</div>
          <div class="prop-action-detail">Bán được: $${val} | Level: ${sq.level}</div>
        </div>
        <button class="prop-action-btn sell-btn" onclick="sellById(${sq.id})">BÁN</button>
      </div>`;
    }).join('');
  }
  document.getElementById('sell-modal').classList.remove('hidden');
}

function sellById(id) {
  const player = currentPlayer();
  const sq = G.squares[id];
  if (sq.owner === player.id) {
    sellProperty(player, sq);
    showSell();
  }
}

function closeSellModal() { document.getElementById('sell-modal').classList.add('hidden'); }

// ===== BANK =====
function showBank() {
  const player = currentPlayer();
  const body = document.getElementById('bank-body');
  const maxLoan = G.params.creditLimit - (player.bankDebt || 0);
  body.innerHTML = `
    <div style="text-align:center;margin-bottom:16px">
      <p style="font-weight:700;color:#1a0a2e">Số dư: <span style="color:#1b5e20;font-size:1.2rem">$${player.money}</span></p>
      <p style="font-weight:700;color:#1a0a2e">Nợ hiện tại: <span style="color:#b71c1c">$${player.bankDebt || 0}</span></p>
      <p style="font-weight:700;color:#1a0a2e">Có thể vay thêm: <span style="color:#1565c0">$${maxLoan}</span></p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${[500, 1000, 2000].map(amt => `
        <button class="prop-action-btn" style="flex:1;padding:10px" 
          ${maxLoan < amt ? 'disabled' : ''} onclick="takeLoan(${amt})">
          Vay $${amt}
        </button>`).join('')}
    </div>
    ${player.bankDebt > 0 ? `
    <div style="margin-top:12px;display:flex;gap:8px">
      ${[500, player.bankDebt].map(amt => amt > 0 && player.money >= amt ? `
        <button class="prop-action-btn sell-btn" style="flex:1;padding:10px" onclick="repayLoan(${amt})">
          Trả $${Math.min(amt, player.bankDebt)}
        </button>` : '').join('')}
    </div>` : ''}
  `;
  document.getElementById('bank-modal').classList.remove('hidden');
}

function takeLoan(amount) {
  const player = currentPlayer();
  const maxLoan = G.params.creditLimit - (player.bankDebt || 0);
  if (amount > maxLoan) { showToast('Vượt hạn mức tín dụng!'); return; }
  player.money += amount;
  player.bankDebt = (player.bankDebt || 0) + amount;
  addLog(`🏦 ${player.name} vay ngân hàng $${amount}`, 'log-buy');
  renderScoreboard();
  showBank();
}

function repayLoan(amount) {
  const player = currentPlayer();
  const repay = Math.min(amount, player.bankDebt || 0);
  if (player.money < repay) { showToast('Không đủ tiền!'); return; }
  player.money -= repay;
  player.bankDebt = (player.bankDebt || 0) - repay;
  addLog(`🏦 ${player.name} trả nợ ngân hàng $${repay}`, 'log-rent');
  renderScoreboard();
  showBank();
}

function closeBankModal() { document.getElementById('bank-modal').classList.add('hidden'); }

// ===== DEAL (simplified) =====
function showDeal() {
  showToast('Tính năng trao đổi đang phát triển!');
}

// ===== BANKRUPTCY =====
function checkBankruptcy(player) {
  if (player.bankrupt) return;
  const debt = (player.bankDebt || 0);
  if (player.money + G.params.creditLimit - debt < 0) {
    declareBankruptcy(player);
  }
}

function declareBankruptcy(player) {
  player.bankrupt = true;
  // Release all properties
  G.squares.forEach(sq => {
    if (sq.owner === player.id) {
      sq.owner = null;
      sq.level = 0;
      updateBuildingDisplay(sq.id, 0);
    }
  });
  addLog(`💀 ${player.name} phá sản!`, 'log-jail');
  showToast(`${player.name} phá sản!`);
  renderScoreboard();
  checkWinner();
}

// ===== WINNER =====
function checkWinner() {
  const alive = G.players.filter(p => !p.bankrupt);
  if (alive.length === 1) {
    const winner = alive[0];
    showWinner(winner);
    return true;
  }
  return false;
}

function showWinner(player) {
  document.getElementById('winner-name').textContent = `${player.emoji} ${player.name}`;
  document.getElementById('winner-money').textContent = `Tổng tài sản: $${player.money}`;
  
  // Fireworks
  const fw = document.getElementById('fireworks');
  fw.innerHTML = '';
  ['🎆','🎇','✨','🎊','🎉'].forEach((e, i) => {
    const f = document.createElement('div');
    f.className = 'fw';
    f.textContent = e;
    f.style.left = (15 + i * 18) + '%';
    f.style.animationDelay = (i * 0.3) + 's';
    f.style.animationDuration = (1.5 + Math.random()) + 's';
    fw.appendChild(f);
  });
  
  document.getElementById('winner-overlay').classList.remove('hidden');
  playSound('win');
}

// ===== TOKEN RENDERING =====
function renderTokens() {
  const container = document.getElementById('players-tokens');
  container.innerHTML = '';
  G.players.forEach(p => {
    const tok = document.createElement('div');
    tok.className = 'player-token';
    tok.id = `token-${p.id}`;
    tok.textContent = p.emoji;
    tok.style.background = p.color;
    container.appendChild(tok);
    updateTokenPosition(p);
  });
}

function updateTokenPosition(player) {
  const tok = document.getElementById(`token-${player.id}`);
  if (!tok) return;
  
  const board = document.getElementById('board');
  const size = board.offsetWidth;
  const pos = getCellPosition(player.position, size);
  const tokSize = parseInt(tok.style.width) || tok.offsetWidth || 24;
  
  // Offset multiple tokens on same cell
  const sameCell = G.players.filter(p => p.position === player.position && !p.bankrupt);
  const myIdx = sameCell.findIndex(p => p.id === player.id);
  const offset = myIdx * (tokSize * 0.6);
  
  tok.style.left = (pos.left + pos.width / 2 - tokSize / 2 + offset) + 'px';
  tok.style.top = (pos.top + pos.height / 2 - tokSize / 2) + 'px';
  
  // Active highlight
  tok.classList.toggle('active', player.id === G.currentPlayer);
}

// ===== SCOREBOARD =====
function renderScoreboard() {
  if (!G) return;
  const sb = document.getElementById('score-board');
  sb.innerHTML = G.players.map(p => {
    const props = G.squares.filter(s => s.owner === p.id).length;
    return `<div class="score-item ${p.id === G.currentPlayer ? 'active-player' : ''} ${p.bankrupt ? 'bankrupt' : ''}">
      <div class="score-avatar" style="background:${p.color}">${p.emoji}</div>
      <div class="score-info">
        <div class="score-name">${p.name}</div>
        <div class="score-money">$${p.money.toLocaleString()}</div>
        ${p.inJail ? '<div class="score-jail">⛓️ Tù</div>' : ''}
        ${props > 0 ? `<div class="score-jail">🏠 ${props} tài sản</div>` : ''}
      </div>
    </div>`;
  }).join('');
  
  // Update tokens
  if (document.getElementById('players-tokens').children.length > 0) {
    G.players.forEach(p => updateTokenPosition(p));
  }
}

// ===== HISTORY LOG =====
function addLog(text, cls = '') {
  if (!G) return;
  G.log.unshift({ text, cls });
  if (G.log.length > 50) G.log.pop();
  renderLog();
}

function renderLog() {
  const log = document.getElementById('history-log');
  if (!log || !G) return;
  log.innerHTML = G.log.slice(0, 20).map(e =>
    `<div class="log-entry ${e.cls}">${e.text}</div>`
  ).join('');
}

// ===== PAUSE =====
function showPause() {
  document.getElementById('pause-overlay').classList.remove('hidden');
}
function hidePause() {
  document.getElementById('pause-overlay').classList.add('hidden');
}

function saveAndExit() {
  // Save to localStorage
  try {
    localStorage.setItem('monopoly_save', JSON.stringify({
      players: G.players.map(p => ({ ...p, ai: null })),
      squares: G.squares,
      params: G.params,
      diceCount: G.diceCount,
      currentPlayer: G.currentPlayer,
      log: G.log.slice(0, 20),
      turnCount: G.turnCount,
    }));
  } catch(e) {}
  showToast('Đã lưu game!');
  setTimeout(() => {
    hidePause();
    G = null;
    showScreen('menu');
  }, 800);
}

// ===== EFFECTS =====
function spawnCoins() {
  const container = document.getElementById('coins-anim');
  if (!container) return;
  for (let i = 0; i < 8; i++) {
    const coin = document.createElement('div');
    coin.className = 'coin-fly';
    coin.textContent = '🪙';
    coin.style.left = '50%';
    coin.style.top = '50%';
    coin.style.setProperty('--tx', (Math.random() * 120 - 60) + 'px');
    coin.style.setProperty('--ty', (Math.random() * 120 - 60) + 'px');
    coin.style.animationDelay = (Math.random() * 0.3) + 's';
    container.appendChild(coin);
    setTimeout(() => coin.remove(), 2000);
  }
}

// ===== SOUND =====
let soundEnabled = true;
let musicEnabled = true;

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const sounds = {
      dice: () => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.setValueAtTime(300, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        o.start(); o.stop(ctx.currentTime + 0.3);
      },
      buy: () => {
        [523, 659, 784].forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = freq;
          g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.2);
          o.start(ctx.currentTime + i * 0.1);
          o.stop(ctx.currentTime + i * 0.1 + 0.2);
        });
      },
      rent: () => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.connect(g); g.connect(ctx.destination);
        o.frequency.setValueAtTime(200, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4);
        g.gain.setValueAtTime(0.2, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        o.start(); o.stop(ctx.currentTime + 0.4);
      },
      chance: () => {
        [400, 500, 600, 700].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = f;
          g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.1);
          o.start(ctx.currentTime + i * 0.08);
          o.stop(ctx.currentTime + i * 0.08 + 0.15);
        });
      },
      build: () => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.connect(g); g.connect(ctx.destination);
        o.frequency.setValueAtTime(220, ctx.currentTime);
        o.frequency.setValueAtTime(330, ctx.currentTime + 0.1);
        o.frequency.setValueAtTime(440, ctx.currentTime + 0.2);
        g.gain.setValueAtTime(0.15, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        o.start(); o.stop(ctx.currentTime + 0.4);
      },
      win: () => {
        [523, 659, 784, 1047].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = f;
          g.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);
          o.start(ctx.currentTime + i * 0.15);
          o.stop(ctx.currentTime + i * 0.15 + 0.5);
        });
      },
    };
    if (sounds[type]) sounds[type]();
  } catch(e) {}
}

function toggleSound() { soundEnabled = document.getElementById('s-sound').checked; }
function toggleMusic() { musicEnabled = document.getElementById('s-music').checked; }

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// ===== INIT =====
window.onload = () => {
  showScreen('menu');
  spawnMenuCoins();
  
  // Handle window resize
  window.addEventListener('resize', () => {
    if (G && document.getElementById('screen-game').classList.contains('active')) {
      const board = document.getElementById('board');
      const size = board.offsetWidth;
      renderBoard(document.getElementById('board-cells'), size);
      renderTokens();
    }
  });
};
