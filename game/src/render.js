import {
  CARD_H, CARD_W, FIELD, FONT, PALETTE, RARITY, SMALL_CARD_H, SMALL_CARD_W, SUITS,
} from './config.js';
import { cardById } from './cards.js';

const ctx = null;

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, y + h - r);
  c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h);
  c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, y + r);
  c.arcTo(x, y, x + r, y, r);
  c.closePath();
}

export function drawBackground(c, t) {
  // sky gradient
  const g = c.createLinearGradient(0, 0, 0, FIELD.height * 0.55);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBot);
  c.fillStyle = g;
  c.fillRect(0, 0, FIELD.width, FIELD.height);
  // rooftops/pagoda silhouettes
  c.fillStyle = PALETTE.roof;
  // layered buildings
  for (let i = 0; i < 6; i++) {
    const x = i * 230 - 40;
    const h = 90 + (i % 3) * 40;
    c.fillRect(x, FIELD.height * 0.45 - h, 200, h + 40);
  }
  // pagoda
  c.fillStyle = '#1f1530';
  c.beginPath();
  c.moveTo(640, 120);
  c.lineTo(560, 260);
  c.lineTo(720, 260);
  c.closePath();
  c.fill();
  c.fillRect(590, 260, 100, 120);
  // strings of lanterns
  c.strokeStyle = 'rgba(80,60,40,0.6)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(0, 90);
  for (let x = 0; x <= FIELD.width; x += 40) c.lineTo(x, 90 + Math.sin((x + t * 30) * 0.02) * 6);
  c.stroke();
  for (let i = 0; i < 14; i++) {
    const x = i * 95 + 20;
    const y = 90 + Math.sin((x + t * 30) * 0.02) * 6;
    // lantern
    const glow = c.createRadialGradient(x, y, 2, x, y, 22);
    glow.addColorStop(0, 'rgba(242,201,76,0.9)');
    glow.addColorStop(1, 'rgba(242,201,76,0)');
    c.fillStyle = glow;
    c.fillRect(x - 22, y - 22, 44, 44);
    c.fillStyle = '#f2c94c';
    roundRect(c, x - 7, y - 9, 14, 18, 4);
    c.fill();
    c.fillStyle = '#c99a2e';
    c.fillRect(x - 1, y - 14, 2, 5);
  }
  // fireflies
  for (let i = 0; i < 18; i++) {
    const fx = (i * 137 + t * 20) % FIELD.width;
    const fy = 200 + Math.sin(t * 0.7 + i) * 80 + (i % 5) * 30;
    const a = 0.4 + 0.4 * Math.sin(t * 2 + i);
    c.fillStyle = `rgba(255,230,140,${a})`;
    c.beginPath();
    c.arc(fx, fy, 2, 0, Math.PI * 2);
    c.fill();
  }
  // table surface lower frame
  const tg = c.createLinearGradient(0, FIELD.height * 0.55, 0, FIELD.height);
  tg.addColorStop(0, '#4a3326');
  tg.addColorStop(1, '#2a1f18');
  c.fillStyle = tg;
  c.fillRect(0, FIELD.height * 0.55, FIELD.width, FIELD.height * 0.45);
  // felt play mat center
  c.fillStyle = PALETTE.felt;
  roundRect(c, 180, 260, FIELD.width - 360, 300, 18);
  c.fill();
  c.strokeStyle = 'rgba(242,201,76,0.25)';
  c.lineWidth = 2;
  roundRect(c, 180, 260, FIELD.width - 360, 300, 18);
  c.stroke();
}

function suitColor(suit) { return SUITS[suit].color; }

export function drawSuitIcon(c, suit, x, y, size) {
  c.fillStyle = SUITS[suit].color;
  const s = size;
  if (suit === 'lantern') {
    // lantern shape
    roundRect(c, x - s * 0.35, y - s * 0.4, s * 0.7, s * 0.8, 3);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(x - 1, y - s * 0.6, 2, s * 0.2);
  } else if (suit === 'ember') {
    c.beginPath();
    c.moveTo(x, y - s * 0.5);
    c.lineTo(x + s * 0.4, y + s * 0.3);
    c.lineTo(x - s * 0.4, y + s * 0.3);
    c.closePath();
    c.fill();
  } else if (suit === 'tide') {
    c.beginPath();
    c.arc(x, y, s * 0.4, 0, Math.PI * 2);
    c.fill();
  } else if (suit === 'thorn') {
    c.beginPath();
    c.moveTo(x, y - s * 0.5);
    c.lineTo(x + s * 0.45, y);
    c.lineTo(x, y + s * 0.5);
    c.lineTo(x - s * 0.45, y);
    c.closePath();
    c.fill();
  }
}

