import { CARDS, cardById } from './cards.js';
import { relicById, hasRelicEffect } from './relics.js';
import { createRandom } from './random.js';
import {
  BASE_HP, MAX_BOARD, MAX_ENERGY, MAX_HAND, RIVAL_HP, START_ENERGY, START_HAND, SUITS,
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

export function createDuelState(seed, rivalIndex, playerDeckIds, relics) {
  const rng = createRandom(seed);
  const ownedRelics = Array.isArray(relics) ? [...relics] : [];
  const state = {
    seed, rng,
    rivalIndex,
    relics: ownedRelics,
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
    playerHeroPowerUsed: false,
    playerSuitsThisTurn: [],
    synergyTriggered: [],
    synergyBanner: { text: '', t: 0 },
    rivalIntent: 'Intent: hold',
    firstCardDiscountUsed: false,
    t: 0,
  };
  // apply relics to player
  const p = state.player;
  if (ownedRelics.includes('relic_shield')) p.shield += 4;
  if (ownedRelics.includes('relic_heal')) { p.hp = Math.min(p.maxHp, p.hp + 4); }
  if (ownedRelics.includes('relic_draw')) { /* drawn after start hand */ }
  if (ownedRelics.includes('relic_guard')) {
    if (p.board.length < 4) p.board.push(makeCreature(cardById('th_wall')));
  }
  // draw extra handled below after start hand loop
  for (let i = 0; i < START_HAND; i++) {
    drawCard(state, 'player');
    drawCard(state, 'rival');
  }
  if (ownedRelics.includes('relic_draw')) drawCard(state, 'player', 1);
  beginPlayerTurn(state);
  return state;
}

export function beginPlayerTurn(state) {
  state.turn = 'player';
  state.playerTurns++;
  const energyBonus = (state.relics || []).includes('relic_energy') ? 1 : 0;
  state.player.maxEnergy = Math.min(MAX_ENERGY, START_ENERGY + (state.playerTurns - 1) + energyBonus);
  state.player.energy = state.player.maxEnergy;
  state.playerHeroPowerUsed = false;
  state.firstCardDiscountUsed = false;
  state.playerSuitsThisTurn = [];
  state.synergyTriggered = [];
  state.synergyBanner = { text: '', t: 0 };
  tickPoison(state, 'player');
  for (const c of state.player.board) { c.canAttack = true; c.attacked = false; }
  if (state.playerTurns > 1) drawCard(state, 'player', 1);
  // compute rival intent for next turn (honest heuristic)
  const r = state.rival;
  let intent = 'Intent: hold';
  const playable = r.hand.map(id => cardById(id)).filter(c => c && c.cost <= r.energy + 0); // energy not set yet for rival turn; use current+1?
  // rival energy next turn approx maxEnergy cap
  const nextEnergy = Math.min(MAX_ENERGY, START_ENERGY + (state.aiTurns));
  const canPlay = r.hand.map(id => cardById(id)).filter(c => c && c.cost <= nextEnergy);
  const hasDamageSpell = canPlay.some(c => c.type === 'spell' && (c.effect?.kind === 'damage' || c.effect?.kind === 'damageAll'));
  const hasCreature = canPlay.some(c => c.type === 'creature');
  const hasGuard = r.board.some(c => c.keywords && c.keywords.includes('Guard'));
  const canLethal = r.board.some(c => c.canAttack && c.atk >= state.player.hp + (state.player.shield || 0));
  if (canLethal) intent = 'Intent: strike (lethal)';
  else if (hasDamageSpell) intent = 'Intent: strike';
  else if (hasCreature) intent = 'Intent: summon';
  else if (hasGuard) intent = 'Intent: ward';
  else if (r.board.some(c => c.canAttack)) intent = 'Intent: strike';
  state.rivalIntent = intent;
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
  if (side === 'rival' && (state.relics || []).includes('relic_dmg') && state.turn === 'player') amount += 1;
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
  if (ownerSide === 'rival' && (state.relics || []).includes('relic_dmg') && state.turn === 'player') amount += 1;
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
  let cost = card.cost;
  if (side === 'player' && (state.relics || []).includes('relic_cost') && !state.firstCardDiscountUsed) { cost = Math.max(0, cost - 1); state.firstCardDiscountUsed = true; }
  if (p.energy < cost) return false;
  if (p.board.length >= MAX_BOARD) return false;
  p.energy -= cost;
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
  const poisonAmp = (side === 'player' && (state.relics || []).includes('relic_poison')) ? 1 : 0;
  if (eff.kind === 'poison' && eff.target === 'enemyHero') opp.poison += (eff.amount || 1) + poisonAmp;
  if (card.keywords.includes('Swift')) creature.canAttack = true;
  if (card.keywords.includes('Echo')) drawCard(state, side, 1);
  addLog(state, `${side === 'player' ? 'You' : 'Rival'} played ${card.name}`);
  // suit synergy (player only)
  if (side === 'player') {
    state.playerSuitsThisTurn.push(card.suit);
    const count = state.playerSuitsThisTurn.filter(s => s === card.suit).length;
    if (count >= 2 && !(state.synergyTriggered || []).includes(card.suit)) {
      state.synergyTriggered = state.synergyTriggered || [];
      state.synergyTriggered.push(card.suit);
      const suitName = SUITS[card.suit].name;
      state.synergyBanner = { text: `${suitName} Synergy!`, t: 2.5 };
      if (card.suit === 'lantern') drawCard(state, 'player', 1);
      if (card.suit === 'ember') damageHero(state, 'rival', 1);
      if (card.suit === 'tide') state.player.shield += 2;
      if (card.suit === 'thorn') state.rival.poison += 1 + poisonAmp;
    }
  }
  checkGameOver(state);
  return true;
}

export function castSpell(state, side, handIndex, target) {
  const p = side === 'player' ? state.player : state.rival;
  const opp = side === 'player' ? state.rival : state.player;
  const cardId = p.hand[handIndex];
  const card = cardById(cardId);
  if (!card || card.type !== 'spell') return false;
  let cost = card.cost;
  if (side === 'player' && (state.relics || []).includes('relic_cost') && !state.firstCardDiscountUsed) { cost = Math.max(0, cost - 1); state.firstCardDiscountUsed = true; }
  if (p.energy < cost) return false;
  p.energy -= cost;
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
      const amp = (side === 'player' && (state.relics || []).includes('relic_poison')) ? 1 : 0;
      const amt = (eff.amount || 0) + amp;
      if (target && target.type === 'creature') {
        const c = (target.side === 'player' ? state.player : state.rival).board[target.index];
        if (c) c.poison += amt;
      } else if (target && target.type === 'hero') {
        const tp = target.side === 'player' ? state.player : state.rival;
        tp.poison += amt;
      } else {
        opp.poison += amt;
      }
      break;
    }
    case 'poisonAll': {
      const amp = (side === 'player' && (state.relics || []).includes('relic_poison')) ? 1 : 0;
      const amt = (eff.amount || 0) + amp;
      const tside = side === 'player' ? 'rival' : 'player';
      const tp = tside === 'player' ? state.player : state.rival;
      for (const c of tp.board) c.poison += amt;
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
  if (side === 'player') {
    state.playerSuitsThisTurn = state.playerSuitsThisTurn || [];
    state.playerSuitsThisTurn.push(card.suit);
    const count = state.playerSuitsThisTurn.filter(s => s === card.suit).length;
    state.synergyTriggered = state.synergyTriggered || [];
    if (count >= 2 && !state.synergyTriggered.includes(card.suit)) {
      state.synergyTriggered.push(card.suit);
      state.synergyBanner = { text: `${SUITS[card.suit].name} Synergy!`, t: 2.5 };
      if (card.suit === 'lantern') drawCard(state, 'player', 1);
      if (card.suit === 'ember') damageHero(state, 'rival', 1);
      if (card.suit === 'tide') state.player.shield += 2;
      const poisonAmp = (state.relics || []).includes('relic_poison') ? 1 : 0;
      if (card.suit === 'thorn') state.rival.poison += 1 + poisonAmp;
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
  const lifesteal = attacker.keywords.includes('Lifesteal') || (side === 'player' && (state.relics || []).includes('relic_life'));
  const targetSide = side === 'player' ? 'rival' : 'player';
  const dmg = attacker.atk;
  if (targetType === 'hero') {
    damageHero(state, targetSide, dmg);
  } else {
    damageCreature(state, targetSide, targetIndex, dmg, venom);
  }
  // lifesteal heal
  if (lifesteal) {
    const atkP = side === 'player' ? state.player : state.rival;
    atkP.hp = Math.min(atkP.maxHp, atkP.hp + dmg);
    state.floats.push({ x: side === 'player' ? 120 : 1160, y: side === 'player' ? 640 : 120, text: `+${dmg}`, color: '#6fcf6f', life: 1, maxLife: 1, vy: -50 });
  }
  // splash
  const splash = attacker.keywords.includes('Splash') || (side === 'player' && (state.relics || []).includes('relic_splash'));
  if (splash && targetType === 'creature') {
    const defP = side === 'player' ? state.rival : state.player;
    for (let i = defP.board.length - 1; i >= 0; i--) {
      if (i === targetIndex) continue;
      damageCreature(state, targetSide, i, 1, false);
    }
  } else if (splash && targetType === 'hero') {
    const defP = side === 'player' ? state.rival : state.player;
    for (let i = defP.board.length - 1; i >= 0; i--) {
      damageCreature(state, targetSide, i, 1, false);
    }
  }
  addLog(state, `${side === 'player' ? 'You' : 'Rival'} attacked ${targetType === 'hero' ? 'hero' : 'creature'}`);
  checkGameOver(state);
  return true;
}

export function heroPower(state, target) {
  if (state.turn !== 'player' || state.gameOver || state.playerHeroPowerUsed) return false;
  if (state.player.energy < 2) return false;
  state.player.energy -= 2;
  state.playerHeroPowerUsed = true;
  if (target && (target.type === 'creature' || target.type === 'hero')) {
    const side = target.side === 'player' ? 'player' : 'rival';
    if (target.type === 'hero') damageHero(state, side === 'player' ? 'rival' : 'player', 1);
    else damageCreature(state, side, target.index, 1, false);
  } else {
    // heal self
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 2);
    state.floats.push({ x: 120, y: 640, text: '+2', color: '#6fcf6f', life: 1, maxLife: 1, vy: -50 });
  }
  addLog(state, 'You used Flare');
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
  if (state.synergyBanner && state.synergyBanner.t > 0) state.synergyBanner.t -= dt;
  state.shake.player = Math.max(0, state.shake.player - dt);
  state.shake.rival = Math.max(0, state.shake.rival - dt);
  state.t += dt;
}