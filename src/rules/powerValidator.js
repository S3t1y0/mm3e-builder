import { createEmptyEffect, normalizePower } from './powerNormalizer.js';
import { calculateEffectCost, resolveEffectRangeDetails } from './powerCalculator.js';

const ACTION_ORDER = { 'None': 0, 'Reaction': 1, 'Free': 2, 'Move': 3, 'Standard': 4 };

/**
 * Validates whether an alternate effect slot fits within the array capacity
 * and satisfies M&M 3e Permanent restriction (Permanent effects cannot be in Arrays).
 */
export function validateArraySlot(mainEffectCost, alternateEffect, alternateLinkedEffects = [], mainEffect = null) {
  const baseCost = calculateEffectCost(alternateEffect || createEmptyEffect()).totalCost;
  const linkedCost = Array.isArray(alternateLinkedEffects)
    ? alternateLinkedEffects.reduce((sum, le) => sum + calculateEffectCost(le).totalCost, 0)
    : 0;
  const altCost = baseCost + linkedCost;
  const hasPermanentSlot = (alternateEffect?.duration === 'Permanent') ||
    (Array.isArray(alternateLinkedEffects) && alternateLinkedEffects.some(le => le?.duration === 'Permanent'));
  const hasPermanentBase = mainEffect?.duration === 'Permanent';
  const isPermanentViolation = hasPermanentBase || hasPermanentSlot;
  return {
    isValid: !isPermanentViolation && altCost <= mainEffectCost,
    isPermanentViolation,
    reason: isPermanentViolation ? 'Permanent effects cannot have Alternate Effects or be Alternate Effects in an Array.' : '',
    slotCost: altCost,
    baseCost,
    linkedCost,
    capacity: mainEffectCost,
    headroom: mainEffectCost - altCost,
    overflow: Math.max(0, altCost - mainEffectCost)
  };
}

/**
 * Validates whether a linked effect satisfies M&M 3e rules:
 * Linked effects must operate at the same effective range; the combined action is the longest component action.
 */
export function validateLinkedEffect(mainEffect, linkedEffect) {
  if (!mainEffect || !linkedEffect) return { isValid: true, matchesRange: true, matchesAction: true, warnings: [] };
  const mainRange = resolveEffectRangeDetails(mainEffect).effectiveRange || mainEffect.range || 'Close';
  const linkedRange = resolveEffectRangeDetails(linkedEffect).effectiveRange || linkedEffect.range || 'Close';
  const matchesRange = mainRange === linkedRange;
  const mainAct = mainEffect.action || 'Standard';
  const linkedAct = linkedEffect.action || 'Standard';
  const matchesAction = mainAct === linkedAct;
  const longestAction = (ACTION_ORDER[mainAct] || 0) >= (ACTION_ORDER[linkedAct] || 0) ? mainAct : linkedAct;
  const warnings = [];
  if (!matchesRange) {
    warnings.push(`Range mismatch: Primary is ${mainRange} but Linked "${linkedEffect.name || linkedEffect.baseEffect}" is ${linkedRange}.`);
  }
  return {
    isValid: matchesRange,
    matchesRange,
    matchesAction,
    longestAction,
    warnings
  };
}

/**
 * Returns a range/action inspection note without mutating unpaid Duration, Action, or Range modifiers.
 */
export function syncLinkedEffectWithMain(mainEffect, linkedEffect) {
  return linkedEffect;
}

/**
 * Validates whether sub-effects in a Compound Power comply with M&M 3e Linked rules.
 */
export function validateCompoundPower(rawPower) {
  const power = normalizePower(rawPower);
  if (power.type !== 'compound') {
    return { isValid: true, warnings: [], linkedMismatchCount: 0 };
  }

  const primary = power.compoundEffects?.find(c => c.isPrimaryAction) || power.compoundEffects?.[0];
  const pRange = primary?.effect ? resolveEffectRangeDetails(primary.effect).effectiveRange : 'Close';
  const pAction = primary?.effect?.action || 'Standard';
  const warnings = [];

  (power.compoundEffects || []).forEach(item => {
    const parentRange = resolveEffectRangeDetails(item.effect).effectiveRange;
    (item.linkedEffects || []).forEach(linked => {
      const check = validateLinkedEffect(item.effect, linked);
      if (!check.isValid) {
        warnings.push({ message: check.warnings[0] || `Range mismatch on ${item.name} (${parentRange}).` });
      }
    });
  });

  return {
    isValid: warnings.length === 0,
    warnings,
    linkedMismatchCount: warnings.length,
    primaryRange: pRange,
    primaryAction: pAction
  };
}

/**
 * Marks the primary action component cleanly without mutating paid range/action/duration stats for free.
 */
export function harmonizeCompoundEffects(rawPower, primaryIdx = 0) {
  const power = JSON.parse(JSON.stringify(rawPower));
  if (!Array.isArray(power.compoundEffects) || power.compoundEffects.length === 0) return power;

  const pIdx = Math.max(0, Math.min(primaryIdx, power.compoundEffects.length - 1));
  power.compoundEffects.forEach((item, idx) => {
    item.isPrimaryAction = idx === pIdx;
  });

  return power;
}