function drawArt(c, art, suit, x, y, w, h) {
  const col = SUITS[suit].color;
  const cx = x + w / 2;
  const cy = y + h / 2;
  c.fillStyle = col;
  // base silhouette by art keyword
  switch (art) {
    case 'fox':
    case 'imp':
    case 'hound':
    case 'viper':
      // head with ears
      c.beginPath();
      c.moveTo(cx - w * 0.25, cy - h * 0.1);
      c.lineTo(cx - w * 0.35, cy - h * 0.4);
      c.lineTo(cx - w * 0.1, cy - h * 0.25);
      c.lineTo(cx + w * 0.1, cy - h * 0.25);
      c.lineTo(cx + w * 0.35, cy - h * 0.4);
      c.lineTo(cx + w * 0.25, cy - h * 0.1);
      c.lineTo(cx + w * 0.3, cy + h * 0.3);
      c.lineTo(cx - w * 0.3, cy + h * 0.3);
      c.closePath();
      c.fill();
      break;
    case 'crane':
      // long neck
      c.fillRect(cx - 4, cy - h * 0.4, 8, h * 0.6);
      c.beginPath();
      c.arc(cx, cy - h * 0.4, 12, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(cx - 20, cy + h * 0.2);
      c.lineTo(cx + 20, cy + h * 0.2);
      c.lineTo(cx, cy + h * 0.35);
      c.closePath();
      c.fill();
      break;
    case 'koi':
    case 'eel':
    case 'leviathan':
      c.beginPath();
      c.ellipse(cx, cy, w * 0.35, h * 0.2, 0, 0, Math.PI * 2);
      c.fill();
      // tail
      c.beginPath();
      c.moveTo(cx - w * 0.35, cy);
      c.lineTo(cx - w * 0.5, cy - h * 0.15);
      c.lineTo(cx - w * 0.5, cy + h * 0.15);
      c.closePath();
      c.fill();
      break;
    case 'moth':
    case 'sprite':
      // wings
      c.beginPath();
      c.ellipse(cx - w * 0.2, cy, w * 0.25, h * 0.3, -0.4, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(cx + w * 0.2, cy, w * 0.25, h * 0.3, 0.4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(cx, cy, 6, 0, Math.PI * 2);
      c.fill();
      break;
    case 'tortoise':
    case 'wall':
    case 'treant':
      // shell/body
      c.beginPath();
      c.ellipse(cx, cy, w * 0.35, h * 0.28, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.beginPath();
      c.ellipse(cx, cy, w * 0.2, h * 0.16, 0, 0, Math.PI * 2);
      c.fill();
      break;
    case 'lantern':
      c.beginPath();
      c.arc(cx, cy, w * 0.22, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(cx, cy, w * 0.1, 0, Math.PI * 2);
      c.fill();
      break;
    case 'stag':
    case 'drake':
    case 'phoenix':
      // body + antlers/wings
      c.beginPath();
      c.ellipse(cx, cy + h * 0.1, w * 0.25, h * 0.2, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(cx - 10, cy - h * 0.1);
      c.lineTo(cx - 22, cy - h * 0.35);
      c.lineTo(cx - 14, cy - h * 0.3);
      c.moveTo(cx + 10, cy - h * 0.1);
      c.lineTo(cx + 22, cy - h * 0.35);
      c.lineTo(cx + 14, cy - h * 0.3);
      c.stroke();
      break;
    case 'archer':
      c.fillRect(cx - 6, cy - h * 0.3, 12, h * 0.5);
      c.beginPath();
      c.arc(cx, cy - h * 0.35, 10, 0, Math.PI * 2);
      c.fill();
      break;
    case 'sprout':
    case 'bloom':
    case 'thorn':
      c.beginPath();
      c.moveTo(cx, cy - h * 0.3);
      c.lineTo(cx + w * 0.25, cy + h * 0.2);
      c.lineTo(cx - w * 0.25, cy + h * 0.2);
      c.closePath();
      c.fill();
      break;
    case 'burst':
    case 'shield':
    case 'wave':
      // spell icon
      c.beginPath();
      c.arc(cx, cy, w * 0.25, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)';
      c.beginPath();
      c.arc(cx, cy, w * 0.12, 0, Math.PI * 2);
      c.fill();
      break;
    default:
      c.beginPath();
      c.arc(cx, cy, w * 0.25, 0, Math.PI * 2);
      c.fill();
  }
}

export function drawCardFace(c, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const rarity = RARITY[card.rarity];
  // frame
  c.save();
  if (opts.hover) { c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 6; }
  roundRect(c, x, y, w, h, 10);
  c.fillStyle = '#1b1428';
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = rarity.color;
  c.stroke();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  // cost gem top-left
  c.fillStyle = '#2a1f3d';
  c.beginPath();
  c.arc(x + 16, y + 16, 14, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = PALETTE.gold;
  c.font = `bold ${Math.round(w * 0.16)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(card.cost, x + 16, y + 16);
  // suit icon top-right
  drawSuitIcon(c, card.suit, x + w - 16, y + 16, 18);
  // art area
  const artY = y + 36;
  const artH = h * 0.38;
  c.fillStyle = 'rgba(255,255,255,0.05)';
  roundRect(c, x + 8, artY, w - 16, artH, 6);
  c.fill();
  drawArt(c, card.art, card.suit, x + 8, artY, w - 16, artH);
  // name
  c.fillStyle = PALETTE.text;
  c.font = `bold ${Math.round(w * 0.11)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillText(card.name, x + w / 2, artY + artH + 6, w - 12);
  // type line
  c.fillStyle = suit.color;
  c.font = `${Math.round(w * 0.09)}px ${FONT}`;
  c.fillText(card.type === 'creature' ? 'Creature' : 'Spell', x + w / 2, artY + artH + 22);
  // ATK/HP badges for creatures
  if (card.type === 'creature') {
    const atk = opts.atkOverride != null ? opts.atkOverride : card.atk;
    const hp = opts.hpOverride != null ? opts.hpOverride : card.hp;
    // atk bottom-left
    c.fillStyle = '#c0392b';
    c.beginPath();
    c.arc(x + 18, y + h - 18, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.font = `bold ${Math.round(w * 0.13)}px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(atk, x + 18, y + h - 18);
    // hp bottom-right
    c.fillStyle = '#27ae60';
    c.beginPath();
    c.arc(x + w - 18, y + h - 18, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(hp, x + w - 18, y + h - 18);
  }
  // rules text
  c.fillStyle = PALETTE.muted;
  c.font = `${Math.round(w * 0.085)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  const rulesY = artY + artH + 38;
  wrapText(c, card.rules, x + 8, rulesY, w - 16, Math.round(w * 0.085) * 1.15, 2);
  // keywords
  if (card.keywords && card.keywords.length) {
    c.fillStyle = PALETTE.gold;
    c.font = `bold ${Math.round(w * 0.08)}px ${FONT}`;
    c.textAlign = 'center';
    c.fillText(card.keywords.join(' · '), x + w / 2, y + h - 40);
  }
  c.restore();
}

function wrapText(c, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' ';
    if (c.measureText(test).width > maxWidth && line !== '') {
      c.fillText(line.trim(), x + maxWidth / 2, yy);
      line = words[i] + ' ';
      yy += lineHeight;
      lines++;
      if (lines >= maxLines) { c.fillText('…', x + maxWidth / 2, yy); return; }
    } else {
      line = test;
    }
  }
  if (line.trim()) c.fillText(line.trim(), x + maxWidth / 2, yy);
}

export function drawCardBack(c, x, y, w, h) {
  c.save();
  roundRect(c, x, y, w, h, 10);
  c.fillStyle = '#2a1f3d';
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = PALETTE.gold;
  c.stroke();
  // pattern: lantern emblem repeated
  c.fillStyle = 'rgba(242,201,76,0.15)';
  for (let yy = y + 10; yy < y + h - 10; yy += 18) {
    for (let xx = x + 10; xx < x + w - 10; xx += 18) {
      c.beginPath();
      c.arc(xx, yy, 3, 0, Math.PI * 2);
      c.fill();
    }
  }
  // center emblem
  c.fillStyle = PALETTE.gold;
  roundRect(c, x + w / 2 - 18, y + h / 2 - 24, 36, 48, 8);
  c.fill();
  c.fillStyle = '#2a1f3d';
  c.beginPath();
  c.arc(x + w / 2, y + h / 2, 8, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export function drawCreature(c, creature, card, x, y, w, h, side, index, selected) {
  drawCardFace(c, card, x, y, w, h, { atkOverride: creature.atk, hpOverride: creature.hp, hover: selected });
  // shield bubble
  if (creature.shield > 0) {
    c.strokeStyle = 'rgba(90,169,255,0.9)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x + w / 2, y + h / 2, Math.max(w, h) * 0.55, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#5aa9ff';
    c.font = `bold 12px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`+${creature.shield}`, x + w / 2, y + h / 2 + h * 0.45);
  }
  // poison tint
  if (creature.poison > 0) {
    c.fillStyle = 'rgba(111,207,111,0.25)';
    roundRect(c, x, y, w, h, 10);
    c.fill();
  }
  // attacked dim
  if (creature.attacked) {
    c.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(c, x, y, w, h, 10);
    c.fill();
  }
  // guard badge
  if (creature.keywords.includes('Guard')) {
    c.fillStyle = '#f2c94c';
    c.font = `bold 10px ${FONT}`;
    c.textAlign = 'left';
    c.textBaseline = 'top';
    c.fillText('G', x + 4, y + 4);
  }
}

export function drawPortrait(c, side, x, y, size, hp, maxHp, name, title) {
  // circle portrait with silhouette
  c.save();
  c.fillStyle = side === 'player' ? '#3ec6c9' : '#e5534b';
  c.beginPath();
  c.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#fff';
  c.lineWidth = 3;
  c.stroke();
  // simple face silhouette
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.arc(x + size / 2, y + size / 2 - 4, size * 0.22, 0, Math.PI * 2);
  c.fill();
  c.fillRect(x + size / 2 - 6, y + size / 2 + 6, 12, size * 0.2);
  c.restore();
  // name
  c.fillStyle = PALETTE.text;
  c.font = `bold 14px ${FONT}`;
  c.textAlign = side === 'player' ? 'left' : 'right';
  c.textBaseline = 'top';
  const nx = side === 'player' ? x + size + 8 : x - 8;
  c.fillText(name, nx, y);
  if (title) {
    c.fillStyle = PALETTE.muted;
    c.font = `11px ${FONT}`;
    c.fillText(title, nx, y + 16);
  }
}

export function drawButton(c, b, hovered) {
  c.save();
  roundRect(c, b.x, b.y, b.w, b.h, 10);
  c.fillStyle = hovered ? 'rgba(242,201,76,0.95)' : 'rgba(42,31,61,0.9)';
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = PALETTE.gold;
  c.stroke();
  c.fillStyle = hovered ? '#1b1428' : PALETTE.text;
  c.font = `bold ${b.fontSize || 16}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
  c.restore();
}

export function drawHpBar(c, side, x, y, hp, maxHp, shield) {
  const w = 180;
  const h = 18;
  c.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(c, x, y, w, h, 6);
  c.fill();
  const ratio = Math.max(0, hp / maxHp);
  const col = ratio > 0.5 ? '#27ae60' : ratio > 0.25 ? '#f2c94c' : '#e5534b';
  c.fillStyle = col;
  roundRect(c, x, y, w * ratio, h, 6);
  c.fill();
  if (shield > 0) {
    c.fillStyle = 'rgba(90,169,255,0.7)';
    roundRect(c, x, y, Math.min(w, w * (shield / maxHp)), h, 6);
    c.fill();
  }
  c.fillStyle = PALETTE.text;
  c.font = `bold 14px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(`${hp}/${maxHp}${shield > 0 ? '  (+' + shield + ')' : ''}`, x + 6, y + h / 2);
}

export function drawEnergy(c, x, y, energy, maxEnergy) {
  const r = 12;
  const gap = 28;
  const startX = x - (maxEnergy * gap) / 2;
  for (let i = 0; i < maxEnergy; i++) {
    const cx = startX + i * gap + gap / 2;
    const filled = i < energy;
    c.fillStyle = filled ? PALETTE.gold : 'rgba(255,255,255,0.15)';
    c.beginPath();
    c.arc(cx, y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = PALETTE.gold;
    c.lineWidth = 1.5;
    c.stroke();
  }
}

export function drawFloats(c, state) {
  for (const f of state.floats) {
    const alpha = Math.max(0, f.life / f.maxLife);
    c.globalAlpha = alpha;
    c.fillStyle = f.color;
    c.font = `bold 22px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(f.text, f.x, f.y);
    c.globalAlpha = 1;
  }
}