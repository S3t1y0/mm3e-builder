import { BASE_EFFECTS, CONFIGURABLE_EFFECTS, calculatePowerTotalCost, calculateEffectCost } from './powerEngine.js';
import {
  resolveEffectRulesBlock,
  formatTimeRank,
  formatDistanceRank,
  SPEED_RANK_TABLE,
  formatSpeedRank,
  getSpeedMph
} from './powerRuleDescriptions.js';
import { formatMeasurementDistance } from './powerCalculator.js';

export { SPEED_RANK_TABLE, formatSpeedRank, getSpeedMph };

/**
 * Calculates Resistance Check DC according to M&M 3E rules.
 * Damage/Blast: DC 15 + Rank vs Toughness.
 * Affliction/Weaken/Nullify: DC 10 + Rank vs Fortitude/Will.
 * Attack Extra: DC 10 + Rank vs Dodge.
 */
export function calculateDC(effect) {
  if (!effect || !effect.baseEffect) return '';
  const ranks = Number(effect.ranks) || 0;
  const base = String(effect.baseEffect || '').trim().toLowerCase();
  const res = effect.resistance || '';

  if (base === 'damage' || base === 'blast') {
    return `DC ${15 + ranks} vs ${res || 'Toughness'}`;
  }
  if (base === 'nullify') {
    return `Opposed: Nullify ${ranks} vs Effect Rank or Will`;
  }
  if (base === 'mind control' || base === 'mind reading') {
    return `DC ${10 + ranks} vs ${res || 'Will'}`;
  }
  if (['affliction', 'weaken'].includes(base)) {
    return `DC ${10 + ranks} vs ${res || 'Fortitude'}`;
  }
  if (base === 'illusion') {
    return `DC ${10 + ranks} vs ${res || 'Insight'}`;
  }

  const extras = Array.isArray(effect.extras) ? effect.extras : [];
  const hasAttackExtra = extras.some(x => (x.name || '').trim().toLowerCase() === 'attack');
  if (hasAttackExtra) {
    return `DC ${10 + ranks} vs ${res || 'Dodge'}`;
  }

  const flaws = Array.isArray(effect.flaws) ? effect.flaws : [];
  const hasResistibleFlaw = flaws.some(f => (f.name || '').trim().toLowerCase() === 'resistible');
  if (hasResistibleFlaw) {
    return `DC ${10 + ranks} vs ${res || 'Dodge or Will'}`;
  }

  const nonResistingEffects = [
    'senses', 'enhanced trait', 'movement', 'immunity', 'flight', 'speed', 'quickness',
    'leaping', 'swimming', 'growth', 'shrinking', 'morph', 'variable', 'comprehend',
    'feature', 'protection', 'regeneration', 'immortality', 'elongation', 'invisibility',
    'insubstantial', 'burrowing', 'teleport', 'deflect', 'healing', 'remote sensing',
    'create', 'transform', 'communication', 'luck control', 'extra limbs',
    'environment', 'summon'
  ];

  if (nonResistingEffects.includes(base) || effect.action === 'None' || (!res || res.toLowerCase() === 'none')) {
    return '';
  }

  return res ? `vs ${res}` : '';
}

/**
 * Formats effect range distance according to standard M&M 3E range rules.
 */
export function formatRange(effect) {
  if (!effect) return 'Close';
  const range = effect.range || 'Close';
  const ranks = Number(effect.ranks) || 1;

  if (range === 'Ranged') {
    return `Ranged (${ranks * 25}/${ranks * 50}/${ranks * 100} ft)`;
  }
  if (range === 'Perception') {
    return 'Perception Range';
  }
  if (range === 'Personal') {
    return 'Personal';
  }
  if (range === 'Rank') {
    const baseName = String(effect.baseEffect || effect.name || '').trim().toLowerCase();
    if (baseName === 'communication') {
      const commRanges = { 1: '100 ft', 2: '1 mile', 3: 'Statewide', 4: 'Worldwide' };
      return `Communication (${ranks >= 5 ? 'Unlimited' : (commRanges[ranks] || '100 ft')})`;
    }
    if (baseName === 'environment') {
      return `Radius (${formatMeasurementDistance(Math.max(0, ranks - 1))})`;
    }
    return `Rank Range (${formatMeasurementDistance(ranks)})`;
  }
  return 'Close Range';
}

/**
 * Resolves specialized configurable effect selections (Senses, Movement, Immunities, Affliction, etc.)
 */
