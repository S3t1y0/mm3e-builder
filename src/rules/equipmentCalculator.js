// src/rules/equipmentCalculator.js
// Mutants & Masterminds 3rd Edition (Deluxe Hero's Handbook - Chapter 7: Gadgets & Gear)
// Mathematical Calculation Engine for Custom Equipment

import { VEHICLE_SIZES, VEHICLE_FEATURES, HQ_FEATURES, WEAPON_TRAITS } from './resources.js';
import { getCombatSkillBonus } from './skills.js';
import {
  SPEED_RANK_TABLE,
  SPEED_RANK_LIST,
  formatSpeedRank,
  getSpeedMph
} from './powerRuleDescriptions.js';

export { SPEED_RANK_TABLE, SPEED_RANK_LIST, formatSpeedRank, getSpeedMph };

export const HQ_SIZES = [
  { size: 'Miniscule', epCost: -4, toughBase: 6, desc: 'Single small room, closet, or alcove' },
  { size: 'Fine', epCost: -3, toughBase: 6, desc: 'Loft, studio space' },
  { size: 'Diminutive', epCost: -2, toughBase: 6, desc: 'Small apartment (1 BR)' },
  { size: 'Tiny', epCost: -1, toughBase: 6, desc: 'Townhouse, cottage, small safehouse' },
  { size: 'Small', epCost: 0, toughBase: 6, desc: 'House, small clinic, brownstone' },
  { size: 'Medium', epCost: 1, toughBase: 6, desc: 'Warehouse, large house, loft complex' },
  { size: 'Large', epCost: 2, toughBase: 6, desc: 'Mansion, industrial warehouse, city hall wing' },
  { size: 'Huge', epCost: 3, toughBase: 6, desc: 'Castle, sprawling compound, bunker' },
  { size: 'Gargantuan', epCost: 4, toughBase: 6, desc: 'Skyscraper, subterranean complex, mountain redoubt' },
  { size: 'Colossal', epCost: 5, toughBase: 6, desc: 'City block, private estate, orbital station' },
  { size: 'Awesome', epCost: 6, toughBase: 6, desc: 'Small town, sprawling installation, planetary redoubt' }
];

export const VEHICLE_FEATURE_COSTS = {
  'Mounted Weapon (Power)': 10,
  'Smokescreen (Power)': 12,
  'Cloaking (Concealment Power)': 4,
  'Armor Plating (Impervious Power)': 0,
  // Legacy keys preserved for existing saves
  'Mounted Heavy Weapon': 10,
  'Smokescreen Dispenser': 12,
  'Stealth Radar / ECM': 4,
  'Armor Plating (Impervious)': 0
};

export function getVehicleFeatureCost(featureName, imperviousRank = 0) {
  if (featureName === 'Armor Plating (Impervious Power)' || featureName === 'Armor Plating (Impervious)') {
    return (Number(imperviousRank) || 0) > 0 ? 0 : 1;
  }
  return VEHICLE_FEATURE_COSTS[featureName] ?? 1;
}

export const ARMOR_EXTRAS = [
  { id: 'Subtle', label: 'Subtle (Concealed)', cost: 1, desc: 'Concealable under civilian clothes (e.g. Undercover Vest).' },
  { id: 'ImmunityCold', label: 'Immunity: Extreme Cold', cost: 1, desc: 'Protects from Arctic conditions and environmental frostbite.' },
  { id: 'ImmunityHeat', label: 'Immunity: Extreme Heat', cost: 1, desc: 'Protects from desert heat and environmental fire hazards.' },
  { id: 'ImmunityRad', label: 'Immunity: Radiation', cost: 1, desc: 'Lead-lined shielding against ambient radioactive zones.' },
  { id: 'ImmunityGas', label: 'Rebreather (20 Rds Air Supply)', cost: 1, desc: 'Filtered air supply providing Limited immunity to suffocation/gas for 20 rounds (full Suffocation is 2 EP).' },
  { id: 'SecondChance', label: 'Second Chance (Hazard Reroll)', cost: 1, desc: 'Reroll a failed Toughness check against a specific environmental hazard.' }
];

