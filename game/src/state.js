import { CARDS, cardById } from './cards.js';
import { createRandom } from './random.js';
import {
  BASE_HP, MAX_BOARD, MAX_ENERGY, MAX_HAND, RIVAL_HP, START_ENERGY, START_HAND,
} from './config.js';

export function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeCreature(card) {
  return {
    cardId: card.id,
    atk: card.atk || 0,
    hp: card.hp || 0,
    maxHp: card.hp || 0,
    shield: 0,
    poison: 0,
    keywords: [...(card.keywords || [])],
    canAttack: false,
    attacked: false,
    guard: (card.keywords || []).includes('Guard'),
  };
}

function makePlayer(deckIds, rng) {
  return {
    hp: BASE_HP, maxHp: BASE_HP, shield: 0, poison: 0,
    energy: 0, maxEnergy: 0,
    hand: [], deck: shuffle([...deckIds], rng), discard: [], board: [],
  };
}

export function starterDeck() {
  const ids = [];
  for (const suit of ['lantern', 'ember', 'tide', 'thorn']) {
    const cs = CARDS.filter(c => c.suit === suit).slice(0, 6);
    for (const c of cs) ids.push(c.id);
  }
  return ids; // 24
}

function buildRivalDeck(rivalIndex, rng) {
  const maxCost = 4 + rivalIndex;
  const pool = CARDS.filter(c => c.cost <= maxCost).map(c => c.id);
  const deck = [];
  for (let i = 0; i < 24; i++) deck.push(pool[Math.floor(rng() * pool.length)]);
  return deck;
}

export function drawCard(state, side, n = 1) {
  const p = side === 'player' ? state.player : state.rival;
  for (let i = 0; i < n; i++) {
    if (p.hand.length >= MAX_HAND) break;
    if (p.deck.length === 0) {
      if (p.discard.length === 0) break;
      p.deck = shuffle([...p.discard], state.rng);
      p.discard = [];
    }
    if (p.deck.length > 0) p.hand.push(p.deck.pop());
  }
}

function tickPoisonEntity(state, side, ent, isHero) {
  const p = side === 'player' ? state.player : state.rival;
  if (ent.poison > 0) {
    const amt = ent.poison;
    if (isHero) {
      // shield first
      if (p.shield > 0) {
        const ab = Math.min(p.shield, amt);
        p.shield -= ab;
        amt2 = amt - ab;
      }
      p.hp -= Math.max(0, amt - (p.shield > 0 ? 0 : 0));
      // simpler: apply remaining
    }
    ent.poison = Math.max(0, ent.poison - 1);
  }
}

export function tickPoison(state, side) {
  const p = side === 'player' ? state.player : state.rival;
  const oppSide = side === 'player' ? 'rival' : 'player';
  // hero poison
  if (p.poison > 0) {
    const amt = p.poison;
    let rem = amt;
    if (p.shield > 0) {
      const ab = Math.min(p.shield, rem);
      p.shield -= ab;
      rem -= ab;
    }
    p.hp -= rem;
    p.poison = Math.max(0, p.poison - 1);
    state.floats.push({ x: side === 'player' ? 120 : 1160, y: side === 'player' ? 650 : 150, text: `-${amt}`, color: '#6fcf6f', life: 1, maxLife: 1, vy: -40 });
  }
  // creatures
  for (let i = p.board.length - 1; i >= 0; i--) {
    const c = p.board[i];
    if (c.poison > 0) {
      const amt = c.poison;
      let rem = amt;
      if (c.shield > 0) {
        const ab = Math.min(c.shield, rem);
        c.shield -= ab;
        rem -= ab;
      }
      c.hp -= rem;
      c.poison = Math.max(0, c.poison - 1);
      // float handled generically maybe
      if (c.hp <= 0) {
        p.discard.push(c.cardId);
        p.board.splice(i, 1);
      }
    }
  }
  checkGameOver(state);
}

export function createDuelState(seed, rivalIndex, playerDeckIds) {
  const rng = createRandom(seed);
  const state = {
    seed, rng,
    rivalIndex,
    player: makePlayer(playerDeckIds || starterDeck(), rng),
    rival: makePlayer(buildRivalDeck(rivalIndex, rng), rng),
    turn: 'player',
    playerTurns: 0,
    aiTurns: 0,
    selectedHand: -1,
    pendingSpell: null,
    selectedAttacker: -1,
    floats: [],
    log: [],
    gameOver: false,
    winner: null,
    hover: null,
    turnBanner: { text: '', t: 0 },
    shake: { player: 0, rival: 0 },
    aiPending: false,
    // timers
    t: 0,
  };
  for (let i = 0; i < START_HAND; i++) {
    drawCard(state, 'player');
    drawCard(state, 'rival');
  }
  beginPlayerTurn(state);
  return state;
}

