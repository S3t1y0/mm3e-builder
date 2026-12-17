import { compileExportData, formatMod, escapeMarkdownCell } from './helpers.js';

/**
 * Builds clean, comprehensive Markdown character sheet adhering to the
 * Official M&M 3E Deluxe Rulebook section order, customizable via granular options.
 *
 * @param {Object} character - Character object
 * @param {Object} heroStore - Store instance
 * @param {Object} options - Granular export options or { mode: 'compact' | 'exhaustive' }
 * @returns {String} Formatted Markdown character sheet
 */
export function buildMarkdownSheet(character, heroStore, options = {}) {
  const data = compileExportData(character, heroStore, options);
  const opts = data.options;
  const sections = [];

  let header = `# ${data.identity.name.toUpperCase()} (PL ${data.identity.powerLevel})\n\n`;
  header += `**Real Identity:** ${data.identity.realIdentity} (${data.identity.identityType})  \n`;
  header += `**Player:** ${data.identity.player} | **Group Affiliation:** ${data.identity.affiliation} | **Base of Operations:** ${data.identity.baseOfOperations}  \n`;
  if (data.identity.demographics.length > 0) {
    header += `${data.identity.demographics.map(d => `**${d.label}:** ${d.value}`).join(' | ')}  \n`;
  }
  header += `**Hero Points:** ${data.identity.heroPoints}\n`;
  sections.push(header);

  let ppSec = `## Power Point Summary\n\n`;
  ppSec += `| Category | Cost |\n`;
  ppSec += `|:---|---:|\n`;
  ppSec += `| **Abilities** | ${data.ppAccounting.abilitiesCost} PP |\n`;
  ppSec += `| **Defenses** | ${data.ppAccounting.defensesCost} PP |\n`;
  ppSec += `| **Skills** | ${data.ppAccounting.skillsCost} PP (${data.ppAccounting.totalSkillRanks} ranks) |\n`;
  ppSec += `| **Advantages** | ${data.ppAccounting.advantagesCost} PP |\n`;
  ppSec += `| **Powers** | ${data.ppAccounting.powersCost} PP |\n`;
  ppSec += `| **TOTAL SPENT** | **${data.ppAccounting.totalSpent} / ${data.ppAccounting.totalBudget} PP** |\n`;
  ppSec += `| **REMAINING** | **${data.ppAccounting.remaining} PP** |\n`;
  sections.push(ppSec);

  if (opts.showAbilities) {
    let sec = `## Abilities (${data.ppAccounting.abilitiesCost} PP)\n\n`;
    sec += `| Ability | Rank | Base Rank | Enhanced Rank | Cost |\n`;
    sec += `|:---|:---:|:---:|:---:|---:|\n`;
    data.abilities.forEach(abl => {
      if (abl.isAbsent) {
        sec += `| **${escapeMarkdownCell(abl.name)} (${abl.code})** | **-** | Absent | - | -10 PP |\n`;
      } else {
        const enhStr = abl.enhRank > 0 ? `+${abl.enhRank}` : '-';
        sec += `| **${escapeMarkdownCell(abl.name)} (${abl.code})** | ${abl.mod} | ${abl.baseRank} | ${enhStr} | ${abl.cost} PP |\n`;
      }
    });
    sections.push(sec);
  }

  if (opts.showDefenses) {
    let sec = `## Defenses (${data.ppAccounting.defensesCost} PP)\n\n`;
    sec += `| Defense | Total | Base Ability | Bought Ranks | Notes / Bonuses |\n`;
    sec += `|:---|:---:|:---|:---:|:---|\n`;
    data.defenses.forEach(def => {
      const boughtStr = def.bought > 0 ? `+${def.bought}` : '-';
      sec += `| **${escapeMarkdownCell(def.name)}** | **${escapeMarkdownCell(def.totalDisplay)}** | ${escapeMarkdownCell(def.baseAbility)} | ${boughtStr} | ${escapeMarkdownCell(def.notes)} |\n`;
    });
    sections.push(sec);
  }

  if (opts.showOffense) {
    let sec = `## Combat Offense & Initiative\n\n`;
    sec += `- **Initiative:** ${data.offense.initiative.total} (${data.offense.initiative.notes})\n`;
    if (data.offense.attacks.length > 0) {
      sec += `\n### Attacks Matrix\n\n`;
      sec += `| Attack Name | Roll / Bonus | Effect & Rank | Descriptor | DC & Resistance | Range & Crit |\n`;
      sec += `|:---|:---:|:---|:---|:---:|:---:|\n`;
      data.offense.attacks.forEach(atk => {
        sec += `| **${escapeMarkdownCell(atk.name)}** | ${escapeMarkdownCell(atk.bonusStr)} | ${escapeMarkdownCell(atk.effectDesc)} | ${escapeMarkdownCell(atk.descStr)} | ${escapeMarkdownCell(atk.dcStr)} | ${escapeMarkdownCell(atk.rangeCrit)} |\n`;
      });
    }
    sections.push(sec);
  }

  if (opts.showAdvantages) {
    let sec = `## Advantages (${data.ppAccounting.advantagesCost} PP)\n\n`;
    if (data.advantages.length === 0) {
      sec += `*No advantages purchased.*\n`;
    } else {
      sec += `${data.advantages.map(a => `**${a.label}**`).join(', ')}\n`;
    }
    sections.push(sec);
  }

  if (opts.showSkills) {
    const modeLabel = opts.skillsMode === 'trained' ? 'Trained Skills' : 'Skills';
    let sec = `## ${modeLabel} (${data.ppAccounting.skillsCost} PP / ${data.ppAccounting.totalSkillRanks} Ranks)\n\n`;
    if (data.skills.length === 0) {
      sec += `*No trained skills registered.*\n`;
    } else {
      sec += `| Skill Name | Total Bonus | Ranks | Base Ability | Enhanced / Adv |\n`;
      sec += `|:---|:---:|:---:|:---|:---:|\n`;
      data.skills.forEach(sk => {
        const totalBonusStr = sk.isAbsent ? '-' : formatMod(sk.totalBonus);
        const ablStr = sk.isAbsent ? `${sk.abilityCode} (-)` : `${sk.abilityCode} (${formatMod(sk.abilityMod)})`;
        const bonusParts = [];
        if (sk.enhBonus > 0) bonusParts.push(`+${sk.enhBonus} Enh`);
        if (sk.advBonus > 0) bonusParts.push(`+${sk.advBonus} Adv`);
        const enhStr = bonusParts.length > 0 ? bonusParts.join(', ') : '-';
        sec += `| **${escapeMarkdownCell(sk.displayName)}** | **${totalBonusStr}** | ${sk.ranks} | ${escapeMarkdownCell(ablStr)} | ${escapeMarkdownCell(enhStr)} |\n`;
      });
    }
    sections.push(sec);
  }

  if (opts.showPowers || (opts.showMovement && data.movement.length > 0)) {
    let sec = '';
    if (opts.showPowers) {
      sec += `## Powers & Devices (${data.ppAccounting.powersCost} PP)\n\n`;
      if (data.powers.length === 0) {
        sec += `*No powers purchased.*\n`;
      } else {
        data.powers.forEach((p, idx) => {
          const badgeStr = p.structureBadge ? ` *(${p.structureBadge})*` : '';
          const descStr = p.descriptorsText ? ` [${p.descriptorsText}]` : '';
          sec += `### ${idx + 1}. ${p.title} (${p.totalCost} PP)${badgeStr}${descStr}\n\n`;

          const showMech = opts.powerMechanics;
          const showEffRules = opts.effectRules;
          const showModRules = opts.modifierRules;

          if (showEffRules || showModRules) {
            if (p.mainLine && p.mainLine !== p.descriptorsText) sec += `- **Effect:** ${p.mainLine}\n`;
            if (showMech && p.mechanicsLine) sec += `- **Mechanics:** ${p.mechanicsLine}\n`;
            if (p.modifiersLine) sec += `- **Modifiers:** ${p.modifiersLine}\n`;
            if (showMech && p.specialConfigLine) sec += `- **Configuration:** ${p.specialConfigLine}\n`;
            if (showEffRules && p.effectRuleDescs && p.effectRuleDescs.length > 0) {
              p.effectRuleDescs.forEach(r => sec += `- *Rule Reference:* ${r}\n`);
            }
            if (showModRules && p.modifierRules && p.modifierRules.length > 0) {
              p.modifierRules.forEach(m => sec += `- *Modifier (${m.name}):* ${m.desc}\n`);
            }
            if (p.subEntries && p.subEntries.length > 0) {
              p.subEntries.forEach(sub => {
                const indent = sub.isLinked ? '  ' : '';
                sec += `${indent}- **${sub.label}:** ${sub.details || sub.effectName} *(${sub.costBadge})*\n`;
                if (showMech && sub.mechanics) sec += `${indent}  - Mechanics: ${sub.mechanics}\n`;
                if (showEffRules && sub.effectRuleDescs && sub.effectRuleDescs.length > 0) {
                  sub.effectRuleDescs.forEach(r => sec += `${indent}  - *Rule Reference:* ${r}\n`);
                }
                if (showModRules && sub.modifierRules && sub.modifierRules.length > 0) {
                  sub.modifierRules.forEach(m => sec += `${indent}  - *Modifier (${m.name}):* ${m.desc}\n`);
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
            if (summaryParts.length > 0) sec += `- ${summaryParts.join(' • ')}\n`;

            if (p.subEntries && p.subEntries.length > 0) {
              p.subEntries.forEach(sub => {
                const indent = sub.isLinked ? '  ' : '';
                sec += `${indent}- **${sub.label}:** ${sub.details || sub.effectName} *(${sub.costBadge})*\n`;
              });
            }
          }
          sec += `\n`;
        });
      }
    }

    if (opts.showMovement && data.movement.length > 0) {
      if (sec) sec += `\n`;
      sec += `### Movement Modes\n\n`;
      data.movement.forEach(m => {
        sec += `- **${m.name}:** ${m.speed}\n`;
      });
    }
    sections.push(sec.trimEnd() + '\n');
  }

  if (opts.showEquipment) {
    let sec = `## Equipment, Vehicles & Headquarters (${data.equipment.totalEP} / ${data.equipment.maxEP} EP)\n\n`;
    if (!data.equipment.categories || data.equipment.categories.length === 0) {
      sec += `*No equipment, vehicles, or headquarters registered.*\n`;
    } else {
      data.equipment.categories.forEach((cat, cIdx) => {
        if (cIdx > 0) sec += `\n`;
        sec += `### ${cat.label} (${cat.totalEP} EP)\n\n`;
        cat.items.forEach(r => {
          const statusStr = r.statusLabel ? ` [Status: ${r.statusLabel}]` : '';
          const slotStr = r.activeSlotName ? ` [Active: ${r.activeSlotName}]` : '';
          sec += `- **${r.name}** (${r.subtypeLabel}) (${r.cost} EP)${slotStr}${statusStr}\n`;
          if (r.tacticalSummary) {
            sec += `  - *Stats:* ${r.tacticalSummary}\n`;
          }
          if (r.desc) {
            sec += `  - *Description:* ${r.desc}\n`;
          }
          if (r.arrayModes && r.arrayModes.length > 0) {
            r.arrayModes.forEach(alt => {
              const altStats = alt.tacticalSummary ? ` (${alt.tacticalSummary})` : '';
              sec += `  - *Alt Mode:* **${alt.name}** (${alt.cost} EP)${altStats}\n`;
            });
          }
        });
      });
    }
    sections.push(sec);
  }

  if (opts.showComplications) {
    let sec = `## Motivations & Complications\n\n`;
    if (data.complications.all.length === 0) {
      sec += `*No complications defined.*\n`;
    } else {
      if (data.complications.motivations.length > 0) {
        sec += `### Motivations\n\n`;
        data.complications.motivations.forEach(m => {
          sec += `- **${m.name}:** ${m.desc || 'No description provided.'}\n`;
        });
        sec += `\n`;
      }
      if (data.complications.complications.length > 0) {
        sec += `### Complications\n\n`;
        data.complications.complications.forEach(c => {
          const typeLabel = c.type && c.type !== 'Complication' ? ` (${c.type})` : '';
          sec += `- **${c.name}${typeLabel}:** ${c.desc || 'No description provided.'}\n`;
        });
      }
    }
    sections.push(sec.trimEnd() + '\n');
  }

  if (opts.showNotes && data.notes && data.notes.trim()) {
    let sec = `## Background Story, Tactics & Notes\n\n`;
    sec += `> ${data.notes.trim().replace(/\n/g, '\n> ')}\n`;
    sections.push(sec);
  }

  return sections.join('\n---\n\n') + '\n';
}