export const GADGET_PACKS = [
  { id: 'tool_basic', name: 'Basic Tool Kit', cost: 1, category: 'Tools', desc: 'Standard tools for Technology or mechanical maintenance.' },
  { id: 'multi_tool', name: 'Multi-tool', cost: 1, category: 'Tools', desc: 'Compact utility tool that avoids the -2 circumstance penalty for lacking tools on Technology checks.' },
  { id: 'commlink', name: 'Commlink', cost: 1, category: 'Communications', desc: 'Miniaturized audio transceiver for team radio communications.' },
  { id: 'smartphone', name: 'Smartphone / Secure PDA', cost: 2, category: 'Communications', desc: 'Pocket computer with GPS, camera, audio recorder, and encrypted uplink.' },
  { id: 'satellite_link', name: 'Satellite Uplink', cost: 3, category: 'Communications', desc: 'Global high-bandwidth secure orbital relay transceiver.' },
  { id: 'night_vision', name: 'Night Vision Goggles', cost: 1, category: 'Sensors', desc: 'Optics granting Darkvision (-2 circumstance penalty to Perception).' },
  { id: 'binoculars', name: 'Binoculars (Extended Vision)', cost: 1, category: 'Sensors', desc: 'Magnifying optics reducing distance penalties (Extended Vision 1).' },
  { id: 'audio_recorder', name: 'Audio Recorder / Wiretap', cost: 1, category: 'Sensors', desc: 'Miniature listening bug and voice recorder.' },
  { id: 'gas_mask', name: 'Gas Mask / Rebreather', cost: 1, category: 'Survival', desc: 'Filters airborne contaminants and provides clean breathing air.' },
  { id: 'restraints', name: 'Handcuffs / Heavy Restraints', cost: 1, category: 'Tactical', desc: 'Toughness 9 steel handcuffs (Sleight of Hand / Escape DC 20).' },
  { id: 'grapple_gun', name: 'Grappling Hook Gun', cost: 2, category: 'Tactical', desc: 'Pneumatic line-launcher granting Movement 1 (Swinging).' },
  { id: 'first_aid', name: 'First Aid Emergency Kit', cost: 1, category: 'Medical', desc: 'Sterile trauma bandages, coagulant, and suture kit for Treatment checks.' }
];

// =========================================================================
// Pure Mathematical Calculation Functions
// =========================================================================

/**
 * Calculate Weapon EP Cost
 * - Melee: Damage * 1 EP (STR-based adds 0 cost)
 * - Ranged: Damage * 2 EP
 * - Crit rank: +1 EP per rank (19-20 = +1, 18-20 = +2)
 * - Multiattack: +1 EP per damage rank
 * - Burst Area: +1 EP per damage rank
 * - Penetrating: +1 EP per rank
 * - Reach: +1 EP per rank (5 ft/rank)
 * - Subtle: +1 EP
 * - Thrown: +0 EP (throwing a melee weapon once until retrieved adds no cost)
 * - Laser Sight / Accurate: +1 EP per rank (+2 to hit per rank)
 */