export function resolveSpecialConfig(effect) {
  if (!effect) return '';
  const rawBase = effect.baseEffect || effect.name || '';
  const baseKey = String(rawBase).trim().toLowerCase();
  const cfg = CONFIGURABLE_EFFECTS[rawBase] || CONFIGURABLE_EFFECTS[Object.keys(CONFIGURABLE_EFFECTS).find(k => k.toLowerCase() === baseKey)];
  const c = effect.config || {};
  const ranks = Number(effect.ranks) || 1;

  if (baseKey === 'flight' || baseKey === 'speed') {
    return `Speed Rank ${ranks} (${formatSpeedRank(ranks)})`;
  }
  if (baseKey === 'swimming') {
    const swRank = ranks - 2;
    return `Water Speed Rank ${swRank} (${formatSpeedRank(swRank)})`;
  }
  if (baseKey === 'burrowing') {
    const buRank = ranks - 5;
    return `Burrowing Speed Rank ${buRank} (${formatSpeedRank(buRank)})`;
  }
  if (baseKey === 'leaping') {
    const standDist = formatDistanceRank(ranks - 2);
    return `Leap Distance: ${standDist} • Free action`;
  }
  if (baseKey === 'teleport') {
    const dist = formatDistanceRank(ranks);
    return `Teleport Distance: ${dist} • Max 50 lbs default • Move action`;
  }
  if (baseKey === 'weaken') {
    const trait = c.trait || c.targetTrait || 'Target Trait';
    return `Weakens: ${trait} (1 pt per pt below DC, max ${ranks})`;
  }
  if (baseKey === 'healing') {
    return 'Healing: DC 10 check removes 1 condition/degree • Stabilizes dying';
  }
  if (baseKey === 'immortality') {
    const recTimeRank = 19 - ranks;
    const timeStr = formatTimeRank(recTimeRank);
    return `Recovery Time: ${timeStr} (Time Rank ${recTimeRank})`;
  }
  if (baseKey === 'insubstantial') {
    const formNames = {
      1: 'Fluid (flow through openings)',
      2: 'Gaseous (gas/cloud form)',
      3: 'Energy (coherent energy)',
      4: 'Incorporeal (intangible ghost)'
    };
    return `Form: ${formNames[ranks] || `Rank ${ranks}`}`;
  }
  if (baseKey === 'deflect') {
    return `Deflect Bonus: d20 + ${ranks} (+10 on rolls 1-10, min 11)`;
  }
  if (baseKey === 'protection') {
    return `Toughness Bonus: +${ranks}`;
  }

  if (baseKey === 'senses') {
    const faculties = [...(cfg?.faculties || []), ...(c.customItems || [])];
    const selected = Array.isArray(c.selectedFaculties) && c.selectedFaculties.length > 0
      ? c.selectedFaculties
      : (cfg?.defaultFaculties || ['darkvision']);

    const names = selected.map(item => {
      const match = faculties.find(f => f.id === item || f.name?.toLowerCase() === String(item).toLowerCase());
      return match ? match.name : String(item);
    });
    return `Senses: ${names.join(', ')}`;
  }

  if (baseKey === 'affliction') {
    const limDegree = (effect.flaws || []).find(f => f.name === 'Limited Degree');
    const limRanks = limDegree ? (Number(limDegree.ranks) || 1) : 0;
    const extraMod = (effect.extras || []).find(e => e.name === 'Extra Condition');
    const extraRanks = extraMod ? (Number(extraMod.ranks) || 1) : 0;
    const condsPerDegree = 1 + extraRanks;

    const resolveConditions = (arr, str, defVal, defaultExtras = []) => {
      let list = [];
      if (Array.isArray(arr) && arr.length > 0) {
        list = [...arr.filter(Boolean)];
      } else if (typeof str === 'string' && str.trim()) {
        list = str.split(/\s*(?:&|,)\s*/).filter(Boolean);
      } else {
        list = [defVal];
      }
      if (list.length < condsPerDegree && typeof str === 'string' && str.includes('&')) {
        const fromStr = str.split(/\s*(?:&|,)\s*/).filter(Boolean);
        if (fromStr.length > list.length) list = fromStr;
      }
      while (list.length < condsPerDegree) {
        list.push(defaultExtras[list.length - 1] || 'Vulnerable');
      }
      return list.slice(0, condsPerDegree).join(' & ');
    };

    const first = resolveConditions(c.firstConditions, c.firstDegree, 'Dazed', ['Vulnerable', 'Hindered']);
    const second = resolveConditions(c.secondConditions, c.secondDegree, 'Stunned', ['Defenseless', 'Immobile']);
    const third = resolveConditions(c.thirdConditions, c.thirdDegree, 'Incapacitated', ['Paralyzed', 'Controlled']);

    const activeDegrees = [first];
    if (limRanks < 2) activeDegrees.push(second);
    if (limRanks < 1) activeDegrees.push(third);
    const degrees = activeDegrees.join(' / ');

    const isProg = (effect.extras || []).some(e => e.name === 'Progressive');
    const isCum = (effect.extras || []).some(e => e.name === 'Cumulative');
    let mod = '';
    if (isProg) mod = ' (Progressive)';
    else if (isCum) mod = ' (Cumulative)';
    return `Conditions: ${degrees}${mod}`;
  }

  if (baseKey === 'immunity') {
    const presets = [...(cfg?.presets || []), ...(c.customItems || [])];
    const selected = Array.isArray(c.selectedPresets) && c.selectedPresets.length > 0
      ? c.selectedPresets
      : (cfg?.defaultPresets || ['life_support']);

    const names = selected.map(item => {
      const match = presets.find(p => p.id === item || p.name === item);
      return match ? match.name : String(item);
    });
    return `Immunities: ${names.join(', ')}`;
  }

  if (baseKey === 'enhanced trait') {
    const targets = Array.isArray(c.selectedTraits) && c.selectedTraits.length > 0
      ? c.selectedTraits
      : [c.traitName || 'Strength'];
    return `Enhanced: ${targets.map(t => `${t} +${ranks}`).join(', ')}`;
  }

  if (baseKey === 'movement') {
    const modes = [...(cfg?.modes || []), ...(c.customItems || [])];
    const selected = Array.isArray(c.selectedModes) && c.selectedModes.length > 0
      ? c.selectedModes
      : (cfg?.defaultModes || ['wall_crawling']);

    const names = selected.map(item => {
      const modeId = typeof item === 'object' && item ? item.id : item;
      const rankNum = typeof item === 'object' && item ? (item.ranks || 1) : 1;
      const match = modes.find(m => m.id === modeId || m.name === modeId);
      const title = match ? match.name : String(modeId);
      return rankNum > 1 ? `${title} ${rankNum}` : title;
    });
    return `Modes: ${names.join(', ')}`;
  }

  if (baseKey === 'concealment') {
    const options = [...(cfg?.options || []), ...(c.customItems || [])];
    const selected = Array.isArray(c.selectedSenses) && c.selectedSenses.length > 0
      ? c.selectedSenses
      : (cfg?.defaultSenses || ['visual_normal']);

    const names = selected.map(item => {
      const match = options.find(o => o.id === item || o.name === item);
      return match ? match.name : String(item);
    });
    return `Concealment from: ${names.join(', ')}`;
  }

  if (baseKey === 'comprehend') {
    const modes = [...(cfg?.modes || []), ...(c.customItems || [])];
    const selected = Array.isArray(c.selectedModes) && c.selectedModes.length > 0
      ? c.selectedModes
      : (cfg?.defaultModes || ['languages_understand']);

    const names = selected.map(item => {
      const match = modes.find(m => m.id === item || m.name === item);
      return match ? match.name : String(item);
    });
    return `Comprehend: ${names.join(', ')}`;
  }

  if (baseKey === 'variable') {
    const theme = c.theme || 'Versatile Theme';
    return `Variable Pool: up to ${ranks * 5} PP allocated to "${theme}"`;
  }

  if (baseKey === 'morph') {
    const scopeNames = {
      1: 'Single Appearance',
      2: 'Narrow Group',
      3: 'Broad Group',
      4: 'Any Form'
    };
    const scope = Number(c.scope) || 1;
    return `Scope: ${scopeNames[scope] || `Rank ${scope}`}`;
  }

  return '';
}

