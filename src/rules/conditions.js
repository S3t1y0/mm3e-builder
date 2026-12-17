// js/rules/conditions.js
import { formatMeasurementDistance } from './powerCalculator.js';

export const BASIC_CONDITIONS = [
  { name: 'Normal', desc: 'Unaffected by negative conditions; functioning normally.' },
  { name: 'Compelled', desc: 'Directed by an outside force; limited to free actions and one standard action per turn chosen by the controller.' },
  { name: 'Controlled', desc: 'No free will; all actions dictated by the controller.' },
  { name: 'Dazed', desc: 'Limited to free actions and a single standard action (or move action) per turn.' },
  { name: 'Debilitated', desc: 'One or more abilities lowered below -5.' },
  { name: 'Defenseless', desc: 'Active defense bonuses (Dodge & Parry) are 0. Attackers gain routine attacks or auto-criticals.', affectsDefense: true },
  { name: 'Disabled', desc: '-5 circumstance penalty on checks.' },
  { name: 'Fatigued', desc: 'Hindered. Recovers after an hour of rest.' },
  { name: 'Hindered', desc: 'Moves at half normal speed (-1 speed rank).' },
  { name: 'Immobile', desc: 'Movement speed is 0; cannot move from current spot.' },
  { name: 'Impaired', desc: '-2 circumstance penalty on checks.' },
  { name: 'Stunned', desc: 'Cannot take any actions, including free actions.' },
  { name: 'Transformed', desc: 'Some or all traits altered by outside agency.' },
  { name: 'Unaware', desc: 'Completely unaware of surroundings; unable to make interaction or Perception checks.' },
  { name: 'Vulnerable', desc: 'Active defenses (Dodge & Parry) are halved (rounded up).', affectsDefense: true },
  { name: 'Weakened', desc: 'Temporarily lost power points in a trait.' }
];

export const COMBINED_CONDITIONS = [
  { name: 'Asleep', components: ['Defenseless', 'Stunned', 'Unaware'], desc: 'Defenseless, stunned, and unaware. Hearing Perception check with 3+ degrees of success, sudden movement, or any effect allowing a resistance check wakes character.' },
  { name: 'Blind', components: ['Hindered', 'Unaware', 'Vulnerable'], desc: 'Visual concealment from everything; hindered, visually unaware, and vulnerable.' },
  { name: 'Bound', components: ['Defenseless', 'Immobile', 'Impaired'], desc: 'Defenseless, immobile, and impaired by restraints.' },
  { name: 'Deaf', components: ['Unaware'], desc: 'Total auditory concealment; unaware of sound.' },
  { name: 'Dying', components: ['Defenseless', 'Stunned', 'Unaware'], desc: 'Incapacitated and near death; Fortitude check DC 15 each round (2+ degrees stabilizes; 3+ total degrees of failure causes death).' },
  { name: 'Entranced', components: ['Stunned'], desc: 'Stunned, taking no actions other than paying attention to the entrancing effect.' },
  { name: 'Exhausted', components: ['Impaired', 'Hindered'], desc: 'Near collapse; impaired and hindered. Recovers after 1 hour rest.' },
  { name: 'Incapacitated', components: ['Defenseless', 'Stunned', 'Unaware'], desc: 'Defenseless, stunned, and unaware. Character falls prone.' },
  { name: 'Paralyzed', components: ['Defenseless', 'Immobile', 'Stunned'], desc: 'Defenseless, immobile, and physically stunned, but mentally aware.' },
  { name: 'Prone', components: ['Hindered'], desc: 'Lying on ground; -5 close attack penalty, opponents gain +5 to close attacks and -5 to ranged attacks against you.' },
  { name: 'Restrained', components: ['Hindered', 'Vulnerable'], desc: 'Hindered and vulnerable due to grappling or physical hold.' },
  { name: 'Staggered', components: ['Dazed', 'Hindered'], desc: 'Dazed and hindered; limited to one standard action per turn.' },
  { name: 'Surprised', components: ['Stunned', 'Vulnerable'], desc: 'Stunned and vulnerable until character gets a turn to react.' }
];

