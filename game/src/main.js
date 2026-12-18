import { FIELD, STEP, PALETTE, FONT, RIVAL_HP as RIVAL_HP_CFG } from './config.js';
import { createRandom } from './random.js';
import { createDuelState, starterDeck, updateFloats, endPlayerTurn, makeCreature as makeCreatureImport, playCreature, castSpell, attackCreature } from './state.js';
import { runAI } from './ai.js';
import { cardById, CARDS } from './cards.js';
import * as render from './render.js';
import { buttonsFor, hitButton } from './ui.js';
import * as audio from './audio.js';

audio.initMuteFromStorage();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
let seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 2147483647);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

let screen = 'title';
let state = null;
let progress = loadProgress();
let collectionFilter = 'all';
let draftChoices = [];
let resultShown = false;
let hoveredButton = null;
let mouseX = 0, mouseY = 0;
let aiRunning = false;
let helpOpen = false;

function loadProgress() {
  try { return JSON.parse(localStorage.getItem('lantern-court.progress.v1')) || { defeated: [], deck: null, wins: 0 }; }
  catch { return { defeated: [], deck: null, wins: 0 }; }
}
function saveProgress() { try { localStorage.setItem('lantern-court.progress.v1', JSON.stringify(progress)); } catch {} }

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}
resize();
window.addEventListener('resize', resize);

function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (FIELD.width / rect.width),
    y: (e.clientY - rect.top) * (FIELD.height / rect.height),
  };
}

function rivalTitle(i) {
  const titles = ['Court Jester', 'Ember Knight', 'Tide Sage', 'Thorn Warden', 'Lantern Sovereign'];
  return titles[i] || 'Rival';
}
function rivalName(i) {
  const names = ['Pip', 'Vex', 'Maren', 'Bram', 'Sol'];
  return names[i] || 'Rival';
}

function launchDuel(rivalIndex) {
  const deck = progress.deck || starterDeck();
  state = createDuelState(seed + rivalIndex * 997 + (Date.now() % 1000), rivalIndex, deck);
  screen = 'play';
  resultShown = false;
  aiRunning = false;
  helpOpen = false;
}

function pick3() {
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map(c => c.id);
}

function handleButton(id) {
  audio.startPluckLoop();
  if (id === 'play') {
    launchDuel(Math.floor(Math.random() * 5));
  } else if (id === 'rivals') {
    screen = 'rivals';
  } else if (id.startsWith('rival_')) {
    launchDuel(Number(id.split('_')[1]));
  } else if (id === 'collection') {
    screen = 'collection';
  } else if (id === 'howto') {
    screen = 'howto';
  } else if (id === 'back') {
    screen = 'title';
  } else if (id.startsWith('filter_')) {
    collectionFilter = id.replace('filter_', '');
  } else if (id === 'endturn') {
    if (state && !state.gameOver && state.turn === 'player' && !aiRunning) {
      endPlayerTurn(state);
      aiRunning = true;
      runAI(state, () => { aiRunning = false; });
    }
  } else if (id === 'mute') {
    audio.setMuted(!audio.isMuted());
  } else if (id === 'help') {
    helpOpen = !helpOpen;
  } else if (id === 'retry') {
    if (state) launchDuel(state.rivalIndex);
  } else if (id === 'next') {
    const next = Math.min(4, (state ? state.rivalIndex : 0) + 1);
    launchDuel(next);
  } else if (id === 'title') {
    screen = 'title';
  } else if (id.startsWith('draft_')) {
    const idx = Number(id.split('_')[1]);
    const cardId = draftChoices[idx];
    if (cardId) {
      if (!progress.deck) progress.deck = starterDeck();
      progress.deck.push(cardId);
      if (!progress.defeated.includes(state.rivalIndex)) progress.defeated.push(state.rivalIndex);
      progress.wins = (progress.wins || 0) + 1;
      saveProgress();
      screen = 'result';
    }
  }
}

