// board.js — Board definition and rendering

const BOARD_COLORS = {
  brown:  '#795548',
  lblue:  '#81d4fa',
  pink:   '#f48fb1',
  orange: '#ffb74d',
  red:    '#ef5350',
  yellow: '#fff176',
  green:  '#66bb6a',
  dblue:  '#42a5f5',
};

const BOARD_SQUARES = [
  // Bottom row (left to right) index 0-9
  { id: 0,  type: 'corner', name: 'START',     icon: '🏁', price: 0 },
  { id: 1,  type: 'prop',   name: 'Shop',      price: 400,  rent: [40,200,600,1400,1700,2000],  color: 'brown',  group: 0 },
  { id: 2,  type: 'chance', name: 'Cơ Hội',    icon: '🎴',  price: 0 },
  { id: 3,  type: 'prop',   name: 'Siêu Thị',  price: 500,  rent: [50,250,700,1500,1800,2100],  color: 'brown',  group: 0 },
  { id: 4,  type: 'tax',    name: 'Thuế',       icon: '💸',  price: 0, fee: 200 },
  { id: 5,  type: 'train',  name: 'Nhà Ga 1',   icon: '🚂',  price: 1000 },
  { id: 6,  type: 'prop',   name: 'Pizzeria',   price: 1000, rent: [80,400,1000,1800,2000,2200], color: 'lblue',  group: 1 },
  { id: 7,  type: 'chest',  name: 'Ngân Khố',   icon: '📦',  price: 0 },
  { id: 8,  type: 'prop',   name: 'Rạp Phim',   price: 1100, rent: [100,500,1100,1900,2100,2300],color: 'lblue',  group: 1 },
  { id: 9,  type: 'prop',   name: 'Quán Bar',   price: 1200, rent: [110,550,1200,2000,2200,2500],color: 'lblue',  group: 1 },
  // Right col (bottom to top) index 10-19
  { id: 10, type: 'corner', name: 'TÙ',         icon: '⛓️',  price: 0 },
  { id: 11, type: 'prop',   name: 'Sân Băng',   price: 900,  rent: [90,450,1000,1750,1950,2150], color: 'pink',   group: 2 },
  { id: 12, type: 'prop',   name: 'Vườn Thú',   price: 800,  rent: [70,350,900,1600,1800,2000],  color: 'pink',   group: 2 },
  { id: 13, type: 'chance', name: 'Cơ Hội',     icon: '🎴',  price: 0 },
  { id: 14, type: 'prop',   name: 'Hồ Bơi',     price: 700,  rent: [60,300,800,1500,1700,1900],  color: 'pink',   group: 2 },
  { id: 15, type: 'train',  name: 'Nhà Ga 2',   icon: '🚂',  price: 1000 },
  { id: 16, type: 'prop',   name: 'Trạm Xăng',  price: 600,  rent: [55,280,750,1450,1650,1850],  color: 'orange', group: 3 },
  { id: 17, type: 'tax',    name: 'Thuế Xa Xỉ', icon: '💎',  price: 0, fee: 100 },
  { id: 18, type: 'prop',   name: 'Sân Bay',    price: 1300, rent: [120,600,1300,2100,2300,2500], color: 'orange', group: 3 },
  { id: 19, type: 'prop',   name: 'Salon Xe',   price: 1400, rent: [140,700,1400,2200,2400,2600], color: 'orange', group: 3 },
  // Top row (right to left) index 20-29
  { id: 20, type: 'corner', name: 'ĐỖ XE',      icon: '🅿️',  price: 0 },
  { id: 21, type: 'prop',   name: 'CLB Đêm',    price: 1200, rent: [110,550,1200,2000,2200,2500], color: 'red',   group: 4 },
  { id: 22, type: 'train',  name: 'Nhà Ga 3',   icon: '🚂',  price: 1000 },
  { id: 23, type: 'prop',   name: 'Hollywood',  price: 2400, rent: [200,1000,2400,3200,3500,3800], color: 'red',  group: 4 },
  { id: 24, type: 'chance', name: 'Cơ Hội',     icon: '🎴',  price: 0 },
  { id: 25, type: 'prop',   name: 'Nhà Máy ĐT', price: 1800, rent: [150,750,1800,2600,2900,3200], color: 'red',  group: 4 },
  { id: 26, type: 'prop',   name: 'Kẹo Candy',  price: 2000, rent: [170,850,2000,2800,3100,3400], color: 'yellow',group: 5 },
  { id: 27, type: 'special',name: 'Tên Trộm',   icon: '🦹',  price: 0 },
  { id: 28, type: 'prop',   name: 'Đồ Chơi',    price: 1900, rent: [160,800,1900,2700,3000,3300], color: 'yellow',group: 5 },
  { id: 29, type: 'prop',   name: 'Nông Trại',  price: 2100, rent: [180,900,2100,2900,3200,3500], color: 'yellow',group: 5 },
  // Left col (top to bottom) index 30-39
  { id: 30, type: 'corner', name: 'ĐI TÙ',      icon: '👮',  price: 0 },
  { id: 31, type: 'prop',   name: 'Nông Trại HQ',price: 2200,rent: [190,950,2200,3000,3300,3600], color: 'green', group: 6 },
  { id: 32, type: 'prop',   name: 'Mỏ Kim Cương',price: 2300,rent: [195,975,2300,3100,3400,3700], color: 'green', group: 6 },
  { id: 33, type: 'chest',  name: 'Ngân Khố',    icon: '📦',  price: 0 },
  { id: 34, type: 'prop',   name: 'Giếng Dầu',   price: 2200, rent: [190,950,2200,3000,3300,3600], color: 'green', group: 6 },
  { id: 35, type: 'train',  name: 'Nhà Ga 4',    icon: '🚂',  price: 1000 },
  { id: 36, type: 'chance', name: 'Cơ Hội',      icon: '🎴',  price: 0 },
  { id: 37, type: 'prop',   name: 'Kênh Truyền Hình', price: 1700, rent: [145,725,1700,2500,2800,3100], color: 'dblue', group: 7 },
  { id: 38, type: 'prop',   name: 'Báo',         price: 1600, rent: [135,675,1600,2400,2700,3000], color: 'dblue', group: 7 },
  { id: 39, type: 'prop',   name: 'Ngân Hàng',   icon: '🏦',  price: 0, type2: 'bank' },
];

