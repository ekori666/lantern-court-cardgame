export const RELICS = [
  { id: 'relic_energy', name: 'Lantern Core', desc: '+1 max energy', effect: { kind: 'energy' } },
  { id: 'relic_shield', name: 'Iron Ward', desc: 'Start with 4 shield', effect: { kind: 'shield', amount: 4 } },
  { id: 'relic_draw', name: 'Swift Quill', desc: 'Draw 1 extra on turn 1', effect: { kind: 'draw', n: 1 } },
  { id: 'relic_heal', name: 'Mending Charm', desc: 'Heal 4 HP at start', effect: { kind: 'heal', amount: 4 } },
  { id: 'relic_dmg', name: 'Ember Lens', desc: 'Spells deal +1 damage', effect: { kind: 'dmgAmp' } },
  { id: 'relic_poison', name: 'Thorn Vial', desc: 'Poison effects +1', effect: { kind: 'poisonAmp' } },
  { id: 'relic_cost', name: 'Tide Coin', desc: 'First card each turn -1 cost', effect: { kind: 'costDiscount' } },
  { id: 'relic_life', name: 'Leech Fang', desc: 'Your creatures gain Lifesteal', effect: { kind: 'lifesteal' } },
  { id: 'relic_splash', name: 'Splash Rune', desc: 'Your attacks splash 1', effect: { kind: 'splash' } },
  { id: 'relic_guard', name: 'Court Bastion', desc: 'Start with a 0/4 Guard', effect: { kind: 'guard' } },
];

if (RELICS.length < 9) throw new Error('RELICS must be at least 9');

export function relicById(id) { return RELICS.find(r => r.id === id); }
export function ownsRelic(state, id) { return (state.relics || []).includes(id); }
export function hasRelicEffect(state, kind) {
  return (state.relics || []).some(rid => {
    const r = relicById(rid);
    return r && r.effect && r.effect.kind === kind;
  });
}