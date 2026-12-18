import { RARITY } from './config.js';

// Card shape:
// { id, name, suit, cost, type:'creature'|'spell', rarity,
//   atk, hp, keywords:['Guard','Swift','Venom','Ward'], effect, rules, art }
// effect: { kind, ... } for spells/creatures on play

export const CARDS = [
// ---- Lantern (gold) ----
{ id:'ln_novice', name:'Lantern Novice', suit:'lantern', cost:1, type:'creature', rarity:'common', atk:1, hp:2, keywords:['Ward'], effect:{kind:'ward'}, rules:'Ward: shield on play.', art:'sprite' },
{ id:'ln_spark', name:'Spark Sprite', suit:'lantern', cost:1, type:'creature', rarity:'common', atk:1, hp:1, keywords:['Swift'], effect:{kind:'none'}, rules:'Swift: attacks immediately.', art:'sprite' },
{ id:'ln_moth', name:'Glow Moth', suit:'lantern', cost:2, type:'creature', rarity:'common', atk:1, hp:3, keywords:[], effect:{kind:'draw', n:1}, rules:'On play: draw 1 card.', art:'moth' },
{ id:'ln_guard', name:'Lantern Guard', suit:'lantern', cost:2, type:'creature', rarity:'common', atk:2, hp:2, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard: must be attacked first.', art:'tortoise' },
{ id:'ln_sunburst', name:'Sunburst', suit:'lantern', cost:2, type:'spell', rarity:'common', effect:{kind:'damage', amount:3, target:'any'}, rules:'Deal 3 damage to a creature or rival.', art:'burst' },
{ id:'ln_heal', name:'Radiant Heal', suit:'lantern', cost:3, type:'spell', rarity:'rare', effect:{kind:'heal', amount:4, target:'self'}, rules:'Heal 4 HP to your hero.', art:'burst' },
{ id:'ln_crane', name:'Dawn Crane', suit:'lantern', cost:3, type:'creature', rarity:'rare', atk:3, hp:2, keywords:['Swift'], effect:{kind:'none'}, rules:'Swift: attacks immediately.', art:'crane' },
{ id:'ln_shield', name:'Shield of Light', suit:'lantern', cost:3, type:'spell', rarity:'rare', effect:{kind:'shield', amount:5, target:'self'}, rules:'Give your hero 5 shield.', art:'shield' },
{ id:'ln_grand', name:'Grand Lantern', suit:'lantern', cost:5, type:'creature', rarity:'epic', atk:4, hp:5, keywords:['Guard','Ward'], effect:{kind:'ward', amount:3}, rules:'Guard. On play: gain 3 shield.', art:'lantern' },

// ---- Ember (red) ----
{ id:'em_imp', name:'Ember Imp', suit:'ember', cost:1, type:'creature', rarity:'common', atk:2, hp:1, keywords:['Venom'], effect:{kind:'none'}, rules:'Venom: kills any creature it damages.', art:'imp' },
{ id:'em_firebolt', name:'Firebolt', suit:'ember', cost:1, type:'spell', rarity:'common', effect:{kind:'damage', amount:2, target:'any'}, rules:'Deal 2 damage.', art:'burst' },
{ id:'em_hound', name:'Flame Hound', suit:'ember', cost:2, type:'creature', rarity:'common', atk:2, hp:2, keywords:['Swift'], effect:{kind:'none'}, rules:'Swift: attacks immediately.', art:'hound' },
{ id:'em_cinder', name:'Cinder', suit:'ember', cost:2, type:'spell', rarity:'common', effect:{kind:'aoe', amount:1, target:'enemyCreatures'}, rules:'Deal 1 damage to all enemy creatures.', art:'burst' },
{ id:'em_archer', name:'Ash Archer', suit:'ember', cost:3, type:'creature', rarity:'rare', atk:2, hp:3, keywords:[], effect:{kind:'damage', amount:1, target:'any'}, rules:'On play: deal 1 damage.', art:'archer' },
{ id:'em_molten', name:'Molten Shield', suit:'ember', cost:3, type:'spell', rarity:'rare', effect:{kind:'buff', atk:2, hp:2, target:'creature'}, rules:'Give a creature +2/+2.', art:'shield' },
{ id:'em_drake', name:'Blaze Drake', suit:'ember', cost:4, type:'creature', rarity:'rare', atk:4, hp:3, keywords:['Venom'], effect:{kind:'none'}, rules:'Venom: kills any creature it damages.', art:'drake' },
{ id:'em_inferno', name:'Inferno', suit:'ember', cost:5, type:'spell', rarity:'epic', effect:{kind:'damage', amount:5, target:'enemyHero'}, rules:'Deal 5 damage to rival hero.', art:'burst' },
{ id:'em_phoenix', name:'Phoenix Ember', suit:'ember', cost:6, type:'creature', rarity:'epic', atk:5, hp:4, keywords:['Swift','Ward'], effect:{kind:'ward', amount:2}, rules:'Swift. On play: gain 2 shield (hero).', art:'phoenix' },

// ---- Tide (teal) ----
{ id:'td_sprite', name:'Tide Sprite', suit:'tide', cost:1, type:'creature', rarity:'common', atk:1, hp:1, keywords:[], effect:{kind:'draw', n:1}, rules:'On play: draw 1 card.', art:'sprite' },
{ id:'td_ripple', name:'Ripple', suit:'tide', cost:1, type:'spell', rarity:'common', effect:{kind:'draw', n:2, target:'self'}, rules:'Draw 2 cards.', art:'wave' },
{ id:'td_koi', name:'Koi Guardian', suit:'tide', cost:2, type:'creature', rarity:'common', atk:1, hp:4, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard: must be attacked first.', art:'koi' },
{ id:'td_wave', name:'Wave', suit:'tide', cost:2, type:'spell', rarity:'common', effect:{kind:'damageHeal', damage:2, heal:2, target:'any'}, rules:'Deal 2 damage; heal 2 HP.', art:'wave' },
{ id:'td_tortoise', name:'Pearl Tortoise', suit:'tide', cost:3, type:'creature', rarity:'rare', atk:2, hp:4, keywords:['Ward'], effect:{kind:'ward', amount:2}, rules:'Ward: shield on play (hero).', art:'tortoise' },
{ id:'td_surge', name:'Tidal Surge', suit:'tide', cost:3, type:'spell', rarity:'rare', effect:{kind:'aoe', amount:3, target:'enemyCreatures'}, rules:'Deal 3 damage to all enemy creatures.', art:'wave' },
{ id:'td_eel', name:'Storm Eel', suit:'tide', cost:4, type:'creature', rarity:'rare', atk:3, hp:3, keywords:['Swift','Venom'], effect:{kind:'none'}, rules:'Swift, Venom.', art:'eel' },
{ id:'td_rain', name:'Mending Rain', suit:'tide', cost:4, type:'spell', rarity:'epic', effect:{kind:'heal', amount:5, target:'self'}, rules:'Heal 5 HP to your hero.', art:'wave' },
{ id:'td_levi', name:'Leviathan', suit:'tide', cost:7, type:'creature', rarity:'epic', atk:6, hp:6, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard.', art:'leviathan' },

// ---- Thorn (green) ----
{ id:'th_sprout', name:'Bramble Sprout', suit:'thorn', cost:1, type:'creature', rarity:'common', atk:1, hp:2, keywords:[], effect:{kind:'poison', amount:1, target:'enemyHero'}, rules:'On play: poison rival 1.', art:'sprout' },
{ id:'th_whip', name:'Thorn Whip', suit:'thorn', cost:1, type:'spell', rarity:'common', effect:{kind:'damagePoison', damage:1, poison:2, target:'any'}, rules:'Deal 1 damage; poison 2.', art:'thorn' },
{ id:'th_viper', name:'Viper', suit:'thorn', cost:2, type:'creature', rarity:'common', atk:2, hp:1, keywords:['Swift','Venom'], effect:{kind:'none'}, rules:'Swift, Venom.', art:'viper' },
{ id:'th_wall', name:'Bramble Wall', suit:'thorn', cost:2, type:'creature', rarity:'common', atk:0, hp:4, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard.', art:'wall' },
{ id:'th_overgrowth', name:'Overgrowth', suit:'thorn', cost:3, type:'spell', rarity:'rare', effect:{kind:'buff', atk:1, hp:2, target:'creature'}, rules:'Give a creature +1/+2.', art:'sprout' },
{ id:'th_stag', name:'Thorn Stag', suit:'thorn', cost:3, type:'creature', rarity:'rare', atk:3, hp:3, keywords:[], effect:{kind:'shield', amount:2, target:'self'}, rules:'On play: gain 2 shield.', art:'stag' },
{ id:'th_bloom', name:'Toxic Bloom', suit:'thorn', cost:4, type:'spell', rarity:'rare', effect:{kind:'poisonAll', amount:2, target:'enemyCreatures'}, rules:'Poison all enemy creatures for 2.', art:'bloom' },
{ id:'th_treant', name:'Elder Treant', suit:'thorn', cost:5, type:'creature', rarity:'epic', atk:4, hp:5, keywords:['Ward'], effect:{kind:'ward', amount:4}, rules:'Ward: gain 4 shield on play.', art:'treant' },
{ id:'th_wrath', name:'Nature\'s Wrath', suit:'thorn', cost:6, type:'spell', rarity:'epic', effect:{kind:'damageAll', damage:4, target:'enemy'}, rules:'Deal 4 damage to rival and all their creatures.', art:'bloom' },
];

export function cardById(id) { return CARDS.find(c => c.id === id); }
export function cardsBySuit(suit) { return CARDS.filter(c => c.id.split('_')[0] === suit || c.suit === suit); }

// assert counts
if (CARDS.length !== 36) throw new Error('CARDS must be 36, got ' + CARDS.length);
const suits = new Set(CARDS.map(c=>c.suit));
if (suits.size !== 4) throw new Error('suits must be 4');
console.log('Lantern Court: 36 cards, 4 suits loaded');