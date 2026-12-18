import { cardById } from './cards.js';
import {
  attackCreature, beginAITurn, castSpell, checkGameOver, damageCreature, damageHero,
  drawCard, endAITurn, playCreature,
} from './state.js';
import { MAX_BOARD } from './config.js';

function chooseSpellTarget(state, card) {
  const opp = state.player;
  const self = state.rival;
  const eff = card.effect || {};
  switch (eff.kind) {
    case 'damage':
      if (eff.target === 'enemyHero') return { type: 'hero', side: 'player', index: -1 };
      // kill a creature if possible
      for (let i = 0; i < opp.board.length; i++) {
        if (opp.board[i].hp <= (eff.amount || 0)) return { type: 'creature', side: 'player', index: i };
      }
      if (opp.board.length > 0) return { type: 'creature', side: 'player', index: 0 };
      return { type: 'hero', side: 'player', index: -1 };
    case 'buff':
      if (self.board.length > 0) return { type: 'creature', side: 'rival', index: 0 };
      return null;
    case 'damageHeal':
      if (opp.board.length > 0) return { type: 'creature', side: 'player', index: 0 };
      return { type: 'hero', side: 'player', index: -1 };
    case 'poison':
      if (opp.board.length > 0) return { type: 'creature', side: 'player', index: 0 };
      return { type: 'hero', side: 'player', index: -1 };
    default:
      return null;
  }
}

function chooseAttackTarget(state, attackerIndex) {
  const attacker = state.rival.board[attackerIndex];
  const opp = state.player;
  const guards = opp.board.filter(c => c.keywords && c.keywords.includes('Guard'));
  // lethal?
  const totalHp = opp.hp + (opp.shield || 0);
  if (attacker.atk >= totalHp) return { type: 'hero', side: 'player', index: -1 };
  // kill creature
  const pool = guards.length ? guards : opp.board;
  for (const g of pool) {
    if (g.hp <= attacker.atk) {
      const idx = opp.board.indexOf(g);
      return { type: 'creature', side: 'player', index: idx };
    }
  }
  if (guards.length > 0) {
    return { type: 'creature', side: 'player', index: opp.board.indexOf(guards[0]) };
  }
  // otherwise hit face if no good trade? attack weakest creature
  if (opp.board.length > 0) {
    // attack creature with lowest hp to remove
    let best = 0;
    for (let i = 1; i < opp.board.length; i++) {
      if (opp.board[i].hp < opp.board[best].hp) best = i;
    }
    if (opp.board[best].hp <= attacker.atk + 2) return { type: 'creature', side: 'player', index: best };
  }
  return { type: 'hero', side: 'player', index: -1 };
}

export function runAI(state, onDone) {
  state.aiPending = true;
  const delay = (ms) => new Promise(res => setTimeout(res, ms));
  (async () => {
    await delay(700);
    // play cards
    let progress = true;
    while (progress && !state.gameOver) {
      progress = false;
      const p = state.rival;
      const candidates = p.hand.map((id, i) => ({ id, i, card: cardById(id) }))
        .filter(o => o.card && o.card.cost <= p.energy)
        .sort((a, b) => b.card.cost - a.card.cost);
      for (const o of candidates) {
        if (o.card.type === 'creature' && p.board.length >= MAX_BOARD) continue;
        await delay(500);
        if (state.gameOver) break;
        if (o.card.type === 'creature') {
          playCreature(state, 'rival', o.i);
        } else {
          const t = chooseSpellTarget(state, o.card);
          castSpell(state, 'rival', o.i, t);
        }
        progress = true;
        break;
      }
    }
    if (state.gameOver) { state.aiPending = false; onDone && onDone(); return; }
    await delay(600);
    // attacks
    const attackers = state.rival.board.map((c, i) => i).filter(i => state.rival.board[i].canAttack && !state.rival.board[i].attacked);
    for (const ai of attackers) {
      if (state.gameOver) break;
      const target = chooseAttackTarget(state, ai);
      if (target) {
        await delay(450);
        if (state.gameOver) break;
        attackCreature(state, 'rival', ai, target.type, target.index);
      } else {
        state.rival.board[ai].attacked = true;
        state.rival.board[ai].canAttack = false;
      }
    }
    await delay(600);
    if (!state.gameOver) {
      endAITurn(state);
    }
    state.aiPending = false;
    onDone && onDone();
  })();
}