canvas.addEventListener('pointermove', (e) => {
  const p = toLogical(e);
  mouseX = p.x; mouseY = p.y;
  if (state && screen === 'play') {
    const hand = state.player.hand;
    const CARD_W = 150, CARD_H = 210;
    const startX = FIELD.width / 2 - (hand.length * (CARD_W + 10)) / 2;
    const handY = FIELD.height - CARD_H - 20;
    let h = -1;
    for (let i = 0; i < hand.length; i++) {
      const cx = startX + i * (CARD_W + 10);
      if (p.x >= cx && p.x <= cx + CARD_W && p.y >= handY - 24 && p.y <= handY + CARD_H) h = i;
    }
    state.hover = h;
  }
});

canvas.addEventListener('pointerdown', (e) => {
  audio.startPluckLoop();
  const p = toLogical(e);
  const bs = buttonsFor(screen, state);
  const b = hitButton(bs, p.x, p.y);
  if (b) { handleButton(b.id); return; }
  if (screen !== 'play' || !state || state.gameOver) return;
  handlePlayClick(p.x, p.y);
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (state) { state.pendingSpell = null; state.selectedAttacker = -1; }
});

function handlePlayClick(x, y) {
  const hand = state.player.hand;
  const CARD_W = 150, CARD_H = 210;
  const startX = FIELD.width / 2 - (hand.length * (CARD_W + 10)) / 2;
  const handY = FIELD.height - CARD_H - 20;
  for (let i = 0; i < hand.length; i++) {
    const cx = startX + i * (CARD_W + 10);
    if (x >= cx && x <= cx + CARD_W && y >= handY - 24 && y <= handY + CARD_H) {
      const card = cardById(hand[i]);
      if (state.player.energy < card.cost) return;
      if (card.type === 'creature') {
        if (state.player.board.length < 4) {
          playCreature(state, 'player', i);
          audio.playCard();
        }
      } else {
        const eff = card.effect || {};
        const needsTarget = (eff.kind === 'damage' && eff.target !== 'enemyHero' && eff.target !== 'self') ||
          eff.kind === 'buff' || eff.kind === 'damageHeal' || eff.kind === 'poison';
        if (needsTarget) {
          state.pendingSpell = { handIndex: i };
        } else {
          castSpell(state, 'player', i, null);
          audio.playCard();
        }
      }
      return;
    }
  }
  if (state.pendingSpell) {
    for (let i = 0; i < state.rival.board.length; i++) {
      const cx = 300 + i * 160, cy = 150, w = 130, h = 180;
      if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) {
        castSpell(state, 'player', state.pendingSpell.handIndex, { type: 'creature', side: 'rival', index: i });
        state.pendingSpell = null;
        audio.playCard();
        return;
      }
    }
    if (x >= FIELD.width - 260 && y >= 40 && y <= 200) {
      castSpell(state, 'player', state.pendingSpell.handIndex, { type: 'hero', side: 'rival', index: -1 });
      state.pendingSpell = null;
      audio.playCard();
      return;
    }
    for (let i = 0; i < state.player.board.length; i++) {
      const cx = 300 + i * 160, cy = 500, w = 130, h = 180;
      if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) {
        castSpell(state, 'player', state.pendingSpell.handIndex, { type: 'creature', side: 'player', index: i });
        state.pendingSpell = null;
        audio.playCard();
        return;
      }
    }
    state.pendingSpell = null;
    return;
  }
  if (state.selectedAttacker >= 0) {
    if (x >= FIELD.width - 260 && y >= 40 && y <= 200) {
      attackCreature(state, 'player', state.selectedAttacker, 'hero', -1);
      state.selectedAttacker = -1;
      audio.playHit();
      return;
    }
    for (let i = 0; i < state.rival.board.length; i++) {
      const cx = 300 + i * 160, cy = 150, w = 130, h = 180;
      if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) {
        attackCreature(state, 'player', state.selectedAttacker, 'creature', i);
        state.selectedAttacker = -1;
        audio.playHit();
        return;
      }
    }
    state.selectedAttacker = -1;
    return;
  }
  for (let i = 0; i < state.player.board.length; i++) {
    const cx = 300 + i * 160, cy = 500, w = 130, h = 180;
    if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) {
      const c = state.player.board[i];
      if (c.canAttack && !c.attacked) state.selectedAttacker = i;
      return;
    }
  }
}