export const CONDITION_BRIEF_EFFECTS = {
  Compelled: 'Directed Actions',
  Controlled: 'No Free Will',
  Dazed: '1 Action Max',
  Debilitated: 'Trait < -5',
  Defenseless: 'Defenses: 0',
  Disabled: '-5 Checks',
  Fatigued: 'Half Speed',
  Hindered: 'Half Speed',
  Immobile: 'Speed: 0',
  Impaired: '-2 Checks',
  Stunned: 'No Actions',
  Transformed: 'Traits Altered',
  Unaware: 'No Perception',
  Vulnerable: 'Defenses Halved',
  Weakened: 'Trait Lowered',
  Asleep: 'Defenseless • Stunned',
  Blind: 'Vulnerable • Half Speed',
  Bound: 'Defenseless • Speed 0',
  Deaf: 'Unaware of Sound',
  Dying: 'Fortitude DC 15',
  Entranced: 'Stunned (Focused on Effect)',
  Exhausted: '-2 Checks • Half Speed',
  Incapacitated: 'Defenseless • Stunned',
  Paralyzed: 'Defenseless • Speed 0',
  Prone: '-5 Close Atk • Foes +5 Close / -5 Ranged • Hindered',
  Restrained: 'Vulnerable • Half Speed',
  Staggered: 'Dazed • Half Speed',
  Surprised: 'Defenses Halved • Stunned'
};

export const DEBILITATED_EFFECTS = {
  STR: {
    key: 'STR',
    name: 'Strength',
    components: ['Defenseless', 'Immobile', 'Stunned'],
    brief: 'Collapsed • Stunned',
    desc: 'Collapsed; defenseless, immobile, and stunned, but mentally aware.'
  },
  AGL: {
    key: 'AGL',
    name: 'Agility',
    components: ['Defenseless', 'Immobile', 'Stunned'],
    brief: 'Collapsed • Stunned',
    desc: 'Collapsed; defenseless, immobile, and stunned, but mentally aware.'
  },
  DEX: {
    key: 'DEX',
    name: 'Dexterity',
    components: ['Defenseless', 'Immobile', 'Stunned'],
    brief: 'Collapsed • Stunned',
    desc: 'Collapsed; defenseless, immobile, and stunned, but mentally aware.'
  },
  STA: {
    key: 'STA',
    name: 'Stamina',
    components: ['Dying'],
    brief: 'Dying (-5 Fortitude)',
    desc: 'Mortal danger; dying with an additional -5 modifier on Fortitude checks.'
  },
  FGT: {
    key: 'FGT',
    name: 'Fighting',
    components: ['Dazed', 'Defenseless'],
    brief: 'Dazed • No Close Atk',
    desc: 'Dazed and defenseless; cannot make close attacks.'
  },
  INT: {
    key: 'INT',
    name: 'Intellect',
    components: ['Unaware'],
    brief: 'Unaware',
    desc: 'Complete loss of intellect and cognition; unaware.'
  },
  AWE: {
    key: 'AWE',
    name: 'Awareness',
    components: ['Unaware'],
    brief: 'Unaware',
    desc: 'Complete loss of sensory perception and intuition; unaware.'
  },
  PRE: {
    key: 'PRE',
    name: 'Presence',
    components: ['Unaware'],
    brief: 'Unaware',
    desc: 'Complete loss of personality and willpower; unaware.'
  }
};

// UI highlight set for severe-impact conditions (not an official SRD rule category)
const HIGH_IMPACT_CONDITION_STYLES = new Set([
  'Stunned', 'Defenseless', 'Immobile', 'Disabled', 'Incapacitated',
  'Paralyzed', 'Asleep', 'Dying'
]);

export function getConditionBriefEffect(name) {
  if (!name) return '';
  if (name.startsWith('Debilitated:')) {
    const code = name.split(':')[1]?.toUpperCase();
    return DEBILITATED_EFFECTS[code]?.brief || 'Trait < -5';
  }
  return CONDITION_BRIEF_EFFECTS[name] || '';
}

