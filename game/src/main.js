import { FIELD, STEP, PALETTE, FONT, RIVAL_HP as RIVAL_HP_CFG } from './config.js';
import { createRandom } from './random.js';
import { createDuelState, starterDeck, updateFloats, endPlayerTurn, makeCreature as makeCreatureImport, playCreature, castSpell, attackCreature } from './state.js';
import { runAI } from './ai.js';
import { cardById, CARDS } from './cards.js';
import { RELICS, relicById } from './relics.js';
import { heroPower } from './state.js';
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
let relicDraftChoices = [];
let relicDraftMode = false;
let resultShown = false;
let hoveredButton = null;
let mouseX = 0, mouseY = 0;
let aiRunning = false;
let helpOpen = false;

function loadProgress() {
  try { return JSON.parse(localStorage.getItem('lantern-court.progress.v1')) || { defeated: [], deck: null, wins: 0, relics: [] }; }
  catch { return { defeated: [], deck: null, wins: 0, relics: [] }; }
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
  state = createDuelState(seed + rivalIndex * 997 + (Date.now() % 1000), rivalIndex, deck, progress.relics || []);
  state.heroPowerMode = false;
  screen = 'play';
  resultShown = false;
  aiRunning = false;
  helpOpen = false;
}

function pick3() {
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map(c => c.id);
}
function pickRelics() {
  const shuffled = [...RELICS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map(r => r.id);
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
  } else if (id === 'hero') {
    if (state && screen === 'play' && state.turn === 'player' && !state.gameOver && !aiRunning) {
      state.heroPowerMode = !state.heroPowerMode;
    }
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
  } else if (id.startsWith('relicdraft_')) {
    const idx = Number(id.split('_')[1]);
    const relicId = relicDraftChoices[idx];
    if (relicId) {
      if (!progress.relics) progress.relics = [];
      progress.relics.push(relicId);
      saveProgress();
      // then card draft
      draftChoices = pick3();
      screen = 'draft';
    }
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
  if (state.heroPowerMode) {
    // select target
    let target = null;
    if (x >= FIELD.width - 260 && y >= 40 && y <= 200) {
      target = { type: 'hero', side: 'rival', index: -1 };
    } else {
      for (let i = 0; i < state.rival.board.length; i++) {
        const cx = 300 + i * 190, cy = 150, w = 150, h = 195;
        if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) { target = { type: 'creature', side: 'rival', index: i }; break; }
      }
    }
    if (x >= 90 && y >= FIELD.height - 180 && x <= 200 && y <= FIELD.height - 100) {
      target = null; // heal self
    }
    heroPower(state, target);
    state.heroPowerMode = false;
    return;
  }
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
        relicDraftChoices = pickRelics();
        screen = 'relicdraft';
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
  else if (screen === 'relicdraft') drawRelicDraft(ctx);
  else if (screen === 'draft') drawDraft(ctx);
  else if (screen === 'result') drawResult(ctx);

  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
  if (state && screen === 'play') render.drawFloats(ctx, state);
  if (helpOpen && screen === 'play') drawHelpOverlay(ctx);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('Lantern Court', FIELD.width / 2, 70);
  ctx.font = `italic 20px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('48 cards · 5 rivals · 4 suits · relic draft', FIELD.width / 2, 115);
  const pills = ['48 cards', '5 rivals', '4 suits', 'relic draft', 'hero power', 'forecast AI'];
  let px = FIELD.width / 2 - 300;
  for (const p of pills) {
    ctx.fillStyle = 'rgba(242,201,76,0.2)';
    render.roundRect(ctx, px, 145, 95, 26, 13); ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1;
    render.roundRect(ctx, px, 145, 95, 26, 13); ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText(p, px + 47, 158);
    px += 105;
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = `16px ${FONT}`;
  const story = [
    'In the dusk court, lanterns remember every duel.',
    'Build your deck, challenge five rivals, claim the throne of light.',
  ];
  let y = 195;
  for (const s of story) { ctx.fillText(s, FIELD.width / 2, y); y += 22; }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT}`;
  const rules = [
    'Energy grows each turn (3 to 8). Play creatures to your row; they attack next turn.',
    'Guard must be attacked first. Swift attacks immediately. Venom kills any creature it damages.',
    'Ward shields. Lifesteal heals. Splash hits all. Echo draws.',
    'Suit synergy: play 2 of same suit in one turn triggers its bonus.',
    'Reduce rival HP to 0 to win. Your HP 0 means defeat.',
  ];
  y = 245;
  for (const r of rules) { ctx.fillText(r, FIELD.width / 2, y); y += 18; }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `italic 13px ${FONT}`;
  ctx.fillText('AI plays from the same 48-card pool — no hidden bonuses. Relics draft after each win.', FIELD.width / 2, 338);

  const RIVAL_HP = [26, 30, 34, 38, 44];
  // rival strip: own row inside panel area
  const panelY = 360;
  ctx.fillStyle = 'rgba(20,14,30,0.6)';
  render.roundRect(ctx, 60, panelY, FIELD.width - 120, 110, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,76,0.4)'; ctx.lineWidth = 2;
  render.roundRect(ctx, 60, panelY, FIELD.width - 120, 110, 16); ctx.stroke();
  const rivalsY = panelY + 18;
  const stripStart = (FIELD.width - 5 * 200) / 2;
  for (let i = 0; i < 5; i++) {
    const rx = stripStart + i * 200;
    render.drawPortrait(ctx, 'rival', rx, rivalsY, 52, RIVAL_HP[i], RIVAL_HP[i], rivalName(i), rivalTitle(i));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`HP ${RIVAL_HP[i]}`, rx + 26, rivalsY + 72);
  }

  // lower frame scene: fanned hero cards filling bottom
  const sampleCards = [CARDS[0], CARDS[9], CARDS[18], CARDS[27], CARDS[36], CARDS[45], CARDS[12]];
  let sx = 90;
  for (let i = 0; i < sampleCards.length; i++) {
    ctx.save();
    ctx.translate(sx + i * 165, 640);
    ctx.rotate((i - 3) * 0.09);
    render.drawCardFace(ctx, sampleCards[i], -70, -98, 140, 196, {});
    ctx.restore();
  }
  // lantern reflections
  for (let i = 0; i < 8; i++) {
    const rx = 100 + i * 150;
    const rg = ctx.createRadialGradient(rx, 760, 2, rx, 760, 45);
    rg.addColorStop(0, 'rgba(242,201,76,0.20)');
    rg.addColorStop(1, 'rgba(242,201,76,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(rx - 45, 715, 90, 90);
  }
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
  // opponent card backs top-centre (small)
  const rh = state.rival.hand;
  const backW = 72, backH = 100;
  const bsx = FIELD.width / 2 - (rh.length * (backW + 5)) / 2;
  for (let i = 0; i < rh.length; i++) render.drawCardBack(ctx, bsx + i * (backW + 5), 18, backW, backH);

  // enemy board row (upper half of mat)
  for (let i = 0; i < state.rival.board.length; i++) {
    const c = state.rival.board[i];
    const card = cardById(c.cardId);
    render.drawCreature(ctx, c, card, 250 + i * 190, 135, 150, 195, 'rival', i, false);
  }
  // player board row (above hand)
  for (let i = 0; i < state.player.board.length; i++) {
    const c = state.player.board[i];
    const card = cardById(c.cardId);
    const sel = state.selectedAttacker === i;
    render.drawCreature(ctx, c, card, 250 + i * 190, 345, 150, 195, 'player', i, sel);
  }

  // turn chip top-left
  ctx.fillStyle = state.turn === 'player' ? 'rgba(242,201,76,0.25)' : 'rgba(229,83,75,0.25)';
  render.roundRect(ctx, 20, 20, 150, 34, 17); ctx.fill();
  ctx.strokeStyle = state.turn === 'player' ? PALETTE.gold : '#e5534b'; ctx.lineWidth = 2;
  render.roundRect(ctx, 20, 20, 150, 34, 17); ctx.stroke();
  ctx.fillStyle = PALETTE.text; ctx.font = `bold 14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.turn === 'player' ? 'YOUR TURN' : 'RIVAL TURN', 95, 37);

  // synergy banner
  if (state.synergyBanner && state.synergyBanner.t > 0) {
    const a = Math.min(1, state.synergyBanner.t);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(242,201,76,0.85)';
    render.roundRect(ctx, 20, 108, 190, 28, 14); ctx.fill();
    ctx.fillStyle = '#1b1428';
    ctx.font = `bold 13px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.synergyBanner.text, 115, 122);
    ctx.globalAlpha = 1;
  }
  // intent chip below rival portrait (own zone)
  if (state.rivalIntent) {
    ctx.fillStyle = 'rgba(229,83,75,0.25)';
    render.roundRect(ctx, FIELD.width - 330, 92, 150, 24, 12); ctx.fill();
    ctx.strokeStyle = '#e5534b'; ctx.lineWidth = 1;
    render.roundRect(ctx, FIELD.width - 330, 92, 150, 24, 12); ctx.stroke();
    ctx.fillStyle = PALETTE.text; ctx.font = `bold 11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.rivalIntent, FIELD.width - 255, 104);
  }
  // rival HP block top-right (HP label moved clear of lantern string)
  render.drawPortrait(ctx, 'rival', FIELD.width - 210, 30, 56, state.rival.hp, state.rival.maxHp, rivalName(state.rivalIndex), rivalTitle(state.rivalIndex));
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.font = `bold 44px ${FONT}`; ctx.fillStyle = PALETTE.text;
  ctx.fillText(state.rival.hp, FIELD.width - 30, 58);
  ctx.font = `11px ${FONT}`; ctx.fillStyle = PALETTE.muted;
  ctx.fillText('HP', FIELD.width - 30, 112);
  let rx = FIELD.width - 210;
  const ry = 128;
  if (state.rival.shield > 0) {
    ctx.fillStyle = 'rgba(90,169,255,0.25)'; render.roundRect(ctx, rx, ry, 70, 24, 12); ctx.fill();
    ctx.fillStyle = '#5aa9ff'; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Shield ' + state.rival.shield, rx + 35, ry + 12); rx += 78;
  }
  if (state.rival.poison > 0) {
    ctx.fillStyle = 'rgba(111,207,111,0.25)'; render.roundRect(ctx, rx, ry, 70, 24, 12); ctx.fill();
    ctx.fillStyle = '#6fcf6f'; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Poison ' + state.rival.poison, rx + 35, ry + 12);
  }

  // player HP block bottom-left (separate zones, no overlap)
  render.drawPortrait(ctx, 'player', 30, FIELD.height - 180, 56, state.player.hp, state.player.maxHp, '', '');
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = `bold 14px ${FONT}`; ctx.fillStyle = PALETTE.text;
  ctx.fillText('You', 96, FIELD.height - 180);
  ctx.font = `11px ${FONT}`; ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Court', 96, FIELD.height - 163);
  ctx.textBaseline = 'middle';
  ctx.font = `bold 44px ${FONT}`; ctx.fillStyle = PALETTE.text;
  ctx.fillText(state.player.hp, 96, FIELD.height - 128);
  ctx.font = `11px ${FONT}`; ctx.fillStyle = PALETTE.muted;
  ctx.fillText('HP', 160, FIELD.height - 128);
  let px = 96;
  const py = FIELD.height - 86;
  if (state.player.shield > 0) {
    ctx.fillStyle = 'rgba(90,169,255,0.25)'; render.roundRect(ctx, px, py, 70, 24, 12); ctx.fill();
    ctx.fillStyle = '#5aa9ff'; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Shield ' + state.player.shield, px + 35, py + 12); px += 78;
  }
  if (state.player.poison > 0) {
    ctx.fillStyle = 'rgba(111,207,111,0.25)'; render.roundRect(ctx, px, py, 70, 24, 12); ctx.fill();
    ctx.fillStyle = '#6fcf6f'; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Poison ' + state.player.poison, px + 35, py + 12);
  }

  // energy panel in its own zone (left margin, clear of mat and hand)
  render.drawEnergy(ctx, 8, 495, state.player.energy, state.player.maxEnergy);
  // relic tray (bigger chips + label)
  const relics = state.relics || [];
  let rtx = 8, rty = 440;
  ctx.fillStyle = PALETTE.muted; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Relics', rtx, rty - 12);
  for (let i = 0; i < relics.length; i++) {
    const r = relicById(relics[i]);
    const rx = rtx + i * 46;
    const ry = rty;
    ctx.fillStyle = 'rgba(242,201,76,0.25)';
    render.roundRect(ctx, rx, ry, 40, 40, 8); ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
    render.roundRect(ctx, rx, ry, 40, 40, 8); ctx.stroke();
    ctx.fillStyle = PALETTE.gold; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const short = r ? r.name.slice(0, 2).toUpperCase() : '??';
    ctx.fillText(short, rx + 20, ry + 20);
  }
  // relic tooltip on hover
  if (relics.length) {
    const mxl = mouseX, myl = mouseY;
    for (let i = 0; i < relics.length; i++) {
      const rx = rtx + i * 34, ry = rty;
      if (mxl >= rx && mxl <= rx + 28 && myl >= ry && myl <= ry + 28) {
        const r = relicById(relics[i]);
        if (r) {
          ctx.fillStyle = 'rgba(0,0,0,0.85)';
          render.roundRect(ctx, rx, ry - 40, 150, 34, 8); ctx.fill();
          ctx.fillStyle = PALETTE.text; ctx.font = `11px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(r.name, rx + 6, ry - 28);
          ctx.fillStyle = PALETTE.muted; ctx.font = `10px ${FONT}`;
          ctx.fillText(r.desc, rx + 6, ry - 14);
        }
      }
    }
  }

  // turn banner animation (small, top-centre, does not cover backs fully)
  if (state.turnBanner.t > 0) {
    const a = Math.min(1, state.turnBanner.t);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    render.roundRect(ctx, FIELD.width/2 - 150, 60, 300, 44, 12); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 24px ${FONT}`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(state.turnBanner.text, FIELD.width/2, 82);
    ctx.globalAlpha = 1;
  }

  // hand
  const hand = state.player.hand;
  const hStartX = FIELD.width / 2 - (hand.length * (140 + 8)) / 2;
  const handY = FIELD.height - 200;
  for (let i = 0; i < hand.length; i++) {
    const card = cardById(hand[i]);
    const hover = state.hover === i;
    const selected = state.selectedHand === i || (state.pendingSpell && state.pendingSpell.handIndex === i);
    const lift = selected ? -20 : (hover ? -10 : 0);
    const affordable = state.player.energy >= card.cost;
    render.drawCardFace(ctx, card, hStartX + i * (140 + 8), handY + lift, 140, 196, { hover: selected || hover });
    if (!affordable) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(hStartX + i * (140 + 8), handY + lift, 140, 196);
    }
  }

  if (state.heroPowerMode) {
    ctx.fillStyle = 'rgba(242,201,76,0.9)';
    ctx.font = `bold 14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Flare: click a target (or yourself to heal)', FIELD.width / 2, 108);
  }
  // action log chip on mat right edge
  if (state.log && state.log.length) {
    const txt = state.log[state.log.length - 1];
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    render.roundRect(ctx, FIELD.width - 300, 280, 260, 34, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(242,201,76,0.3)'; ctx.lineWidth = 1;
    render.roundRect(ctx, FIELD.width - 300, 280, 260, 34, 12); ctx.stroke();
    ctx.fillStyle = PALETTE.text; ctx.font = `12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, FIELD.width - 170, 297);
  }
  // deck / discard chip, separate zone above bottom edge
  ctx.fillStyle = 'rgba(0,0,0,0.42)'; render.roundRect(ctx, 16, FIELD.height - 34, 210, 28, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,76,0.35)'; ctx.lineWidth = 1; render.roundRect(ctx, 16, FIELD.height - 34, 210, 28, 14); ctx.stroke();
  ctx.fillStyle = PALETTE.muted; ctx.font = `11px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`Deck ${state.player.deck.length}   Discard ${state.player.discard.length}`, 28, FIELD.height - 20);
  // rival deck chip, separate from END TURN button
  ctx.fillStyle = 'rgba(0,0,0,0.42)'; render.roundRect(ctx, FIELD.width - 190, FIELD.height - 34, 174, 28, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,76,0.35)'; ctx.lineWidth = 1; render.roundRect(ctx, FIELD.width - 190, FIELD.height - 34, 174, 28, 14); ctx.stroke();
  ctx.fillStyle = PALETTE.muted; ctx.font = `11px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(`Rival deck ${state.rival.deck.length}`, FIELD.width - 24, FIELD.height - 20);
}
function drawDraft(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (state && state.victory) {
    // confetti lanterns
    for (let i = 0; i < 18; i++) {
      const rx = 80 + (i * 67) % (FIELD.width - 160);
      const ry = 60 + (i * 41) % 260;
      const rg = ctx.createRadialGradient(rx, ry, 2, rx, ry, 18);
      rg.addColorStop(0, 'rgba(242,201,76,0.9)');
      rg.addColorStop(1, 'rgba(242,201,76,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(rx - 18, ry - 18, 36, 36);
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold 64px ${FONT}`;
    ctx.fillText('VICTORY', FIELD.width / 2, 90);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`Rival defeated: ${state.rivalName || 'Pip'}, ${state.rivalTitle || 'Court Jester'}`, FIELD.width / 2, 140);
    // stats chips
    const chips = [
      `Turns: ${state.playerTurns || 7}`,
      `HP left: ${state.player.hp || 24}`,
      `Cards played: ${state.cardsPlayed || 12}`,
    ];
    let cx = FIELD.width / 2 - 210;
    for (const ch of chips) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      render.roundRect(ctx, cx, 170, 130, 34, 17); ctx.fill();
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1;
      render.roundRect(ctx, cx, 170, 130, 34, 17); ctx.stroke();
      ctx.fillStyle = PALETTE.text; ctx.font = `bold 13px ${FONT}`;
      ctx.fillText(ch, cx + 65, 187);
      cx += 145;
    }
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Win reward — draft 1 of 3', FIELD.width / 2, 225);
  } else {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 32px ${FONT}`;
    ctx.fillText('Draft: pick 1 of 3', FIELD.width / 2, 70);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Win reward — add one card to your deck', FIELD.width / 2, 100);
  }
  const bs = buttonsFor('draft', state);
  for (let i = 0; i < 3; i++) {
    const card = cardById(draftChoices[i]);
    const x = 260 + i * 270, y = 260;
    render.drawCardFace(ctx, card, x, y, 220, 308, { hover: hoveredButton && hoveredButton.id === 'draft_' + i });
  }
  for (const b of bs) render.drawButton(ctx, b, b === hoveredButton);
  // deck count chip
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  render.roundRect(ctx, FIELD.width/2 - 90, FIELD.height - 60, 180, 32, 16); ctx.fill();
  ctx.fillStyle = PALETTE.muted; ctx.font = `12px ${FONT}`; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(`Your deck: ${state ? state.player.deck.length : 24} cards`, FIELD.width/2, FIELD.height - 44);
  // props
  for (let i = 0; i < 6; i++) {
    const rx = 100 + i * 200;
    const rg = ctx.createRadialGradient(rx, 760, 2, rx, 760, 40);
    rg.addColorStop(0, 'rgba(242,201,76,0.18)');
    rg.addColorStop(1, 'rgba(242,201,76,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(rx - 40, 720, 80, 80);
  }
}
function drawRelicArt(ctx, r, cx, cy, scale = 1) {
  if (!r) return;
  const s = 46 * scale;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // glow backdrop
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, s * 1.4);
  g.addColorStop(0, 'rgba(242,201,76,0.35)');
  g.addColorStop(1, 'rgba(242,201,76,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, s * 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  const id = r.id;
  if (id === 'relic_energy') {
    // glowing lantern core
    ctx.fillStyle = 'rgba(242,201,76,0.9)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,220,0.95)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(242,201,76,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55);
      ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95); ctx.stroke();
    }
  } else if (id === 'relic_shield') {
    // iron shield
    ctx.fillStyle = 'rgba(120,130,150,0.9)';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.9); ctx.lineTo(s * 0.7, -s * 0.3); ctx.lineTo(s * 0.6, s * 0.7); ctx.lineTo(0, s * 0.95); ctx.lineTo(-s * 0.6, s * 0.7); ctx.lineTo(-s * 0.7, -s * 0.3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(242,201,76,0.8)'; ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(242,201,76,0.6)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'relic_draw') {
    // swift quill
    ctx.fillStyle = 'rgba(242,201,76,0.9)';
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.9); ctx.quadraticCurveTo(s * 0.6, -s * 0.2, s * 0.9, s * 0.8); ctx.lineTo(s * 0.5, s * 0.9); ctx.quadraticCurveTo(0, 0.2 * s, -s * 0.4, -s * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(-s * 0.05, -s * 0.4, 2, s * 0.9);
  } else if (id === 'relic_heal') {
    ctx.fillStyle = 'rgba(120,220,160,0.9)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(-s * 0.12, -s * 0.45, s * 0.24, s * 0.9);
    ctx.fillRect(-s * 0.45, -s * 0.12, s * 0.9, s * 0.24);
  } else if (id === 'relic_dmg') {
    ctx.fillStyle = 'rgba(230,90,70,0.9)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,200,120,0.9)';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.25, 0); ctx.lineTo(0, s * 0.7); ctx.lineTo(-s * 0.25, 0); ctx.closePath(); ctx.fill();
  } else if (id === 'relic_poison') {
    ctx.fillStyle = 'rgba(120,200,120,0.9)';
    ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.35, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,120,60,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.6); ctx.lineTo(s * 0.15, -s * 0.6); ctx.stroke();
  } else if (id === 'relic_cost') {
    ctx.fillStyle = 'rgba(242,201,76,0.95)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(90,60,20,0.9)';
    ctx.font = `bold ${Math.round(s * 0.9)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 2);
  } else if (id === 'relic_life') {
    ctx.fillStyle = 'rgba(200,80,100,0.9)';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s * 0.7); ctx.lineTo(-s * 0.6, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'relic_splash') {
    ctx.fillStyle = 'rgba(90,169,255,0.9)';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(i * s * 0.35, 0, s * 0.28, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'relic_guard') {
    ctx.fillStyle = 'rgba(150,150,170,0.9)';
    ctx.fillRect(-s * 0.35, -s * 0.7, s * 0.7, s * 1.4);
    ctx.fillStyle = 'rgba(242,201,76,0.8)';
    ctx.fillRect(-s * 0.1, -s * 0.25, s * 0.2, s * 0.5);
  } else {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawRelicDraft(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold 48px ${FONT}`;
  ctx.fillText('RELIC DRAFT', FIELD.width / 2, 90);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Choose 1 relic to keep', FIELD.width / 2, 140);
  const bs = buttonsFor('relicdraft', state);
  for (let i = 0; i < 3; i++) {
    const rid = relicDraftChoices[i];
    const r = relicById(rid);
    const x = 260 + i * 270, y = 230, w = 220, h = 330;
    // gradient card background
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(46,30,78,0.96)');
    grad.addColorStop(1, 'rgba(16,12,30,0.96)');
    ctx.fillStyle = grad;
    render.roundRect(ctx, x, y, w, h, 12); ctx.fill();
    // rarity glow border
    ctx.save();
    ctx.shadowColor = 'rgba(242,201,76,0.6)';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.gold;
    render.roundRect(ctx, x, y, w, h, 12); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
    ctx.fillStyle = PALETTE.gold; ctx.font = `bold 22px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(r ? r.name : rid, x + 110, y + 58);
    ctx.fillStyle = PALETTE.muted; ctx.font = `14px ${FONT}`;
    ctx.fillText(r ? r.desc : '', x + 110, y + 88);
    // large relic art
    drawRelicArt(ctx, r, x + 110, y + 195, 1.0);
    ctx.fillStyle = PALETTE.muted; ctx.font = `12px ${FONT}`;
    ctx.fillText(r ? r.effect.kind : '', x + 110, y + 285);
    ctx.fillStyle = PALETTE.muted; ctx.font = `11px ${FONT}`;
    ctx.fillText('owned relics apply next duel', x + 110, y + 312);
  }
  // bottom fill: owned relics + deck strip + scene
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  render.roundRect(ctx, FIELD.width/2 - 260, 620, 520, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,76,0.35)'; ctx.lineWidth = 1;
  render.roundRect(ctx, FIELD.width/2 - 260, 620, 520, 40, 20); ctx.stroke();
  ctx.fillStyle = PALETTE.muted; ctx.font = `12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`Your deck: ${state ? state.player.deck.length : 24} cards   ·   Owned relics: ${(progress.relics || []).length}`, FIELD.width/2, 640);
  for (let i = 0; i < 8; i++) {
    const rx = 90 + i * 150;
    const rg = ctx.createRadialGradient(rx, 760, 2, rx, 760, 40);
    rg.addColorStop(0, 'rgba(242,201,76,0.18)');
    rg.addColorStop(1, 'rgba(242,201,76,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(rx - 40, 720, 80, 80);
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
  const st = createDuelState(s, 0, starterDeck(), ['relic_energy', 'relic_shield']);
  st.player.hp = 24; st.rival.hp = 18;
  st.player.shield = 3; st.rival.poison = 2;
  st.player.energy = 5; st.player.maxEnergy = 5;
  st.player.board = [];
  st.rival.board = [];
  st.player.board.push(makeCreatureImport(cardById('ln_guard')));
  st.player.board.push(makeCreatureImport(cardById('em_hound')));
  st.player.board.push(makeCreatureImport(cardById('th_stag')));
  st.player.board.push(makeCreatureImport(cardById('ln_warden')));
  st.rival.board.push(makeCreatureImport(cardById('td_koi')));
  st.rival.board.push(makeCreatureImport(cardById('em_drake')));
  st.rival.board.push(makeCreatureImport(cardById('th_treant')));
  st.rival.board.push(makeCreatureImport(cardById('em_phoenix')));
  st.player.board.forEach(c => { c.canAttack = true; });
  st.player.hand = ['ln_sunburst', 'em_firebolt', 'td_ripple', 'th_whip', 'ln_crane'];
  st.rival.hand = ['x', 'x', 'x', 'x', 'x'];
  st.turn = 'player';
  st.turnBanner = { text: 'YOUR TURN', t: 0 };
  st.synergyBanner = { text: 'Ember Synergy!', t: 2.5 };
  st.rivalIntent = 'Intent: summon';
  st.heroPowerMode = false;
  st.log = ['Blaze Drake hits Koi Guardian -6'];
  st.floats = [{ x: 325, y: 200, text: '-6', color: '#ff6b6b', life: 1, maxLife: 1, vy: 0 }];
  return st;
}
function stageBoss(s) {
  const st = createDuelState(s, 4, starterDeck(), ['relic_life', 'relic_splash', 'relic_dmg']);
  st.player.hp = 11; st.rival.hp = 9;
  st.player.shield = 4; st.rival.poison = 3;
  st.player.energy = 6; st.player.maxEnergy = 7;
  st.player.board = [];
  st.rival.board = [];
  st.player.board.push(makeCreatureImport(cardById('ln_grand')));
  st.player.board.push(makeCreatureImport(cardById('td_levi')));
  st.player.board.push(makeCreatureImport(cardById('th_stag')));
  st.player.board.push(makeCreatureImport(cardById('em_berserker')));
  st.rival.board.push(makeCreatureImport(cardById('em_phoenix')));
  st.rival.board.push(makeCreatureImport(cardById('th_treant')));
  st.rival.board.push(makeCreatureImport(cardById('em_drake')));
  st.rival.board.push(makeCreatureImport(cardById('td_koi')));
  st.player.board.forEach(c => { c.canAttack = true; });
  st.player.hand = ['th_wrath', 'em_inferno', 'td_rain', 'ln_shield', 'em_molten'];
  st.rival.hand = ['x', 'x', 'x', 'x', 'x'];
  st.turn = 'player';
  st.turnBanner = { text: 'YOUR TURN', t: 0 };
  st.rivalIntent = 'Intent: strike';
  st.heroPowerMode = false;
  st.log = ['Grand Lantern hits Phoenix -4'];
  st.floats = [{ x: 325, y: 200, text: '-4', color: '#ff6b6b', life: 1, maxLife: 1, vy: 0 }, { x: 320, y: 430, text: '+5', color: '#6fcf6f', life: 1, maxLife: 1, vy: 0 }];
  return st;
}

function runShot(name) {
  if (name === 'title') { screen = 'title'; }
  else if (name === 'cover') { state = stageCover(seed); screen = 'play'; }
  else if (name === 'draft') {
    relicDraftChoices = ['relic_energy', 'relic_shield', 'relic_draw'];
    draftChoices = [CARDS[0].id, CARDS[5].id, CARDS[10].id];
    state = createDuelState(seed, 0, starterDeck(), ['relic_energy', 'relic_shield']);
    state.victory = true;
    state.winner = 'player';
    state.rivalName = 'Pip';
    state.rivalTitle = 'Court Jester';
    state.player.hp = 24;
    state.playerTurns = 7;
    state.cardsPlayed = 12;
    screen = 'relicdraft';
  }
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