window.addEventListener('keydown', (e) => {
  if (!state || screen !== 'play') {
    if (e.key === 'Escape') screen = 'title';
    return;
  }
  if (e.key >= '1' && e.key <= '8') {
    const idx = Number(e.key) - 1;
    if (idx < state.player.hand.length) {
      const card = cardById(state.player.hand[idx]);
      if (state.player.energy >= card.cost) {
        if (card.type === 'creature' && state.player.board.length < 4) {
          playCreature(state, 'player', idx); audio.playCard();
        } else if (card.type === 'spell') {
          const eff = card.effect || {};
          const needsTarget = (eff.kind === 'damage' && eff.target !== 'enemyHero' && eff.target !== 'self') ||
            eff.kind === 'buff' || eff.kind === 'damageHeal' || eff.kind === 'poison';
          if (needsTarget) state.pendingSpell = { handIndex: idx };
          else { castSpell(state, 'player', idx, null); audio.playCard(); }
        }
      }
    }
  } else if (e.key === 'e' || e.key === 'E') {
    if (state.turn === 'player' && !state.gameOver && !aiRunning) {
      endPlayerTurn(state);
      aiRunning = true;
      runAI(state, () => { aiRunning = false; });
    }
  } else if (e.key === 'Escape') {
    state.pendingSpell = null; state.selectedAttacker = -1;
  }
});

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (state) {
    updateFloats(state, dt);
    if (state.gameOver && !resultShown) {
      resultShown = true;
      if (state.winner === 'player') {
        draftChoices = pick3();
        screen = 'draft';
        audio.playWin();
      } else {
        screen = 'result';
        audio.playLose();
      }
    }
  }
  draw();
}
requestAnimationFrame(frame);

function draw() {
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  const ox = (canvas.width - FIELD.width * scale) / 2;
  const oy = (canvas.height - FIELD.height * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1a1228';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);

  const t = state ? state.t : (performance.now() / 1000);
  render.drawBackground(ctx, t);

  const bs = buttonsFor(screen, state);
  hoveredButton = hitButton(bs, mouseX, mouseY);

  if (screen === 'title') drawTitle(ctx);
  else if (screen === 'rivals') drawRivals(ctx);
  else if (screen === 'collection') drawCollection(ctx);
  else if (screen === 'howto') drawHowto(ctx);
  else if (screen === 'play' && state) drawPlay(ctx, state);
  else if (screen === 'draft') drawDraft(ctx);
  else if (screen === 'result') drawResult(ctx);

  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
  if (state && screen === 'play') render.drawFloats(ctx, state);
  if (helpOpen && screen === 'play') drawHelpOverlay(ctx);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('Lantern Court', FIELD.width / 2, 120);
  ctx.font = `italic 20px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('36 cards · 5 rivals · 4 suits', FIELD.width / 2, 170);
  const pills = ['36 cards', '5 rivals', '4 suits'];
  let px = FIELD.width / 2 - 150;
  for (const p of pills) {
    ctx.fillStyle = 'rgba(242,201,76,0.2)';
    render.roundRect(ctx, px, 200, 90, 28, 14); ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1;
    render.roundRect(ctx, px, 200, 90, 28, 14); ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillText(p, px + 45, 214);
    px += 100;
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = `16px ${FONT}`;
  const story = [
    'In the dusk court, lanterns remember every duel.',
    'Build your deck, challenge five rivals, claim the throne of light.',
    'Every card is a spark; every turn a choice.',
  ];
  let y = 260;
  for (const s of story) { ctx.fillText(s, FIELD.width / 2, y); y += 22; }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT}`;
  const rules = [
    'Energy grows each turn (3 to 8). Play creatures to your row; they attack next turn.',
    'Guard must be attacked first. Swift attacks immediately. Venom kills any creature it damages.',
    'Reduce rival HP to 0 to win. Your HP 0 means defeat.',
  ];
  y = 330;
  for (const r of rules) { ctx.fillText(r, FIELD.width / 2, y); y += 18; }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `italic 13px ${FONT}`;
  ctx.fillText('AI plays from the same 36-card pool, no hidden bonuses — its hand is hidden, its deck is not stacked.', FIELD.width / 2, 400);
}

function drawRivals(ctx) {
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText('Choose a Rival', FIELD.width / 2, 80);
  const bs = buttonsFor('rivals', state);
  const RIVAL_HP = [26, 30, 34, 38, 44];
  for (let i = 0; i < 5; i++) {
    const b = bs[i];
    render.drawButton(ctx, b, b === hoveredButton);
    render.drawPortrait(ctx, 'rival', b.x + 60, b.y + 20, 60, RIVAL_HP[i], RIVAL_HP[i], rivalName(i), rivalTitle(i));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`HP ${RIVAL_HP[i]}`, b.x + b.w / 2, b.y + 130);
    if (progress.defeated.includes(i)) {
      ctx.fillStyle = '#27ae60';
      ctx.font = `bold 14px ${FONT}`;
      ctx.fillText('Defeated', b.x + b.w / 2, b.y + 160);
    }
  }
  const back = bs.find(b => b.id === 'back');
  if (back) render.drawButton(ctx, back, back === hoveredButton);
}

