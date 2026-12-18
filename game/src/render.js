import {
  CARD_H, CARD_W, FIELD, FONT, PALETTE, RARITY, SMALL_CARD_H, SMALL_CARD_W, SUITS,
} from './config.js';
import { cardById } from './cards.js';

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

function ell(c, cx, cy, rx, ry, rot = 0, fillStyle) {
  if (fillStyle) c.fillStyle = fillStyle;
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function strokeEll(c, cx, cy, rx, ry, rot = 0, strokeStyle, lw = 2) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  c.strokeStyle = strokeStyle;
  c.lineWidth = lw;
  c.stroke();
  c.restore();
}

function suitColor(suit) { return SUITS[suit].color; }

export function drawBackground(c, t) {
  // Sky
  const sky = c.createLinearGradient(0, 0, 0, FIELD.height * 0.55);
  sky.addColorStop(0, '#0b0720');
  sky.addColorStop(0.45, '#2a1748');
  sky.addColorStop(1, '#f08a4a');
  c.fillStyle = sky;
  c.fillRect(0, 0, FIELD.width, FIELD.height);

  // Distant layered rooftops
  c.fillStyle = '#150d28';
  for (let i = 0; i < 10; i++) {
    const x = i * 138 - 20;
    const h = 90 + (i % 5) * 42;
    c.fillRect(x, FIELD.height * 0.38 - h, 128, h + 40);
    c.fillStyle = 'rgba(242,201,76,0.08)';
    for (let w = 0; w < 3; w++) for (let hh = 0; hh < 3; hh++) c.fillRect(x + 16 + w * 36, FIELD.height * 0.38 - h + 14 + hh * 24, 10, 12);
    c.fillStyle = '#150d28';
  }
  c.fillStyle = '#1f1330';
  c.fillRect(560, 120, 160, 180);
  c.fillStyle = '#2a1f4a';
  c.beginPath(); c.moveTo(560, 120); c.lineTo(640, 60); c.lineTo(720, 120); c.closePath(); c.fill();
  c.fillStyle = 'rgba(242,201,76,0.5)';
  c.fillRect(632, 135, 16, 22);
  c.fillRect(632, 175, 16, 22);

  // Moon / lantern sun
  const moon = c.createRadialGradient(230, 95, 4, 230, 95, 70);
  moon.addColorStop(0, 'rgba(255,240,200,0.95)');
  moon.addColorStop(0.4, 'rgba(242,201,76,0.35)');
  moon.addColorStop(1, 'rgba(242,201,76,0)');
  c.fillStyle = moon;
  c.fillRect(160, 25, 140, 140);

  // Lantern strings
  c.strokeStyle = 'rgba(120,80,40,0.75)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(0, 92);
  for (let x = 0; x <= FIELD.width; x += 24) c.lineTo(x, 92 + Math.sin((x + t * 35) * 0.012) * 9);
  c.stroke();
  for (let i = 0; i < 20; i++) {
    const x = i * 66 + 8;
    const y = 92 + Math.sin((x + t * 35) * 0.012) * 9;
    const glow = c.createRadialGradient(x, y, 2, x, y, 30);
    glow.addColorStop(0, 'rgba(242,201,76,0.95)');
    glow.addColorStop(1, 'rgba(242,201,76,0)');
    c.fillStyle = glow;
    c.fillRect(x - 30, y - 30, 60, 60);
    c.fillStyle = '#f2c94c';
    roundRect(c, x - 9, y - 11, 18, 22, 5);
    c.fill();
    c.fillStyle = '#c99a2e';
    c.fillRect(x - 1, y - 18, 2, 7);
  }

  // Floating embers
  for (let i = 0; i < 34; i++) {
    const fx = (i * 157 + t * 22) % FIELD.width;
    const fy = 150 + Math.sin(t * 0.9 + i) * 110 + (i % 7) * 22;
    const a = 0.25 + 0.45 * Math.sin(t * 2.3 + i);
    c.fillStyle = `rgba(255,220,120,${a})`;
    c.beginPath();
    c.arc(fx, fy, 2.4, 0, Math.PI * 2);
    c.fill();
  }

  // Crowd silhouettes at edges
  c.fillStyle = 'rgba(10,6,20,0.55)';
  for (let side = 0; side < 2; side++) {
    const baseX = side === 0 ? 0 : FIELD.width - 120;
    for (let i = 0; i < 6; i++) {
      const x = baseX + (side === 0 ? i * 18 : -i * 18);
      const h = 45 + (i % 3) * 18;
      c.fillRect(x + 10, FIELD.height * 0.5 - h, 12, h);
      c.beginPath();
      c.arc(x + 16, FIELD.height * 0.5 - h - 8, 7, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Court floor perspective
  const floor = c.createLinearGradient(0, FIELD.height * 0.5, 0, FIELD.height);
  floor.addColorStop(0, '#5a3a28');
  floor.addColorStop(1, '#23140d');
  c.fillStyle = floor;
  c.fillRect(0, FIELD.height * 0.5, FIELD.width, FIELD.height * 0.5);
  c.strokeStyle = 'rgba(0,0,0,0.22)';
  c.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const y = FIELD.height * 0.52 + i * 22;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(FIELD.width, y + Math.sin(y * 0.04) * 2);
    c.stroke();
  }
  // perspective lines
  c.strokeStyle = 'rgba(242,201,76,0.12)';
  for (let i = -6; i <= 6; i++) {
    c.beginPath();
    c.moveTo(FIELD.width / 2, FIELD.height * 0.5);
    c.lineTo(FIELD.width / 2 + i * 140, FIELD.height);
    c.stroke();
  }

  // Table wood frame
  const mx = 180, my = 235, mw = FIELD.width - 360, mh = 320;
  // wood border
  const wood = c.createLinearGradient(mx, my, mx, my + mh);
  wood.addColorStop(0, '#6b4a30');
  wood.addColorStop(1, '#3a2416');
  c.fillStyle = wood;
  roundRect(c, mx - 22, my - 22, mw + 44, mh + 44, 26);
  c.fill();
  // felt
  const felt = c.createLinearGradient(mx, my, mx, my + mh);
  felt.addColorStop(0, '#234a35');
  felt.addColorStop(1, '#173226');
  c.fillStyle = felt;
  roundRect(c, mx, my, mw, mh, 20);
  c.fill();
  // felt texture
  c.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = my + 8; y < my + mh - 8; y += 7) {
    for (let x = mx + 8; x < mx + mw - 8; x += 7) {
      if ((x + y) % 13 === 0) c.fillRect(x, y, 2, 2);
    }
  }
  // embroidered emblem
  const ecx = FIELD.width / 2, ecy = my + mh / 2;
  const emblem = c.createRadialGradient(ecx, ecy, 8, ecx, ecy, 72);
  emblem.addColorStop(0, 'rgba(242,201,76,0.22)');
  emblem.addColorStop(1, 'rgba(242,201,76,0)');
  c.fillStyle = emblem;
  c.fillRect(ecx - 76, ecy - 76, 152, 152);
  c.strokeStyle = 'rgba(242,201,76,0.45)';
  c.lineWidth = 2;
  c.beginPath(); c.arc(ecx, ecy, 52, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(ecx, ecy, 34, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(242,201,76,0.6)';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    c.beginPath();
    c.moveTo(ecx + Math.cos(a) * 34, ecy + Math.sin(a) * 34);
    c.lineTo(ecx + Math.cos(a) * 52, ecy + Math.sin(a) * 52);
    c.stroke();
  }
  // corner ornaments
  c.fillStyle = 'rgba(242,201,76,0.55)';
  const corners = [[mx + 18, my + 18], [mx + mw - 18, my + 18], [mx + 18, my + mh - 18], [mx + mw - 18, my + mh - 18]];
  for (const [cx, cy] of corners) {
    c.beginPath(); c.arc(cx, cy, 5, 0, Math.PI * 2); c.fill();
  }
  // mat border
  c.strokeStyle = 'rgba(242,201,76,0.7)';
  c.lineWidth = 4;
  roundRect(c, mx, my, mw, mh, 20);
  c.stroke();
  c.strokeStyle = 'rgba(242,201,76,0.28)';
  c.lineWidth = 1.5;
  roundRect(c, mx + 9, my + 9, mw - 18, mh - 18, 14);
  c.stroke();

  // lantern glow spots along mat bottom
  for (let i = 0; i < 5; i++) {
    const rx = mx + 60 + i * ((mw - 120) / 4);
    const ry = my + mh - 30;
    const rg = c.createRadialGradient(rx, ry, 2, rx, ry, 46);
    rg.addColorStop(0, 'rgba(242,201,76,0.22)');
    rg.addColorStop(1, 'rgba(242,201,76,0)');
    c.fillStyle = rg;
    c.fillRect(rx - 46, ry - 46, 92, 92);
  }
  // glow pools in left/right thirds of mat interior
  for (const gx of [mx + mw * 0.22, mx + mw * 0.78]) {
    const gy = my + mh * 0.45;
    const rg = c.createRadialGradient(gx, gy, 4, gx, gy, 90);
    rg.addColorStop(0, 'rgba(242,201,76,0.14)');
    rg.addColorStop(1, 'rgba(242,201,76,0)');
    c.fillStyle = rg;
    c.fillRect(gx - 90, gy - 90, 180, 180);
  }
  // side stalls / crowd silhouettes at mat edges
  c.fillStyle = 'rgba(10,6,20,0.55)';
  for (const side of [0, 1]) {
    const baseX = side === 0 ? mx - 18 : mx + mw + 2;
    for (let i = 0; i < 7; i++) {
      const x = baseX + (side === 0 ? 0 : -12);
      const h = 30 + (i % 4) * 14;
      c.fillRect(x, my + mh - h - 10, 12, h);
      c.beginPath();
      c.arc(x + 6, my + mh - h - 14, 6, 0, Math.PI * 2);
      c.fill();
    }
    // stall awning
    c.fillStyle = 'rgba(120,60,30,0.5)';
    c.fillRect(baseX - 4, my + mh - 95, 20, 8);
    c.fillStyle = 'rgba(10,6,20,0.55)';
  }
  // embroidered corner medallions (extra court detail)
  c.fillStyle = 'rgba(242,201,76,0.35)';
  for (const [cx, cy] of [[mx + mw * 0.33, my + 30], [mx + mw * 0.66, my + 30], [mx + mw * 0.33, my + mh - 30], [mx + mw * 0.66, my + mh - 30]]) {
    c.beginPath(); c.arc(cx, cy, 6, 0, Math.PI * 2); c.fill();
  }
}

export function drawSuitIcon(c, suit, x, y, size) {
  c.fillStyle = SUITS[suit].color;
  const s = size;
  if (suit === 'lantern') {
    roundRect(c, x - s * 0.35, y - s * 0.4, s * 0.7, s * 0.8, 3);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(x - 1, y - s * 0.62, 2, s * 0.22);
    c.fillStyle = SUITS[suit].color;
  } else if (suit === 'ember') {
    c.beginPath();
    c.moveTo(x, y - s * 0.55);
    c.lineTo(x + s * 0.45, y + s * 0.35);
    c.lineTo(x - s * 0.45, y + s * 0.35);
    c.closePath();
    c.fill();
  } else if (suit === 'tide') {
    c.beginPath();
    c.arc(x, y, s * 0.42, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath();
    c.arc(x - s * 0.12, y - s * 0.12, s * 0.12, 0, Math.PI * 2);
    c.fill();
  } else if (suit === 'thorn') {
    c.beginPath();
    c.moveTo(x, y - s * 0.55);
    c.lineTo(x + s * 0.5, y);
    c.lineTo(x, y + s * 0.55);
    c.lineTo(x - s * 0.5, y);
    c.closePath();
    c.fill();
  }
}

function suitBackdrop(c, suit, x, y, w, h) {
  const col = SUITS[suit].color;
  const cx = x + w / 2, cy = y + h / 2;
  if (suit === 'lantern') {
    c.strokeStyle = col + '66';
    c.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(a) * w * 0.48, cy + Math.sin(a) * h * 0.48);
      c.stroke();
    }
  } else if (suit === 'ember') {
    c.fillStyle = col + '44';
    for (let i = 0; i < 5; i++) {
      const fx = cx + (i - 2) * w * 0.12;
      c.beginPath();
      c.moveTo(fx, cy + h * 0.35);
      c.quadraticCurveTo(fx + w * 0.08, cy, fx, cy - h * 0.35);
      c.quadraticCurveTo(fx - w * 0.08, cy, fx, cy + h * 0.35);
      c.fill();
    }
  } else if (suit === 'tide') {
    c.strokeStyle = col + '55';
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(cx, cy + i * 4 - 6, w * (0.32 - i * 0.05), Math.PI * 1.05, Math.PI * 1.95);
      c.stroke();
    }
  } else if (suit === 'thorn') {
    c.fillStyle = col + '44';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const lx = cx + Math.cos(a) * w * 0.25;
      const ly = cy + Math.sin(a) * h * 0.25;
      c.beginPath();
      c.ellipse(lx, ly, w * 0.12, h * 0.06, a, 0, Math.PI * 2);
      c.fill();
    }
  }
}

