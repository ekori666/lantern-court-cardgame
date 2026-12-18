import { FIELD } from './config.js';

export function buttonsFor(screen, state) {
  const bs = [];
  if (screen === 'title') {
    const cx = FIELD.width / 2;
    const y0 = 490;
    const bw = 220, gap = 20;
    const total = 4 * bw + 3 * gap;
    const startX = cx - total / 2;
    bs.push({ id: 'play', label: 'Quick Duel', x: startX, y: y0, w: bw, h: 46 });
    bs.push({ id: 'rivals', label: 'Rivals', x: startX + (bw + gap), y: y0, w: bw, h: 46 });
    bs.push({ id: 'collection', label: 'Collection', x: startX + 2 * (bw + gap), y: y0, w: bw, h: 46 });
    bs.push({ id: 'howto', label: 'How to Play', x: startX + 3 * (bw + gap), y: y0, w: bw, h: 46 });
  } else if (screen === 'rivals') {
    for (let i = 0; i < 5; i++) {
      bs.push({ id: 'rival_' + i, label: `Rival ${i + 1}`, x: 160 + i * 200, y: 260, w: 180, h: 220 });
    }
    bs.push({ id: 'back', label: 'Back', x: 40, y: 40, w: 100, h: 40 });
  } else if (screen === 'collection') {
    bs.push({ id: 'back', label: 'Back', x: 40, y: 40, w: 100, h: 40 });
    for (let i = 0; i < 4; i++) {
      const suits = ['lantern', 'ember', 'tide', 'thorn'];
      bs.push({ id: 'filter_' + suits[i], label: suits[i], x: 160 + i * 120, y: 50, w: 100, h: 36 });
    }
    bs.push({ id: 'filter_all', label: 'all', x: 640, y: 50, w: 80, h: 36 });
  } else if (screen === 'play') {
    const heroDisabled = !(state && state.turn === 'player' && !state.gameOver && !state.playerHeroPowerUsed && state.player.energy >= 2);
    bs.push({ id: 'hero', label: state && state.playerHeroPowerUsed ? 'Flare (used)' : 'Flare (2E)', x: FIELD.width - 195, y: FIELD.height - 178, w: 175, h: 44, disabled: heroDisabled });
    bs.push({ id: 'endturn', label: 'END TURN', x: FIELD.width - 195, y: FIELD.height - 118, w: 175, h: 56 });
    bs.push({ id: 'help', label: '?', x: 20, y: 64, w: 40, h: 32 });
    bs.push({ id: 'mute', label: 'Mute', x: 70, y: 64, w: 70, h: 32 });
  } else if (screen === 'result') {
    const cx = FIELD.width / 2;
    bs.push({ id: 'retry', label: 'Retry', x: cx - 130, y: 520, w: 120, h: 44 });
    bs.push({ id: 'next', label: 'Next Rival', x: cx + 10, y: 520, w: 120, h: 44 });
    bs.push({ id: 'title', label: 'Title', x: cx - 60, y: 580, w: 120, h: 40 });
  } else if (screen === 'relicdraft') {
    for (let i = 0; i < 3; i++) {
      bs.push({ id: 'relicdraft_' + i, label: 'Choose', x: 260 + i * 270, y: 590, w: 220, h: 40 });
    }
  } else if (screen === 'draft') {
    for (let i = 0; i < 3; i++) {
      bs.push({ id: 'draft_' + i, label: 'Pick', x: 260 + i * 270, y: 590, w: 220, h: 40 });
    }
  } else if (screen === 'howto') {
    bs.push({ id: 'back', label: 'Back', x: 40, y: 40, w: 100, h: 40 });
  }
  return bs;
}

export function hitButton(bs, x, y) {
  for (const b of bs) {
    if (b.disabled) continue;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}