/**
 * Formats extras and flaws lists with costs and ranks.
 */
export function formatModifiers(effect, options = {}) {
  const parts = [];

  const extras = (Array.isArray(effect.extras) ? effect.extras : []).map(e => {
    let name = e.name || 'Extra';
    if (e.customText) name += ` [${e.customText}]`;
    if (e.rank && e.rank > 1) name += ` ${e.rank}`;
    if (!options.compact) {
      const cost = e.cost ?? e.costPerRank;
      const isFlat = e.isFlat || e.type === 'flat' || e.type === 'flat_per_rank';
      if (cost !== undefined) {
        name += ` (${cost > 0 ? '+' : ''}${cost}${e.type === 'flat_per_rank' ? ' flat/rank' : isFlat ? ' flat' : '/rank'})`;
      }
    }
    return name;
  });

  if (extras.length) {
    parts.push(options.compact ? extras.join(', ') : `Extras: ${extras.join(', ')}`);
  }

  const flaws = (Array.isArray(effect.flaws) ? effect.flaws : []).map(f => {
    let name = f.name || 'Flaw';
    if (f.customText) name += ` [${f.customText}]`;
    if (f.rank && f.rank > 1) name += ` ${f.rank}`;
    if (!options.compact) {
      const cost = f.cost ?? f.costPerRank;
      const isFlat = f.isFlat || f.type === 'flat' || f.type === 'flat_per_rank';
      if (cost !== undefined) {
        name += ` (${cost > 0 ? '+' : ''}${cost}${f.type === 'flat_per_rank' ? ' flat/rank' : isFlat ? ' flat' : '/rank'})`;
      }
    }
    return name;
  });

  if (flaws.length) {
    parts.push(options.compact ? flaws.join(', ') : `Flaws: ${flaws.join(', ')}`);
  }

  return parts.join(' • ');
}

/**
 * Formats a clean mechanics line: Action, Range, Duration, Resistance DC.
 * Intelligently suppresses default passive metadata (Action: None, Range: Personal, Duration: Continuous/Permanent).
 */
export function formatEffectMechanics(effect, options = {}) {
  if (!effect) return '';
  const tokens = [];
  const baseKey = String(effect.baseEffect || effect.name || '').trim().toLowerCase();

  const isPassive = ['protection', 'immunity', 'senses'].includes(baseKey);

  const act = effect.action || (isPassive ? 'None' : 'Standard');
  const rng = formatRange(effect);
  const dur = effect.duration || (isPassive ? 'Permanent' : 'Instant');

  // Only show Action if it is not default passive None or standard active
  if (!isPassive && act !== 'Standard') {
    tokens.push(act === 'Free' ? 'Free Action' : (act === 'Move' ? 'Move Action' : `Action: ${act}`));
  } else if (isPassive && act !== 'None') {
    tokens.push(`${act} Action`);
  }

  // Only show Range if non-personal on passive, or non-close on active
  if (isPassive) {
    if (rng !== 'Personal' && rng !== 'Close Range') {
      tokens.push(rng);
    }
  } else {
    if (rng === 'Personal') {
      tokens.push('Personal Range');
    } else if (rng !== 'Close Range') {
      tokens.push(rng);
    }
  }

  // Only show Duration if non-default
  if (isPassive) {
    if (dur !== 'Continuous' && dur !== 'Permanent') {
      tokens.push(dur);
    }
  } else {
    if (dur === 'Sustained') {
      tokens.push('Sustained');
    } else if (dur === 'Concentration' || dur === 'Continuous') {
      tokens.push(dur);
    } else if (dur !== 'Instant') {
      tokens.push(`Duration: ${dur}`);
    }
  }

  if (options.includeDC !== false) {
    const dc = calculateDC(effect);
    if (dc) {
      tokens.push(`Resist: ${dc}`);
    }
  }

  return tokens.join(' • ');
}