export function isConditionSevere(name) {
  if (!name) return false;
  if (name.startsWith('Debilitated:')) return true;
  return HIGH_IMPACT_CONDITION_STYLES.has(name);
}

const COMBINED_MAP = Object.fromEntries(
  COMBINED_CONDITIONS.map(c => [c.name.toLowerCase(), c.components || []])
);

// Resolves combined conditions down to their constituent basic condition names
export function resolveActiveConditionSet(activeConditions = []) {
  const resolved = new Set();
  for (const raw of activeConditions) {
    if (!raw) continue;
    const name = raw.trim();
    resolved.add(name);

    if (name.startsWith('Debilitated:')) {
      const code = name.split(':')[1]?.toUpperCase();
      const deb = DEBILITATED_EFFECTS[code];
      if (deb) {
        resolved.add('Debilitated');
        for (const comp of deb.components) {
          resolved.add(comp);
          const subKey = comp.toLowerCase();
          const sub = COMBINED_MAP[subKey];
          if (Array.isArray(sub)) {
            for (const subComp of sub) {
              resolved.add(subComp);
            }
          }
        }
      }
    }

    const key = name.toLowerCase();
    const sub = COMBINED_MAP[key];
    if (Array.isArray(sub)) {
      for (const component of sub) {
        resolved.add(component);
      }
    }
  }
  return resolved;
}