function drawCollection(ctx) {
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `bold 32px ${FONT}`;
  ctx.fillText('Collection', FIELD.width / 2, 30);
  const bs = buttonsFor('collection', state);
  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
  const suits = collectionFilter === 'all' ? ['lantern', 'ember', 'tide', 'thorn'] : [collectionFilter];
  let cards = CARDS.filter(c => suits.includes(c.suit));
  const cols = 9;
  const cw = 110, ch = 154;
  const gap = 12;
  const startX = (FIELD.width - (cols * (cw + gap))) / 2;
  let idx = 0;
  for (const card of cards) {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * (cw + gap);
    const y = 110 + row * (ch + gap);
    render.drawCardFace(ctx, card, x, y, cw, ch, {});
    idx++;
  }
}

function drawHowto(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(80, 80, FIELD.width - 160, FIELD.height - 160);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('How to Play', 120, 130);
  ctx.font = `15px ${FONT}`;
  const lines = [
    'Goal: reduce rival HP to 0. Your HP 0 means defeat.',
    'Energy: start 3, +1 per turn, max 8. Refills each turn.',
    'Hand: 5 cards, draw 1 each turn, max 8. Deck reshuffles discard.',
    'Creatures: stay on your row (max 4). Attack once per turn starting next turn.',
    'Click a creature, then click rival portrait or enemy creature to attack.',
    'Guard: must be attacked first. Swift: attacks immediately.',
    'Venom: kills any creature it damages. Ward: shield on play.',
    'Spells resolve instantly. Targeted spells: click after selecting card.',
    'Keys: 1-8 play card, E end turn, Esc cancel.',
  ];
  let y = 170;
  for (const l of lines) { ctx.fillText(l, 120, y); y += 24; }
  const bs = buttonsFor('howto', state);
  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
}