/**
 * Creates a punchy, compact summary of an individual effect for inline statblock presentation.
 */
export function formatEffectInlineSummary(effect, options = {}) {
  if (!effect) return '';
  const eff = effect.effect || effect;
  const rawBase = eff.baseEffect || eff.name || 'Effect';
  const baseKey = String(rawBase).trim().toLowerCase();
  const ranks = Number(eff.ranks) || 1;
  const rankStr = eff.ranks ? ` ${eff.ranks}` : '';
  const spec = resolveSpecialConfig(eff);
  const c = eff.config || {};
  const includeMech = options.powerMechanics !== false && options.includeMechanics !== false;

  let coreDesc = '';
  if (baseKey === 'protection') {
    const imp = (eff.extras || []).find(e => (e.name || '').toLowerCase() === 'impervious');
    const impStr = imp ? ' (Impervious)' : '';
    coreDesc = `Protection ${ranks}${impStr}`;
  } else if (baseKey === 'immunity') {
    const immList = spec ? spec.replace(/^Immunities:\s*/i, '') : 'Broad Trait';
    coreDesc = `Immunity ${ranks} (${immList})`;
  } else if (baseKey === 'senses') {
    const sensList = spec ? spec.replace(/^Senses:\s*/i, '') : 'Sensory';
    coreDesc = `Senses ${ranks} (${sensList})`;
  } else if (baseKey === 'enhanced trait') {
    coreDesc = spec ? spec.replace(/^Enhanced:\s*/i, 'Enhanced ') : `Enhanced Trait ${ranks}`;
  } else if (baseKey === 'speed') {
    coreDesc = `Speed ${ranks} (${formatSpeedRank(ranks, { compact: true })})`;
  } else if (baseKey === 'leaping') {
    const standDist = formatDistanceRank(ranks - 2);
    coreDesc = `Leaping ${ranks} (${standDist})`;
  } else if (baseKey === 'flight') {
    coreDesc = `Flight ${ranks} (${formatSpeedRank(ranks, { compact: true })})`;
  } else if (baseKey === 'swimming') {
    const swRank = ranks - 2;
    coreDesc = `Swimming ${ranks} (${formatSpeedRank(swRank, { compact: true })})`;
  } else if (baseKey === 'burrowing') {
    const buRank = ranks - 5;
    coreDesc = `Burrowing ${ranks} (${formatSpeedRank(buRank, { compact: true })})`;
  } else if (baseKey === 'damage' || baseKey === 'blast') {
    const dc = 15 + ranks;
    const res = eff.resistance || 'Toughness';
    const rng = eff.range === 'Ranged' ? 'Ranged ' : (eff.range === 'Perception' ? 'Perception ' : '');
    coreDesc = includeMech
      ? `${rng}${rawBase} ${ranks} (DC ${dc} vs ${res})`
      : `${rawBase} ${ranks}`;
  } else if (baseKey === 'affliction') {
    const dc = 10 + ranks;
    const res = c.resistance || eff.resistance || 'Fortitude';
    const limDegree = (eff.flaws || []).find(f => f.name === 'Limited Degree');
    const limRanks = limDegree ? (Number(limDegree.ranks) || 1) : 0;
    const extraMod = (eff.extras || []).find(e => e.name === 'Extra Condition');
    const extraRanks = extraMod ? (Number(extraMod.ranks) || 1) : 0;
    const condsPerDegree = 1 + extraRanks;

    const resolveConditions = (arr, str, defVal, defaultExtras = []) => {
      let list = [];
      if (Array.isArray(arr) && arr.length > 0) {
        list = [...arr.filter(Boolean)];
      } else if (typeof str === 'string' && str.trim()) {
        list = str.split(/\s*(?:&|,)\s*/).filter(Boolean);
      } else {
        list = [defVal];
      }
      if (list.length < condsPerDegree && typeof str === 'string' && str.includes('&')) {
        const fromStr = str.split(/\s*(?:&|,)\s*/).filter(Boolean);
        if (fromStr.length > list.length) list = fromStr;
      }
      while (list.length < condsPerDegree) {
        list.push(defaultExtras[list.length - 1] || 'Vulnerable');
      }
      return list.slice(0, condsPerDegree).join(' & ');
    };

    const first = resolveConditions(c.firstConditions, c.firstDegree, 'Dazed', ['Vulnerable', 'Hindered']);
    const second = resolveConditions(c.secondConditions, c.secondDegree, 'Stunned', ['Defenseless', 'Immobile']);
    const third = resolveConditions(c.thirdConditions, c.thirdDegree, 'Incapacitated', ['Paralyzed', 'Controlled']);

    const activeDegrees = [first];
    if (limRanks < 2) activeDegrees.push(second);
    if (limRanks < 1) activeDegrees.push(third);
    const degrees = activeDegrees.join('/');

    const rng = eff.range === 'Ranged' ? 'Ranged ' : (eff.range === 'Perception' ? 'Perception ' : '');
    coreDesc = includeMech
      ? `${rng}Affliction ${ranks} (DC ${dc} vs ${res}; ${degrees})`
      : `Affliction ${ranks}${degrees ? ` (${degrees})` : ''}`;
  } else if (baseKey === 'weaken') {
    const dc = 10 + ranks;
    const res = eff.resistance || 'Fortitude';
    const trait = c.trait || c.targetTrait || 'Trait';
    const rng = eff.range === 'Ranged' ? 'Ranged ' : '';
    coreDesc = includeMech
      ? `${rng}Weaken ${trait} ${ranks} (DC ${dc} vs ${res})`
      : `Weaken ${trait} ${ranks}`;
  } else if (baseKey === 'nullify') {
    const target = c.targetEffect || c.theme || 'Effects';
    const rng = eff.range === 'Perception' ? 'Perception ' : (eff.range === 'Close' ? 'Close ' : '');
    coreDesc = includeMech
      ? `${rng}Nullify ${target} ${ranks} (Opposed vs Effect Rank or Will)`
      : `Nullify ${target} ${ranks}`;
  } else {
    const parts = [`${rawBase}${rankStr}`];
    if (spec) parts.push(spec);
    coreDesc = parts.join(' • ');
  }

  // Mechanically suppress DC duplication
  const mech = includeMech ? formatEffectMechanics(eff, { includeDC: false }) : '';
  // Filter out impervious from mods on Protection since it is already inline
  const mods = baseKey === 'protection' ? '' : formatModifiers(eff, { compact: true });

  const finalParts = [coreDesc];
  if (mech) finalParts.push(mech);
  if (mods) finalParts.push(mods);

  return finalParts.join(' • ');
}