export function calculateWeaponCost(config) {
  const isRanged = config.rangeType === 'Ranged';
  const dmg = Math.max(1, Number(config.damageRank) || 1);
  
  // Base Damage Cost
  let baseCost = isRanged ? (dmg * 2) : (dmg * 1);
  
  // Critical Threat (Default 20 = 0 EP, 19-20 = +1, 18-20 = +2, 17-20 = +3, 16-20 = +4)
  const critCost = Math.max(0, Math.min(4, Number(config.critBonus) || 0));

  // Variable Traits based on damage (Partial Modifiers support)
  let traitsCost = 0;
  let multiRanks = 0;
  if (config.multiattack) {
    multiRanks = Math.min(dmg, Math.max(1, Number(config.multiattackRanks) || dmg));
    traitsCost += multiRanks;
  }

  let areaRanks = 0;
  if (config.burstArea) {
    areaRanks = Math.min(dmg, Math.max(1, Number(config.burstAreaRanks) || dmg));
    traitsCost += areaRanks;
  }

  // Fixed or Rank Traits
  let penRanks = 0;
  if (config.penetratingRank) {
    penRanks = Math.min(dmg, Math.max(1, Number(config.penetratingRank) || 1));
    traitsCost += penRanks;
  }

  let reachRanks = 0;
  if (config.reachRank) {
    reachRanks = Math.max(1, Number(config.reachRank) || 1);
    traitsCost += reachRanks;
  }

  if (config.subtle) traitsCost += 1;
  if (config.laserSight) traitsCost += (Number(config.laserSightRanks) || 1);

  let rangeRanks = 0;
  if (config.improvedRange || config.improvedRangeRanks > 0) {
    rangeRanks = Math.max(1, Number(config.improvedRangeRanks) || 1);
    traitsCost += rangeRanks;
  }

  let ricoRanks = 0;
  if (config.ricochet || config.ricochetRanks > 0) {
    ricoRanks = Math.max(1, Number(config.ricochetRanks) || 1);
    traitsCost += ricoRanks;
  }

  let homeRanks = 0;
  if (config.homing || config.homingRanks > 0) {
    homeRanks = Math.max(1, Number(config.homingRanks) || 1);
    traitsCost += homeRanks;
  }

  const total = Math.max(1, baseCost + critCost + traitsCost);

  return {
    total,
    baseCost,
    critCost,
    traitsCost,
    breakdown: [
      { label: `Base Damage (${dmg} Rk ${isRanged ? 'x 2 EP' : 'x 1 EP'})`, cost: baseCost },
      ...(critCost > 0 ? [{ label: `Improved Critical ${critCost} (${20 - critCost}-20)`, cost: critCost }] : []),
      ...(config.multiattack ? [{ label: multiRanks === dmg ? `Multiattack (+${multiRanks} EP)` : `Multiattack (${multiRanks} of ${dmg} Ranks)`, cost: multiRanks }] : []),
      ...(config.burstArea ? [{ label: areaRanks === dmg ? `Burst Area (30 ft)` : `Burst Area (${areaRanks} of ${dmg} Ranks)`, cost: areaRanks }] : []),
      ...(penRanks > 0 ? [{ label: `Penetrating ${penRanks}`, cost: penRanks }] : []),
      ...(reachRanks > 0 ? [{ label: `Reach ${reachRanks} (${reachRanks * 5} ft)`, cost: reachRanks }] : []),
      ...(config.subtle ? [{ label: isRanged ? 'Silencer / Suppressor' : 'Subtle / Concealable', cost: 1 }] : []),
      ...(config.thrown ? [{ label: 'Thrown Weapon (0 EP)', cost: 0 }] : []),
      ...(config.laserSight ? [{ label: `Laser Sight / Accurate (+${(Number(config.laserSightRanks) || 1) * 2} to hit)`, cost: Number(config.laserSightRanks) || 1 }] : []),
      ...(rangeRanks > 0 ? [{ label: `Extended Range ${rangeRanks}`, cost: rangeRanks }] : []),
      ...(ricoRanks > 0 ? [{ label: `Ricochet ${ricoRanks}`, cost: ricoRanks }] : []),
      ...(homeRanks > 0 ? [{ label: `Homing ${homeRanks}`, cost: homeRanks }] : [])
    ]
  };
}

/**
 * Calculate Armor EP Cost
 * - Protection: 1 EP per +1 Toughness rank
 * - Impervious: 1 EP per rank
 * - Shield (Active Defense): 2 EP per rank (+1 Dodge & +1 Parry)
 * - Extras (Subtle, Immunities, Second Chance): 1 EP each
 */
export function calculateArmorCost(config) {
  const prot = Math.max(0, Number(config.protectionRank) || 0);
  const imperv = Math.max(0, Number(config.imperviousRank) || 0);
  const shield = Math.max(0, Number(config.shieldRank) || 0);
  const shieldCost = shield * 2;

  let extrasCost = 0;
  if (config.subtle) extrasCost += 1;
  if (config.secondChance) extrasCost += 1;
  const immunities = Array.isArray(config.immunities) ? config.immunities : [];
  extrasCost += immunities.length;

  const total = Math.max(1, prot + imperv + shieldCost + extrasCost);

  return {
    total,
    protCost: prot,
    impervCost: imperv,
    shieldCost,
    extrasCost,
    breakdown: [
      ...(prot > 0 ? [{ label: `Protection (+${prot} Toughness)`, cost: prot }] : []),
      ...(imperv > 0 ? [{ label: `Impervious Toughness ${imperv}`, cost: imperv }] : []),
      ...(shield > 0 ? [{ label: `Active Defense Shield (+${shield} Dodge & Parry)`, cost: shieldCost }] : []),
      ...(config.subtle ? [{ label: 'Subtle (Concealed)', cost: 1 }] : []),
      ...immunities.map(im => ({ label: `Immunity: ${im}`, cost: 1 })),
      ...(config.secondChance ? [{ label: 'Second Chance (Hazard Reroll)', cost: 1 }] : [])
    ]
  };
}