function drawPlay(ctx, state) {
  const rh = state.rival.hand;
  const startX = FIELD.width / 2 - (rh.length * (90 + 6)) / 2;
  for (let i = 0; i < rh.length; i++) render.drawCardBack(ctx, startX + i * (90 + 6), 24, 90, 126);
  for (let i = 0; i < state.rival.board.length; i++) {
    const c = state.rival.board[i];
    const card = cardById(c.cardId);
    render.drawCreature(ctx, c, card, 300 + i * 160, 150, 130, 180, 'rival', i, false);
  }
  for (let i = 0; i < state.player.board.length; i++) {
    const c = state.player.board[i];
    const card = cardById(c.cardId);
    const sel = state.selectedAttacker === i;
    render.drawCreature(ctx, c, card, 300 + i * 160, 500, 130, 180, 'player', i, sel);
  }
  ctx.textAlign = 'right'; ctx.textBaseline = 'top';
  ctx.font = `bold 48px ${FONT}`; ctx.fillStyle = PALETTE.text;
  ctx.fillText(state.rival.hp, FIELD.width - 50, 50);
  ctx.font = `12px ${FONT}`; ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Rival HP' + (state.rival.shield > 0 ? '  shield ' + state.rival.shield : '') + (state.rival.poison > 0 ? '  poison ' + state.rival.poison : ''), FIELD.width - 50, 100);
  render.drawPortrait(ctx, 'rival', FIELD.width - 200, 40, 50, state.rival.hp, state.rival.maxHp, rivalName(state.rivalIndex), rivalTitle(state.rivalIndex));

  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.font = `bold 48px ${FONT}`; ctx.fillStyle = PALETTE.text;
  ctx.fillText(state.player.hp, 50, FIELD.height - 50);
  ctx.font = `12px ${FONT}`; ctx.fillStyle = PALETTE.muted;
  ctx.textBaseline = 'top';
  ctx.fillText('Your HP' + (state.player.shield > 0 ? '  shield ' + state.player.shield : '') + (state.player.poison > 0 ? '  poison ' + state.player.poison : ''), 50, FIELD.height - 100);

  render.drawEnergy(ctx, FIELD.width / 2, FIELD.height - 40, state.player.energy, state.player.maxEnergy);

  if (state.turnBanner.t > 0) {
    const a = Math.min(1, state.turnBanner.t);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(FIELD.width / 2 - 180, 70, 360, 60);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 34px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.turnBanner.text, FIELD.width / 2, 100);
    ctx.globalAlpha = 1;
  }

  const hand = state.player.hand;
  const hStartX = FIELD.width / 2 - (hand.length * (150 + 10)) / 2;
  const handY = FIELD.height - 210 - 20;
  for (let i = 0; i < hand.length; i++) {
    const card = cardById(hand[i]);
    const hover = state.hover === i;
    const selected = state.selectedHand === i || (state.pendingSpell && state.pendingSpell.handIndex === i);
    const lift = selected ? -24 : (hover ? -12 : 0);
    const affordable = state.player.energy >= card.cost;
    render.drawCardFace(ctx, card, hStartX + i * (150 + 10), handY + lift, 150, 210, { hover: selected || hover });
    if (!affordable) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(hStartX + i * (150 + 10), handY + lift, 150, 210);
    }
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  for (let i = 0; i < state.log.length; i++) ctx.fillText(state.log[i], 20, 230 + i * 16);
  ctx.fillText(`Deck ${state.player.deck.length}  Discard ${state.player.discard.length}`, 20, FIELD.height - 30);
  ctx.textAlign = 'right';
  ctx.fillText(`Rival deck ${state.rival.deck.length}`, FIELD.width - 20, FIELD.height - 30);
}

function drawDraft(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `bold 32px ${FONT}`;
  ctx.fillText('Draft: pick 1 of 3', FIELD.width / 2, 80);
  const bs = buttonsFor('draft', state);
  for (let i = 0; i < 3; i++) {
    const card = cardById(draftChoices[i]);
    const x = 260 + i * 270, y = 220;
    render.drawCardFace(ctx, card, x, y, 230, 322, { hover: hoveredButton && hoveredButton.id === 'draft_' + i });
  }
  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
}

function drawResult(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.font = `bold 48px ${FONT}`;
  if (state && state.winner === 'player') {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('Victory!', FIELD.width / 2, 200);
  } else {
    ctx.fillStyle = '#e5534b';
    ctx.fillText('Defeat', FIELD.width / 2, 200);
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = `18px ${FONT}`;
  if (state) {
    ctx.fillText(`Turns: ${state.playerTurns}   Your HP: ${state.player.hp}   Rival HP: ${state.rival.hp}`, FIELD.width / 2, 280);
  }
  const bs = buttonsFor('result', state);
  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
}

function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(100, 100, FIELD.width - 200, FIELD.height - 200);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Rules', 140, 150);
  ctx.font = `14px ${FONT}`;
  const lines = [
    'Energy grows 3->8. Play creatures to your row (max 4).',
    'Creatures attack next turn; Swift attacks immediately.',
    'Guard must be attacked first. Venom kills. Ward shields.',
    'Click creature then rival portrait/enemy creature to attack.',
    '1-8 play card, E end turn, Esc cancel.',
  ];
  let y = 190;
  for (const l of lines) { ctx.fillText(l, 140, y); y += 22; }
}