export function beginPlayerTurn(state) {
  state.turn = 'player';
  state.playerTurns++;
  state.player.maxEnergy = Math.min(MAX_ENERGY, START_ENERGY + (state.playerTurns - 1));
  state.player.energy = state.player.maxEnergy;
  tickPoison(state, 'player');
  for (const c of state.player.board) { c.canAttack = true; c.attacked = false; }
  if (state.playerTurns > 1) drawCard(state, 'player', 1);
  state.turnBanner = { text: 'YOUR TURN', t: 1.4 };
  checkGameOver(state);
}

export function beginAITurn(state) {
  state.turn = 'ai';
  state.aiTurns++;
  state.rival.maxEnergy = Math.min(MAX_ENERGY, START_ENERGY + (state.aiTurns - 1));
  state.rival.energy = state.rival.maxEnergy;
  tickPoison(state, 'rival');
  for (const c of state.rival.board) { c.canAttack = true; c.attacked = false; }
  if (state.aiTurns > 1) drawCard(state, 'rival', 1);
  state.turnBanner = { text: 'RIVAL TURN', t: 1.4 };
}

export function addLog(state, msg) {
  state.log.unshift(msg);
  if (state.log.length > 6) state.log.pop();
}

export function damageHero(state, side, amount) {
  const p = side === 'player' ? state.player : state.rival;
  let rem = amount;
  if (p.shield > 0) {
    const ab = Math.min(p.shield, rem);
    p.shield -= ab;
    rem -= ab;
  }
  p.hp -= rem;
  if (p.hp < 0) p.hp = 0;
  state.shake[side] = 0.4;
  state.floats.push({ x: side === 'player' ? 120 : 1160, y: side === 'player' ? 640 : 120, text: `-${amount}`, color: '#ff6b6b', life: 1, maxLife: 1, vy: -50 });
  checkGameOver(state);
}

export function damageCreature(state, ownerSide, index, amount, venom = false) {
  const p = ownerSide === 'player' ? state.player : state.rival;
  const c = p.board[index];
  if (!c) return;
  let rem = amount;
  if (c.shield > 0) {
    const ab = Math.min(c.shield, rem);
    c.shield -= ab;
    rem -= ab;
  }
  if (venom && amount > 0) rem = c.hp + 1;
  c.hp -= rem;
  const x = ownerSide === 'player' ? 300 + index * 160 + 55 : 300 + index * 160 + 55;
  const y = ownerSide === 'player' ? 545 : 225;
  state.floats.push({ x, y, text: venom ? 'Venom' : `-${amount}`, color: venom ? '#9b59b6' : '#ff6b6b', life: 1, maxLife: 1, vy: -40 });
  if (c.hp <= 0) {
    p.discard.push(c.cardId);
    p.board.splice(index, 1);
  }
  checkGameOver(state);
}

export function playCreature(state, side, handIndex) {
  const p = side === 'player' ? state.player : state.rival;
  const cardId = p.hand[handIndex];
  const card = cardById(cardId);
  if (!card || card.type !== 'creature') return false;
  if (p.energy < card.cost) return false;
  if (p.board.length >= MAX_BOARD) return false;
  p.energy -= card.cost;
  p.hand.splice(handIndex, 1);
  const creature = makeCreature(card);
  p.board.push(creature);
  // on play effects
  const eff = card.effect || { kind: 'none' };
  const opp = side === 'player' ? state.rival : state.player;
  if (eff.kind === 'draw') drawCard(state, side, eff.n || 1);
  if (eff.kind === 'damage' && eff.target) {
    // default to enemy hero for on-play damage creatures
    if (eff.target === 'any' || eff.target === 'enemyHero') damageHero(state, side === 'player' ? 'rival' : 'player', eff.amount);
  }
  if (eff.kind === 'shield' && eff.target === 'self') p.shield += eff.amount || 0;
  if (eff.kind === 'ward') p.shield += eff.amount || 2;
  if (eff.kind === 'poison' && eff.target === 'enemyHero') opp.poison += eff.amount || 1;
  if (card.keywords.includes('Swift')) creature.canAttack = true;
  addLog(state, `${side === 'player' ? 'You' : 'Rival'} played ${card.name}`);
  checkGameOver(state);
  return true;
}