/**
 * Calculate Vehicle EP Cost
 * - Size: Base Size EP from VEHICLE_SIZES (Medium 0 EP, +1 EP per category)
 * - Extra STR: +1 EP per STR above base
 * - Speed: Ground/Swimming 1 EP/rank; Flight/Space 2 EP/rank
 * - Extra Toughness: +1 EP per Toughness above base
 * - Impervious: 1 EP per rank
 * - Extra Defense: +1 EP per Defense above base
 * - Features: mapped via getVehicleFeatureCost (1 EP standard; Smokescreen 12, Stealth/ECM 4, Heavy Weapon 10)
 */
export function calculateVehicleCost(config) {
  const sizeObj = VEHICLE_SIZES.find(s => s.size === config.size) || VEHICLE_SIZES.find(s => s.size === 'Medium') || VEHICLE_SIZES[0];
  const sizeCost = sizeObj.epCost;

  const currentStr = Number(config.str ?? sizeObj.strBase);
  const extraStr = Math.max(0, currentStr - sizeObj.strBase);

  const speedRank = Math.max(0, Number(config.speedRank) || 0);
  const isFlightMode = config.speedType === 'Flight' || config.speedType === 'Space';
  const speedCost = isFlightMode ? (speedRank * 2) : speedRank;

  const currentTough = Number(config.toughness ?? sizeObj.toughBase);
  const extraTough = Math.max(0, currentTough - sizeObj.toughBase);

  const impervious = Math.max(0, Number(config.impervious) || 0);

  const currentDef = Number(config.defense ?? sizeObj.defMod);
  const extraDef = Math.max(0, currentDef - sizeObj.defMod);

  const features = Array.isArray(config.features) ? config.features : [];
  const featuresCost = features.reduce((sum, f) => sum + getVehicleFeatureCost(f, impervious), 0);

  const total = Math.max(1, sizeCost + extraStr + speedCost + extraTough + impervious + extraDef + featuresCost);

  return {
    total,
    sizeCost,
    extraStr,
    speedRank,
    speedCost,
    extraTough,
    impervious,
    extraDef,
    featuresCost,
    breakdown: [
      { label: `Size (${sizeObj.size})`, cost: sizeCost },
      ...(extraStr > 0 ? [{ label: `Enhanced Strength (+${extraStr} STR)`, cost: extraStr }] : []),
      ...(speedRank > 0 ? [{ label: `Movement Speed (${config.speedType || 'Ground'} Rank ${speedRank}${isFlightMode ? ' × 2 EP' : ''})`, cost: speedCost }] : []),
      ...(extraTough > 0 ? [{ label: `Reinforced Toughness (+${extraTough} Tough)`, cost: extraTough }] : []),
      ...(impervious > 0 ? [{ label: `Impervious Armor Plating (${impervious} Rk)`, cost: impervious }] : []),
      ...(extraDef > 0 ? [{ label: `Defense (+${extraDef} Def)`, cost: extraDef }] : []),
      ...features.map(f => ({ label: `Feature: ${f}`, cost: getVehicleFeatureCost(f, impervious) }))
    ]
  };
}

/**
 * Calculate Headquarters (HQ) EP Cost (Installations.md)
 * - Size: Base Size EP from HQ_SIZES
 * - Extra Toughness: All sizes start at Toughness 6; +1 EP per +2 Toughness above 6
 * - Features / Amenities: 1 EP each
 */
export function calculateHQCost(config) {
  const sizeObj = HQ_SIZES.find(s => s.size === config.size) || HQ_SIZES.find(s => s.size === 'Medium') || HQ_SIZES[0]; // default Medium
  const sizeCost = sizeObj.epCost;

  const currentTough = Number(config.toughness ?? sizeObj.toughBase);
  const extraToughRanks = Math.max(0, currentTough - sizeObj.toughBase);
  const extraTough = Math.ceil(extraToughRanks / 2);

  const features = Array.isArray(config.features) ? config.features : [];
  const featuresCost = features.length;

  const total = Math.max(1, sizeCost + extraTough + featuresCost);

  return {
    total,
    sizeCost,
    extraTough,
    extraToughRanks,
    featuresCost,
    breakdown: [
      { label: `HQ Size (${sizeObj.size})`, cost: sizeCost },
      ...(extraTough > 0 ? [{ label: `Reinforced Structure (+${extraToughRanks} Toughness)`, cost: extraTough }] : []),
      ...features.map(f => ({ label: `Feature: ${f}`, cost: 1 }))
    ]
  };
}

