import { compileExportData, formatMod } from './helpers.js';

/**
 * Builds clean, comprehensive BBCode summary for classic forums (Myth-Weavers, RPG boards)
 * adhering to the Official M&M 3E Deluxe Rulebook section order, customizable via granular options.
 *
 * @param {Object} character - Character object
 * @param {Object} heroStore - Store instance
 * @param {Object} options - Granular export options or { mode: 'compact' | 'exhaustive' }
 * @returns {String} Formatted BBCode character sheet
 */
export function buildBBCodeSheet(character, heroStore, options = {}) {
  const data = compileExportData(character, heroStore, options);
  const opts = data.options;
  const sections = [];

  let header = `[size=6][b]${data.identity.name.toUpperCase()}[/b][/size] [size=4][b](PL ${data.identity.powerLevel})[/b][/size]\n\n`;
  header += `[b]Real Identity:[/b] ${data.identity.realIdentity} (${data.identity.identityType})\n`;
  header += `[b]Player:[/b] ${data.identity.player} | [b]Group Affiliation:[/b] ${data.identity.affiliation} | [b]Base of Operations:[/b] ${data.identity.baseOfOperations}\n`;
  if (data.identity.demographics.length > 0) {
    header += `${data.identity.demographics.map(d => `[b]${d.label}:[/b] ${d.value}`).join(' | ')}\n`;
  }
  header += `[b]Hero Points:[/b] ${data.identity.heroPoints}\n`;
  sections.push(header);

  let ppSec = `[b][size=4][color=#2563eb]■ POWER POINT ACCOUNTING[/color][/size][/b]\n`;
  ppSec += `• [b]Abilities:[/b] ${data.ppAccounting.abilitiesCost} PP\n`;
  ppSec += `• [b]Defenses:[/b] ${data.ppAccounting.defensesCost} PP\n`;
  ppSec += `• [b]Skills:[/b] ${data.ppAccounting.skillsCost} PP (${data.ppAccounting.totalSkillRanks} ranks)\n`;
  ppSec += `• [b]Advantages:[/b] ${data.ppAccounting.advantagesCost} PP\n`;
  ppSec += `• [b]Powers:[/b] ${data.ppAccounting.powersCost} PP\n`;
  ppSec += `[b]TOTAL SPENT:[/b] [b]${data.ppAccounting.totalSpent} / ${data.ppAccounting.totalBudget} PP[/b] [i](${data.ppAccounting.remaining} PP Remaining)[/i]\n`;
  sections.push(ppSec);

  if (opts.showAbilities) {
    let sec = `[b][size=4][color=#2563eb]■ ABILITIES (${data.ppAccounting.abilitiesCost} PP)[/color][/size][/b]\n`;
    const ablLines = data.abilities.map(abl => {
      if (abl.isAbsent) {
        return `[b]${abl.code}:[/b] - [i](Absent, -10 PP)[/i]`;
      }
      const enhStr = abl.enhRank > 0 ? ` (+${abl.enhRank} enhanced)` : '';
      return `[b]${abl.code}:[/b] ${abl.score} (${abl.mod})${enhStr}`;
    });
    sec += `${ablLines.slice(0, 4).join(' | ')}\n`;
    sec += `${ablLines.slice(4).join(' | ')}\n`;
    sections.push(sec);
  }

  if (opts.showDefenses) {
    let sec = `[b][size=4][color=#2563eb]■ DEFENSES (${data.ppAccounting.defensesCost} PP)[/color][/size][/b]\n`;
    data.defenses.forEach(def => {
      const boughtStr = def.bought > 0 ? ` (+${def.bought} bought)` : '';
      sec += `• [b]${def.name}:[/b] [b]${def.totalDisplay}[/b] | Base: ${def.baseAbility}${boughtStr} | [i]${def.notes}[/i]\n`;
    });
    sections.push(sec);
  }

  if (opts.showOffense) {
    let sec = `[b][size=4][color=#2563eb]■ COMBAT OFFENSE & INITIATIVE[/color][/size][/b]\n`;
    sec += `• [b]Initiative:[/b] ${data.offense.initiative.total} [i](${data.offense.initiative.notes})[/i]\n`;
    if (data.offense.attacks.length > 0) {
      sec += `\n[b]Attacks Matrix:[/b]\n`;
      data.offense.attacks.forEach(atk => {
        sec += `• [b]${atk.name}:[/b] Bonus ${atk.bonusStr} | ${atk.effectDesc} | ${atk.dcStr} | ${atk.rangeCrit} | [i]${atk.descStr}[/i]\n`;
      });
    }
    sections.push(sec);
  }

  if (opts.showAdvantages) {
    let sec = `[b][size=4][color=#2563eb]■ ADVANTAGES (${data.ppAccounting.advantagesCost} PP)[/color][/size][/b]\n`;
    if (data.advantages.length === 0) {
      sec += `[i]No advantages purchased.[/i]\n`;
    } else {
      sec += `${data.advantages.map(a => `[b]${a.label}[/b]`).join(', ')}\n`;
    }
    sections.push(sec);
  }

  if (opts.showSkills) {
    const modeLabel = opts.skillsMode === 'trained' ? 'TRAINED SKILLS' : 'SKILLS';
    let sec = `[b][size=4][color=#2563eb]■ ${modeLabel} (${data.ppAccounting.skillsCost} PP / ${data.ppAccounting.totalSkillRanks} RANKS)[/color][/size][/b]\n`;
    if (data.skills.length === 0) {
      sec += `[i]No trained skills registered.[/i]\n`;
    } else {
      data.skills.forEach(sk => {
        const totalBonusStr = sk.isAbsent ? '-' : formatMod(sk.totalBonus);
        const ablStr = sk.isAbsent ? `${sk.abilityCode} (-)` : `${sk.abilityCode} (${formatMod(sk.abilityMod)})`;
        const rankStr = sk.ranks > 0 ? `${sk.ranks} ranks` : 'untrained';
        const bonusParts = [];
        if (sk.enhBonus > 0) bonusParts.push(`+${sk.enhBonus} enh`);
        if (sk.advBonus > 0) bonusParts.push(`+${sk.advBonus} adv`);
        const extraStr = bonusParts.length > 0 ? `, ${bonusParts.join(', ')}` : '';
        sec += `• [b]${sk.displayName}:[/b] ${totalBonusStr} [i](${rankStr}, ${ablStr}${extraStr})[/i]\n`;
      });
    }
    sections.push(sec);
  }

  if (opts.showPowers || (opts.showMovement && data.movement.length > 0)) {
    let sec = '';
    if (opts.showPowers) {
      sec += `[b][size=4][color=#2563eb]■ POWERS & DEVICES (${data.ppAccounting.powersCost} PP)[/color][/size][/b]\n`;
      if (data.powers.length === 0) {
        sec += `[i]No powers purchased.[/i]\n`;
      } else {
        data.powers.forEach((p, idx) => {
          const badgeStr = p.structureBadge ? ` [color=#4b5563](${p.structureBadge})[/color]` : '';
          const descStr = p.descriptorsText ? ` [i]${p.descriptorsText}[/i]` : '';
          sec += `[b]${idx + 1}. ${p.title}[/b] [b][color=#16a34a][${p.totalCost} PP][/color][/b]${badgeStr}${descStr}\n`;

          const showMech = opts.powerMechanics;
          const showEffRules = opts.effectRules;
          const showModRules = opts.modifierRules;

          if (showEffRules || showModRules) {
            if (p.mainLine && p.mainLine !== p.descriptorsText) sec += `  • [b]Effect:[/b] ${p.mainLine}\n`;
            if (showMech && p.mechanicsLine) sec += `  • [b]Mechanics:[/b] ${p.mechanicsLine}\n`;
            if (p.modifiersLine) sec += `  • [b]Modifiers:[/b] ${p.modifiersLine}\n`;
            if (showMech && p.specialConfigLine) sec += `  • [b]Configuration:[/b] ${p.specialConfigLine}\n`;
            if (showEffRules && p.effectRuleDescs && p.effectRuleDescs.length > 0) {
              p.effectRuleDescs.forEach(r => sec += `  • [i]Rule:[/i] ${r}\n`);
            }
            if (showModRules && p.modifierRules && p.modifierRules.length > 0) {
              p.modifierRules.forEach(m => sec += `  • [i]Modifier (${m.name}):[/i] ${m.desc}\n`);
            }
            if (p.subEntries && p.subEntries.length > 0) {
              p.subEntries.forEach(sub => {
                const prefix = sub.isLinked ? '    • ' : '  • ';
                const ruleIndent = sub.isLinked ? '        - ' : '      - ';
                sec += `${prefix}[b]${sub.label}:[/b] ${sub.details || sub.effectName} [color=#16a34a][${sub.costBadge}][/color]\n`;
                if (showMech && sub.mechanics) sec += `${ruleIndent}Mechanics: ${sub.mechanics}\n`;
                if (showEffRules && sub.effectRuleDescs && sub.effectRuleDescs.length > 0) {
                  sub.effectRuleDescs.forEach(r => sec += `${ruleIndent}[i]Rule:[/i] ${r}\n`);
                }
                if (showModRules && sub.modifierRules && sub.modifierRules.length > 0) {
                  sub.modifierRules.forEach(m => sec += `${ruleIndent}[i]Modifier (${m.name}):[/i] ${m.desc}\n`);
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
            if (summaryParts.length > 0) sec += `  • ${summaryParts.join(' • ')}\n`;

            if (p.subEntries && p.subEntries.length > 0) {
              p.subEntries.forEach(sub => {
                const prefix = sub.isLinked ? '    • ' : '  • ';
                sec += `${prefix}[b]${sub.label}:[/b] ${sub.details || sub.effectName} [color=#16a34a][${sub.costBadge}][/color]\n`;
              });
            }
          }
          sec += `\n`;
        });
      }
    }

    if (opts.showMovement && data.movement.length > 0) {
      if (sec) sec += `\n`;
      sec += `[b]Movement Modes:[/b]\n`;
      data.movement.forEach(m => {
        sec += `• [b]${m.name}:[/b] ${m.speed}\n`;
      });
    }
    sections.push(sec.trimEnd() + '\n');
  }

  if (opts.showEquipment) {
    let sec = `[b][size=4][color=#2563eb]■ EQUIPMENT, VEHICLES & HEADQUARTERS (${data.equipment.totalEP} / ${data.equipment.maxEP} EP)[/color][/size][/b]\n`;
    if (!data.equipment.categories || data.equipment.categories.length === 0) {
      sec += `[i]No equipment, vehicles, or headquarters registered.[/i]\n`;
    } else {
      data.equipment.categories.forEach((cat, cIdx) => {
        if (cIdx > 0) sec += `\n`;
        sec += `[b][color=#1e40af]▶ ${cat.label} (${cat.totalEP} EP)[/color][/b]\n`;
        cat.items.forEach(r => {
          const statusStr = r.statusLabel ? ` [color=#15803d][${r.statusLabel}][/color]` : '';
          const slotStr = r.activeSlotName ? ` [Active: ${r.activeSlotName}]` : '';
          sec += `• [b]${r.name}[/b] (${r.subtypeLabel}) (${r.cost} EP)${slotStr}${statusStr}\n`;
          if (r.tacticalSummary) {
            sec += `  [i]Stats: ${r.tacticalSummary}[/i]\n`;
          }
          if (r.desc) {
            sec += `  Desc: ${r.desc}\n`;
          }
          if (r.arrayModes && r.arrayModes.length > 0) {
            r.arrayModes.forEach(alt => {
              const altStats = alt.tacticalSummary ? ` (${alt.tacticalSummary})` : '';
              sec += `  - [i]Alt Mode:[/i] [b]${alt.name}[/b] (${alt.cost} EP)${altStats}\n`;
            });
          }
        });
      });
    }
    sections.push(sec);
  }

  if (opts.showComplications) {
    let sec = `[b][size=4][color=#2563eb]■ MOTIVATIONS & COMPLICATIONS[/color][/size][/b]\n`;
    if (data.complications.all.length === 0) {
      sec += `[i]No complications defined.[/i]\n`;
    } else {
      if (data.complications.motivations.length > 0) {
        sec += `[b]Motivations:[/b]\n`;
        data.complications.motivations.forEach(m => {
          sec += `• [b]${m.name}:[/b] ${m.desc || 'No description provided.'}\n`;
        });
        sec += `\n`;
      }
      if (data.complications.complications.length > 0) {
        sec += `[b]Complications:[/b]\n`;
        data.complications.complications.forEach(c => {
          const typeLabel = c.type && c.type !== 'Complication' ? ` (${c.type})` : '';
          sec += `• [b]${c.name}${typeLabel}:[/b] ${c.desc || 'No description provided.'}\n`;
        });
      }
    }
    sections.push(sec.trimEnd() + '\n');
  }

  if (opts.showNotes && data.notes && data.notes.trim()) {
    let sec = `[b][size=4][color=#2563eb]■ BACKGROUND STORY, TACTICS & NOTES[/color][/size][/b]\n`;
    sec += `[quote]${data.notes.trim()}[/quote]\n`;
    sections.push(sec);
  }

  return sections.join('\n[hr]\n\n') + '\n';
}