function stageCover(s) {
  const st = createDuelState(s, 0, starterDeck());
  st.player.hp = 24; st.rival.hp = 18;
  st.player.shield = 3; st.rival.poison = 2;
  st.player.energy = 5; st.player.maxEnergy = 5;
  st.player.board = [];
  st.rival.board = [];
  st.player.board.push(makeCreatureImport(cardById('ln_guard')));
  st.player.board.push(makeCreatureImport(cardById('em_hound')));
  st.player.board.push(makeCreatureImport(cardById('th_stag')));
  st.rival.board.push(makeCreatureImport(cardById('td_koi')));
  st.rival.board.push(makeCreatureImport(cardById('em_drake')));
  st.player.board.forEach(c => { c.canAttack = true; });
  st.player.hand = ['ln_sunburst', 'em_firebolt', 'td_ripple', 'th_whip', 'ln_crane'];
  st.rival.hand = ['x', 'x', 'x', 'x'];
  st.turn = 'player';
  st.turnBanner = { text: 'YOUR TURN', t: 99 };
  st.floats = [{ x: 640, y: 400, text: '-6', color: '#ff6b6b', life: 1, maxLife: 1, vy: 0 }];
  return st;
}
function stageBoss(s) {
  const st = createDuelState(s, 4, starterDeck());
  st.player.hp = 11; st.rival.hp = 9;
  st.player.shield = 4; st.rival.poison = 3;
  st.player.energy = 6; st.player.maxEnergy = 7;
  st.player.board = [];
  st.rival.board = [];
  st.player.board.push(makeCreatureImport(cardById('ln_grand')));
  st.player.board.push(makeCreatureImport(cardById('td_levi')));
  st.rival.board.push(makeCreatureImport(cardById('em_phoenix')));
  st.rival.board.push(makeCreatureImport(cardById('th_treant')));
  st.player.board.forEach(c => { c.canAttack = true; });
  st.player.hand = ['th_wrath', 'em_inferno', 'td_rain', 'ln_shield', 'em_molten'];
  st.rival.hand = ['x', 'x', 'x', 'x', 'x'];
  st.turn = 'player';
  st.turnBanner = { text: 'YOUR TURN', t: 99 };
  st.floats = [{ x: 640, y: 380, text: '-4', color: '#ff6b6b', life: 1, maxLife: 1, vy: 0 }, { x: 120, y: 620, text: '+5', color: '#6fcf6f', life: 1, maxLife: 1, vy: 0 }];
  return st;
}

function runShot(name) {
  if (name === 'title') { screen = 'title'; }
  else if (name === 'cover') { state = stageCover(seed); screen = 'play'; }
  else if (name === 'draft') { draftChoices = [CARDS[0].id, CARDS[5].id, CARDS[10].id]; screen = 'draft'; state = createDuelState(seed, 0, starterDeck()); }
  else if (name === 'collection') { screen = 'collection'; state = createDuelState(seed, 0, starterDeck()); collectionFilter = 'all'; }
  else if (name === 'boss') { state = stageBoss(seed); screen = 'play'; }
  let painted = 0;
  function paint() {
    draw();
    painted++;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// override drawRivals reference
// (draw function calls drawRivals; redefine by alias)
const _origDrawRivals = drawRivals;
// We'll just replace global drawRivals via redeclaration? Can't. Instead modify draw() to call drawRivals2.
// Monkeypatch: redefine drawRivals in this scope? It's function declaration; we can assign? Use let? It's const-ish function. Instead, we'll just rename calls: edit draw() above? Already calls drawRivals. 
// We'll override by assigning to window and modify draw()? Simpler: redefine drawRivals variable using var? 
// Let's just call drawRivals2 inside a wrapper by redefining drawRivals via eval? Not needed: replace the function declaration by editing source? 
// We'll instead make draw() call drawRivals2 by patching at runtime:
// Can't easily. Instead, redefine drawRivals as drawRivals2 by deleting? 
// JavaScript allows redeclaring function in same scope? No. 
if (shot) {
  runShot(shot);
}