/**
 * Calculate Gadget EP Cost
 */
export function calculateGadgetCost(config) {
  if (config.presetPackId) {
    const packId = config.presetPackId === 'tool_master' ? 'multi_tool' : config.presetPackId;
    const pack = GADGET_PACKS.find(p => p.id === packId);
    if (pack) {
      return {
        total: pack.cost,
        breakdown: [{ label: pack.name, cost: pack.cost }]
      };
    }
  }
  const customCost = Math.max(1, Number(config.customCost) || 1);
  return {
    total: customCost,
    breakdown: [{ label: 'Custom Equipment', cost: customCost }]
  };
}

/**
 * Unified Equipment Cost Calculation Dispatcher
 */
export function calculateTotalEquipmentCost(category, config) {
  if (category === 'Weapons') return calculateWeaponCost(config);
  if (category === 'Armor') return calculateArmorCost(config);
  if (category === 'Vehicle') return calculateVehicleCost(config);
  if (category === 'Headquarters') return calculateHQCost(config);
  return calculateGadgetCost(config);
}

/**
 * Auto-generate M&M 3e Publication-Quality Rules Description
 */
export function generateEquipmentDescription(category, config) {
  if (category === 'Weapons') {
    const isRanged = config.rangeType === 'Ranged';
    const dmg = config.damageRank || 1;
    const parts = [];
    if (isRanged) {
      parts.push(`Ranged Damage ${dmg}`);
    } else {
      parts.push(config.isStrengthBased ? `Strength-based Damage ${dmg}` : `Damage ${dmg}`);
    }
    const critBonus = Number(config.critBonus) || 0;
    if (critBonus > 0) parts.push(`Critical ${20 - critBonus}-20`);

    if (config.multiattack) {
      const mRk = Number(config.multiattackRanks) || dmg;
      parts.push(mRk === dmg ? 'Multiattack' : `Multiattack ${mRk}`);
    }
    if (config.burstArea) {
      const aRk = Number(config.burstAreaRanks) || dmg;
      parts.push(aRk === dmg ? 'Burst Area (30 ft)' : `Burst Area ${aRk} (30 ft)`);
    }
    if (config.penetratingRank > 0) parts.push(`Penetrating ${config.penetratingRank}`);
    if (config.reachRank > 0) parts.push(`Reach ${config.reachRank} (${config.reachRank * 5} ft)`);
    if (config.subtle) parts.push(isRanged ? 'Silenced / Suppressed' : 'Subtle (Concealable)');
    if (config.thrown) parts.push('Thrown');
    if (config.laserSight) parts.push(`Laser Sight (+${(Number(config.laserSightRanks) || 1) * 2} to hit)`);
    if (config.improvedRange || config.improvedRangeRanks > 0) {
      const rRk = Number(config.improvedRangeRanks) || 1;
      parts.push(rRk > 1 ? `Extended Range ${rRk}` : 'Extended Range');
    }
    if (config.ricochet || config.ricochetRanks > 0) {
      const rcRk = Number(config.ricochetRanks) || 1;
      parts.push(`Ricochet ${rcRk}`);
    }
    if (config.homing || config.homingRanks > 0) {
      const hmRk = Number(config.homingRanks) || 1;
      parts.push(`Homing ${hmRk}`);
    }

    return parts.join(', ') + '.';
  }

  if (category === 'Armor') {
    const parts = [];
    if (config.protectionRank > 0) parts.push(`Protection ${config.protectionRank} (+${config.protectionRank} Toughness)`);
    if (config.imperviousRank > 0) parts.push(`Impervious Toughness ${config.imperviousRank}`);
    if (config.shieldRank > 0) parts.push(`Active Shield (+${config.shieldRank} Dodge & Parry)`);
    if (config.subtle) parts.push('Subtle (Concealed under clothing)');
    if (Array.isArray(config.immunities) && config.immunities.length > 0) {
      parts.push(`Immunities: ${config.immunities.join(', ')}`);
    }
    if (config.secondChance) parts.push('Second Chance vs Hazard');
    return parts.join(', ') + '.';
  }

  if (category === 'Vehicle') {
    const speedMph = getSpeedMph(config.speedRank);
    const parts = [
      `Size: ${config.size || 'Medium'}`,
      `Strength: ${config.str || 2}`,
      `Speed: ${config.speedRank || 5} (${config.speedType || 'Ground'}, ${speedMph})`,
      `Defense: ${config.defense ?? 1}`,
      `Toughness: ${config.toughness || 6}${config.impervious > 0 ? ` (Impervious ${config.impervious})` : ''}`
    ];
    if (Array.isArray(config.features) && config.features.length > 0) {
      parts.push(`Features: ${config.features.join(', ')}`);
    }
    return parts.join(' • ') + '.';
  }

  if (category === 'Headquarters') {
    const parts = [
      `Size: ${config.size || 'Medium'}`,
      `Toughness: ${config.toughness || 8}`
    ];
    if (Array.isArray(config.features) && config.features.length > 0) {
      parts.push(`Amenities: ${config.features.join(', ')}`);
    }
    return parts.join(' • ') + '.';
  }

  // Gadget
  if (config.presetPackId) {
    const pack = GADGET_PACKS.find(p => p.id === config.presetPackId);
    if (pack) return `${pack.name}. ${pack.desc}`;
  }
  return config.customDesc || 'Custom technological device or gadget.';
}