// Train rent based on number owned
const TRAIN_RENT = [0, 250, 500, 750, 1000];

// Chance cards
const CHANCE_CARDS = [
  { text: '🎉 Nhận thưởng từ quỹ từ thiện: +500$', effect: (p) => { p.money += 500; return '+500$'; } },
  { text: '🏖️ Nghỉ lễ! Tiến lên 3 ô phía trước.', effect: (p, g) => { g.movePlayer(p, 3, true); return 'di chuyển'; } },
  { text: '🏠 Sửa nhà: Trả 100$ mỗi nhà.', effect: (p, g) => { const houses = g.countPlayerHouses(p); const fee = houses * 100; p.money -= fee; return `-${fee}$`; } },
  { text: '💰 Cổ tức: Nhận 50$ từ mỗi người chơi.', effect: (p, g) => { g.collectFromAll(p, 50); return '+tiền từ người chơi'; } },
  { text: '🚔 Cảnh sát bắt! Vào tù ngay.', effect: (p, g) => { g.sendToJail(p); return 'vào tù'; } },
  { text: '🎁 Quà sinh nhật! Nhận 200$.', effect: (p) => { p.money += 200; return '+200$'; } },
  { text: '📉 Thị trường sụp đổ! Mất 300$.', effect: (p) => { p.money -= 300; return '-300$'; } },
  { text: '✈️ Du lịch miễn phí! Đến ô START và nhận lương.', effect: (p, g) => { g.moveToStart(p); return 'di chuyển đến START'; } },
  { text: '🏆 Thắng giải thưởng: +1000$', effect: (p) => { p.money += 1000; return '+1000$'; } },
  { text: '💊 Chi phí y tế: -150$', effect: (p) => { p.money -= 150; return '-150$'; } },
  { text: '🔙 Đi lùi 3 ô.', effect: (p, g) => { g.movePlayer(p, -3, true); return 'di chuyển'; } },
  { text: '🎰 May mắn! Nhận 100$.', effect: (p) => { p.money += 100; return '+100$'; } },
];

const CHEST_CARDS = [
  { text: '💳 Hoàn tiền thuế: +200$', effect: (p) => { p.money += 200; return '+200$'; } },
  { text: '🎂 Sinh nhật! Nhận 50$ từ mỗi người.', effect: (p, g) => { g.collectFromAll(p, 50); return '+tiền'; } },
  { text: '💸 Trả phí học đường: -100$', effect: (p) => { p.money -= 100; return '-100$'; } },
  { text: '🏥 Viện phí: -50$', effect: (p) => { p.money -= 50; return '-50$'; } },
  { text: '📬 Nhận bưu kiện: +100$', effect: (p) => { p.money += 100; return '+100$'; } },
  { text: '🌊 Thoát tù miễn phí (dùng 1 lần).', effect: (p) => { p.jailCard = true; return 'có thẻ thoát tù'; } },
  { text: '💰 Thu tiền bảo hiểm: +300$', effect: (p) => { p.money += 300; return '+300$'; } },
  { text: '📉 Thua lỗ kinh doanh: -200$', effect: (p) => { p.money -= 200; return '-200$'; } },
];

