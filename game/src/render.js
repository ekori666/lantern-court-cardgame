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
  const g = c.createLinearGradient(0, 0, 0, FIELD.height * 0.6);
  g.addColorStop(0, '#0f0a24');
  g.addColorStop(0.5, '#2a1f4a');
  g.addColorStop(1, '#f0a05a');
  c.fillStyle = g;
  c.fillRect(0, 0, FIELD.width, FIELD.height);
  c.fillStyle = 'rgba(255,240,200,0.9)';
  c.beginPath(); c.arc(220, 90, 34, 0, Math.PI*2); c.fill();
  c.fillStyle = 'rgba(242,201,76,0.15)';
  c.beginPath(); c.arc(220, 90, 60, 0, Math.PI*2); c.fill();
  c.fillStyle = '#1a1230';
  for (let i=0;i<8;i++){
    const x=i*170-30; const h=60+(i%4)*30;
    c.fillRect(x, FIELD.height*0.42 - h, 150, h+40);
    c.fillStyle = 'rgba(242,201,76,0.7)';
    for (let w=0;w<3;w++) for(let hh=0;hh<2;hh++) c.fillRect(x+20+w*40, FIELD.height*0.42 - h + 12 + hh*22, 12, 14);
    c.fillStyle = '#1a1230';
  }
  c.fillStyle = '#120a20';
  c.beginPath(); c.moveTo(640,60); c.lineTo(540,230); c.lineTo(740,230); c.closePath(); c.fill();
  c.fillRect(590,230,100,150);
  c.fillStyle = '#1f1530';
  c.fillRect(570,220,140,14); c.fillRect(585,200,110,12);
  c.strokeStyle = 'rgba(120,80,40,0.7)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(0,100);
  for(let x=0;x<=FIELD.width;x+=30) c.lineTo(x,100+Math.sin((x+t*40)*0.015)*8);
  c.stroke();
  for(let i=0;i<16;i++){
    const x=i*82+10; const y=100+Math.sin((x+t*40)*0.015)*8;
    const glow=c.createRadialGradient(x,y,2,x,y,26); glow.addColorStop(0,'rgba(242,201,76,0.95)'); glow.addColorStop(1,'rgba(242,201,76,0)');
    c.fillStyle=glow; c.fillRect(x-26,y-26,52,52);
    c.fillStyle='#f2c94c'; roundRect(c,x-8,y-10,16,20,4); c.fill();
    c.fillStyle='#c99a2e'; c.fillRect(x-1,y-16,2,6);
  }
  for(let i=0;i<24;i++){
    const fx=(i*157+t*18)%FIELD.width; const fy=180+Math.sin(t*0.8+i)*90+(i%6)*25;
    const a=0.35+0.4*Math.sin(t*2.2+i);
    c.fillStyle=`rgba(255,230,140,${a})`;
    c.beginPath(); c.arc(fx,fy,2.2,0,Math.PI*2); c.fill();
  }
  const tg=c.createLinearGradient(0,FIELD.height*0.52,0,FIELD.height);
  tg.addColorStop(0,'#5a3a28'); tg.addColorStop(1,'#2a1a12');
  c.fillStyle=tg; c.fillRect(0,FIELD.height*0.52,FIELD.width,FIELD.height*0.48);
  c.strokeStyle='rgba(0,0,0,0.18)'; c.lineWidth=1;
  for(let y=FIELD.height*0.55;y<FIELD.height;y+=14){ c.beginPath(); c.moveTo(0,y); c.lineTo(FIELD.width,y+Math.sin(y*0.05)*3); c.stroke(); }
  const mx=200, my=250, mw=FIELD.width-400, mh=300;
  c.fillStyle='#1f3a2e'; roundRect(c,mx,my,mw,mh,20); c.fill();
  c.fillStyle='rgba(0,0,0,0.12)';
  for(let y=my+6;y<my+mh-6;y+=6) for(let x=mx+6;x<mx+mw-6;x+=6){ if((x+y)%12===0){ c.fillRect(x,y,2,2);} }
  c.strokeStyle='rgba(242,201,76,0.55)'; c.lineWidth=3;
  roundRect(c,mx,my,mw,mh,20); c.stroke();
  c.strokeStyle='rgba(242,201,76,0.25)'; c.lineWidth=1;
  roundRect(c,mx+8,my+8,mw-16,mh-16,14); c.stroke();
  c.fillStyle='rgba(242,201,76,0.12)';
  c.beginPath(); c.arc(FIELD.width/2,my+mh/2,46,0,Math.PI*2); c.fill();
  c.strokeStyle='rgba(242,201,76,0.3)'; c.lineWidth=2;
  c.beginPath(); c.arc(FIELD.width/2,my+mh/2,46,0,Math.PI*2); c.stroke();
  for(let i=0;i<5;i++){
    const rx=mx+60+i*(mw-120)/4; const ry=my+mh-30;
    const rg=c.createRadialGradient(rx,ry,2,rx,ry,40); rg.addColorStop(0,'rgba(242,201,76,0.18)'); rg.addColorStop(1,'rgba(242,201,76,0)');
    c.fillStyle=rg; c.fillRect(rx-40,ry-40,80,80);
  }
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
  const cx = x + w/2;
  const cy = y + h/2;
  // art window bg gradient + glow
  const bg = c.createLinearGradient(x,y,x,y+h);
  bg.addColorStop(0, 'rgba(255,255,255,0.06)');
  bg.addColorStop(1, 'rgba(0,0,0,0.18)');
  c.fillStyle = bg;
  c.fillRect(x,y,w,h);
  // ground shadow
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath(); c.ellipse(cx, y+h-6, w*0.35, h*0.08, 0,0,Math.PI*2); c.fill();
  // glow behind subject
  const glow = c.createRadialGradient(cx,cy-h*0.05,4,cx,cy-h*0.05,w*0.45);
  glow.addColorStop(0, col + '59');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow;
  c.fillRect(x,y,w,h);
  c.fillStyle = col;
  const fam = art;
  // helper
  function ell(cx,cy,rx,ry,rot=0){ c.save(); c.translate(cx,cy); c.rotate(rot); c.beginPath(); c.ellipse(0,0,rx,ry,0,0,Math.PI*2); c.fill(); c.restore(); }
  if (fam==='fox'||fam==='hound'||fam==='viper'||fam==='imp') {
    // body
    ell(cx, cy+h*0.1, w*0.22, h*0.22);
    // head
    ell(cx, cy-h*0.15, w*0.16, h*0.16);
    // ears
    c.beginPath(); c.moveTo(cx-w*0.12,cy-h*0.28); c.lineTo(cx-w*0.22,cy-h*0.42); c.lineTo(cx-w*0.05,cy-h*0.32); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx+w*0.12,cy-h*0.28); c.lineTo(cx+w*0.22,cy-h*0.42); c.lineTo(cx+w*0.05,cy-h*0.32); c.closePath(); c.fill();
    // tail
    c.beginPath(); c.moveTo(cx-w*0.18,cy+h*0.2); c.quadraticCurveTo(cx-w*0.4,cy+h*0.05,cx-w*0.35,cy-h*0.1); c.lineWidth=6; c.strokeStyle=col; c.stroke();
    // snout
    c.fillStyle=col; c.beginPath(); c.ellipse(cx, cy-h*0.05, w*0.1, h*0.07, 0,0,Math.PI*2); c.fill();
    c.fillStyle='rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(cx+w*0.04, cy-h*0.04, w*0.04, h*0.03, 0,0,Math.PI*2); c.fill();
    // eye
    c.fillStyle='rgba(255,255,255,0.9)'; ell(cx+w*0.06,cy-h*0.18,w*0.04,h*0.04);
    c.fillStyle='#1b1428'; ell(cx+w*0.07,cy-h*0.18,w*0.02,h*0.02);
  } else if (fam==='crane') {
    // body
    ell(cx, cy+h*0.15, w*0.18, h*0.16);
    // neck
    c.fillRect(cx-4, cy-h*0.35, 8, h*0.5);
    // head
    ell(cx+2, cy-h*0.4, 10, 8);
    // beak
    c.beginPath(); c.moveTo(cx+8,cy-h*0.4); c.lineTo(cx+26,cy-h*0.38); c.lineTo(cx+8,cy-h*0.36); c.closePath(); c.fill();
    // wings
    c.beginPath(); c.ellipse(cx-w*0.15,cy+h*0.1,w*0.2,h*0.12,-0.5,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(cx+w*0.15,cy+h*0.1,w*0.2,h*0.12,0.5,0,Math.PI*2); c.fill();
    // legs
    c.fillRect(cx-6,cy+h*0.28,3,h*0.18); c.fillRect(cx+3,cy+h*0.28,3,h*0.18);
  } else if (fam==='koi'||fam==='eel'||fam==='leviathan') {
    // body
    ell(cx, cy, w*0.32, h*0.18);
    // tail fins
    c.beginPath(); c.moveTo(cx-w*0.3,cy); c.lineTo(cx-w*0.5,cy-h*0.18); c.lineTo(cx-w*0.45,cy); c.lineTo(cx-w*0.5,cy+h*0.18); c.closePath(); c.fill();
    // top fin
    c.beginPath(); c.moveTo(cx-w*0.1,cy-h*0.16); c.lineTo(cx,cy-h*0.32); c.lineTo(cx+w*0.1,cy-h*0.16); c.closePath(); c.fill();
    // scales
    c.strokeStyle='rgba(255,255,255,0.25)'; c.lineWidth=1;
    for(let i=-2;i<=2;i++){ c.beginPath(); c.arc(cx+i*12,cy,6,0,Math.PI); c.stroke(); }
    // eye
    c.fillStyle='rgba(255,255,255,0.9)'; ell(cx+w*0.2,cy-h*0.02,w*0.05,h*0.05);
    c.fillStyle='#1b1428'; ell(cx+w*0.22,cy-h*0.02,w*0.025,h*0.025);
  } else if (fam==='moth'||fam==='sprite') {
    ell(cx, cy, w*0.1, h*0.12);
    c.beginPath(); c.ellipse(cx-w*0.22,cy,w*0.22,h*0.32,-0.4,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(cx+w*0.22,cy,w*0.22,h*0.32,0.4,0,Math.PI*2); c.fill();
    // wing patterns
    c.fillStyle='rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(cx-w*0.22,cy,w*0.1,h*0.15,-0.4,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(cx+w*0.22,cy,w*0.1,h*0.15,0.4,0,Math.PI*2); c.fill();
    c.fillStyle=col;
    // antennae
    c.strokeStyle=col; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(cx-4,cy-h*0.12); c.quadraticCurveTo(cx-12,cy-h*0.35,cx-18,cy-h*0.4); c.stroke();
    c.beginPath(); c.moveTo(cx+4,cy-h*0.12); c.quadraticCurveTo(cx+12,cy-h*0.35,cx+18,cy-h*0.4); c.stroke();
    c.fillStyle='rgba(255,255,255,0.9)'; ell(cx,cy,w*0.04,h*0.04);
  } else if (fam==='tortoise'||fam==='wall') {
    // shell
    ell(cx, cy, w*0.3, h*0.24);
    // shell pattern
    c.strokeStyle='rgba(0,0,0,0.25)'; c.lineWidth=2;
    c.beginPath(); c.ellipse(cx,cy,w*0.18,h*0.14,0,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(cx-w*0.3,cy); c.lineTo(cx+w*0.3,cy); c.stroke();
    // head
    ell(cx+w*0.32, cy-h*0.05, w*0.1, h*0.09);
    // legs
    ell(cx-w*0.22,cy+h*0.2,w*0.08,h*0.06); ell(cx+w*0.22,cy+h*0.2,w*0.08,h*0.06);
  } else if (fam==='treant') {
    // trunk
    c.fillRect(cx-10, cy-h*0.1, 20, h*0.45);
    c.fillStyle='rgba(0,0,0,0.25)'; c.fillRect(cx-4, cy-h*0.05, 8, h*0.35);
    // branches
    c.strokeStyle=col; c.lineWidth=4;
    c.beginPath(); c.moveTo(cx,cy-h*0.1); c.lineTo(cx-28,cy-h*0.35); c.stroke();
    c.beginPath(); c.moveTo(cx,cy-h*0.1); c.lineTo(cx+28,cy-h*0.35); c.stroke();
    c.beginPath(); c.moveTo(cx,cy+h*0.1); c.lineTo(cx-22,cy+h*0.0); c.stroke();
    // canopy
    c.fillStyle=col; 
    ell(cx, cy-h*0.35, w*0.3, h*0.22);
    ell(cx-18,cy-h*0.25,w*0.18,h*0.16); ell(cx+18,cy-h*0.25,w*0.18,h*0.16);
    // eyes
    c.fillStyle='rgba(255,255,255,0.9)'; ell(cx-6,cy-h*0.35,w*0.04,h*0.04); ell(cx+6,cy-h*0.35,w*0.04,h*0.04);
    c.fillStyle='#1b1428'; ell(cx-6,cy-h*0.35,w*0.02,h*0.02); ell(cx+6,cy-h*0.35,w*0.02,h*0.02);
  } else if (fam==='lantern') {
    // lantern body
    c.beginPath(); c.roundRect?0:0;
    roundRect(c, cx-16, cy-22, 32, 44, 6); c.fill();
    c.fillStyle='rgba(255,255,255,0.7)';
    roundRect(c, cx-10, cy-16, 20, 32, 4); c.fill();
    c.fillStyle=col;
    c.fillRect(cx-1,cy-30,2,8);
    // glow
    const g2=c.createRadialGradient(cx,cy,4,cx,cy,40); g2.addColorStop(0,'rgba(255,230,140,0.9)'); g2.addColorStop(1,'rgba(255,230,140,0)');
    c.fillStyle=g2; c.fillRect(cx-40,cy-40,80,80);
  } else if (fam==='stag'||fam==='drake'||fam==='phoenix') {
    // body
    ell(cx, cy+h*0.1, w*0.24, h*0.2);
    // head
    ell(cx, cy-h*0.12, w*0.14, h*0.13);
    // wings/horns
    c.strokeStyle=col; c.lineWidth=4;
    c.beginPath(); c.moveTo(cx-8,cy-h*0.2); c.lineTo(cx-30,cy-h*0.45); c.lineTo(cx-16,cy-h*0.35); c.stroke();
    c.beginPath(); c.moveTo(cx+8,cy-h*0.2); c.lineTo(cx+30,cy-h*0.45); c.lineTo(cx+16,cy-h*0.35); c.stroke();
    // wing membrane
    c.fillStyle='rgba(255,255,255,0.25)';
    c.beginPath(); c.moveTo(cx-8,cy-h*0.2); c.lineTo(cx-30,cy-h*0.45); c.lineTo(cx,cy-h*0.25); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx+8,cy-h*0.2); c.lineTo(cx+30,cy-h*0.45); c.lineTo(cx,cy-h*0.25); c.closePath(); c.fill();
    c.fillStyle=col;
    // legs
    c.fillRect(cx-12, cy+h*0.28, 5, h*0.2); c.fillRect(cx+7, cy+h*0.28, 5, h*0.2);
    // tail flame
    c.beginPath(); c.moveTo(cx-w*0.2,cy+h*0.25); c.quadraticCurveTo(cx-w*0.35,cy+h*0.05,cx-w*0.25,cy-h*0.05); c.fill();
    // beak
    c.fillStyle='rgba(255,220,120,0.9)'; c.beginPath(); c.moveTo(cx+10,cy-h*0.12); c.lineTo(cx+26,cy-h*0.1); c.lineTo(cx+10,cy-h*0.08); c.closePath(); c.fill();
    c.fillStyle=col;
    // eye
    c.fillStyle='rgba(255,255,255,0.9)'; ell(cx+w*0.05,cy-h*0.14,w*0.035,h*0.035);
  } else if (fam==='archer') {
    // body
    c.fillRect(cx-6, cy-h*0.25, 12, h*0.5);
    // head
    ell(cx, cy-h*0.35, 11, 11);
    // bow
    c.strokeStyle=col; c.lineWidth=3;
    c.beginPath(); c.arc(cx+18,cy,16,-1.2,1.2); c.stroke();
    // arrow
    c.beginPath(); c.moveTo(cx+2,cy); c.lineTo(cx+30,cy); c.stroke();
  } else if (fam==='sprout'||fam==='bloom'||fam==='thorn') {
    // stem
    c.fillRect(cx-3, cy-h*0.1, 6, h*0.4);
    // leaves
    c.beginPath(); c.ellipse(cx-12,cy-h*0.05,14,8,-0.6,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(cx+12,cy+h*0.05,14,8,0.6,0,Math.PI*2); c.fill();
    // flower/top
    ell(cx, cy-h*0.25, 14, 14);
    c.fillStyle='rgba(255,255,255,0.5)'; ell(cx,cy-h*0.25,7,7);
    c.fillStyle=col;
  } else if (fam==='burst'||fam==='shield'||fam==='wave'||fam==='rain'||fam==='sunburst') {
    // spell icons
    if (fam==='shield') {
      c.beginPath(); c.moveTo(cx,cy-h*0.35); c.lineTo(cx+w*0.25,cy-h*0.15); c.lineTo(cx+w*0.22,cy+h*0.2); c.lineTo(cx,cy+h*0.3); c.lineTo(cx-w*0.22,cy+h*0.2); c.lineTo(cx-w*0.25,cy-h*0.15); c.closePath(); c.fill();
      c.fillStyle='rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(cx,cy-h*0.2); c.lineTo(cx+w*0.12,cy-h*0.05); c.lineTo(cx+w*0.1,cy+h*0.12); c.lineTo(cx,cy+h*0.2); c.lineTo(cx-w*0.1,cy+h*0.12); c.lineTo(cx-w*0.12,cy-h*0.05); c.closePath(); c.fill();
    } else if (fam==='wave') {
      c.strokeStyle=col; c.lineWidth=6;
      for(let i=0;i<3;i++){ c.beginPath(); c.arc(cx,cy+i*6,w*0.3-i*6,Math.PI*1.1,Math.PI*1.9); c.stroke(); }
    } else if (fam==='rain') {
      c.strokeStyle=col; c.lineWidth=3;
      for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(cx-20+i*10,cy-24); c.lineTo(cx-24+i*10,cy+20); c.stroke(); }
      c.fillStyle='rgba(255,255,255,0.5)';
      for(let i=0;i<5;i++){ c.beginPath(); c.arc(cx-24+i*10,cy+22,3,0,Math.PI*2); c.fill(); }
    } else if (fam==='burst') {
      // sunburst rays
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6; 
        c.beginPath(); c.moveTo(cx+Math.cos(a)*8,cy+Math.sin(a)*8); c.lineTo(cx+Math.cos(a)*w*0.32,cy+Math.sin(a)*w*0.32); c.lineWidth=4; c.strokeStyle=col; c.stroke();
      }
      c.fillStyle=col; ell(cx,cy,w*0.14,h*0.14);
      c.fillStyle='rgba(255,255,255,0.75)'; ell(cx,cy,w*0.07,h*0.07);
    } else {
      // fireball flame
      c.beginPath(); c.moveTo(cx,cy-h*0.35); c.quadraticCurveTo(cx+w*0.25,cy,cx,cy+h*0.35); c.quadraticCurveTo(cx-w*0.25,cy,cx,cy-h*0.35); c.fill();
      c.fillStyle='rgba(255,220,120,0.7)'; c.beginPath(); c.moveTo(cx,cy-h*0.18); c.quadraticCurveTo(cx+w*0.12,cy,cx,cy+h*0.18); c.quadraticCurveTo(cx-w*0.12,cy,cx,cy-h*0.18); c.fill();
    }
  } else {
    ell(cx,cy,w*0.25,h*0.25);
  }
}
export function drawCardFace(c, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const rarity = RARITY[card.rarity];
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
  drawSuitIcon(c, card.suit, x + w - 16, y + 16, 16);
  // art window
  const artX = x + 8;
  const artY = y + 32;
  const artW = w - 16;
  const artH = Math.round(h * 0.34);
  c.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(c, artX, artY, artW, artH, 6);
  c.fill();
  c.save();
  roundRect(c, artX, artY, artW, artH, 6);
  c.clip();
  drawArt(c, card.art, card.suit, artX, artY, artW, artH);
  c.restore();
  // name bar
  const nameY = artY + artH + 6;
  c.fillStyle = PALETTE.text;
  c.font = `bold ${Math.round(w * 0.12)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillText(card.name, x + w / 2, nameY, w - 12);
  // type + keyword ONE line
  const typeLine = (card.type === 'creature' ? 'Creature' : 'Spell') + (card.keywords && card.keywords.length ? ' · ' + card.keywords.join(' · ') : '');
  c.fillStyle = suit.color;
  c.font = `${Math.round(w * 0.09)}px ${FONT}`;
  c.fillText(typeLine, x + w / 2, nameY + Math.round(w*0.13), w - 12);
  // rules box (max 3 lines)
  const rulesY = nameY + Math.round(w*0.13) + Math.round(w*0.09) + 6;
  const rulesBottom = y + h - (card.type==='creature' ? 42 : 18);
  c.fillStyle = PALETTE.muted;
  c.font = `${Math.round(w * 0.085)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  wrapText(c, card.rules, x + 8, rulesY, w - 16, Math.round(w * 0.085) * 1.18, 3);
  // ATK/HP badges bottom corners (creatures) clear of text
  if (card.type === 'creature') {
    const atk = opts.atkOverride != null ? opts.atkOverride : card.atk;
    const hp = opts.hpOverride != null ? opts.hpOverride : card.hp;
    c.fillStyle = '#c0392b';
    c.beginPath();
    c.arc(x + 18, y + h - 18, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.font = `bold ${Math.round(w * 0.13)}px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(atk, x + 18, y + h - 18);
    c.fillStyle = '#27ae60';
    c.beginPath();
    c.arc(x + w - 18, y + h - 18, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(hp, x + w - 18, y + h - 18);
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
  const r = 16;
  const gap = 38;
  const startX = x - (maxEnergy * gap) / 2;
  c.fillStyle = PALETTE.text;
  c.font = `bold 14px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.fillText(`Energy ${energy}/${maxEnergy}`, startX, y - r - 8);
  for (let i = 0; i < maxEnergy; i++) {
    const cx = startX + i * gap + gap / 2;
    const filled = i < energy;
    c.fillStyle = filled ? PALETTE.gold : 'rgba(255,255,255,0.15)';
    c.beginPath();
    c.arc(cx, y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = PALETTE.gold;
    c.lineWidth = 2;
    c.stroke();
    if (filled) {
      c.fillStyle = 'rgba(255,255,255,0.4)';
      c.beginPath();
      c.arc(cx - 4, y - 4, 4, 0, Math.PI * 2);
      c.fill();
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