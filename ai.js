// ai.js — Robot AI decision making

class RobotAI {
  constructor(difficulty) {
    this.difficulty = difficulty; // 'easy', 'medium', 'hard'
  }
  
  // Should the robot buy this property?
  shouldBuy(player, square, gameState) {
    if (player.money < square.price) return false;
    
    switch (this.difficulty) {
      case 'easy':
        return Math.random() > 0.4; // 60% chance to buy
      case 'medium':
        return this.mediumBuyDecision(player, square, gameState);
      case 'hard':
        return this.hardBuyDecision(player, square, gameState);
      default:
        return true;
    }
  }
  
  mediumBuyDecision(player, square, gameState) {
    // Buy if cheap and have funds
    const affordableRatio = player.money / square.price;
    if (affordableRatio < 1.5) return false; // keep some reserve
    if (square.price <= 1200) return true;
    return Math.random() > 0.3;
  }
  
  hardBuyDecision(player, square, gameState) {
    const affordableRatio = player.money / square.price;
    if (affordableRatio < 1.3) return false;
    
    // Prioritize completing color groups
    if (square.type === 'prop') {
      const groupSquares = gameState.squares.filter(s => s.color === square.color && s.type === 'prop');
      const ownedInGroup = groupSquares.filter(s => s.owner === player.id).length;
      const groupSize = groupSquares.length;
      
      // High priority if close to completing group
      if (ownedInGroup >= groupSize - 1) return true;
      if (ownedInGroup > 0) return affordableRatio > 1.5;
    }
    
    // Buy trains strategically
    if (square.type === 'train') {
      const trainsOwned = gameState.squares.filter(s => s.type === 'train' && s.owner === player.id).length;
      return trainsOwned > 0 || affordableRatio > 2;
    }
    
    return affordableRatio > 1.5;
  }
  
  // Should the robot build a house?
  buildDecision(player, gameState) {
    const completedGroups = this.getCompletedGroups(player, gameState);
    if (completedGroups.length === 0) return null;
    
    if (this.difficulty === 'easy') return null; // easy doesn't build
    
    for (const group of completedGroups) {
      for (const sq of group) {
        if (sq.level < 3 && player.money > sq.price * 0.8) {
          return sq.id;
        }
      }
    }
    return null;
  }
  
  // Should the robot sell a property?
  sellDecision(player, gameState) {
    if (player.money >= 0) return null; // only sell when broke
    
    // Sell cheapest properties first
    const ownedProps = gameState.squares.filter(s => s.owner === player.id && s.type === 'prop');
    if (ownedProps.length === 0) return null;
    
    // Sort by price ascending (sell cheap ones first)
    ownedProps.sort((a, b) => a.price - b.price);
    return ownedProps[0].id;
  }
  
  getCompletedGroups(player, gameState) {
    const groups = {};
    for (const sq of gameState.squares) {
      if (sq.type === 'prop' && sq.owner === player.id) {
        if (!groups[sq.color]) groups[sq.color] = [];
        groups[sq.color].push(sq);
      }
    }
    
    return Object.entries(groups)
      .filter(([color, sqs]) => {
        const totalInGroup = gameState.squares.filter(s => s.type === 'prop' && s.color === color).length;
        return sqs.length === totalInGroup;
      })
      .map(([, sqs]) => sqs);
  }
  
  // Decide whether to use jail card or pay
  jailDecision(player) {
    if (player.jailCard) return 'card';
    if (this.difficulty === 'hard' && player.money > 1000) return 'pay';
    if (this.difficulty === 'medium' && player.money > 500) return 'pay';
    return 'stay';
  }
  
  // Full AI turn logic
  async takeTurn(player, gameState, callbacks) {
    const delay = ms => new Promise(r => setTimeout(r, ms));
    const aiDelay = { fast: 500, normal: 900, slow: 1500 }[gameState.aiSpeed || 'normal'];
    
    await delay(aiDelay);
    
    // Handle jail
    if (player.inJail) {
      const decision = this.jailDecision(player);
      if (decision === 'pay' || decision === 'card') {
        callbacks.handleJail(player, decision);
        await delay(aiDelay);
      } else {
        player.jailTurns++;
        if (player.jailTurns >= 3) {
          player.money -= 500;
          player.inJail = false;
          player.jailTurns = 0;
        } else {
          callbacks.nextTurn();
          return;
        }
      }
    }
    
    // Roll dice
    callbacks.roll();
    await delay(aiDelay * 1.5);
    
    // After landing, decisions are handled via callbacks
  }
}