// Computes real-time combat modifiers for defenses, speed, and checks based on M&M 3e rules
export function calculateConditionModifiers({
  activeConditions = [],
  injuries = 0,
  defenses = {},
  speedRank = 0,
  defensiveRollBonus = 0
}) {
  const condSet = resolveActiveConditionSet(activeConditions);

  const isDefenseless = condSet.has('Defenseless');
  const isVulnerable = !isDefenseless && condSet.has('Vulnerable');
  const isDisabled = condSet.has('Disabled');
  const isImpaired = !isDisabled && condSet.has('Impaired');
  const isImmobile = condSet.has('Immobile');
  const isHindered = !isImmobile && (condSet.has('Hindered') || condSet.has('Fatigued'));
  const isStunned = condSet.has('Stunned');
  const isDazed = !isStunned && condSet.has('Dazed');
  const isProne = condSet.has('Prone');
  const isUnaware = condSet.has('Unaware');

  // Check circumstance penalty (-5 if Disabled, -2 if Impaired)
  const checkPenalty = isDisabled ? -5 : (isImpaired ? -2 : 0);

  // Dodge calculation (null if Defense is absent due to absent Agility/Awareness)
  const effectiveDodge = defenses.DODGE === null
    ? null
    : (isDefenseless
      ? 0
      : (isVulnerable ? Math.ceil((Number(defenses.DODGE) || 0) / 2) : (Number(defenses.DODGE) || 0)));

  // Parry calculation (null if Defense is absent due to absent Awareness)
  // Note: Prone imposes -5 on the prone character's close attacks and +5/-5 on attackers' checks, without lowering Parry directly.
  const effectiveParry = defenses.PARRY === null
    ? null
    : (isDefenseless
      ? 0
      : (isVulnerable ? Math.ceil((Number(defenses.PARRY) || 0) / 2) : (Number(defenses.PARRY) || 0)));

  // Toughness calculation: -1 per injury, loses Defensive Roll if Vulnerable/Defenseless, plus Impaired/Disabled checkPenalty
  const baseToughness = Number(defenses.TOUGHNESS) || 0;
  const defRollLost = (isDefenseless || isVulnerable) ? (Number(defensiveRollBonus) || 0) : 0;
  const effectiveToughness = baseToughness - (Number(injuries) || 0) - defRollLost + checkPenalty;

  // Fortitude & Will (null if absent; circumstance penalty applies to resistance checks)
  const effectiveFortitude = defenses.FORTITUDE === null ? null : ((Number(defenses.FORTITUDE) || 0) + checkPenalty);
  const effectiveWill = defenses.WILL === null ? null : ((Number(defenses.WILL) || 0) + checkPenalty);

  // Speed calculation using SRD Measurements Table distances (negative ranks allowed)
  let effectiveSpeedRank = Number(speedRank) || 0;
  let speedText = formatMeasurementDistance(effectiveSpeedRank);
  let speedSub = `Rank ${effectiveSpeedRank}`;

  if (isImmobile) {
    effectiveSpeedRank = -Infinity;
    speedText = '0 ft.';
    speedSub = 'Immobile';
  } else if (isHindered) {
    effectiveSpeedRank = effectiveSpeedRank - 1;
    const dist = formatMeasurementDistance(effectiveSpeedRank);
    speedText = `Rank ${effectiveSpeedRank}`;
    speedSub = `${dist}/round (Half Speed)`;
  } else if (effectiveSpeedRank !== 0) {
    speedText = `Rank ${effectiveSpeedRank}`;
    speedSub = `${formatMeasurementDistance(effectiveSpeedRank)}/round`;
  } else {
    speedText = '30 ft.';
    speedSub = 'Rank 0';
  }

  // Action economy
  const actionState = isStunned ? 'stunned' : (isDazed ? 'dazed' : 'normal');

  // Debilitated abilities extraction
  const debilitatedAbilities = [];
  for (const c of activeConditions) {
    if (c && typeof c === 'string' && c.startsWith('Debilitated:')) {
      const code = c.split(':')[1]?.toUpperCase();
      if (code && !debilitatedAbilities.includes(code)) {
        debilitatedAbilities.push(code);
      }
    }
  }
  const isFgtDebilitated = debilitatedAbilities.includes('FGT');
  const isStaDebilitated = debilitatedAbilities.includes('STA');
  const cannotCloseAttack = isFgtDebilitated;

  // Attack penalties
  const closeAttackPenalty = checkPenalty + (isProne ? -5 : 0);
  const rangedAttackPenalty = checkPenalty;

  // Active status tags
  const tags = [];
  if (isDefenseless) tags.push({ label: 'Defenses: 0', type: 'danger', reason: 'Defenseless' });
  else if (isVulnerable) tags.push({ label: 'Defenses: Halved', type: 'warning', reason: 'Vulnerable' });
  if (defRollLost > 0) tags.push({ label: `Def Roll -${defRollLost}`, type: 'warning', reason: 'Defensive Roll Lost' });
  if (injuries > 0) tags.push({ label: `Toughness -${injuries}`, type: 'danger', reason: 'Damage Penalty' });
  if (checkPenalty < 0) tags.push({ label: `Checks ${checkPenalty}`, type: 'danger', reason: isDisabled ? 'Disabled' : 'Impaired' });
  if (isImmobile) tags.push({ label: 'Speed: 0', type: 'danger', reason: 'Immobile' });
  else if (isHindered) tags.push({ label: 'Speed: Halved', type: 'warning', reason: 'Hindered' });
  if (isStunned) tags.push({ label: 'No Actions', type: 'danger', reason: 'Stunned' });
  else if (isDazed) tags.push({ label: '1 Action / Turn', type: 'warning', reason: 'Dazed' });
  if (isProne) tags.push({ label: 'Prone (-5 Close Atk • Foes +5 Close / -5 Ranged)', type: 'warning', reason: 'Prone' });
  if (isUnaware) tags.push({ label: 'Unaware', type: 'warning', reason: 'Unaware' });
  const isDying = condSet.has('Dying');
  if (isDying) tags.push({ label: 'Dying (Fortitude DC 15)', type: 'danger', reason: 'Hero is near death. Fortitude DC 15 each round: 2+ degrees stabilizes, 3+ total degrees of failure causes death.' });

  if (isFgtDebilitated) {
    tags.push({ label: 'Debilitated Fighting: No Close Attacks', type: 'danger', reason: 'Fighting is debilitated below -5. Cannot make close attacks.' });
  }
  if (isStaDebilitated) {
    tags.push({ label: 'Debilitated Stamina: Dying (-5 Fortitude)', type: 'danger', reason: 'Stamina is debilitated below -5. Character is dying with -5 modifier to Fortitude checks.' });
  }
  for (const code of ['STR', 'AGL', 'DEX']) {
    if (debilitatedAbilities.includes(code)) {
      tags.push({ label: `Debilitated ${DEBILITATED_EFFECTS[code]?.name || code}: Collapsed`, type: 'danger', reason: 'Physical ability is debilitated below -5. Defenseless, immobile, and stunned.' });
    }
  }
  for (const code of ['INT', 'AWE', 'PRE']) {
    if (debilitatedAbilities.includes(code)) {
      tags.push({ label: `Debilitated ${DEBILITATED_EFFECTS[code]?.name || code}: Unaware`, type: 'danger', reason: 'Mental ability is debilitated below -5. Completely unaware.' });
    }
  }

  const hasMods = (
    isDefenseless ||
    isVulnerable ||
    injuries > 0 ||
    checkPenalty !== 0 ||
    isImmobile ||
    isHindered ||
    isStunned ||
    isDazed ||
    isProne ||
    isUnaware ||
    isDying ||
    debilitatedAbilities.length > 0 ||
    defRollLost > 0
  );

  return {
    isDefenseless,
    isVulnerable,
    isDisabled,
    isImpaired,
    isImmobile,
    isHindered,
    isStunned,
    isDazed,
    isProne,
    isUnaware,
    isDying,
    cannotCloseAttack,
    isFgtDebilitated,
    isStaDebilitated,
    debilitatedAbilities,
    defRollLost,
    checkPenalty,
    closeAttackPenalty,
    rangedAttackPenalty,
    actionState,
    hasMods,
    tags,
    effectiveDefenses: {
      DODGE: effectiveDodge,
      PARRY: effectiveParry,
      TOUGHNESS: effectiveToughness,
      FORTITUDE: effectiveFortitude,
      WILL: effectiveWill
    },
    effectiveSpeed: {
      rank: effectiveSpeedRank,
      val: speedText,
      sub: speedSub,
      isImmobile,
      isHindered
    }
  };
}