/**
 * Formats a linked effect as a sub-entry for the statblock.
 */
export function formatLinkedSubEntry(linked, options = {}) {
  if (!linked) return null;
  const eff = linked.effect || linked;
  const lCost = calculateEffectCost(eff, 0)?.totalCost || eff.cost || 0;
  const sRules = resolveEffectRulesBlock(eff);
  const includeMech = options.powerMechanics !== false && options.includeMechanics !== false;

  const rawName = (linked.name || '').trim();
  const cleanName = rawName
    .replace(/^linked\s*:\s*/i, '')
    .replace(/\s*[\(\[]linked(?: effect)?[\)\]]\s*$/i, '')
    .trim();

  const effBase = eff.baseEffect || 'Effect';
  const rankStr = eff.ranks ? ` ${eff.ranks}` : '';
  const isSameAsBase = !cleanName || cleanName.toLowerCase() === effBase.toLowerCase();
  const labelText = isSameAsBase
    ? `${effBase}${rankStr}`
    : `${cleanName} (${effBase}${rankStr})`;

  const inlineSummary = formatEffectInlineSummary(eff, options);

  return {
    label: labelText,
    effectName: `${effBase}${rankStr}`,
    effectBaseName: effBase,
    mechanics: includeMech ? formatEffectMechanics(eff) : '',
    details: inlineSummary || `${effBase}${rankStr}`,
    costBadge: `${lCost} PP`,
    effectRuleDesc: sRules.effectRuleDesc,
    effectRuleDescs: sRules.effectRuleDescs,
    modifierRules: sRules.modifierRules,
    isLinked: true
  };
}

/**
 * Returns structured representation of any power according to its architectural type:
 * Standard, Array, Compound, or Device.
 */
