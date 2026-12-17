import { compileExportData, formatMod } from './helpers.js';

/**
 * Builds clean, comprehensive Plain Text character sheet adhering to the
 * Official M&M 3E Deluxe Rulebook section order, customizable via granular options.
 *
 * @param {Object} character - Character object
 * @param {Object} heroStore - Store instance
 * @param {Object} options - Granular export options or { mode: 'compact' | 'exhaustive' }
 * @returns {String} Formatted plain text character sheet
 */
export function buildPlainTextSheet(character, heroStore, options = {}) {
  const data = compileExportData(character, heroStore, options);
  const opts = data.options;

  const divider = '================================================================================';
  const subDivider = '--------------------------------------------------------------------------------';

  let txt = `${divider}\n`;
  txt += `${data.identity.name.toUpperCase()} (POWER LEVEL ${data.identity.powerLevel})\n`;
  txt += `${divider}\n`;
  txt += `Real Identity: ${data.identity.realIdentity} (${data.identity.identityType})\n`;
  txt += `Player: ${data.identity.player} | Group Affiliation: ${data.identity.affiliation} | Base of Operations: ${data.identity.baseOfOperations}\n`;

  if (data.identity.demographics.length > 0) {
    txt += `${data.identity.demographics.map(d => `${d.label}: ${d.value}`).join(' | ')}\n`;
  }
  txt += `Hero Points: ${data.identity.heroPoints}\n\n`;

  txt += `${subDivider}\n`;
  txt += `POWER POINT ACCOUNTING\n`;
  txt += `${subDivider}\n`;
  txt += `Abilities:   ${String(data.ppAccounting.abilitiesCost).padStart(3)} PP\n`;
  txt += `Defenses:    ${String(data.ppAccounting.defensesCost).padStart(3)} PP\n`;
  txt += `Skills:      ${String(data.ppAccounting.skillsCost).padStart(3)} PP (${data.ppAccounting.totalSkillRanks} ranks)\n`;
  txt += `Advantages:  ${String(data.ppAccounting.advantagesCost).padStart(3)} PP\n`;
  txt += `Powers:      ${String(data.ppAccounting.powersCost).padStart(3)} PP\n`;
  txt += `${subDivider}\n`;
  txt += `TOTAL SPENT: ${data.ppAccounting.totalSpent} / ${data.ppAccounting.totalBudget} PP (${data.ppAccounting.remaining} PP Remaining)\n\n`;

  if (opts.showAbilities) {
    txt += `${subDivider}\n`;
    txt += `ABILITIES (${data.ppAccounting.abilitiesCost} PP)\n`;
    txt += `${subDivider}\n`;
    txt += `${'Ability'.padEnd(16)}${'Rank'.padStart(6)}   ${'Base'.padStart(6)}   ${'Enhanced'.padStart(8)}   ${'Cost'.padStart(6)}\n`;
    data.abilities.forEach(abl => {
      const ablLabel = `${abl.code} ${abl.name}`.padEnd(16);
      const rankStr = abl.mod.padStart(6);
      const baseStr = String(abl.baseRank).padStart(6);
      const enhStr = (abl.enhRank > 0 ? `+${abl.enhRank}` : '-').padStart(8);
      const costStr = `${abl.cost} PP`.padStart(6);
      txt += `${ablLabel}${rankStr}   ${baseStr}   ${enhStr}   ${costStr}\n`;
    });
    txt += `\n`;
  }

  if (opts.showDefenses) {
    txt += `${subDivider}\n`;
    txt += `DEFENSES (${data.ppAccounting.defensesCost} PP)\n`;
    txt += `${subDivider}\n`;
    txt += `${'Defense'.padEnd(12)}${'Total'.padStart(6)}   ${'Base Ability'.padEnd(16)}${'Bought'.padStart(7)}   Notes / Bonuses\n`;
    data.defenses.forEach(def => {
      const nameStr = def.name.padEnd(12);
      const totalStr = def.totalDisplay.padStart(6);
      const baseStr = def.baseAbility.padEnd(16);
      const boughtStr = (def.bought > 0 ? `+${def.bought}` : '-').padStart(7);
      txt += `${nameStr}${totalStr}   ${baseStr}${boughtStr}   ${def.notes}\n`;
    });
    txt += `\n`;
  }

  if (opts.showOffense) {
    txt += `${subDivider}\n`;
    txt += `OFFENSE & INITIATIVE\n`;
    txt += `${subDivider}\n`;
    txt += `Initiative: ${data.offense.initiative.total} (${data.offense.initiative.notes})\n\n`;
    if (data.offense.attacks.length > 0) {
      const nameCol = Math.max(24, ...data.offense.attacks.map(a => String(a.name || '').length)) + 2;
      const effCol = Math.max(20, ...data.offense.attacks.map(a => String(a.effectDesc || '').length)) + 2;
      const dcCol = Math.max(22, ...data.offense.attacks.map(a => String(a.dcStr || '').length)) + 2;
      txt += `${'Attack Name'.padEnd(nameCol)}${'Bonus'.padStart(6)}   ${'Effect & Rank'.padEnd(effCol)}${'DC & Resistance'.padEnd(dcCol)}Range & Crit\n`;
      data.offense.attacks.forEach(atk => {
        const atkName = String(atk.name || '').padEnd(nameCol);
        const bonus = String(atk.bonusStr || '').padStart(6);
        const eff = String(atk.effectDesc || '').padEnd(effCol);
        const dc = String(atk.dcStr || '').padEnd(dcCol);
        txt += `${atkName}${bonus}   ${eff}${dc}${atk.rangeCrit}\n`;
      });
      txt += `\n`;
    }
  }

  if (opts.showAdvantages) {
    txt += `${subDivider}\n`;
    txt += `ADVANTAGES (${data.ppAccounting.advantagesCost} PP)\n`;
    txt += `${subDivider}\n`;
    if (data.advantages.length === 0) {
      txt += `No advantages purchased.\n\n`;
    } else {
      const advLabels = data.advantages.map(a => a.label);
      let line = '';
      advLabels.forEach((label, idx) => {
        const separator = idx === advLabels.length - 1 ? '' : ', ';
        if ((line + label + separator).length > 78) {
          txt += `${line}\n`;
          line = label + separator;
        } else {
          line += label + separator;
        }
      });
      if (line) txt += `${line}\n`;
      txt += `\n`;
    }
  }

  if (opts.showSkills) {
    txt += `${subDivider}\n`;
    const modeLabel = opts.skillsMode === 'trained' ? 'TRAINED SKILLS' : 'SKILLS';
    txt += `${modeLabel} (${data.ppAccounting.skillsCost} PP / ${data.ppAccounting.totalSkillRanks} RANKS)\n`;
    txt += `${subDivider}\n`;
    if (data.skills.length === 0) {
      txt += `No trained skills registered.\n\n`;
    } else {
      const skillCol = Math.max(26, ...data.skills.map(sk => String(sk.displayName || '').length)) + 2;
      txt += `${'Skill Name'.padEnd(skillCol)}${'Total'.padStart(6)}   ${'Ranks'.padStart(6)}   ${'Ability'.padEnd(14)}Bonuses\n`;
      data.skills.forEach(sk => {
        const nameStr = String(sk.displayName || '').padEnd(skillCol);
        const totalStr = (sk.isAbsent ? '-' : formatMod(sk.totalBonus)).padStart(6);
        const rankStr = String(sk.ranks).padStart(6);
        const ablStr = (sk.isAbsent ? `${sk.abilityCode} (-)` : `${sk.abilityCode} (${formatMod(sk.abilityMod)})`).padEnd(14);
        const bonusParts = [];
        if (sk.enhBonus > 0) bonusParts.push(`+${sk.enhBonus} Enh`);
        if (sk.advBonus > 0) bonusParts.push(`+${sk.advBonus} Adv`);
        const enhStr = bonusParts.length > 0 ? bonusParts.join(', ') : '-';
        txt += `${nameStr}${totalStr}   ${rankStr}   ${ablStr}${enhStr}\n`;
      });
      txt += `\n`;
    }
  }

  if (opts.showPowers) {
    txt += `${subDivider}\n`;
    txt += `POWERS & DEVICES (${data.ppAccounting.powersCost} PP)\n`;
    txt += `${subDivider}\n`;
    if (data.powers.length === 0) {
      txt += `No powers purchased.\n\n`;
    } else {
      data.powers.forEach((p, idx) => {
        const costBadge = `[${p.totalCost} PP]`;
        const badge = p.structureBadge ? ` [${p.structureBadge}]` : '';
        const desc = p.descriptorsText ? ` ${p.descriptorsText}` : '';
        txt += `${idx + 1}. ${p.title}${badge} ${costBadge}${desc}\n`;

        const showMech = opts.powerMechanics;
        const showEffRules = opts.effectRules;
        const showModRules = opts.modifierRules;

        if (showEffRules || showModRules) {
          if (p.mainLine && p.mainLine !== p.descriptorsText) txt += `   Effect: ${p.mainLine}\n`;
          if (showMech && p.mechanicsLine) txt += `   Mechanics: ${p.mechanicsLine}\n`;
          if (p.modifiersLine) txt += `   Modifiers: ${p.modifiersLine}\n`;
          if (showMech && p.specialConfigLine) txt += `   Configuration: ${p.specialConfigLine}\n`;
          if (showEffRules && p.effectRuleDescs && p.effectRuleDescs.length > 0) {
            p.effectRuleDescs.forEach(r => txt += `   * Rule: ${r}\n`);
          }
          if (showModRules && p.modifierRules && p.modifierRules.length > 0) {
            p.modifierRules.forEach(m => txt += `   * Modifier (${m.name}): ${m.desc}\n`);
          }
          if (p.subEntries && p.subEntries.length > 0) {
            p.subEntries.forEach(sub => {
              if (sub.isLinked) {
                txt += `       ${sub.label}: ${sub.details || sub.effectName} [${sub.costBadge}]\n`;
                if (showMech && sub.mechanics) txt += `         Mechanics: ${sub.mechanics}\n`;
                if (showEffRules && sub.effectRuleDescs && sub.effectRuleDescs.length > 0) {
                  sub.effectRuleDescs.forEach(r => txt += `         * Rule: ${r}\n`);
                }
                if (showModRules && sub.modifierRules && sub.modifierRules.length > 0) {
                  sub.modifierRules.forEach(m => txt += `         * Modifier (${m.name}): ${m.desc}\n`);
                }
              } else {
                txt += `   • ${sub.label}: ${sub.details || sub.effectName} [${sub.costBadge}]\n`;
                if (showMech && sub.mechanics) txt += `     Mechanics: ${sub.mechanics}\n`;
                if (showEffRules && sub.effectRuleDescs && sub.effectRuleDescs.length > 0) {
                  sub.effectRuleDescs.forEach(r => txt += `     * Rule: ${r}\n`);
                }
                if (showModRules && sub.modifierRules && sub.modifierRules.length > 0) {
                  sub.modifierRules.forEach(m => txt += `     * Modifier (${m.name}): ${m.desc}\n`);
                }
              }
            });
          }
        } else {
          const summaryParts = [
            (p.mainLine && p.mainLine !== p.descriptorsText) ? p.mainLine : null,
            showMech ? p.specialConfigLine : null,
            showMech ? p.mechanicsLine : null,
            p.modifiersLine
          ].filter(Boolean);
          if (summaryParts.length > 0) txt += `   ${summaryParts.join(' • ')}\n`;

          if (p.subEntries && p.subEntries.length > 0) {
            p.subEntries.forEach(sub => {
              if (sub.isLinked) {
                txt += `       ${sub.label}: ${sub.details || sub.effectName} [${sub.costBadge}]\n`;
              } else {
                txt += `   • ${sub.label}: ${sub.details || sub.effectName} [${sub.costBadge}]\n`;
              }
            });
          }
        }
        txt += `\n`;
      });
    }
  }

  // Movement Modes
  if (opts.showMovement && data.movement.length > 0) {
    txt += `Movement Modes:\n`;
    data.movement.forEach(m => {
      txt += `- ${m.name}: ${m.speed}\n`;
    });
    txt += `\n`;
  }

  if (opts.showEquipment) {
    txt += `${subDivider}\n`;
    txt += `EQUIPMENT, VEHICLES & HEADQUARTERS (${data.equipment.totalEP} / ${data.equipment.maxEP} EP)\n`;
    txt += `${subDivider}\n`;
    if (!data.equipment.categories || data.equipment.categories.length === 0) {
      txt += `No equipment, vehicles, or headquarters registered.\n\n`;
    } else {
      data.equipment.categories.forEach(cat => {
        txt += `${cat.label.toUpperCase()} (${cat.totalEP} EP):\n`;
        cat.items.forEach(r => {
          const statusStr = r.statusLabel ? ` [Status: ${r.statusLabel}]` : '';
          const slotStr = r.activeSlotName ? ` [Active: ${r.activeSlotName}]` : '';
          txt += `• ${r.name} (${r.subtypeLabel}, ${r.cost} EP)${slotStr}${statusStr}\n`;
          if (r.tacticalSummary) {
            txt += `  Stats: ${r.tacticalSummary}\n`;
          }
          if (r.desc) {
            txt += `  Desc:  ${r.desc}\n`;
          }
          if (r.arrayModes && r.arrayModes.length > 0) {
            r.arrayModes.forEach(alt => {
              const altStats = alt.tacticalSummary ? ` - ${alt.tacticalSummary}` : '';
              txt += `  Alt Mode: ${alt.name} (${alt.cost} EP)${altStats}\n`;
            });
          }
        });
        txt += `\n`;
      });
    }
  }

  if (opts.showComplications) {
    txt += `${subDivider}\n`;
    txt += `MOTIVATIONS & COMPLICATIONS\n`;
    txt += `${subDivider}\n`;
    if (data.complications.all.length === 0) {
      txt += `No complications defined.\n\n`;
    } else {
      if (data.complications.motivations.length > 0) {
        txt += `Motivations:\n`;
        data.complications.motivations.forEach(m => {
          txt += `- ${m.name}: ${m.desc || 'No description provided.'}\n`;
        });
        txt += `\n`;
      }
      if (data.complications.complications.length > 0) {
        txt += `Complications:\n`;
        data.complications.complications.forEach(c => {
          const typeLabel = c.type && c.type !== 'Complication' ? ` (${c.type})` : '';
          txt += `- ${c.name}${typeLabel}: ${c.desc || 'No description provided.'}\n`;
        });
        txt += `\n`;
      }
    }
  }

  if (opts.showNotes && data.notes && data.notes.trim()) {
    txt += `${subDivider}\n`;
    txt += `BACKGROUND STORY, TACTICS & NOTES\n`;
    txt += `${subDivider}\n`;
    txt += `${data.notes.trim()}\n\n`;
  }

  return txt;
}
