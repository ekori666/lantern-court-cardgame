import { RARITY } from './config.js';

// Card shape:
// { id, name, suit, cost, type:'creature'|'spell', rarity,
//   atk, hp, keywords:['Guard','Swift','Venom','Ward'], effect, rules, art }
// effect: { kind, ... } for spells/creatures on play

export const CARDS = [
// ---- Lantern (gold) ----
{ id:'ln_novice', name:'Lantern Novice', suit:'lantern', cost:1, type:'creature', rarity:'common', atk:1, hp:2, keywords:['Ward'], effect:{kind:'ward'}, rules:'Ward: shield on play.', art:'moth' },
{ id:'ln_spark', name:'Spark Sprite', suit:'lantern', cost:1, type:'creature', rarity:'common', atk:1, hp:1, keywords:['Swift'], effect:{kind:'none'}, rules:'Swift attacks now.', art:'sprite' },
{ id:'ln_moth', name:'Glow Moth', suit:'lantern', cost:2, type:'creature', rarity:'common', atk:1, hp:3, keywords:[], effect:{kind:'draw', n:1}, rules:'Draw 1 on play.', art:'moth' },
{ id:'ln_guard', name:'Lantern Guard', suit:'lantern', cost:2, type:'creature', rarity:'common', atk:2, hp:2, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard first.', art:'tortoise' },
{ id:'ln_sunburst', name:'Sunburst', suit:'lantern', cost:2, type:'spell', rarity:'common', effect:{kind:'damage', amount:3, target:'any'}, rules:'Deal 3 damage to any.', art:'sunburst' },
{ id:'ln_heal', name:'Radiant Heal', suit:'lantern', cost:3, type:'spell', rarity:'rare', effect:{kind:'heal', amount:4, target:'self'}, rules:'Heal 4 HP to you.', art:'heal' },
{ id:'ln_crane', name:'Dawn Crane', suit:'lantern', cost:3, type:'creature', rarity:'rare', atk:3, hp:2, keywords:['Swift'], effect:{kind:'none'}, rules:'Swift attacks now.', art:'crane' },
{ id:'ln_shield', name:'Shield of Light', suit:'lantern', cost:3, type:'spell', rarity:'rare', effect:{kind:'shield', amount:5, target:'self'}, rules:'Gain 5 shield.', art:'shield' },
{ id:'ln_grand', name:'Grand Lantern', suit:'lantern', cost:5, type:'creature', rarity:'epic', atk:4, hp:5, keywords:['Guard','Ward'], effect:{kind:'ward', amount:3}, rules:'Guard gain 3 shield.', art:'lantern' },

// ---- Ember (red) ----
{ id:'em_imp', name:'Ember Imp', suit:'ember', cost:1, type:'creature', rarity:'common', atk:2, hp:1, keywords:['Venom'], effect:{kind:'none'}, rules:'Venom kills on damage.', art:'imp' },
{ id:'em_firebolt', name:'Firebolt', suit:'ember', cost:1, type:'spell', rarity:'common', effect:{kind:'damage', amount:2, target:'any'}, rules:'Deal 2 damage.', art:'firebolt' },
{ id:'em_hound', name:'Flame Hound', suit:'ember', cost:2, type:'creature', rarity:'common', atk:2, hp:2, keywords:['Swift'], effect:{kind:'none'}, rules:'Swift attacks now.', art:'hound' },
{ id:'em_cinder', name:'Cinder', suit:'ember', cost:2, type:'spell', rarity:'common', effect:{kind:'aoe', amount:1, target:'enemyCreatures'}, rules:'Deal 1 to all enemies.', art:'cinder' },
{ id:'em_archer', name:'Ash Archer', suit:'ember', cost:3, type:'creature', rarity:'rare', atk:2, hp:3, keywords:[], effect:{kind:'damage', amount:1, target:'any'}, rules:'Deal 1 on play.', art:'archer' },
{ id:'em_molten', name:'Molten Shield', suit:'ember', cost:3, type:'spell', rarity:'rare', effect:{kind:'buff', atk:2, hp:2, target:'creature'}, rules:'Give +2/+2.', art:'shield' },
{ id:'em_drake', name:'Blaze Drake', suit:'ember', cost:4, type:'creature', rarity:'rare', atk:4, hp:3, keywords:['Venom'], effect:{kind:'none'}, rules:'Venom kills on damage.', art:'drake' },
{ id:'em_inferno', name:'Inferno', suit:'ember', cost:5, type:'spell', rarity:'epic', effect:{kind:'damage', amount:5, target:'enemyHero'}, rules:'Deal 5 to rival.', art:'inferno' },
{ id:'em_phoenix', name:'Phoenix Ember', suit:'ember', cost:6, type:'creature', rarity:'epic', atk:5, hp:4, keywords:['Swift','Ward'], effect:{kind:'ward', amount:2}, rules:'Swift. Gain 2 shield.', art:'phoenix' },

// ---- Tide (teal) ----
{ id:'td_sprite', name:'Tide Sprite', suit:'tide', cost:1, type:'creature', rarity:'common', atk:1, hp:1, keywords:[], effect:{kind:'draw', n:1}, rules:'Draw 1 on play.', art:'sprite' },
{ id:'td_ripple', name:'Ripple', suit:'tide', cost:1, type:'spell', rarity:'common', effect:{kind:'draw', n:2, target:'self'}, rules:'Draw 2 cards.', art:'ripple' },
{ id:'td_koi', name:'Koi Guardian', suit:'tide', cost:2, type:'creature', rarity:'common', atk:1, hp:4, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard first.', art:'koi' },
{ id:'td_wave', name:'Wave', suit:'tide', cost:2, type:'spell', rarity:'common', effect:{kind:'damageHeal', damage:2, heal:2, target:'any'}, rules:'Deal 2; heal 2.', art:'wave' },
{ id:'td_tortoise', name:'Pearl Tortoise', suit:'tide', cost:3, type:'creature', rarity:'rare', atk:2, hp:4, keywords:['Ward'], effect:{kind:'ward', amount:2}, rules:'Ward shield (hero).', art:'tortoise' },
{ id:'td_surge', name:'Tidal Surge', suit:'tide', cost:3, type:'spell', rarity:'rare', effect:{kind:'aoe', amount:3, target:'enemyCreatures'}, rules:'Deal 3 to all enemies.', art:'surge' },
{ id:'td_eel', name:'Storm Eel', suit:'tide', cost:4, type:'creature', rarity:'rare', atk:3, hp:3, keywords:['Swift','Venom'], effect:{kind:'none'}, rules:'Swift, Venom.', art:'eel' },
{ id:'td_rain', name:'Mending Rain', suit:'tide', cost:4, type:'spell', rarity:'epic', effect:{kind:'heal', amount:5, target:'self'}, rules:'Heal 5 HP.', art:'rain' },
{ id:'td_levi', name:'Leviathan', suit:'tide', cost:7, type:'creature', rarity:'epic', atk:6, hp:6, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard.', art:'leviathan' },

// ---- Thorn (green) ----
{ id:'th_sprout', name:'Bramble Sprout', suit:'thorn', cost:1, type:'creature', rarity:'common', atk:1, hp:2, keywords:[], effect:{kind:'poison', amount:1, target:'enemyHero'}, rules:'Poison rival 1.', art:'sprout' },
{ id:'th_whip', name:'Thorn Whip', suit:'thorn', cost:1, type:'spell', rarity:'common', effect:{kind:'damagePoison', damage:1, poison:2, target:'any'}, rules:'Deal 1; poison 2.', art:'whip' },
{ id:'th_viper', name:'Viper', suit:'thorn', cost:2, type:'creature', rarity:'common', atk:2, hp:1, keywords:['Swift','Venom'], effect:{kind:'none'}, rules:'Swift, Venom.', art:'viper' },
{ id:'th_wall', name:'Bramble Wall', suit:'thorn', cost:2, type:'creature', rarity:'common', atk:0, hp:4, keywords:['Guard'], effect:{kind:'none'}, rules:'Guard.', art:'wall' },
{ id:'th_overgrowth', name:'Overgrowth', suit:'thorn', cost:3, type:'spell', rarity:'rare', effect:{kind:'buff', atk:1, hp:2, target:'creature'}, rules:'Give +1/+2.', art:'vines' },
{ id:'th_stag', name:'Thorn Stag', suit:'thorn', cost:3, type:'creature', rarity:'rare', atk:3, hp:3, keywords:[], effect:{kind:'shield', amount:2, target:'self'}, rules:'Gain 2 shield.', art:'stag' },
{ id:'th_bloom', name:'Toxic Bloom', suit:'thorn', cost:4, type:'spell', rarity:'rare', effect:{kind:'poisonAll', amount:2, target:'enemyCreatures'}, rules:'Poison all 2.', art:'bloom' },
{ id:'th_treant', name:'Elder Treant', suit:'thorn', cost:5, type:'creature', rarity:'epic', atk:4, hp:5, keywords:['Ward'], effect:{kind:'ward', amount:4}, rules:'Ward gain 4 shield.', art:'treant' },
{ id:'th_wrath', name:'Nature\'s Wrath', suit:'thorn', cost:6, type:'spell', rarity:'epic', effect:{kind:'damageAll', damage:4, target:'enemy'}, rules:'Deal 4 to all enemies.', art:'wrath' },

// ---- v3 additions (12 cards) ----
// Lantern
{ id:'ln_warden', name:'Lantern Warden', suit:'lantern', cost:2, type:'creature', rarity:'common', atk:2, hp:3, keywords:['Guard','Lifesteal'], effect:{kind:'none'}, rules:'Guard. Lifesteal heals.', art:'warden' },
{ id:'ln_echo', name:'Echo Spark', suit:'lantern', cost:2, type:'creature', rarity:'rare', atk:1, hp:2, keywords:['Echo'], effect:{kind:'draw', n:1}, rules:'Echo draws 1.', art:'sprite' },
{ id:'ln_splash', name:'Splash Light', suit:'lantern', cost:3, type:'creature', rarity:'rare', atk:2, hp:2, keywords:['Splash'], effect:{kind:'none'}, rules:'Splash hits all.', art:'crane' },
// Ember
{ id:'em_berserker', name:'Ember Berserker', suit:'ember', cost:3, type:'creature', rarity:'rare', atk:3, hp:2, keywords:['Lifesteal'], effect:{kind:'none'}, rules:'Lifesteal heals.', art:'berserker' },
{ id:'em_splash', name:'Splash Flame', suit:'ember', cost:2, type:'creature', rarity:'common', atk:1, hp:2, keywords:['Splash'], effect:{kind:'none'}, rules:'Splash hits all.', art:'imp' },
{ id:'em_echo', name:'Echo Bolt', suit:'ember', cost:4, type:'spell', rarity:'epic', effect:{kind:'damage', amount:4, target:'any'}, rules:'Deal 4; echo.', art:'firebolt' },
// Tide
{ id:'td_mender', name:'Tide Mender', suit:'tide', cost:2, type:'creature', rarity:'rare', atk:1, hp:3, keywords:['Lifesteal'], effect:{kind:'heal', amount:2, target:'self'}, rules:'Heal 2 on play.', art:'koi' },
{ id:'td_splash', name:'Splash Wave', suit:'tide', cost:3, type:'creature', rarity:'rare', atk:2, hp:3, keywords:['Splash'], effect:{kind:'none'}, rules:'Splash hits all.', art:'eel' },
{ id:'td_echo', name:'Echo Ripple', suit:'tide', cost:3, type:'spell', rarity:'rare', effect:{kind:'draw', n:3, target:'self'}, rules:'Draw 3; echo.', art:'wave' },
// Thorn
{ id:'th_leech', name:'Thorn Leech', suit:'thorn', cost:2, type:'creature', rarity:'common', atk:2, hp:2, keywords:['Lifesteal'], effect:{kind:'poison', amount:1, target:'enemyHero'}, rules:'Poison rival 1.', art:'viper' },
{ id:'th_splash', name:'Splash Thorn', suit:'thorn', cost:3, type:'creature', rarity:'rare', atk:2, hp:3, keywords:['Splash'], effect:{kind:'none'}, rules:'Splash hits all.', art:'stag' },
{ id:'th_echo', name:'Echo Bloom', suit:'thorn', cost:4, type:'spell', rarity:'epic', effect:{kind:'poisonAll', amount:3, target:'enemyCreatures'}, rules:'Poison all 3.', art:'bloom' },
];


export function cardById(id) { return CARDS.find(c => c.id === id); }
export function cardsBySuit(suit) { return CARDS.filter(c => c.id.split('_')[0] === suit || c.suit === suit); }

// assert counts
if (CARDS.length !== 48) throw new Error('CARDS must be 48, got ' + CARDS.length);
const suits = new Set(CARDS.map(c=>c.suit));
if (suits.size !== 4) throw new Error('suits must be 4');
console.log('Lantern Court: 48 cards, 4 suits loaded');