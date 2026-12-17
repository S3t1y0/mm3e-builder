// src/rules/defensesEditorial.js
// Authoritative Mutants & Masterminds 3rd Edition (OGL) Reference for Defenses

export const DEFENSE_ICONS = {
  DODGE: 'ri-shield-flash-line',
  PARRY: 'ri-sword-line',
  FORTITUDE: 'ri-heart-pulse-line',
  TOUGHNESS: 'ri-shield-fill',
  WILL: 'ri-mental-health-line'
};

export const DEFENSE_EDITORIAL = {
  DODGE: {
    key: 'DODGE',
    name: 'Dodge',
    baseAbility: 'AGL',
    baseAbilityName: 'Agility',
    type: 'Active Defense (Ranged)',
    cost: '1 PP per Rank',
    pairedKey: 'TOUGHNESS',
    pairedName: 'Toughness',
    icon: 'ri-shield-flash-line',
    overview: 'Dodge measures physical agility and reflexes to avoid ranged attacks, explosions, and area hazards.',
    activeDefenseRules: 'Because Dodge is an Active Defense, you lose your Dodge bonus entirely (reduced to 0) if you are Defenseless. If you are Vulnerable, your Dodge bonus is halved (rounded up). When Prone, opponents suffer a -5 circumstance penalty on ranged attack checks against you (and gain +5 on close attack checks).',
    tradeoffAdvice: 'Dodge trades off with Toughness. High Dodge favors avoiding attacks outright, while high Toughness favors absorbing direct hits.',
    hazardsResisted: [
      { name: 'Ranged Attacks', desc: 'Direct ballistic projectile attacks, energy blasters, thrown weapons, and ranged spells.' },
      { name: 'Area Attacks (Half Effect)', desc: 'When caught in an Area Effect (Burst, Cone, Line), make a Dodge check (DC 10 + Effect rank). Success reduces the effect rank by half.' },
      { name: 'Hazardous Traps & Collapses', desc: 'Dodging sudden falling rubble, ceiling collapses, spikes, or rolling boulders.' }
    ],
    conditionModifiers: [
      { condition: 'Defenseless', effect: 'Active defense reduced to 0. Attackers can make routine checks, or normal attack rolls score automatic critical hits.' },
      { condition: 'Vulnerable', effect: 'Active defense bonus is halved (rounded up).' },
      { condition: 'Prone', effect: '-5 circumstance penalty to close attacks; opponents get +5 close attack, -5 ranged attack.' },
      { condition: 'Defend Action', effect: 'Standard action: make opposed active defense checks vs attacks until next turn (add +10 on rolls of 10 or less, min 11; +2 extra with Improved Defense).' }
    ],
    synergisticAdvantages: ['Agile Feint', 'Defensive Roll', 'Evasion', 'Improved Defense', 'Instant Up', 'Uncanny Dodge']
  },

  PARRY: {
    key: 'PARRY',
    name: 'Parry',
    baseAbility: 'FGT',
    baseAbilityName: 'Fighting',
    type: 'Active Defense (Close)',
    cost: '1 PP per Rank',
    pairedKey: 'TOUGHNESS',
    pairedName: 'Toughness',
    icon: 'ri-sword-line',
    overview: 'Parry measures close-combat defense, reflecting the skill to block or parry melee strikes and unarmed attacks.',
    activeDefenseRules: 'Like Dodge, Parry is an Active Defense: it is reduced to 0 if Defenseless, and halved if Vulnerable. Being Prone imposes a -5 circumstance penalty against close attacks.',
    tradeoffAdvice: 'Parry trades off with Toughness in melee. High Parry avoids close strikes, while high Toughness endures them.',
    hazardsResisted: [
      { name: 'Close Attacks', desc: 'Melee weapon strikes, martial arts punches, claws, bite attacks, and close-range energy touch.' },
      { name: 'Disarm Maneuver', desc: 'Defending against opponents trying to strip weapons or gadgets from your grip.' },
      { name: 'Grab & Trip Attacks', desc: 'Defending against opponent close grappling, pins, leg sweeps, and throws.' }
    ],
    conditionModifiers: [
      { condition: 'Defenseless', effect: 'Active defense reduced to 0.' },
      { condition: 'Vulnerable', effect: 'Active defense bonus is halved (rounded up).' },
      { condition: 'Prone', effect: 'Opponents gain +5 circumstance bonus on close attacks (-5 on ranged attacks).' },
      { condition: 'Defend Action', effect: 'Standard action: opposed Parry/Dodge check vs attacks (add +10 on rolls of 10 or less, min 11).' }
    ],
    synergisticAdvantages: ['Defensive Attack', 'Grabbing Finesse', 'Improved Defense', 'Takedown', 'Weapon Bind', 'Weapon Break']
  },

  FORTITUDE: {
    key: 'FORTITUDE',
    name: 'Fortitude',
    baseAbility: 'STA',
    baseAbilityName: 'Stamina',
    type: 'Resistance Check (Physical / Biological)',
    cost: '1 PP per Rank',
    pairedKey: 'WILL',
    pairedName: 'Will',
    icon: 'ri-heart-pulse-line',
    overview: 'Fortitude measures bodily resistance against poisons, diseases, radiation, extreme environments, and physical exhaustion.',
    activeDefenseRules: 'Unlike Dodge and Parry, Fortitude is not an active defense and is not reduced by Vulnerable or Defenseless. Entities with Absent Stamina (Constructs, Robots) have no Fortitude defense (constructs purchase Immunity 30: Fortitude separately).',
    tradeoffAdvice: 'Fortitude trades off with Will, balancing physical endurance against mental defense.',
    hazardsResisted: [
      { name: 'Biological Toxins & Venoms', desc: 'Poison darts, toxic gas, venoms, paralyzing secretions, and synthetic drugs.' },
      { name: 'Diseases & Pathogens', desc: 'Bacterial infections, engineered bioweapons, viruses, and parasites.' },
      { name: 'Environmental Hazards', desc: 'Suffocation/drowning, extreme heat/cold, severe vacuum, radiation exposure, and starvation.' },
      { name: 'Fatigue & Exhaustion', desc: 'Exertion checks, sleep deprivation, and extra effort recovery checks.' },
      { name: 'Dying Checks', desc: 'A DC 15 Fortitude check each round while dying: 2+ degrees of success (20+) stabilizes, while 3 total degrees of failure cause death.' }
    ],
    conditionModifiers: [
      { condition: 'Fatigued', effect: 'Hindered (half speed); does not penalize Fortitude or other checks directly.' },
      { condition: 'Exhausted', effect: 'Impaired (-2 circumstance penalty to all checks) and Hindered (half speed).' },
      { condition: 'Absent Stamina', effect: 'Immunity to Fortitude effects; Fortitude rank is null (-).' }
    ],
    synergisticAdvantages: ['Diehard', 'Great Endurance', 'Second Chance (Poison)', 'Second Chance (Radiation)', 'Ultimate Effort (Fortitude)']
  },

  TOUGHNESS: {
    key: 'TOUGHNESS',
    name: 'Toughness',
    baseAbility: 'STA',
    baseAbilityName: 'Stamina',
    type: 'Resistance Check (Damage)',
    cost: 'Non-purchasable directly (derived)',
    pairedKey: 'DODGE_PARRY',
    pairedName: 'Dodge & Parry',
    icon: 'ri-shield-fill',
    overview: 'Toughness measures armor, body density, and the ability to absorb damage without falling.',
    activeDefenseRules: 'Toughness cannot be purchased directly with Power Points. It derives from Stamina + Defensive Roll + the highest of Protection (Power) or Armor (Equipment bonuses do not stack with Protection). When Vulnerable or Defenseless, you lose your Defensive Roll bonus.',
    tradeoffAdvice: 'Toughness trades off with Dodge and Parry. High Toughness with low active defense fits armored characters who shrug off incoming hits rather than dodging.',
    hazardsResisted: [
      { name: 'Direct Damage Effects', desc: 'Ballistic, bludgeoning, piercing, slashing, and energy damage (DC 15 + Damage rank).' },
      { name: 'Slam & Collision Hazards', desc: 'Impact from falling, vehicle collisions, and knockback against solid walls.' },
      { name: 'Explosive Shockwaves', desc: 'Blast pressure and concussion damage from detonating ordnance.' }
    ],
    damageConditions: [
      { degree: 'Failure: 1 Degree (1-5 below DC)', effect: '-1 Damage Penalty: -1 cumulative circumstance penalty on future Toughness checks against Damage.' },
      { degree: 'Failure: 2 Degrees (6-10 below DC)', effect: 'Dazed until end of next turn, plus -1 Toughness penalty.' },
      { degree: 'Failure: 3 Degrees (11-15 below DC)', effect: 'Staggered until recovered or healed, plus -1 Toughness penalty (second Staggered = Incapacitated).' },
      { degree: 'Failure: 4 Degrees (16+ below DC)', effect: 'Incapacitated (Defenseless, Stunned, Unaware).' }
    ],
    synergisticAdvantages: ['Defensive Roll', 'Diehard', 'Second Chance (Toughness)', 'Ultimate Effort (Toughness)']
  },

  WILL: {
    key: 'WILL',
    name: 'Will',
    baseAbility: 'AWE',
    baseAbilityName: 'Awareness',
    type: 'Resistance Check (Mental)',
    cost: '1 PP per Rank',
    pairedKey: 'FORTITUDE',
    pairedName: 'Fortitude',
    icon: 'ri-mental-health-line',
    overview: 'Will measures mental discipline and resistance against mind control, sensory illusions, fear, and psychic influence.',
    activeDefenseRules: 'Will is not an active defense and is not reduced by Vulnerable or Defenseless. Characters lacking Intellect, Awareness, or Presence have no Will defense and are immune to mental effects and interaction skills.',
    tradeoffAdvice: 'Will trades off with Fortitude, protecting against telepathy, mind control, psychic blasts, and demoralization.',
    hazardsResisted: [
      { name: 'Mental Afflictions', desc: 'Mind control, telepathic domination, psychic blasts, memory wipe, and emotional control.' },
      { name: 'Mind Reading & Weaken Will', desc: 'Resisting telepathic thought probing and trait-draining effects targeting Will.' },
      { name: 'Fear & Despair', desc: 'Fear effects and Demoralize attempts (resisted by Insight or Will).' },
      { name: 'Resistible Illusions', desc: 'Disbelieving illusions that include the Resistible by Will flaw (standard illusions use Insight).' }
    ],
    conditionModifiers: [
      { condition: 'Compelled / Controlled', effect: 'Resistance check (DC 10 + Affliction rank) at the end of each turn can end ongoing conditions.' },
      { condition: 'Absent Intellect / Awareness / Presence', effect: 'No Will defense; immune to all mental effects and interaction skills.' }
    ],
    synergisticAdvantages: ['Fearless', 'Luck', 'Second Chance (Mind Control)', 'Ultimate Effort (Will)']
  }
};
