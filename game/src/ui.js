import { FIELD } from './config.js';

export function buttonsFor(screen, state) {
  const bs = [];
  if (screen === 'title') {
    const cx = FIELD.width / 2;
    const y0 = 360;
    const gap = 58;
    bs.push({ id: 'play', label: 'Quick Duel', x: cx - 130, y: y0, w: 260, h: 46 });
    bs.push({ id: 'rivals', label: 'Rivals', x: cx - 130, y: y0 + gap, w: 260, h: 46 });
    bs.push({ id: 'collection', label: 'Collection', x: cx - 130, y: y0 + gap * 2, w: 260, h: 46 });
    bs.push({ id: 'howto', label: 'How to Play', x: cx - 130, y: y0 + gap * 3, w: 260, h: 46 });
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
    bs.push({ id: 'endturn', label: 'END TURN', x: FIELD.width - 170, y: FIELD.height - 90, w: 150, h: 60 });
    bs.push({ id: 'mute', label: 'Mute', x: FIELD.width - 90, y: 20, w: 70, h: 32 });
    bs.push({ id: 'help', label: '?', x: FIELD.width - 170, y: 20, w: 40, h: 32 });
  } else if (screen === 'result') {
    const cx = FIELD.width / 2;
    bs.push({ id: 'retry', label: 'Retry', x: cx - 130, y: 520, w: 120, h: 44 });
    bs.push({ id: 'next', label: 'Next Rival', x: cx + 10, y: 520, w: 120, h: 44 });
    bs.push({ id: 'title', label: 'Title', x: cx - 60, y: 580, w: 120, h: 40 });
  } else if (screen === 'draft') {
    for (let i = 0; i < 3; i++) {
      bs.push({ id: 'draft_' + i, label: 'Pick', x: 260 + i * 270, y: 300, w: 230, h: 300 });
    }
  } else if (screen === 'howto') {
    bs.push({ id: 'back', label: 'Back', x: 40, y: 40, w: 100, h: 40 });
  }
  return bs;
}

export function hitButton(bs, x, y) {
  for (const b of bs) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}