export const DYING_DC = 15;
export const DEATH_FAILURE_LIMIT = 3;

/**
 * Evaluates a Fortitude resistance check for a dying character per M&M 3e rules.
 * Target DC is 15.
 * - Success (2+ degrees, total >= 20): Character stabilizes (removes Dying, remains Incapacitated).
 * - Success (1 degree, total 15-19): Character survives round; remains Dying with no added failure.
 * - Failure (1 degree, total 10-14): +1 degree of failure.
 * - Failure (2 degrees, total 5-9): +2 degrees of failure.
 * - Failure (3+ degrees, total <= 4): +3 degrees of failure.
 * - Cumulative 3 degrees of failure = Death.
 */
export function evaluateDyingFortitudeCheck(checkTotal, dc = DYING_DC) {
  const numDC = parseInt(dc, 10) || 15;
  const total = parseInt(checkTotal, 10) || 0;
  const diff = total - numDC;

  if (diff >= 0) {
    const degrees = Math.floor(diff / 5) + 1;
    const isStabilized = degrees >= 2;
    const degSuffix = degrees === 1 ? '1st' : degrees === 2 ? '2nd' : degrees === 3 ? '3rd' : `${degrees}th`;
    return {
      isSuccess: true,
      degrees,
      isStabilized,
      failureDegreesAdded: 0,
      diff,
      text: isStabilized
        ? `Success (${degSuffix} Degree): Character stabilizes!`
        : `Success (${degSuffix} Degree): Character survives this round, remains dying.`
    };
  } else {
    const margin = numDC - total;
    const degrees = Math.floor((margin - 1) / 5) + 1;
    const degSuffix = degrees === 1 ? '1st' : degrees === 2 ? '2nd' : degrees === 3 ? '3rd' : `${degrees}th`;
    return {
      isSuccess: false,
      degrees,
      isStabilized: false,
      failureDegreesAdded: degrees,
      margin,
      text: `Failure (${degSuffix} Degree): +${degrees} failure degree(s).`
    };
  }
}