export function castSpell(state, side, handIndex, target) {
  const p = side === 'player' ? state.player : state.rival;
  const opp = side === 'player' ? state.rival : state.player;
  const cardId = p.hand[handIndex];
  const card = cardById(cardId);
  if (!card || card.type !== 'spell') return false;
  if (p.energy < card.cost) return false;
  p.energy -= card.cost;
  p.hand.splice(handIndex, 1);
  p.discard.push(cardId);
  const eff = card.effect || { kind: 'none' };
  switch (eff.kind) {
    case 'damage': {
      const amt = eff.amount;
      if (eff.target === 'enemyHero') damageHero(state, side === 'player' ? 'rival' : 'player', amt);
      else if (target && target.type === 'creature') damageCreature(state, target.side, target.index, amt, false);
      else if (target && target.type === 'hero') damageHero(state, target.side, amt);
      else damageHero(state, side === 'player' ? 'rival' : 'player', amt);
      break;
    }
    case 'heal': {
      p.hp = Math.min(p.maxHp, p.hp + (eff.amount || 0));
      state.floats.push({ x: side === 'player' ? 120 : 1160, y: side === 'player' ? 640 : 120, text: `+${eff.amount}`, color: '#6fcf6f', life: 1, maxLife: 1, vy: -50 });
      break;
    }
    case 'shield': {
      p.shield += eff.amount || 0;
      break;
    }
    case 'buff': {
      if (target && target.type === 'creature') {
        const c = (target.side === 'player' ? state.player : state.rival).board[target.index];
        if (c) { c.atk += eff.atk || 0; c.hp += eff.hp || 0; c.maxHp += eff.hp || 0; }
      }
      break;
    }
    case 'aoe': {
      const tside = side === 'player' ? 'rival' : 'player';
      const tp = tside === 'player' ? state.player : state.rival;
      for (let i = tp.board.length - 1; i >= 0; i--) damageCreature(state, tside, i, eff.amount || 0, false);
      break;
    }
    case 'draw': {
      drawCard(state, side, eff.n || 1);
      break;
    }
    case 'damageHeal': {
      if (target && target.type === 'creature') damageCreature(state, target.side, target.index, eff.damage || 0, false);
      else damageHero(state, side === 'player' ? 'rival' : 'player', eff.damage || 0);
      p.hp = Math.min(p.maxHp, p.hp + (eff.heal || 0));
      break;
    }
    case 'poison': {
      if (target && target.type === 'creature') {
        const c = (target.side === 'player' ? state.player : state.rival).board[target.index];
        if (c) c.poison += eff.amount || 0;
      } else if (target && target.type === 'hero') {
        const tp = target.side === 'player' ? state.player : state.rival;
        tp.poison += eff.amount || 0;
      } else {
        opp.poison += eff.amount || 0;
      }
      break;
    }
    case 'poisonAll': {
      const tside = side === 'player' ? 'rival' : 'player';
      const tp = tside === 'player' ? state.player : state.rival;
      for (const c of tp.board) c.poison += eff.amount || 0;
      break;
    }
    case 'damageAll': {
      const tside = side === 'player' ? 'rival' : 'player';
      damageHero(state, tside, eff.damage || 0);
      const tp = tside === 'player' ? state.player : state.rival;
      for (let i = tp.board.length - 1; i >= 0; i--) damageCreature(state, tside, i, eff.damage || 0, false);
      break;
    }
  }
  addLog(state, `${side === 'player' ? 'You' : 'Rival'} cast ${card.name}`);
  checkGameOver(state);
  return true;
}

export function attackCreature(state, side, attackerIndex, targetType, targetIndex) {
  const atkP = side === 'player' ? state.player : state.rival;
  const defP = side === 'player' ? state.rival : state.player;
  const attacker = atkP.board[attackerIndex];
  if (!attacker || !attacker.canAttack || attacker.attacked) return false;
  // guard enforcement
  const guards = defP.board.filter(c => c.keywords.includes('Guard') && c.hp > 0);
  if (guards.length > 0) {
    if (targetType !== 'creature') return false;
    const t = defP.board[targetIndex];
    if (!t || !t.keywords.includes('Guard')) return false;
  }
  attacker.attacked = true;
  attacker.canAttack = false;
  const venom = attacker.keywords.includes('Venom');
  if (targetType === 'hero') {
    damageHero(state, side === 'player' ? 'rival' : 'player', attacker.atk);
  } else {
    damageCreature(state, side === 'player' ? 'rival' : 'player', targetIndex, attacker.atk, venom);
  }
  addLog(state, `${side === 'player' ? 'You' : 'Rival'} attacked ${targetType === 'hero' ? 'hero' : 'creature'}`);
  checkGameOver(state);
  return true;
}

export function endPlayerTurn(state) {
  if (state.turn !== 'player' || state.gameOver) return;
  state.turn = 'ai';
  beginAITurn(state);
  state.aiPending = true;
}

export function endAITurn(state) {
  if (state.gameOver) return;
  state.turn = 'player';
  beginPlayerTurn(state);
  state.aiPending = false;
}

export function checkGameOver(state) {
  if (state.gameOver) return;
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.gameOver = true;
    state.winner = 'rival';
    state.turnBanner = { text: 'DEFEAT', t: 3 };
  } else if (state.rival.hp <= 0) {
    state.rival.hp = 0;
    state.gameOver = true;
    state.winner = 'player';
    state.turnBanner = { text: 'VICTORY', t: 3 };
  }
}

export function updateFloats(state, dt) {
  for (const f of state.floats) {
    f.life -= dt;
    f.y += f.vy * dt;
    f.vy *= 0.95;
  }
  state.floats = state.floats.filter(f => f.life > 0);
  if (state.turnBanner.t > 0) state.turnBanner.t -= dt;
  state.shake.player = Math.max(0, state.shake.player - dt);
  state.shake.rival = Math.max(0, state.shake.rival - dt);
  state.t += dt;
}