// =========================================================================
// Equipment Item Inspection & Mechanical Calculation Functions
// =========================================================================

/**
 * Predicate to identify if a resource is a weapon.
 */
export function isWeapon(r) {
  if (!r) return false;
  const item = getActiveEquipmentItem(r);
  return Boolean(
    item.subtype?.startsWith('weapon') ||
    item.weapon != null ||
    (/Damage\s+\d+/i.test(item.desc || '') && !item.subtype?.includes('armor') && !item.subtype?.includes('shield'))
  );
}

/**
 * Predicate to identify if a resource is a tactical shield.
 */
export function isShield(r) {
  if (!r) return false;
  const item = getActiveEquipmentItem(r);
  return Boolean(
    item.subtype === 'shield' ||
    (item.armor && (item.armor.shieldRank || item.armor.activeDefenseBonus)) ||
    /Active Defense/i.test(item.desc || '') ||
    /Shield/i.test(item.name || '')
  );
}

/**
 * Predicate to identify if a resource is body armor.
 */
export function isArmor(r) {
  if (!r) return false;
  const item = getActiveEquipmentItem(r);
  return Boolean(
    (item.subtype === 'armor' || item.armor != null || /Protection\s+\d+/i.test(item.desc || '')) && !isShield(item)
  );
}

/**
 * Calculate shield bonus (Active Defense to Dodge and Parry).
 */
export function getShieldBonus(r) {
  if (!r) return 0;
  const item = getActiveEquipmentItem(r);
  const a = item.armor || {};
  let bonus = Number(a.activeDefenseBonus ?? a.shieldRank ?? 0);
  if (isNaN(bonus) || bonus <= 0) {
    const m = (item.desc || '').match(/Active Defense:\s*\+(\d+)/i) || (item.desc || '').match(/(?:Dodge|Parry)\s*\+(\d+)/i);
    bonus = m ? parseInt(m[1], 10) : 2;
  }
  return bonus;
}

/**
 * Calculate weapon attack bonus with skills and advantages.
 */
export function getWeaponAttackBonus(r, heroStore) {
  if (!r) return 0;
  const item = getActiveEquipmentItem(r);
  const w = item.weapon || {};
  const isRanged = w.range === 'Ranged' || (/Ranged/i.test(item.desc || '') && !/Close/i.test(w.range || ''));
  const skills = heroStore?.character?.skills || [];

  const isThrown = /thrown/i.test(item.subtype || '') || /thrown/i.test(item.desc || '') || (w.traits || []).some(t => /thrown/i.test(t));
  const attackContext = {
    name: item.name,
    weaponType: item.subtype,
    description: item.desc,
    traits: w.traits || [],
    descriptors: w.traits || [],
    isThrown,
    range: isRanged ? 'Ranged' : 'Close'
  };

  const skillBonus = getCombatSkillBonus(skills, attackContext, isRanged);

  if (isRanged) {
    const dex = Number(heroStore?.effectiveAbilities?.DEX) || 0;
    const rangedAdv = Number(heroStore?.getAdvantageRanks?.('Ranged Attack')) || 0;
    return dex + rangedAdv + skillBonus + (w.attackBonus || 0);
  } else {
    const fgt = Number(heroStore?.effectiveAbilities?.FGT) || 0;
    const closeAdv = Number(heroStore?.getAdvantageRanks?.('Close Attack')) || 0;
    return fgt + closeAdv + skillBonus + (w.attackBonus || 0);
  }
}