// Render the board cells
function renderBoard(boardEl, boardSize) {
  boardEl.innerHTML = '';
  const N = 40; // total squares
  const CELLS_PER_SIDE = 10;
  
  // Board is a grid-based layout
  // We'll position each cell absolutely
  const cellW = boardSize / (CELLS_PER_SIDE + 1); // +1 for corners
  const cornerW = cellW * 1.4;
  const sideW = (boardSize - cornerW * 2) / (CELLS_PER_SIDE - 2);
  
  // We'll use CSS grid approach with absolute positioning
  const cells = BOARD_SQUARES;
  
  cells.forEach((sq, i) => {
    const el = document.createElement('div');
    el.className = 'board-cell';
    el.id = `cell-${i}`;
    el.dataset.id = i;
    
    // Position: 0-9 bottom, 10-19 right, 20-29 top, 30-39 left
    const pos = getCellPosition(i, boardSize);
    el.style.left = pos.left + 'px';
    el.style.top = pos.top + 'px';
    el.style.width = pos.width + 'px';
    el.style.height = pos.height + 'px';
    
    // Rotation for side labels
    if (i >= 11 && i <= 19) {
      el.style.flexDirection = 'row';
    } else if (i >= 21 && i <= 29) {
      el.style.transform = 'rotate(180deg)';
    } else if (i >= 31 && i <= 39) {
      el.style.flexDirection = 'row-reverse';
    }
    
    el.innerHTML = renderCell(sq, i);
    el.style.background = getCellBg(sq);
    boardEl.appendChild(el);
  });
}

function getCellPosition(i, boardSize) {
  const cs = boardSize; // container size
  const cornerSz = cs * 0.155; // corner cell size
  const sideSz = (cs - cornerSz * 2) / 8; // 8 side cells per side
  
  let left, top, width, height;
  
  if (i === 0) { // bottom-right (START)
    left = cs - cornerSz; top = cs - cornerSz;
    width = cornerSz; height = cornerSz;
  } else if (i >= 1 && i <= 9) { // bottom row, right to left
    const idx = 9 - i; // 0=idx8, i=9 is leftmost
    left = cornerSz + idx * sideSz; top = cs - cornerSz;
    width = sideSz; height = cornerSz;
    // Actually bottom row goes from right (corner) to left
    // i=1 is just left of corner 0 (START), i=9 is rightmost before corner 10
    left = cs - cornerSz - i * sideSz;
    width = sideSz; height = cornerSz;
  } else if (i === 10) { // bottom-left (JAIL)
    left = 0; top = cs - cornerSz;
    width = cornerSz; height = cornerSz;
  } else if (i >= 11 && i <= 19) { // left col, bottom to top
    const idx = i - 11; // 0 to 8
    left = 0; top = cs - cornerSz - (idx + 1) * sideSz;
    width = cornerSz; height = sideSz;
  } else if (i === 20) { // top-left (PARKING)
    left = 0; top = 0;
    width = cornerSz; height = cornerSz;
  } else if (i >= 21 && i <= 29) { // top row, left to right
    const idx = i - 21; // 0 to 8
    left = cornerSz + idx * sideSz; top = 0;
    width = sideSz; height = cornerSz;
  } else if (i === 30) { // top-right (GO TO JAIL)
    left = cs - cornerSz; top = 0;
    width = cornerSz; height = cornerSz;
  } else if (i >= 31 && i <= 39) { // right col, top to bottom
    const idx = i - 31; // 0 to 8
    left = cs - cornerSz; top = cornerSz + idx * sideSz;
    width = cornerSz; height = sideSz;
  }
  
  return { left, top, width, height };
}

function renderCell(sq, i) {
  if (sq.type === 'corner' || sq.type2 === 'bank') {
    return `<div class="corner-cell" style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:0.6em;font-weight:800;gap:2px;">
      <span style="font-size:1.8em">${sq.icon || getCellIcon(sq)}</span>
      <span>${sq.name}</span>
    </div>`;
  }
  
  if (sq.type === 'prop') {
    const colorBar = `<div class="cell-color-bar" style="background:${BOARD_COLORS[sq.color]};width:100%;height:22%;flex-shrink:0;"></div>`;
    return `${colorBar}
      <div class="cell-name">${sq.name}</div>
      <div class="cell-price">$${sq.price}</div>
      <div class="cell-buildings" id="buildings-${i}"></div>`;
  }
  
  return `<div class="cell-icon">${sq.icon}</div>
    <div class="cell-name">${sq.name}</div>
    ${sq.fee ? `<div class="cell-price">$${sq.fee}</div>` : ''}`;
}

function getCellBg(sq) {
  switch(sq.type) {
    case 'chance': return '#fff9c4';
    case 'chest': return '#c8e6c9';
    case 'tax': return '#ffccbc';
    case 'train': return '#e0e0e0';
    case 'special': return '#f3e5f5';
    case 'corner': return '#dcedc8';
    default: return 'white';
  }
}

function getCellIcon(sq) {
  switch(sq.name) {
    case 'START': return '🏁';
    case 'TÙ': return '⛓️';
    case 'ĐỖ XE': return '🅿️';
    case 'ĐI TÙ': return '👮';
    default: return '🏢';
  }
}

function updateBuildingDisplay(cellId, level) {
  const el = document.getElementById(`buildings-${cellId}`);
  if (!el) return;
  const icons = ['', '🏠', '🏠🏠', '🏢'];
  el.innerHTML = icons[level] ? icons[level].split('').map(c => `<span class="cell-house">${c}</span>`).join('') : '';
}