export function drawArt(c, art, suit, x, y, w, h, card) {
  const col = SUITS[suit].color;
  const cx = x + w / 2;
  const cy = y + h / 2;
  // === Layered mini-scene background ===
  // dusk sky gradient per suit
  const skyTop = { lantern: '#3a2a55', ember: '#4a1f2a', tide: '#1a3a4a', thorn: '#1f3a2a' }[suit] || '#2a1f3d';
  const skyBot = { lantern: '#f2a04a', ember: '#e5534b', tide: '#3ec6c9', thorn: '#6fcf6f' }[suit] || col;
  const sky = c.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, skyTop);
  sky.addColorStop(0.55, skyBot + '55');
  sky.addColorStop(1, 'rgba(10,6,20,0.85)');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);

  // distant silhouette band (hills/buildings/lanterns)
  c.fillStyle = 'rgba(10,6,20,0.55)';
  c.beginPath();
  c.moveTo(x, y + h * 0.62);
  for (let i = 0; i <= 6; i++) {
    const px = x + (i / 6) * w;
    const py = y + h * 0.62 - Math.sin(i * 1.3 + 1) * h * 0.08;
    c.lineTo(px, py);
  }
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.closePath();
  c.fill();
  // distant lanterns
  for (let i = 0; i < 5; i++) {
    const lx = x + (i + 0.5) * (w / 5);
    const ly = y + h * 0.55 - Math.sin(i * 2.1) * h * 0.06;
    const lg = c.createRadialGradient(lx, ly, 1, lx, ly, 12);
    lg.addColorStop(0, 'rgba(242,201,76,0.85)');
    lg.addColorStop(1, 'rgba(242,201,76,0)');
    c.fillStyle = lg;
    c.fillRect(lx - 12, ly - 12, 24, 24);
    c.fillStyle = 'rgba(242,201,76,0.9)';
    c.beginPath(); c.arc(lx, ly, 2.5, 0, Math.PI * 2); c.fill();
  }

  // ground / water reflection at bottom
  const ground = c.createLinearGradient(x, y + h * 0.78, x, y + h);
  ground.addColorStop(0, 'rgba(0,0,0,0)');
  ground.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = ground;
  c.fillRect(x, y + h * 0.78, w, h * 0.22);
  // reflection shimmer
  c.strokeStyle = col + '44';
  c.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    c.globalAlpha = 0.35 - i * 0.07;
    c.beginPath();
    c.moveTo(x + w * 0.15, y + h * 0.86 + i * 4);
    c.lineTo(x + w * 0.85, y + h * 0.86 + i * 4);
    c.stroke();
  }
  c.globalAlpha = 1;

  suitBackdrop(c, suit, x, y, w, h);

  // ground shadow
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.ellipse(cx, y + h - 6, w * 0.40, h * 0.09, 0, 0, Math.PI * 2);
  c.fill();

  // glow behind subject
  const glow = c.createRadialGradient(cx, cy - h * 0.05, 4, cx, cy - h * 0.05, w * 0.50);
  glow.addColorStop(0, col + '77');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow;
  c.fillRect(x, y, w, h);

  const dark = 'rgba(0,0,0,0.45)';
  c.fillStyle = col;

  function eye(ex, ey, r) {
    c.fillStyle = 'rgba(255,255,255,0.92)';
    c.beginPath(); c.arc(ex, ey, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b1428';
    c.beginPath(); c.arc(ex + r * 0.2, ey, r * 0.55, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath(); c.arc(ex - r * 0.15, ey - r * 0.2, r * 0.22, 0, Math.PI * 2); c.fill();
  }

  // darker outline + shading pass around subject
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 5;
  c.shadowOffsetY = 2;
  if (art === 'fox' || art === 'viper') {
    ell(c, cx, cy + h * 0.12, w * 0.24, h * 0.20);
    ell(c, cx, cy - h * 0.12, w * 0.17, h * 0.16);
    c.fillStyle = col;
    // ears
    c.beginPath(); c.moveTo(cx - w * 0.12, cy - h * 0.22); c.lineTo(cx - w * 0.24, cy - h * 0.40); c.lineTo(cx - w * 0.04, cy - h * 0.28); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + w * 0.12, cy - h * 0.22); c.lineTo(cx + w * 0.24, cy - h * 0.40); c.lineTo(cx + w * 0.04, cy - h * 0.28); c.closePath(); c.fill();
    // snout
    ell(c, cx, cy - h * 0.02, w * 0.11, h * 0.08, 0, col);
    c.fillStyle = dark;
    ell(c, cx + w * 0.04, cy - h * 0.01, w * 0.04, h * 0.03, 0, dark);
    // tail
    c.strokeStyle = col; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx - w * 0.20, cy + h * 0.18); c.quadraticCurveTo(cx - w * 0.42, cy + h * 0.02, cx - w * 0.36, cy - h * 0.14); c.stroke();
    // belly
    c.fillStyle = 'rgba(255,255,255,0.22)';
    ell(c, cx, cy + h * 0.16, w * 0.12, h * 0.10, 0, 'rgba(255,255,255,0.22)');
    c.fillStyle = col;
    // legs
    c.fillRect(cx - w * 0.16, cy + h * 0.26, 5, h * 0.14);
    c.fillRect(cx + w * 0.11, cy + h * 0.26, 5, h * 0.14);
    eye(cx + w * 0.07, cy - h * 0.14, 5);
  } else if (art === 'imp') {
    // small imp: horns, bat wings, tail
    ell(c, cx, cy + h * 0.10, w * 0.18, h * 0.16);
    ell(c, cx, cy - h * 0.14, w * 0.13, h * 0.12);
    // horns
    c.beginPath(); c.moveTo(cx - 8, cy - h * 0.22); c.lineTo(cx - 16, cy - h * 0.40); c.lineTo(cx - 2, cy - h * 0.28); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + 8, cy - h * 0.22); c.lineTo(cx + 16, cy - h * 0.40); c.lineTo(cx + 2, cy - h * 0.28); c.closePath(); c.fill();
    // wings
    c.fillStyle = 'rgba(0,0,0,0.35)';
    ell(c, cx - w * 0.26, cy, w * 0.16, h * 0.22, -0.5);
    ell(c, cx + w * 0.26, cy, w * 0.16, h * 0.22, 0.5);
    c.fillStyle = col;
    // tail
    c.strokeStyle = col; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx - w * 0.16, cy + h * 0.16); c.quadraticCurveTo(cx - w * 0.34, cy + h * 0.02, cx - w * 0.28, cy - h * 0.10); c.stroke();
    // belly
    c.fillStyle = 'rgba(255,255,255,0.20)';
    ell(c, cx, cy + h * 0.12, w * 0.09, h * 0.07);
    c.fillStyle = col;
    eye(cx + w * 0.05, cy - h * 0.14, 4);
  } else if (art === 'hound') {
    // quadruped hound: longer body, floppy ears
    ell(c, cx, cy + h * 0.14, w * 0.30, h * 0.16);
    ell(c, cx + w * 0.18, cy - h * 0.02, w * 0.16, h * 0.14);
    // ears
    ell(c, cx + w * 0.08, cy - h * 0.22, w * 0.09, h * 0.14, -0.4);
    ell(c, cx + w * 0.28, cy - h * 0.22, w * 0.09, h * 0.14, 0.4);
    // snout
    ell(c, cx + w * 0.30, cy + h * 0.02, w * 0.12, h * 0.08);
    c.fillStyle = 'rgba(0,0,0,0.5)';
    ell(c, cx + w * 0.34, cy + h * 0.02, w * 0.04, h * 0.03);
    c.fillStyle = col;
    // legs
    for (const lx of [-0.22, -0.08, 0.12, 0.24]) {
      c.fillRect(cx + w * lx, cy + h * 0.24, 5, h * 0.18);
    }
    // tail
    c.strokeStyle = col; c.lineWidth = 5;
    c.beginPath(); c.moveTo(cx - w * 0.28, cy + h * 0.10); c.quadraticCurveTo(cx - w * 0.40, cy - h * 0.05, cx - w * 0.34, cy - h * 0.20); c.stroke();
    // belly
    c.fillStyle = 'rgba(255,255,255,0.20)';
    ell(c, cx, cy + h * 0.18, w * 0.16, h * 0.08);
    c.fillStyle = col;
    eye(cx + w * 0.24, cy - h * 0.06, 4);
  } else if (art === 'berserker') {
    // bigger hound-like berserker with spikes
    ell(c, cx, cy + h * 0.12, w * 0.26, h * 0.20);
    ell(c, cx, cy - h * 0.12, w * 0.18, h * 0.16);
    // spikes along back
    c.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(cx + i * 8, cy); c.lineTo(cx + i * 8 - 4, cy - h * 0.30); c.lineTo(cx + i * 8 + 4, cy - h * 0.30); c.closePath(); c.fill();
    }
    c.fillStyle = col;
    // horns
    c.beginPath(); c.moveTo(cx - 10, cy - h * 0.24); c.lineTo(cx - 22, cy - h*0.46); c.lineTo(cx - 4, cy - h*0.30); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + 10, cy - h * 0.24); c.lineTo(cx + 22, cy - h*0.46); c.lineTo(cx + 4, cy - h*0.30); c.closePath(); c.fill();
    // legs
    c.fillRect(cx - w*0.18, cy + h*0.26, 6, h*0.18);
    c.fillRect(cx + w*0.12, cy + h*0.26, 6, h*0.18);
    eye(cx + w*0.06, cy - h*0.14, 5);
  } else if (art === 'crane') {
    // body
    ell(c, cx, cy + h * 0.18, w * 0.20, h * 0.16);
    // neck
    c.fillStyle = col;
    c.fillRect(cx - 4, cy - h * 0.32, 8, h * 0.48);
    // head
    ell(c, cx + 2, cy - h * 0.38, 11, 9);
    // beak
    c.beginPath(); c.moveTo(cx + 10, cy - h * 0.38); c.lineTo(cx + 28, cy - h * 0.36); c.lineTo(cx + 10, cy - h * 0.34); c.closePath(); c.fill();
    // wings
    ell(c, cx - w * 0.18, cy + h * 0.14, w * 0.22, h * 0.11, -0.45);
    ell(c, cx + w * 0.18, cy + h * 0.14, w * 0.22, h * 0.11, 0.45);
    // legs
    c.fillRect(cx - 7, cy + h * 0.30, 3, h * 0.18);
    c.fillRect(cx + 4, cy + h * 0.30, 3, h * 0.18);
    // eye
    eye(cx + 6, cy - h * 0.40, 4);
  } else if (art === 'koi' || art === 'eel') {
    ell(c, cx, cy, w * 0.34, h * 0.19);
    // tail fins
    c.beginPath(); c.moveTo(cx - w * 0.30, cy); c.lineTo(cx - w * 0.52, cy - h * 0.20); c.lineTo(cx - w * 0.44, cy); c.lineTo(cx - w * 0.52, cy + h * 0.20); c.closePath(); c.fill();
    // top fin
    c.beginPath(); c.moveTo(cx - w * 0.12, cy - h * 0.18); c.lineTo(cx, cy - h * 0.36); c.lineTo(cx + w * 0.12, cy - h * 0.18); c.closePath(); c.fill();
    // scales
    c.strokeStyle = 'rgba(255,255,255,0.28)';
    c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(cx + i * 12, cy, 7, 0, Math.PI); c.stroke(); }
    // belly
    c.fillStyle = 'rgba(255,255,255,0.18)';
    ell(c, cx, cy + h * 0.05, w * 0.26, h * 0.08, 0, 'rgba(255,255,255,0.18)');
    c.fillStyle = col;
    eye(cx + w * 0.22, cy - h * 0.03, 5);
  } else if (art === 'leviathan') {
    // serpent coils + fins
    c.fillStyle = col;
    // coils
    for (let i = 0; i < 3; i++) {
      ell(c, cx - w * 0.10 + i * 8, cy - h * 0.18 + i * h * 0.18, w * 0.34 - i * 4, h * 0.12);
    }
    // head
    ell(c, cx + w * 0.22, cy - h * 0.24, w * 0.16, h * 0.12);
    // jaw
    c.beginPath(); c.moveTo(cx + w * 0.30, cy - h * 0.20); c.lineTo(cx + w * 0.42, cy - h * 0.16); c.lineTo(cx + w * 0.30, cy - h * 0.12); c.closePath(); c.fill();
    // fins
    c.beginPath(); c.moveTo(cx - w * 0.10, cy); c.lineTo(cx - w * 0.30, cy - h * 0.18); c.lineTo(cx - w * 0.22, cy); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + w * 0.05, cy + h * 0.05); c.lineTo(cx - w * 0.15, cy + h * 0.22); c.lineTo(cx + w * 0.12, cy + h * 0.12); c.closePath(); c.fill();
    // scales
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(cx + i * 10, cy, 6, 0, Math.PI); c.stroke(); }
    // eye
    eye(cx + w * 0.28, cy - h * 0.26, 4);
  } else if (art === 'moth') {
    // wings (behind body)
    c.fillStyle = col;
    ell(c, cx - w * 0.26, cy + h * 0.02, w * 0.26, h * 0.34, -0.35);
    ell(c, cx + w * 0.26, cy + h * 0.02, w * 0.26, h * 0.34, 0.35);
    // wing inner pattern
    c.fillStyle = 'rgba(255,255,255,0.30)';
    ell(c, cx - w * 0.26, cy + h * 0.02, w * 0.14, h * 0.18, -0.35, 'rgba(255,255,255,0.30)');
    ell(c, cx + w * 0.26, cy + h * 0.02, w * 0.14, h * 0.18, 0.35, 'rgba(255,255,255,0.30)');
    c.fillStyle = col;
    // body
    ell(c, cx, cy + h * 0.06, w * 0.13, h * 0.24);
    // head
    ell(c, cx, cy - h * 0.22, w * 0.11, h * 0.11);
    // antennae
    c.strokeStyle = col; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(cx - 4, cy - h * 0.30); c.quadraticCurveTo(cx - 16, cy - h * 0.46, cx - 22, cy - h * 0.52); c.stroke();
    c.beginPath(); c.moveTo(cx + 4, cy - h * 0.30); c.quadraticCurveTo(cx + 16, cy - h * 0.46, cx + 22, cy - h * 0.52); c.stroke();
    c.fillStyle = PALETTE.gold;
    c.beginPath(); c.arc(cx - 22, cy - h * 0.52, 3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 22, cy - h * 0.52, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = col;
    // face
    eye(cx - 4, cy - h * 0.24, 3.5);
    eye(cx + 4, cy - h * 0.24, 3.5);
    c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(cx, cy - h * 0.18, 4, 0.2, Math.PI - 0.2); c.stroke();
    // body highlight (lantern glow)
    c.fillStyle = 'rgba(255,230,140,0.6)';
    ell(c, cx, cy + h * 0.02, w * 0.05, h * 0.06, 0, 'rgba(255,230,140,0.6)');
    c.fillStyle = col;
  } else if (art === 'sprite') {
    // small floating sprite orb
    const g = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.5, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, w * 0.32, 0, Math.PI * 2); c.fill();
    // sparkles
    c.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      c.beginPath(); c.arc(cx + Math.cos(a) * w * 0.22, cy + Math.sin(a) * h * 0.22, 2.5, 0, Math.PI * 2); c.fill();
    }
    eye(cx, cy, 4);
  } else if (art === 'tortoise' || art === 'wall') {
    ell(c, cx, cy, w * 0.32, h * 0.25);
    // shield in front for guard
    c.fillStyle = 'rgba(90,169,255,0.7)';
    c.beginPath(); c.moveTo(cx + w*0.10, cy - h*0.20); c.lineTo(cx + w*0.30, cy - h*0.05); c.lineTo(cx + w*0.26, cy + h*0.20); c.lineTo(cx + w*0.10, cy + h*0.28); c.closePath(); c.fill();
    c.fillStyle = col;
    // shell rings
    c.strokeStyle = 'rgba(0,0,0,0.28)';
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, cy, w * 0.20, h * 0.16, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(cx - w * 0.32, cy); c.lineTo(cx + w * 0.32, cy); c.stroke();
    c.beginPath(); c.moveTo(cx, cy - h * 0.25); c.lineTo(cx, cy + h * 0.25); c.stroke();
    // head
    ell(c, cx + w * 0.34, cy - h * 0.06, w * 0.11, h * 0.10);
    // legs
    ell(c, cx - w * 0.24, cy + h * 0.22, w * 0.09, h * 0.07);
    ell(c, cx + w * 0.24, cy + h * 0.22, w * 0.09, h * 0.07);
    // eye
    eye(cx + w * 0.36, cy - h * 0.08, 3);
  } else if (art === 'warden') {
    // humanoid warden with lantern staff
    // cloak body
    c.beginPath(); c.moveTo(cx, cy - h*0.32); c.lineTo(cx + w*0.22, cy + h*0.28); c.lineTo(cx - w*0.22, cy + h*0.28); c.closePath(); c.fill();
    // shoulders
    ell(c, cx, cy - h*0.10, w*0.26, h*0.10);
    // head
    ell(c, cx, cy - h*0.34, w*0.14, h*0.13);
    // hood
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.arc(cx, cy - h*0.34, w*0.16, Math.PI, Math.PI*2); c.fill();
    c.fillStyle = col;
    // lantern staff
    c.strokeStyle = col; c.lineWidth = 4;
    c.beginPath(); c.moveTo(cx + w*0.18, cy + h*0.10); c.lineTo(cx + w*0.34, cy - h*0.18); c.stroke();
    c.fillStyle = 'rgba(242,201,76,0.9)';
    roundRect(c, cx + w*0.28, cy - h*0.30, 22, 28, 5); c.fill();
    c.fillStyle = col;
    // glow
    c.fillStyle = 'rgba(242,201,76,0.35)';
    c.beginPath(); c.arc(cx + w*0.39, cy - h*0.16, 16, 0, Math.PI*2); c.fill();
    c.fillStyle = col;
    eye(cx + w*0.05, cy - h*0.36, 4);
  } else if (art === 'treant') {
    // roots
    c.fillStyle = '#3a2416';
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(cx + i * 6, cy + h * 0.38);
      c.quadraticCurveTo(cx + i * 14, cy + h * 0.48, cx + i * 22 - 8, cy + h * 0.52);
      c.lineTo(cx + i * 22 + 2, cy + h * 0.52);
      c.quadraticCurveTo(cx + i * 14 + 4, cy + h * 0.48, cx + i * 6 + 4, cy + h * 0.38);
      c.closePath();
      c.fill();
    }
    // trunk body (thick)
    c.fillStyle = '#5a3a20';
    c.beginPath();
    c.moveTo(cx - 16, cy - h * 0.10);
    c.quadraticCurveTo(cx - 22, cy + h * 0.10, cx - 18, cy + h * 0.40);
    c.lineTo(cx + 18, cy + h * 0.40);
    c.quadraticCurveTo(cx + 22, cy + h * 0.10, cx + 16, cy - h * 0.10);
    c.closePath();
    c.fill();
    // bark texture
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.fillRect(cx - 6, cy, 4, h * 0.30);
    c.fillRect(cx + 3, cy + h * 0.05, 3, h * 0.28);
    // branch arms
    c.strokeStyle = '#5a3a20'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx - 12, cy - h * 0.05); c.quadraticCurveTo(cx - 34, cy - h * 0.22, cx - 40, cy - h * 0.40); c.stroke();
    c.beginPath(); c.moveTo(cx + 12, cy - h * 0.05); c.quadraticCurveTo(cx + 34, cy - h * 0.22, cx + 40, cy - h * 0.40); c.stroke();
    c.beginPath(); c.moveTo(cx - 8, cy + h * 0.12); c.quadraticCurveTo(cx - 26, cy + h * 0.02, cx - 30, cy - h * 0.10); c.stroke();
    c.beginPath(); c.moveTo(cx + 8, cy + h * 0.12); c.quadraticCurveTo(cx + 26, cy + h * 0.02, cx + 30, cy - h * 0.10); c.stroke();
    // canopy foliage
    c.fillStyle = col;
    ell(c, cx, cy - h * 0.30, w * 0.40, h * 0.26);
    ell(c, cx - 26, cy - h * 0.22, w * 0.24, h * 0.20);
    ell(c, cx + 26, cy - h * 0.22, w * 0.24, h * 0.20);
    ell(c, cx - 12, cy - h * 0.40, w * 0.20, h * 0.16);
    ell(c, cx + 12, cy - h * 0.40, w * 0.20, h * 0.16);
    // leaf highlights
    c.fillStyle = 'rgba(255,255,255,0.18)';
    ell(c, cx - 8, cy - h * 0.34, w * 0.10, h * 0.08);
    ell(c, cx + 14, cy - h * 0.28, w * 0.09, h * 0.07);
    // face in trunk
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.beginPath(); c.arc(cx - 6, cy + h * 0.02, 3.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 6, cy + h * 0.02, 3.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath(); c.arc(cx - 5, cy + h * 0.01, 1.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 7, cy + h * 0.01, 1.4, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy + h * 0.12, 6, 0.15, Math.PI - 0.15); c.stroke();
  } else if (art === 'lantern') {
    // lantern body
    roundRect(c, cx - 18, cy - 24, 36, 48, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    roundRect(c, cx - 11, cy - 17, 22, 34, 5); c.fill();
    c.fillStyle = col;
    c.fillRect(cx - 1, cy - 34, 2, 10);
    // glow
    const g2 = c.createRadialGradient(cx, cy, 4, cx, cy, 48);
    g2.addColorStop(0, 'rgba(255,230,140,0.95)');
    g2.addColorStop(1, 'rgba(255,230,140,0)');
    c.fillStyle = g2;
    c.fillRect(cx - 48, cy - 48, 96, 96);
    c.fillStyle = col;
  } else if (art === 'stag') {
    ell(c, cx, cy + h * 0.12, w * 0.26, h * 0.20);
    ell(c, cx, cy - h * 0.10, w * 0.16, h * 0.14);
    // wings / horns
    c.strokeStyle = col; c.lineWidth = 4;
    c.beginPath(); c.moveTo(cx - 8, cy - h * 0.18); c.lineTo(cx - 32, cy - h * 0.48); c.lineTo(cx - 16, cy - h * 0.38); c.stroke();
    c.beginPath(); c.moveTo(cx + 8, cy - h * 0.18); c.lineTo(cx + 32, cy - h * 0.48); c.lineTo(cx + 16, cy - h * 0.38); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.beginPath(); c.moveTo(cx - 8, cy - h * 0.18); c.lineTo(cx - 32, cy - h * 0.48); c.lineTo(cx, cy - h * 0.24); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + 8, cy - h * 0.18); c.lineTo(cx + 32, cy - h * 0.48); c.lineTo(cx, cy - h * 0.24); c.closePath(); c.fill();
    c.fillStyle = col;
    // legs
    c.fillRect(cx - 13, cy + h * 0.28, 5, h * 0.20);
    c.fillRect(cx + 8, cy + h * 0.28, 5, h * 0.20);
    // tail flame
    c.beginPath(); c.moveTo(cx - w * 0.22, cy + h * 0.22); c.quadraticCurveTo(cx - w * 0.38, cy + h * 0.02, cx - w * 0.26, cy - h * 0.10); c.fill();
    // beak
    c.fillStyle = 'rgba(255,220,120,0.9)';
    c.beginPath(); c.moveTo(cx + 12, cy - h * 0.10); c.lineTo(cx + 28, cy - h * 0.08); c.lineTo(cx + 12, cy - h * 0.06); c.closePath(); c.fill();
    c.fillStyle = col;
    eye(cx + w * 0.06, cy - h * 0.12, 4);
  } else if (art === 'drake') {
    // dragon: horns, wing membranes, tail, snout
    ell(c, cx, cy + h * 0.10, w * 0.26, h * 0.20);
    ell(c, cx - w * 0.02, cy - h * 0.14, w * 0.16, h * 0.14);
    // horns
    c.beginPath(); c.moveTo(cx - 6, cy - h * 0.24); c.lineTo(cx - 18, cy - h * 0.46); c.lineTo(cx, cy - h * 0.30); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + 6, cy - h * 0.24); c.lineTo(cx + 18, cy - h * 0.46); c.lineTo(cx, cy - h * 0.30); c.closePath(); c.fill();
    // wings
    c.fillStyle = 'rgba(0,0,0,0.40)';
    c.beginPath(); c.moveTo(cx - w*0.10, cy - h*0.05); c.lineTo(cx - w*0.42, cy - h*0.30); c.lineTo(cx - w*0.30, cy + h*0.05); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx + w*0.10, cy - h*0.05); c.lineTo(cx + w*0.42, cy - h*0.30); c.lineTo(cx + w*0.30, cy + h*0.05); c.closePath(); c.fill();
    c.fillStyle = col;
    // snout
    c.beginPath(); c.moveTo(cx + w*0.12, cy - h*0.10); c.lineTo(cx + w*0.34, cy - h*0.06); c.lineTo(cx + w*0.12, cy - h*0.02); c.closePath(); c.fill();
    // tail
    c.strokeStyle = col; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx - w*0.20, cy + h*0.16); c.quadraticCurveTo(cx - w*0.40, cy + h*0.30, cx - w*0.30, cy + h*0.44); c.stroke();
    // legs
    c.fillRect(cx - w*0.16, cy + h*0.26, 5, h*0.16);
    c.fillRect(cx + w*0.10, cy + h*0.26, 5, h*0.16);
    eye(cx + w*0.06, cy - h*0.14, 4);
  } else if (art === 'phoenix') {
    // feathered wings + tail plumes + beak
    ell(c, cx, cy + h*0.10, w*0.22, h*0.18);
    ell(c, cx, cy - h*0.12, w*0.14, h*0.12);
    // wings feathered
    for (let i = 0; i < 5; i++) {
      const a = -0.8 + i * 0.4;
      c.save(); c.translate(cx, cy); c.rotate(a);
      c.fillStyle = col; c.fillRect(-w*0.02, -h*0.40, 4, h*0.28);
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-w*0.02, -h*0.40, 2, h*0.28);
      c.restore();
    }
    // tail plumes
    c.strokeStyle = col; c.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(cx - 4, cy + h*0.20); c.quadraticCurveTo(cx - 10 + i*4, cy + h*0.40, cx - 14 + i*6, cy + h*0.52); c.stroke();
    }
    // beak
    c.fillStyle = 'rgba(255,220,120,0.9)';
    c.beginPath(); c.moveTo(cx + 10, cy - h*0.10); c.lineTo(cx + 26, cy - h*0.08); c.lineTo(cx + 10, cy - h*0.04); c.closePath(); c.fill();
    c.fillStyle = col;
    // crest
    c.beginPath(); c.moveTo(cx - 8, cy - h*0.22); c.lineTo(cx, cy - h*0.42); c.lineTo(cx + 8, cy - h*0.22); c.closePath(); c.fill();
    eye(cx + w*0.05, cy - h*0.13, 4);
  } else if (art === 'archer') {
    c.fillRect(cx - 6, cy - h * 0.28, 12, h * 0.55);
    ell(c, cx, cy - h * 0.38, 11, 11);
    // bow
    c.strokeStyle = col; c.lineWidth = 3;
    c.beginPath(); c.arc(cx + 18, cy, 18, -1.25, 1.25); c.stroke();
    // arrow
    c.beginPath(); c.moveTo(cx + 2, cy); c.lineTo(cx + 32, cy); c.stroke();
    c.beginPath(); c.moveTo(cx + 32, cy); c.lineTo(cx + 26, cy - 5); c.lineTo(cx + 26, cy + 5); c.closePath(); c.fill();
    // quiver
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.fillRect(cx - 18, cy - h * 0.15, 6, h * 0.30);
    c.fillStyle = col;
    eye(cx + 3, cy - h * 0.40, 3);
  } else if (art === 'sprout' || art === 'bloom' || art === 'thorn' || art === 'wall') {
    // stem
    c.fillRect(cx - 3, cy - h * 0.05, 6, h * 0.42);
    // leaves
    ell(c, cx - 14, cy, 15, 9, -0.55);
    ell(c, cx + 14, cy + h * 0.08, 15, 9, 0.55);
    // flower
    ell(c, cx, cy - h * 0.24, 15, 15);
    c.fillStyle = 'rgba(255,255,255,0.55)';
    ell(c, cx, cy - h * 0.24, 7, 7, 0, 'rgba(255,255,255,0.55)');
    c.fillStyle = col;
    // thorns
    c.strokeStyle = col; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const ty = cy + h * 0.05 + i * 8;
      c.beginPath(); c.moveTo(cx - 3, ty); c.lineTo(cx - 12, ty - 4); c.stroke();
      c.beginPath(); c.moveTo(cx + 3, ty); c.lineTo(cx + 12, ty - 4); c.stroke();
    }
  } else if (art === 'burst' || art === 'shield' || art === 'wave' || art === 'rain' || art === 'sunburst' || art === 'inferno' || art === 'heal' || art === 'firebolt' || art === 'cinder' || art === 'ripple' || art === 'surge' || art === 'vines' || art === 'whip' || art === 'bloom' || art === 'wrath' || art === 'sprout') {
    if (art === 'shield') {
      c.beginPath(); c.moveTo(cx, cy - h * 0.38); c.lineTo(cx + w * 0.28, cy - h * 0.16); c.lineTo(cx + w * 0.24, cy + h * 0.22); c.lineTo(cx, cy + h * 0.34); c.lineTo(cx - w * 0.24, cy + h * 0.22); c.lineTo(cx - w * 0.28, cy - h * 0.16); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.beginPath(); c.moveTo(cx, cy - h * 0.22); c.lineTo(cx + w * 0.14, cy - h * 0.06); c.lineTo(cx + w * 0.12, cy + h * 0.14); c.lineTo(cx, cy + h * 0.22); c.lineTo(cx - w * 0.12, cy + h * 0.14); c.lineTo(cx - w * 0.14, cy - h * 0.06); c.closePath(); c.fill();
      c.fillStyle = col;
    } else if (art === 'wave' || art === 'rain' || art === 'ripple' || art === 'surge') {
      c.strokeStyle = col; c.lineWidth = 6;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx, cy + i * 8 - 8, w * 0.34 - i * 8, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
      if (art === 'rain') {
        c.lineWidth = 3;
        for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(cx - 24 + i * 10, cy - 28); c.lineTo(cx - 28 + i * 10, cy + 18); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,0.6)';
        for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(cx - 28 + i * 10, cy + 22, 3.5, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = col;
      }
    } else if (art === 'firebolt') {
      // bolt with trail
      c.strokeStyle = col; c.lineWidth = 6;
      c.beginPath(); c.moveTo(cx - w*0.30, cy + h*0.20); c.lineTo(cx + w*0.32, cy - h*0.24); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.9)';
      c.beginPath(); c.arc(cx + w*0.32, cy - h*0.24, 6, 0, Math.PI*2); c.fill();
      // trail sparks
      c.fillStyle = 'rgba(255,200,120,0.7)';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx - w*0.20 + i*12, cy + h*0.10 - i*8, 3, 0, Math.PI*2); c.fill(); }
      c.fillStyle = col;
    } else if (art === 'cinder') {
      // embers
      c.fillStyle = col;
      for (let i = 0; i < 7; i++) {
        const rx = cx - w*0.30 + i * (w*0.60/6);
        const ry = cy + Math.sin(i)*10;
        c.beginPath(); c.arc(rx, ry, 4 + (i%3), 0, Math.PI*2); c.fill();
      }
      c.fillStyle = 'rgba(255,180,80,0.7)';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx - w*0.25 + i*14, cy - 10 + i*4, 2.5, 0, Math.PI*2); c.fill(); }
      c.fillStyle = col;
    } else if (art === 'heal') {
      // concentric glow rings
      for (let i = 3; i >= 1; i--) {
        c.strokeStyle = col; c.lineWidth = 3;
        c.globalAlpha = 0.3 + i*0.2;
        c.beginPath(); c.arc(cx, cy, w*0.12*i, 0, Math.PI*2); c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,0.9)';
      ell(c, cx, cy, w*0.10, h*0.10, 0, 'rgba(255,255,255,0.9)');
      c.fillStyle = col;
    } else if (art === 'vines' || art === 'whip') {
      // vines
      c.strokeStyle = col; c.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.moveTo(cx + i*10, cy + h*0.30); c.quadraticCurveTo(cx + i*10 + 12, cy, cx + i*10, cy - h*0.30); c.stroke();
      }
      c.fillStyle = col;
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.ellipse(cx + i*10 + 6, cy + (i%2)*12, 8, 5, 0.5, 0, Math.PI*2); c.fill();
      }
    } else if (art === 'wrath') {
      // big burst
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
        c.lineTo(cx + Math.cos(a) * w * 0.44, cy + Math.sin(a) * w * 0.44);
        c.lineWidth = 5; c.strokeStyle = col; c.stroke();
      }
      ell(c, cx, cy, w * 0.18, h * 0.18);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      ell(c, cx, cy, w * 0.09, h * 0.09, 0, 'rgba(255,255,255,0.9)');
      c.fillStyle = col;
    } else if (art === 'inferno') {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
        c.lineTo(cx + Math.cos(a) * w * 0.40, cy + Math.sin(a) * w * 0.40);
        c.lineWidth = 4; c.strokeStyle = col; c.stroke();
      }
      ell(c, cx, cy, w * 0.16, h * 0.16);
      c.fillStyle = 'rgba(255,255,255,0.8)';
      ell(c, cx, cy, w * 0.08, h * 0.08, 0, 'rgba(255,255,255,0.8)');
      c.fillStyle = col;
      c.fillStyle = 'rgba(255,180,80,0.7)';
      c.beginPath(); c.moveTo(cx, cy - h * 0.42); c.quadraticCurveTo(cx + w * 0.22, cy, cx, cy + h * 0.42); c.quadraticCurveTo(cx - w * 0.22, cy, cx, cy - h * 0.42); c.fill();
      c.fillStyle = col;
    } else {
      // sunburst / burst default
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
        c.lineTo(cx + Math.cos(a) * w * 0.40, cy + Math.sin(a) * w * 0.40);
        c.lineWidth = 4; c.strokeStyle = col; c.stroke();
      }
      ell(c, cx, cy, w * 0.16, h * 0.16);
      c.fillStyle = 'rgba(255,255,255,0.8)';
      ell(c, cx, cy, w * 0.08, h * 0.08, 0, 'rgba(255,255,255,0.8)');
      c.fillStyle = col;
    }
  } else {
    ell(c, cx, cy, w * 0.26, h * 0.26);
  }
  c.restore();
  // rim light pass
  c.save();
  const rim = c.createRadialGradient(cx - w * 0.22, cy - h * 0.28, 2, cx - w * 0.22, cy - h * 0.28, w * 0.55);
  rim.addColorStop(0, 'rgba(255,255,255,0.22)');
  rim.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rim;
  c.fillRect(x, y, w, h);
  c.restore();
  // outline pass for readability
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 1.5;
  c.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