/**
 * Calculate weapon difficulty class (DC) and effect type.
 */
export function getWeaponDC(r, heroStore) {
  if (!r) return 15;
  const item = getActiveEquipmentItem(r);
  const w = item.weapon || {};
  const str = Number(heroStore?.effectiveAbilities?.STR) || 0;
  const isStrengthBased = w.isStrengthBased ?? (/Strength-based/i.test(item.desc || ''));
  let dmgRank = w.damageRank;
  if (dmgRank === undefined) {
    const m = (item.desc || '').match(/Damage\s+(\d+)/i) || (item.desc || '').match(/Affliction\s+(\d+)/i);
    dmgRank = m ? parseInt(m[1], 10) : 1;
  }
  const isRanged = w.range === 'Ranged' || (/Ranged/i.test(item.desc || '') && !/Close/i.test(w.range || ''));
  const appliedStr = isStrengthBased ? (isRanged ? Math.floor(str / 2) : str) : 0;
  const effectiveDmg = dmgRank + appliedStr;
  const isAffliction = (w.traits || []).includes('Affliction') || /Affliction/i.test(item.desc || '');
  return (isAffliction ? 10 : 15) + effectiveDmg;
}

/**
 * Get weapon resistance defense (Toughness or Fortitude).
 */
export function getWeaponResistance(r) {
  if (!r) return 'Toughness';
  const item = getActiveEquipmentItem(r);
  const w = item.weapon || {};
  const isAffliction = (w.traits || []).includes('Affliction') || /Affliction/i.test(item.desc || '');
  return w.resistance || (isAffliction ? 'Fortitude' : 'Toughness');
}

/**
 * Get weapon range descriptor.
 */
export function getWeaponRange(r) {
  if (!r) return 'Close';
  const item = getActiveEquipmentItem(r);
  const w = item.weapon || {};
  if (w.range === 'Ranged' || /Ranged/i.test(item.desc || '')) return 'Ranged';
  if (w.isStrengthBased ?? /Strength-based/i.test(item.desc || '')) return 'Melee (STR)';
  return 'Close';
}

/**
 * Get armor protection rank (Toughness bonus).
 */
export function getArmorProtection(r) {
  if (!r) return 0;
  const item = getActiveEquipmentItem(r);
  const a = item.armor || {};
  if (a.protectionRank !== undefined) return a.protectionRank;
  const m = (item.desc || '').match(/Protection\s+(\d+)/i);
  return m ? parseInt(m[1], 10) : 1;
}

/**
 * Icon class helper for equipment resource.
 */
export function getResIconClass(r) {
  if (!r) return 'ri-archive-line';
  const item = getActiveEquipmentItem(r);
  if (item.subtype === 'weapon_ranged' || (item.weapon?.range === 'Ranged')) return 'ri-focus-2-line';
  if (item.subtype?.startsWith('weapon') || item.weapon != null) return 'ri-sword-line';
  if (isShield(item)) return 'ri-shield-line';
  if (item.subtype === 'armor' || item.armor != null) return 'ri-shield-check-line';
  if (item.type === 'Vehicle' || item.subtype === 'vehicle') return 'ri-car-line';
  if (item.type === 'Headquarters' || item.subtype === 'headquarters') return 'ri-building-line';
  if (item.type === 'Gadget' || item.subtype === 'gadget') return 'ri-smartphone-line';
  return 'ri-archive-line';
}

/**
 * Subtype display label helper for equipment resource.
 */
export function getSubtypeLabel(r) {
  if (!r) return 'GEAR';
  if (r.isArray) return 'EQUIPMENT ARRAY';
  const item = getActiveEquipmentItem(r);
  if (item.subtype === 'weapon_ranged') return 'RANGED WEAPON';
  if (item.subtype === 'weapon_melee') return 'MELEE WEAPON';
  if (item.weapon) return item.weapon.range === 'Ranged' ? 'RANGED WEAPON' : 'MELEE WEAPON';
  if (isShield(item)) return 'SHIELD';
  if (item.subtype === 'armor') return 'BODY ARMOR';
  if (item.type === 'Vehicle' || item.subtype === 'vehicle') return 'VEHICLE';
  if (item.type === 'Headquarters' || item.subtype === 'headquarters') return 'HEADQUARTERS';
  return (item.type || 'GEAR').toUpperCase();
}