export function formatPowerStatblock(power, options = {}) {
  if (!power) {
    return {
      title: 'Power',
      totalCost: 0,
      structureBadge: '',
      descriptorsText: '',
      mainLine: '',
      mechanicsLine: '',
      modifiersLine: '',
      specialConfigLine: '',
      subEntries: [],
      summaryText: ''
    };
  }

  const cost = calculatePowerTotalCost(power) || 0;
  const name = power.name || 'Unnamed Power';
  const type = power.type || 'standard';
  const includeMech = options.powerMechanics !== false && options.includeMechanics !== false;

  const rawDescList = Array.isArray(power.descriptors)
    ? power.descriptors
    : (typeof power.descriptors === 'string' && power.descriptors ? [power.descriptors] : []);
  const validDescriptors = rawDescList
    .map(d => (typeof d === 'string' ? d.trim() : ''))
    .filter(Boolean);
  const descriptors = validDescriptors.length ? `(${validDescriptors.join(', ')})` : '';

  const activation = (power.activation && power.activation !== 'none')
    ? `Activation: ${power.activation === 'move' ? 'Move Action (-1 PP)' : 'Standard Action (-2 PP)'}`
    : '';

  if (type === 'device') {
    const isEasily = power.deviceConfig?.type === 'easily_removable';
    const isNone = power.deviceConfig?.type === 'none';
    const isIndestr = Boolean(power.deviceConfig?.indestructible);
    const badge = isNone
      ? 'DEVICE (NOT REMOVABLE)'
      : `${isEasily ? 'EASILY REMOVABLE DEVICE' : 'REMOVABLE DEVICE'}${isIndestr ? ' • INDESTRUCTIBLE' : ''}`;
    const toughness = power.deviceConfig?.toughness || Math.max(1, Math.floor(cost / 5));
    const deviceDesc = power.deviceConfig?.descriptor || 'Technological Device';

    const subEntries = [];
    (power.devicePowers || []).forEach(sp => {
      const eff = sp.effect || sp;
      const sCost = calculateEffectCost(eff, 0)?.totalCost || calculatePowerTotalCost(sp) || eff.cost || 0;
      const spLinked = Array.isArray(sp.linkedEffects) ? sp.linkedEffects : (Array.isArray(eff.linkedEffects) ? eff.linkedEffects : []);
      const sRules = resolveEffectRulesBlock(eff);
      const combinedModifierRules = [...sRules.modifierRules];

      if (spLinked.length === 0) {
        const sMech = includeMech ? formatEffectMechanics(eff) : '';
        const sMods = formatModifiers(eff);
        const sSpecial = resolveSpecialConfig(eff);
        const inlineSummary = formatEffectInlineSummary(eff, options);
        const bodyParts = inlineSummary || [sSpecial, sMech, sMods].filter(Boolean).join(' • ') || `${eff.baseEffect || 'Effect'} ${eff.ranks || 1}`;

        subEntries.push({
          label: sp.name || eff.baseEffect || 'System',
          effectName: `${eff.baseEffect || 'Effect'} ${eff.ranks || 1}`,
          effectBaseName: eff.baseEffect || sp.name || 'Effect',
          mechanics: sMech,
          details: bodyParts,
          costBadge: `${sCost} PP`,
          effectRuleDesc: sRules.effectRuleDesc,
          effectRuleDescs: sRules.effectRuleDescs,
          modifierRules: combinedModifierRules
        });
      } else {
        // Linked combo: combine inline with adaptive line splitting
        let totalComboCost = sCost;
        const mainSummary = formatEffectInlineSummary(eff, options);
        const inlineLinkedParts = [];
        const overflowSubEntries = [];

        spLinked.forEach(le => {
          const leEff = le.effect || le;
          const leCost = calculateEffectCost(leEff, 0)?.totalCost || leEff.cost || 0;
          totalComboCost += leCost;

          const leRules = resolveEffectRulesBlock(leEff);

          const rawLName = (le.name || '').trim()
            .replace(/^linked\s*:\s*/i, '')
            .replace(/\s*[\(\[]linked(?: effect)?[\)\]]\s*$/i, '')
            .trim();
          const isSame = !rawLName || rawLName.toLowerCase() === (leEff.baseEffect || '').toLowerCase();
          const leSummary = formatEffectInlineSummary(leEff, options);
          const leText = isSame ? leSummary : `${rawLName} (${leSummary})`;

          // Test current total length for adaptive 100-character line wrapping
          const prospectiveLine = [mainSummary, ...inlineLinkedParts, leText].join(' & ');
          if (prospectiveLine.length <= 100 && overflowSubEntries.length === 0) {
            inlineLinkedParts.push(leText);
            if (leRules.modifierRules?.length) {
              for (const mr of leRules.modifierRules) {
                if (!combinedModifierRules.some(c => c.name.toLowerCase() === mr.name.toLowerCase())) {
                  combinedModifierRules.push(mr);
                }
              }
            }
          } else {
            // Adaptive overflow: flows to the next ruled line cleanly
            overflowSubEntries.push({
              label: rawLName || leEff.baseEffect || 'Effect',
              effectName: `${leEff.baseEffect || 'Effect'} ${leEff.ranks || 1}`,
              effectBaseName: leEff.baseEffect || rawLName || 'Effect',
              mechanics: includeMech ? formatEffectMechanics(leEff) : '',
              details: leSummary,
              costBadge: `${leCost} PP`,
              effectRuleDesc: leRules.effectRuleDesc,
              effectRuleDescs: leRules.effectRuleDescs,
              modifierRules: leRules.modifierRules,
              isLinked: true
            });
          }
        });

        const combinedDetails = [mainSummary, ...inlineLinkedParts].join(' & ');

        subEntries.push({
          label: sp.name || eff.baseEffect || 'System',
          effectName: `${eff.baseEffect || 'Effect'} ${eff.ranks || 1}`,
          effectBaseName: eff.baseEffect || sp.name || 'Effect',
          mechanics: includeMech ? formatEffectMechanics(eff) : '',
          details: combinedDetails,
          costBadge: `${totalComboCost} PP`,
          effectRuleDesc: sRules.effectRuleDesc,
          effectRuleDescs: sRules.effectRuleDescs,
          modifierRules: combinedModifierRules
        });

        overflowSubEntries.forEach(of => subEntries.push(of));
      }

      // Alternate effects on this device sub-power (if any)
      if (Array.isArray(sp.alternateEffects)) {
        sp.alternateEffects.forEach(alt => {
          const altEff = alt.effect || alt;
          const altCost = alt.isDynamic ? 2 : 1;
          const altRules = resolveEffectRulesBlock(altEff);
          const altSummary = formatEffectInlineSummary(altEff, options);

          subEntries.push({
            label: `Alternate Effect: ${alt.name || altEff.baseEffect}`,
            effectName: `${altEff.baseEffect || 'Effect'} ${altEff.ranks || 1}`,
            effectBaseName: altEff.baseEffect || alt.name || 'Effect',
            mechanics: includeMech ? formatEffectMechanics(altEff) : '',
            details: altSummary,
            costBadge: `${altCost} PP Slot`,
            effectRuleDesc: altRules.effectRuleDesc,
            effectRuleDescs: altRules.effectRuleDescs,
            modifierRules: altRules.modifierRules
          });

          const altLinked = Array.isArray(alt.linkedEffects) ? alt.linkedEffects : (Array.isArray(altEff.linkedEffects) ? altEff.linkedEffects : []);
          altLinked.forEach(ale => {
            const item = formatLinkedSubEntry(ale, options);
            if (item) subEntries.push(item);
          });
        });
      }
    });

    if (Array.isArray(power.linkedEffects)) {
      power.linkedEffects.forEach(le => {
        const item = formatLinkedSubEntry(le, options);
        if (item) subEntries.push(item);
      });
    }

    const specLine = [
      `Device Toughness ${toughness}`,
      `Discount: -${discPerFive} PP per 5 PP`,
      activation ? activation.replace(/^Activation:\s*/i, '') : '',
      deviceDesc
    ].filter(Boolean).join(' • ');

    return {
      title: name,
      totalCost: cost,
      structureBadge: badge,
      descriptorsText: descriptors,
      mainLine: descriptors,
      mechanicsLine: includeMech ? specLine : '',
      modifiersLine: '',
      specialConfigLine: '',
      effectBaseName: '',
      effectRuleDesc: '',
      effectRuleDescs: [],
      modifierRules: [],
      subEntries,
      summaryText: `${name}: ${badge} [${cost} PP] • ${subEntries.length} systems installed`
    };
  }

  if (type === 'compound') {
    const compoundEffects = power.compoundEffects || [];
    const hasLinked = compoundEffects.some(cp => cp.isLinked) || (Array.isArray(power.linkedEffects) && power.linkedEffects.length > 0);
    const badge = hasLinked ? 'COMPOUND (LINKED COMBO)' : `COMPOUND (${compoundEffects.length} EFFECTS)`;

    const subEntries = [];
    compoundEffects.forEach((cp, idx) => {
      const eff = cp.effect || cp;
      const cCost = calculateEffectCost(eff, 0)?.totalCost || calculatePowerTotalCost(cp) || eff.cost || 0;
      const tag = cp.isPrimaryAction ? 'Primary Action' : (cp.isLinked ? 'Linked Effect' : `Trait ${idx + 1}`);
      const cRules = resolveEffectRulesBlock(eff);
      const cSummary = formatEffectInlineSummary(eff, options);

      const rawCpName = (cp.name || eff.baseEffect || '').trim();
      const cleanCpName = rawCpName.replace(/\s*[\(\[]linked(?: effect)?[\)\]]\s*$/i, '').trim() || eff.baseEffect;
      subEntries.push({
        label: `${tag}: ${cleanCpName}`,
        effectName: `${eff.baseEffect || 'Effect'} ${eff.ranks || 1}`,
        effectBaseName: eff.baseEffect || cleanCpName || 'Effect',
        mechanics: includeMech ? formatEffectMechanics(eff) : '',
        details: cSummary,
        costBadge: `${cCost} PP`,
        effectRuleDesc: cRules.effectRuleDesc,
        effectRuleDescs: cRules.effectRuleDescs,
        modifierRules: cRules.modifierRules
      });

      const cpLinked = Array.isArray(cp.linkedEffects) ? cp.linkedEffects : (Array.isArray(eff.linkedEffects) ? eff.linkedEffects : []);
      cpLinked.forEach(le => {
        const item = formatLinkedSubEntry(le, options);
        if (item) subEntries.push(item);
      });
    });

    if (Array.isArray(power.linkedEffects)) {
      power.linkedEffects.forEach(le => {
        const item = formatLinkedSubEntry(le, options);
        if (item) subEntries.push(item);
      });
    }

    const sharedMods = formatModifiers({ extras: power.sharedModifiers || [], flaws: [] });
    const sharedRules = resolveEffectRulesBlock({ extras: power.sharedModifiers || [], flaws: [] });

    return {
      title: name,
      totalCost: cost,
      structureBadge: badge,
      descriptorsText: descriptors,
      mainLine: descriptors,
      modifiersLine: [sharedMods, activation].filter(Boolean).join(' • '),
      specialConfigLine: '',
      effectBaseName: '',
      effectRuleDesc: '',
      effectRuleDescs: [],
      modifierRules: sharedRules.modifierRules,
      subEntries,
      summaryText: `${name}: ${badge} [${cost} PP]`
    };
  }

  const hasAlternateEffects = Array.isArray(power.alternateEffects) && power.alternateEffects.length > 0;
  if (type === 'array' || hasAlternateEffects) {
    const mainEff = power.mainEffect || power;
    const mainBase = mainEff.baseEffect || 'Effect';
    const mainRanks = mainEff.ranks || 1;
    const mainMech = includeMech ? formatEffectMechanics(mainEff) : '';
    const mainMods = formatModifiers(mainEff);
    const mainRules = resolveEffectRulesBlock(mainEff);

    const subEntries = [];

    const primaryLinked = Array.isArray(power.linkedEffects) && power.linkedEffects.length > 0
      ? power.linkedEffects
      : (Array.isArray(mainEff.linkedEffects) ? mainEff.linkedEffects : []);

    primaryLinked.forEach(le => {
      const item = formatLinkedSubEntry(le, options);
      if (item) subEntries.push(item);
    });

    (power.alternateEffects || []).forEach(alt => {
      const altEff = alt.effect || alt;
      const isDynamic = Boolean(alt.isDynamic || alt.dynamic);
      const slotCost = isDynamic ? 2 : 1;
      const altRules = resolveEffectRulesBlock(altEff);
      const altSummary = formatEffectInlineSummary(altEff, options);

      subEntries.push({
        label: `Alternate Effect: ${alt.name || altEff.baseEffect}`,
        effectName: `${altEff.baseEffect || 'Effect'} ${altEff.ranks || 1}`,
        effectBaseName: altEff.baseEffect || alt.name || 'Effect',
        mechanics: includeMech ? formatEffectMechanics(altEff) : '',
        details: altSummary,
        costBadge: `${slotCost} PP Slot`,
        effectRuleDesc: altRules.effectRuleDesc,
        effectRuleDescs: altRules.effectRuleDescs,
        modifierRules: altRules.modifierRules
      });

      const altLinked = Array.isArray(alt.linkedEffects) ? alt.linkedEffects : (Array.isArray(altEff.linkedEffects) ? altEff.linkedEffects : []);
      altLinked.forEach(ale => {
        const item = formatLinkedSubEntry(ale, options);
        if (item) subEntries.push(item);
      });
    });

    const altCount = (power.alternateEffects || []).length;
    const hasLinked = primaryLinked.length > 0 || (power.alternateEffects || []).some(alt => {
      const ae = alt.effect || alt;
      return (alt.linkedEffects && alt.linkedEffects.length > 0) || (ae.linkedEffects && ae.linkedEffects.length > 0);
    });
    const badge = hasLinked ? `ARRAY (${altCount + 1} MODES • LINKED)` : `ARRAY (${altCount + 1} MODES)`;

    return {
      title: name,
      totalCost: cost,
      structureBadge: badge,
      descriptorsText: descriptors,
      mainLine: descriptors ? `${mainBase} ${mainRanks} ${descriptors}` : `${mainBase} ${mainRanks}`,
      mechanicsLine: mainMech,
      modifiersLine: [mainMods, activation].filter(Boolean).join(' • '),
      specialConfigLine: resolveSpecialConfig(mainEff),
      effectBaseName: mainBase,
      effectRuleDesc: mainRules.effectRuleDesc,
      effectRuleDescs: mainRules.effectRuleDescs,
      modifierRules: mainRules.modifierRules,
      subEntries,
      summaryText: `${name}: Array [${cost} PP] • Primary: ${mainBase} ${mainRanks}`
    };
  }

  const eff = power.mainEffect || power;
  const base = eff.baseEffect || 'Effect';
  const ranks = eff.ranks || 1;
  const mech = includeMech ? formatEffectMechanics(eff) : '';
  const mods = formatModifiers(eff);
  const rules = resolveEffectRulesBlock(eff);
  const combinedModifierRules = [...rules.modifierRules];

  const subEntries = [];
  const linkedList = Array.isArray(power.linkedEffects) && power.linkedEffects.length > 0
    ? power.linkedEffects
    : (Array.isArray(eff.linkedEffects) ? eff.linkedEffects : []);

  let displayMainLine = descriptors ? `${base} ${ranks} ${descriptors}` : `${base} ${ranks}`;
  let displayTotalCost = cost;

  if (linkedList.length > 0) {
    const inlineLinked = [];

    linkedList.forEach(le => {
      const leEff = le.effect || le;
      const leCost = calculateEffectCost(leEff, 0)?.totalCost || leEff.cost || 0;
      const leRules = resolveEffectRulesBlock(leEff);

      const rawLName = (le.name || '').trim()
        .replace(/^linked\s*:\s*/i, '')
        .replace(/\s*[\(\[]linked(?: effect)?[\)\]]\s*$/i, '')
        .trim();
      const isSame = !rawLName || rawLName.toLowerCase() === (leEff.baseEffect || '').toLowerCase();
      const leSummary = formatEffectInlineSummary(leEff, options);
      const leText = isSame ? leSummary : `${rawLName} (${leSummary})`;

      const prospective = [displayMainLine, ...inlineLinked, leText].join(' & ');
      if (prospective.length <= 95 && subEntries.length === 0) {
        inlineLinked.push(leText);
        if (leRules.modifierRules?.length) {
          for (const mr of leRules.modifierRules) {
            if (!combinedModifierRules.some(c => c.name.toLowerCase() === mr.name.toLowerCase())) {
              combinedModifierRules.push(mr);
            }
          }
        }
      } else {
        subEntries.push({
          label: rawLName || leEff.baseEffect || 'Effect',
          effectName: `${leEff.baseEffect || 'Effect'} ${leEff.ranks || 1}`,
          effectBaseName: leEff.baseEffect || rawLName || 'Effect',
          mechanics: includeMech ? formatEffectMechanics(leEff) : '',
          details: leSummary,
          costBadge: `${leCost} PP`,
          effectRuleDesc: leRules.effectRuleDesc,
          effectRuleDescs: leRules.effectRuleDescs,
          modifierRules: leRules.modifierRules,
          isLinked: true
        });
      }
    });

    if (inlineLinked.length > 0) {
      displayMainLine = [displayMainLine, ...inlineLinked].join(' & ');
    }
  }

  const hasLinked = linkedList.length > 0;
  const structureBadge = hasLinked ? 'LINKED COMBO' : '';

  return {
    title: name,
    totalCost: displayTotalCost,
    structureBadge,
    descriptorsText: descriptors,
    mainLine: displayMainLine,
    mechanicsLine: mech,
    modifiersLine: [mods, activation].filter(Boolean).join(' • '),
    specialConfigLine: resolveSpecialConfig(eff),
    effectBaseName: base,
    effectRuleDesc: rules.effectRuleDesc,
    effectRuleDescs: rules.effectRuleDescs,
    modifierRules: combinedModifierRules,
    subEntries,
    summaryText: hasLinked
      ? `${name}: ${displayMainLine} [${displayTotalCost} PP]`
      : `${name}: ${base} ${ranks} [${displayTotalCost} PP]`
  };
}


