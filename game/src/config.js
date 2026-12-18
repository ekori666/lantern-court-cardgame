export const FIELD = { width: 1280, height: 800 };
export const STEP = 1 / 60;

export const SUITS = {
  lantern: { name: 'Lantern', color: '#f2c94c', icon: 'lantern' },
  ember: { name: 'Ember', color: '#e5534b', icon: 'ember' },
  tide: { name: 'Tide', color: '#3ec6c9', icon: 'tide' },
  thorn: { name: 'Thorn', color: '#6fcf6f', icon: 'thorn' },
};

export const RARITY = {
  common: { name: 'Common', color: '#b7bdc9' },
  rare: { name: 'Rare', color: '#5aa9ff' },
  epic: { name: 'Epic', color: '#c07aff' },
};

export const CARD_W = 150;
export const CARD_H = 210;
export const SMALL_CARD_W = 90;
export const SMALL_CARD_H = 126;

export const MAX_HAND = 8;
export const MAX_BOARD = 4;
export const START_HAND = 5;
export const BASE_HP = 30;

export const RIVAL_HP = [26, 30, 34, 38, 44];

export const START_ENERGY = 3;
export const MAX_ENERGY = 8;

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export const STORAGE_KEY = 'lantern-court.progress.v1';
export const MUTE_KEY = 'lantern-court.mute.v1';

export const PALETTE = {
  skyTop: '#1a1230',
  skyBot: '#f0a05a',
  roof: '#2a1f3d',
  table: '#3a2a1f',
  felt: '#2d4a3a',
  text: '#f5efe6',
  muted: '#c9bfae',
  panel: 'rgba(20,14,30,0.86)',
  gold: '#f2c94c',
};