/**
 * Format gear status label.
 */
export function formatEquipmentStatus(status) {
  if (status === 'carried') return 'In Bag';
  if (status === 'stored') return 'Stored';
  return 'Equipped';
}

/**
 * Get category key for tactical styling and icons.
 */
export function getItemCategoryKey(r) {
  if (!r) return 'gadget';
  const item = getActiveEquipmentItem(r);
  if (isWeapon(item) || item.subtype?.startsWith('weapon') || item.weapon != null) return 'weapon';
  if (isShield(item) || isArmor(item) || item.subtype === 'armor' || item.armor != null) return 'armor';
  if (item.type === 'Vehicle' || item.subtype === 'vehicle' || item.vehicle != null) return 'vehicle';
  if (item.type === 'Headquarters' || item.subtype === 'headquarters' || item.hq != null) return 'hq';
  return 'gadget';
}

/**
 * Count equipment resources by category ID.
 */
export function getEquipmentCategoryCount(list = [], catId) {
  if (!Array.isArray(list)) return 0;
  if (catId === 'all') return list.length;
  if (catId === 'Weapons') return list.filter(r => isWeapon(r)).length;
  if (catId === 'Armor') return list.filter(r => isArmor(r) || isShield(r)).length;
  if (catId === 'Gadget') return list.filter(r => r.type === 'Gadget' || r.subtype === 'gadget').length;
  if (catId === 'Vehicle') return list.filter(r => r.type === 'Vehicle' || r.subtype === 'vehicle').length;
  if (catId === 'Headquarters') return list.filter(r => r.type === 'Headquarters' || r.subtype === 'headquarters').length;
  return list.filter(r => r.type === catId).length;
}

/**
 * Filter equipment resources by active filter ID.
 */
export function filterEquipmentResources(list = [], activeFilter) {
  if (!Array.isArray(list)) return [];
  if (activeFilter === 'all') return list;
  if (activeFilter === 'Weapons') return list.filter(r => isWeapon(r));
  if (activeFilter === 'Armor') return list.filter(r => isArmor(r) || isShield(r));
  if (activeFilter === 'Gadget') return list.filter(r => r.type === 'Gadget' || r.subtype === 'gadget');
  if (activeFilter === 'Vehicle') return list.filter(r => r.type === 'Vehicle' || r.subtype === 'vehicle');
  if (activeFilter === 'Headquarters') return list.filter(r => r.type === 'Headquarters' || r.subtype === 'headquarters');
  return list.filter(r => r.type === activeFilter);
}

/**
 * Filter preset catalog by search query.
 */
export function filterEquipmentPresets(presets = [], searchQuery = '') {
  const q = (searchQuery || '').toLowerCase().trim();
  if (!q) return presets;
  return presets.filter(p =>
    p.name.toLowerCase().includes(q) ||
    (p.desc && p.desc.toLowerCase().includes(q)) ||
    (p.subtype && p.subtype.toLowerCase().includes(q)) ||
    (p.type && p.type.toLowerCase().includes(q))
  );
}

/**
 * Calculate total Equipment Array cost:
 * Primary item standalone cost + 1 EP per alternate item.
 */
export function calculateEquipmentArrayTotalCost(primaryCost, alternateItems = []) {
  const base = Math.max(0, Number(primaryCost) || 0);
  const altsCount = Array.isArray(alternateItems) ? alternateItems.length : 0;
  return base + altsCount;
}

/**
 * Validate that an alternate equipment item does not exceed the primary item cost (M&M 3e Strict Limit).
 */
export function validateAlternateItemLimit(altCost, primaryCost) {
  return Number(altCost || 0) <= Number(primaryCost || 0);
}

/**
 * Resolves the currently active item from an equipment resource.
 * If resource is an array, returns the alternate item matching activeSlotId, or the primary resource if 'main' or not found.
 */
export function getActiveEquipmentItem(resource) {
  if (!resource) return null;
  if (!resource.isArray || !resource.activeSlotId || resource.activeSlotId === 'main') {
    return resource;
  }
  const alt = (resource.alternateItems || []).find(a => a.id === resource.activeSlotId);
  return alt || resource;
}