export function drawCardFace(c, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const rarity = RARITY[card.rarity];
  c.save();
  if (opts.hover) { c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 18; c.shadowOffsetY = 6; }
  roundRect(c, x, y, w, h, 10);
  c.fillStyle = '#161026';
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = rarity.color;
  c.stroke();
  if (opts.synergy) {
    c.save();
    c.shadowColor = PALETTE.gold;
    c.shadowBlur = 18;
    c.lineWidth = 4;
    c.strokeStyle = PALETTE.gold;
    roundRect(c, x, y, w, h, 10);
    c.stroke();
    c.shadowBlur = 0;
    c.restore();
  }
  c.shadowBlur = 0; c.shadowOffsetY = 0;

  // corner ornaments
  c.fillStyle = rarity.color + 'aa';
  const co = 6;
  // top-left ornament removed to avoid artifact near cost gem
  c.beginPath(); c.arc(x + w - co, y + co, 3, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + co, y + h - co, 3, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + w - co, y + h - co, 3, 0, Math.PI * 2); c.fill();

  // cost gem
  c.fillStyle = '#2a1f3d';
  c.beginPath(); c.arc(x + 20, y + 20, 14, 0, Math.PI * 2); c.fill();
  c.fillStyle = PALETTE.gold;
  c.font = `bold ${Math.round(w * 0.15)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(card.cost, x + 20, y + 20);

  // suit icon
  drawSuitIcon(c, card.suit, x + w - 17, y + 17, 17);

  // art window
  const artX = x + 8;
  const artY = y + 34;
  const artW = w - 16;
  const artH = Math.round(h * 0.46);
  c.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(c, artX, artY, artW, artH, 7);
  c.fill();
  c.save();
  roundRect(c, artX, artY, artW, artH, 7);
  c.clip();
  drawArt(c, card.art, card.suit, artX, artY, artW, artH, card);
  c.restore();

  // name
  const nameGap = h > 250 ? 7 : 4;
  const nameY = artY + artH + nameGap;
  c.fillStyle = PALETTE.text;
  c.font = `bold ${Math.round(w * 0.12)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillText(card.name, x + w / 2, nameY, w - 12);

  // type + keywords
  const typeLine = (card.type === 'creature' ? 'Creature' : 'Spell') + (card.keywords && card.keywords.length ? ' · ' + card.keywords.join(' · ') : '');
  const typeGap = h > 250 ? Math.round(w * 0.11) : Math.round(w * 0.10);
  c.fillStyle = suit.color;
  c.font = `bold ${Math.round(w * 0.09)}px ${FONT}`;
  c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 3;
  c.fillText(typeLine, x + w / 2, nameY + typeGap, w - 12);
  c.shadowBlur = 0;

  // rules
  const rulesGap = h > 250 ? Math.round(w * 0.07) + 12 : Math.round(w * 0.07) + 8;
  const rulesY = nameY + typeGap + rulesGap;
  c.fillStyle = '#e8e0d0';
  c.textAlign = 'center';
  c.textBaseline = 'top';
  // narrower text column keeps rules clear of the ATK/HP badges at the bottom corners
  const ruleColW = w - 40;
  const ruleColX = x + 20;
  const bottomMargin = 30;
  const availableH = (y + h - bottomMargin) - rulesY;
  // auto-fit font size so the full rules text fits (no ellipsis)
  let ruleFontSize = Math.max(8, Math.round(w * 0.08));
  let ruleLines = [];
  for (let fs = ruleFontSize; fs >= 7; fs--) {
    c.font = `${fs}px ${FONT}`;
    const candidate = wrapLines(c, card.rules, ruleColW);
    const lh = Math.max(10, Math.round(fs * 1.15));
    const maxLines = Math.max(1, Math.floor(availableH / lh));
    if (candidate.length <= maxLines) { ruleFontSize = fs; ruleLines = candidate; break; }
    if (fs === 7) { ruleFontSize = 7; ruleLines = candidate; }
  }
  c.font = `${ruleFontSize}px ${FONT}`;
  const ruleLineH = Math.max(10, Math.round(ruleFontSize * 1.15));
  let yy = rulesY;
  for (const l of ruleLines) { c.fillText(l, ruleColX + ruleColW / 2, yy); yy += ruleLineH; }

  // footer: suit + rarity (fills lower card body on large cards)
  if (h > 250) {
    const footerY = y + h - 26;
    c.fillStyle = PALETTE.muted;
    c.font = `italic ${Math.max(9, Math.round(w * 0.07))}px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`${SUITS[card.suit].name} · ${RARITY[card.rarity].name}`, x + w / 2, footerY);
  }

  // foil shine diagonal
  c.save();
  roundRect(c, x, y, w, h, 10);
  c.clip();
  const shine = c.createLinearGradient(x - w, y, x + w, y + h);
  shine.addColorStop(0, 'rgba(255,255,255,0)');
  shine.addColorStop(0.45, 'rgba(255,255,255,0.08)');
  shine.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = shine;
  c.fillRect(x, y, w, h);
  c.restore();

  // ATK/HP badges
  if (card.type === 'creature') {
    const atk = opts.atkOverride != null ? opts.atkOverride : card.atk;
    const hp = opts.hpOverride != null ? opts.hpOverride : card.hp;
    c.fillStyle = '#b22222';
    c.beginPath(); c.arc(x + 19, y + h - 20, 15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff';
    c.font = `bold ${Math.round(w * 0.13)}px ${FONT}`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(atk, x + 19, y + h - 20);
    c.fillStyle = '#1e8449';
    c.beginPath(); c.arc(x + w - 19, y + h - 20, 15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff';
    c.fillText(hp, x + w - 19, y + h - 20);
  }
  c.restore();
}

function wrapLines(c, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (c.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawCardBack(c, x, y, w, h) {
  c.save();
  roundRect(c, x, y, w, h, 10);
  c.fillStyle = '#24173a';
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = PALETTE.gold;
  c.stroke();
  // pattern
  c.fillStyle = 'rgba(242,201,76,0.12)';
  for (let yy = y + 12; yy < y + h - 12; yy += 16) {
    for (let xx = x + 12; xx < x + w - 12; xx += 16) {
      c.beginPath(); c.arc(xx, yy, 2.5, 0, Math.PI * 2); c.fill();
    }
  }
  // center emblem
  c.fillStyle = PALETTE.gold;
  roundRect(c, x + w / 2 - 20, y + h / 2 - 26, 40, 52, 10);
  c.fill();
  c.fillStyle = '#24173a';
  c.beginPath(); c.arc(x + w / 2, y + h / 2, 10, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f2c94c';
  c.font = `bold 12px ${FONT}`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('LC', x + w / 2, y + h / 2);
  c.restore();
}

export function drawCreature(c, creature, card, x, y, w, h, side, index, selected, synergy = false) {
  drawCardFace(c, card, x, y, w, h, { atkOverride: creature.atk, hpOverride: creature.hp, hover: selected, synergy });
  if (creature.shield > 0) {
    c.strokeStyle = 'rgba(90,169,255,0.9)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x + w / 2, y + h / 2, Math.max(w, h) * 0.56, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#5aa9ff';
    c.font = `bold 12px ${FONT}`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(`+${creature.shield}`, x + w / 2, y + h + 12);
  }
  if (creature.poison > 0) {
    c.fillStyle = 'rgba(111,207,111,0.28)';
    roundRect(c, x, y, w, h, 10); c.fill();
  }
  if (creature.attacked) {
    c.fillStyle = 'rgba(0,0,0,0.38)';
    roundRect(c, x, y, w, h, 10); c.fill();
  }
  // Guard marker removed to avoid artifact over cost gem; Guard shown in type line.
}

export function drawPortrait(c, side, x, y, size, hp, maxHp, name, title) {
  const cx = x + size / 2, cy = y + size / 2;
  c.save();
  // base circle
  const base = c.createRadialGradient(cx - size * 0.15, cy - size * 0.15, 2, cx, cy, size / 2);
  if (side === 'player') { base.addColorStop(0, '#5fd7da'); base.addColorStop(1, '#1f7a7d'); }
  else { base.addColorStop(0, '#ff7a72'); base.addColorStop(1, '#8f2520'); }
  c.fillStyle = base;
  c.beginPath(); c.arc(cx, cy, size / 2, 0, Math.PI * 2); c.fill();
  c.strokeStyle = PALETTE.gold;
  c.lineWidth = 3;
  c.stroke();

  // distinct features
  if (side === 'player') {
    // hood
    c.fillStyle = '#2a1f3d';
    c.beginPath(); c.arc(cx, cy - 2, size * 0.42, Math.PI, Math.PI * 2); c.fill();
    c.fillRect(cx - size * 0.42, cy - 2, size * 0.84, size * 0.28);
    // face
    c.fillStyle = 'rgba(230,200,170,0.9)';
    c.beginPath(); c.arc(cx, cy + 2, size * 0.24, 0, Math.PI * 2); c.fill();
    // eyes
    c.fillStyle = '#1b1428';
    c.beginPath(); c.arc(cx - 6, cy, 2.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 6, cy, 2.5, 0, Math.PI * 2); c.fill();
    // lantern glow
    c.fillStyle = 'rgba(242,201,76,0.6)';
    c.beginPath(); c.arc(cx + size * 0.32, cy - size * 0.25, 5, 0, Math.PI * 2); c.fill();
  } else {
    const n = name || '';
    if (n === 'Pip') {
      // jester hat
      c.fillStyle = '#c0392b';
      c.beginPath(); c.moveTo(cx - size * 0.4, cy - size * 0.1); c.lineTo(cx - size * 0.15, cy - size * 0.45); c.lineTo(cx, cy - size * 0.15); c.lineTo(cx + size * 0.15, cy - size * 0.45); c.lineTo(cx + size * 0.4, cy - size * 0.1); c.closePath(); c.fill();
      c.fillStyle = PALETTE.gold;
      for (const bx of [-0.25, 0, 0.25]) { c.beginPath(); c.arc(cx + size * bx, cy - size * 0.42, 4, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = 'rgba(255,220,180,0.9)';
      c.beginPath(); c.arc(cx, cy + 4, size * 0.24, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1428';
      c.beginPath(); c.arc(cx - 6, cy + 2, 2.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(cx + 6, cy + 2, 2.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1b1428'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(cx, cy + 8, 6, 0.2, Math.PI - 0.2); c.stroke();
    } else if (n === 'Vex') {
      // knight helm
      c.fillStyle = '#555';
      c.beginPath(); c.arc(cx, cy - 2, size * 0.34, Math.PI, Math.PI * 2); c.fill();
      c.fillRect(cx - size * 0.34, cy - 2, size * 0.68, size * 0.25);
      c.fillStyle = '#e5534b';
      c.fillRect(cx - size * 0.06, cy - size * 0.3, 4, size * 0.4);
      c.fillStyle = 'rgba(255,220,180,0.9)';
      c.beginPath(); c.arc(cx, cy + 6, size * 0.20, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1428';
      c.fillRect(cx - 8, cy + 2, 16, 4);
    } else if (n === 'Maren') {
      // tide sage hood
      c.fillStyle = '#1f6f7a';
      c.beginPath(); c.arc(cx, cy - 4, size * 0.38, Math.PI, Math.PI * 2); c.fill();
      c.fillRect(cx - size * 0.38, cy - 4, size * 0.76, size * 0.34);
      c.fillStyle = 'rgba(220,240,250,0.9)';
      c.beginPath(); c.arc(cx, cy + 4, size * 0.23, 0, Math.PI * 2); c.fill();
      // wave mark
      c.strokeStyle = '#3ec6c9'; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy + 8, 8, Math.PI, Math.PI * 2); c.stroke();
      c.fillStyle = '#1b1428';
      c.beginPath(); c.arc(cx - 6, cy + 2, 2.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(cx + 6, cy + 2, 2.2, 0, Math.PI * 2); c.fill();
    } else if (n === 'Bram') {
      // thorn warden
      c.fillStyle = '#2f6f3f';
      c.beginPath(); c.arc(cx, cy - 2, size * 0.36, Math.PI, Math.PI * 2); c.fill();
      c.fillRect(cx - size * 0.36, cy - 2, size * 0.72, size * 0.30);
      // antlers
      c.strokeStyle = '#6fcf6f'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx - 12, cy - size * 0.3); c.lineTo(cx - 26, cy - size * 0.5); c.lineTo(cx - 18, cy - size * 0.42); c.stroke();
      c.beginPath(); c.moveTo(cx + 12, cy - size * 0.3); c.lineTo(cx + 26, cy - size * 0.5); c.lineTo(cx + 18, cy - size * 0.42); c.stroke();
      c.fillStyle = 'rgba(220,235,200,0.9)';
      c.beginPath(); c.arc(cx, cy + 6, size * 0.22, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1428';
      c.beginPath(); c.arc(cx - 6, cy + 4, 2.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(cx + 6, cy + 4, 2.2, 0, Math.PI * 2); c.fill();
    } else {
      // Sol lantern sovereign
      c.fillStyle = '#7a5a1f';
      c.beginPath(); c.arc(cx, cy - 2, size * 0.36, Math.PI, Math.PI * 2); c.fill();
      c.fillRect(cx - size * 0.36, cy - 2, size * 0.72, size * 0.30);
      c.fillStyle = PALETTE.gold;
      c.beginPath(); c.arc(cx, cy - size * 0.35, 7, 0, Math.PI * 2); c.fill();
      const lg = c.createRadialGradient(cx, cy - size * 0.35, 2, cx, cy - size * 0.35, 18);
      lg.addColorStop(0, 'rgba(242,201,76,0.8)'); lg.addColorStop(1, 'rgba(242,201,76,0)');
      c.fillStyle = lg; c.fillRect(cx - 18, cy - size * 0.35 - 18, 36, 36);
      c.fillStyle = 'rgba(255,235,200,0.9)';
      c.beginPath(); c.arc(cx, cy + 6, size * 0.23, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1428';
      c.beginPath(); c.arc(cx - 6, cy + 4, 2.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(cx + 6, cy + 4, 2.2, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();

  // name + title (only when a name is given, so callers can place labels themselves)
  const displayName = name || '';
  if (displayName) {
    c.fillStyle = PALETTE.text;
    c.font = `bold 14px ${FONT}`;
    c.textAlign = side === 'player' ? 'left' : 'right';
    c.textBaseline = 'top';
    const nx = side === 'player' ? x + size + 8 : x - 8;
    c.fillText(displayName, nx, y);
    if (title) {
      c.fillStyle = PALETTE.muted;
      c.font = `11px ${FONT}`;
      c.fillText(title, nx, y + 16);
    }
  }
}

export function drawButton(c, b, hovered) {
  c.save();
  roundRect(c, b.x, b.y, b.w, b.h, 10);
  if (b.disabled) { c.fillStyle = 'rgba(30,22,48,0.55)'; }
  else { c.fillStyle = hovered ? 'rgba(242,201,76,0.95)' : 'rgba(30,22,48,0.92)'; }
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = b.disabled ? 'rgba(242,201,76,0.35)' : PALETTE.gold;
  c.stroke();
  c.fillStyle = b.disabled ? 'rgba(245,239,230,0.45)' : (hovered ? '#1b1428' : PALETTE.text);
  c.font = `bold ${b.fontSize || 16}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
  c.restore();
}

export function drawHpBar(c, side, x, y, hp, maxHp, shield) {
  const w = 200, h = 20;
  c.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(c, x, y, w, h, 7);
  c.fill();
  const ratio = Math.max(0, hp / maxHp);
  const col = ratio > 0.5 ? '#27ae60' : ratio > 0.25 ? '#f2c94c' : '#e5534b';
  c.fillStyle = col;
  roundRect(c, x, y, w * ratio, h, 7);
  c.fill();
  if (shield > 0) {
    c.fillStyle = 'rgba(90,169,255,0.75)';
    roundRect(c, x, y, Math.min(w, w * (shield / maxHp)), h, 7);
    c.fill();
  }
  c.fillStyle = PALETTE.text;
  c.font = `bold 14px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(`${hp}/${maxHp}${shield > 0 ? '  (+' + shield + ')' : ''}`, x + 8, y + h / 2);
}

export function drawEnergy(c, x, y, energy, maxEnergy) {
  const w = 170, h = 118;
  // panel
  c.fillStyle = 'rgba(18,12,32,0.86)';
  roundRect(c, x, y, w, h, 12);
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(242,201,76,0.7)';
  roundRect(c, x, y, w, h, 12);
  c.stroke();
  // label
  c.fillStyle = PALETTE.gold;
  c.font = `bold 13px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillText('ENERGY', x + w / 2, y + 8);
  c.fillStyle = PALETTE.text;
  c.font = `bold 16px ${FONT}`;
  c.fillText(`${energy}/${maxEnergy}`, x + w / 2, y + 26);
  // pips 2 rows of 4
  const cols = 4, rows = 2;
  const gapX = 34, gapY = 34;
  const startX = x + (w - (cols - 1) * gapX) / 2;
  const startY = y + 56;
  for (let i = 0; i < maxEnergy; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const px = startX + col * gapX;
    const py = startY + row * gapY;
    const filled = i < energy;
    c.fillStyle = filled ? PALETTE.gold : 'rgba(255,255,255,0.12)';
    c.beginPath(); c.arc(px, py, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = PALETTE.gold;
    c.lineWidth = 2;
    c.stroke();
    if (filled) {
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.beginPath(); c.arc(px - 3, py - 3, 3.5, 0, Math.PI * 2); c.fill();
    }
  }
}

export function drawFloats(c, state) {
  for (const f of state.floats) {
    const alpha = Math.max(0, f.life / f.maxLife);
    c.globalAlpha = alpha;
    c.strokeStyle = 'rgba(0,0,0,0.9)';
    c.lineWidth = 4;
    c.font = `bold 22px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.strokeText(f.text, f.x, f.y);
    c.fillStyle = f.color;
    c.fillText(f.text, f.x, f.y);
    c.globalAlpha = 1;
  }
}