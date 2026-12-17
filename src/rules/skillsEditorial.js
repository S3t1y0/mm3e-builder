// src/rules/skillsEditorial.js

export const SKILL_ICONS = {
  'Acrobatics': 'ri-run-line',
  'Athletics': 'ri-boxing-line',
  'Close Combat': 'ri-sword-line',
  'Deception': 'ri-ghost-line',
  'Expertise': 'ri-book-open-line',
  'Insight': 'ri-compass-3-line',
  'Intimidation': 'ri-skull-line',
  'Investigation': 'ri-search-eye-line',
  'Perception': 'ri-eye-line',
  'Persuasion': 'ri-chat-smile-2-line',
  'Ranged Combat': 'ri-crosshair-2-line',
  'Sleight of Hand': 'ri-hand-coin-line',
  'Stealth': 'ri-footprint-line',
  'Technology': 'ri-cpu-line',
  'Treatment': 'ri-first-aid-kit-line',
  'Vehicles': 'ri-car-line'
};

export const SKILL_EDITORIAL = {
  'Acrobatics': {
    action: 'Move / Free Action',
    traits: ['Trained Only'],
    trainedOnly: true,
    synergyAdvantages: ['Agile Feint', 'Instant Up', 'Skill Mastery'],
    overview: 'Acrobatics covers flips, balancing, contortionism, gymnastics, and aerial maneuvers. Use it to cross narrow footing, stand up quickly from prone, and soften damage when falling.',
    routine: 'Routine checks apply to casual gymnastics or balancing without distractions. Combat, surprise, or hazards prevent routine checks.',
    dcTable: [
      { dc: '5', label: 'Easy', example: 'Walk across a wide ledge (1 to 3 ft wide)' },
      { dc: '10', label: 'Average', example: 'Walk across a narrow ledge (less than 1 ft wide)' },
      { dc: '15', label: 'Tough', example: 'Cross a balance beam or rail' },
      { dc: '20', label: 'Challenging', example: 'Walk along a tightrope or wire; stand from prone as a Free action' },
      { dc: '25+', label: 'Formidable / Heroic', example: 'Cross an extremely slick or unstable surface during hazards' }
    ],
    balanceTable: [
      { surface: 'Wide ledge (1 to 3 ft wide)', dc: 'DC 5', effect: 'Move at speed rank -1' },
      { surface: 'Narrow ledge (under 1 ft wide)', dc: 'DC 10', effect: 'Vulnerable while balancing (or -5 check mod)' },
      { surface: 'Narrow beam or rail', dc: 'DC 15', effect: 'Vulnerable; -5 check mod to keep active defense' },
      { surface: 'Tightrope, wire, or slick beam', dc: 'DC 20+', effect: 'Failure by 2+ degrees (6+ below DC) causes a fall' }
    ],
    tasks: [
      { name: 'Balancing Hazard', desc: 'Cross narrow surfaces as a Move action at ground speed rank -1. While balancing you are Vulnerable unless taking a -5 check penalty. Taking damage while balancing forces an immediate Acrobatics check.' },
      { name: 'Stand from Prone', desc: 'Stand up as a Free action with a successful DC 20 check (normal Move action otherwise). If you possess the Instant Up advantage, this requires no roll.' },
      { name: 'Fall Damage Reduction', desc: 'Make a DC 5 check when falling. Each degree of success reduces falling damage by 1 rank.' },
      { name: 'Acrobatic Feint & Escape', desc: 'Use Acrobatics to escape a grab (vs grabber routine check) or feint in combat using Acrobatics if you have the Agile Feint advantage.' }
    ]
  },

  'Athletics': {
    action: 'Move Action',
    traits: [],
    trainedOnly: false,
    synergyAdvantages: ['Fast Grab', 'Improved Grab', 'Skill Mastery'],
    overview: 'Athletics covers basic physical exertion: running, swimming, climbing, and jumping. It governs movement over physical obstacles and stamina during sustained activity.',
    routine: 'Routine checks apply when climbing ladders, swimming in calm water, or running on clear ground.',
    dcTable: [
      { dc: '0', label: 'Automatic / Very Easy', example: 'Climb a ladder or steep incline' },
      { dc: '10', label: 'Average', example: 'Climb a rope or swim in calm water' },
      { dc: '15', label: 'Tough', example: 'Climb an uneven surface like a rock-face' },
      { dc: '20', label: 'Challenging', example: 'Climb a rough brick wall' },
      { dc: '25+', label: 'Formidable', example: 'Scale wet rock or swim against heavy rapids (sheer flat glass cannot be climbed without Wall-crawling)' }
    ],
    jumpTable: [
      { type: 'Running Long-Jump', formula: 'Athletics Result in feet', example: 'Result 20 = 20 ft horizontal (must move >= 10 ft)' },
      { type: 'Standing Long-Jump', formula: 'Athletics Result / 2 in feet', example: 'Result 20 = 10 ft horizontal' },
      { type: 'Running Vertical Jump', formula: 'Athletics Result / 5 in feet', example: 'Result 20 = 4 ft vertical' },
      { type: 'Standing Vertical Jump', formula: 'Athletics Result / 10 in feet', example: 'Result 20 = 2 ft vertical' },
      { type: 'Routine Jumping Distance', formula: 'Athletics Bonus + 10 in feet', example: 'Base distance under routine circumstances (half standing)' }
    ],
    climbTable: [
      { surface: 'Ladder', dc: 'DC 0', speed: 'Ground speed rank - 2 (quarter speed)' },
      { surface: 'Knotted rope / Rope', dc: 'DC 5 - 10', speed: 'Ground speed rank - 2 (quarter speed)' },
      { surface: 'Uneven surface / rock-face', dc: 'DC 15', speed: 'Ground speed rank - 2 (quarter speed)' },
      { surface: 'Rough surface / brick wall', dc: 'DC 20', speed: 'Ground speed rank - 2 (quarter speed)' },
      { surface: 'Catch falling character', dc: 'Climb DC + 10', speed: 'Reaction Athletics check within reach' }
    ],
    tasks: [
      { name: 'Climbing', desc: 'Climb as a Move action at ground speed rank - 2 (quarter speed). Perfectly smooth vertical surfaces cannot be climbed without Movement (Wall-crawling).' },
      { name: 'Jumping and Leaping', desc: 'Running jumps cover check result in feet (standing jumps cover half). Super-powered Leaping ranks replace mundane checks.' },
      { name: 'Running Sprint', desc: 'A DC 15 Athletics check increases your ground speed rank by +1 for 1 round.' },
      { name: 'Swimming and Holding Breath', desc: 'Swim at ground speed rank - 2 (quarter speed) on DC 10. Hold breath for 10 + (2 × Stamina) rounds before making Fortitude DC 10 (+1/previous check) each round.' }
    ]
  },

  'Close Combat': {
    action: 'Standard Action',
    traits: [],
    trainedOnly: false,
    synergyAdvantages: ['Accurate Attack', 'All-out Attack', 'Defensive Attack', 'Improved Critical', 'Power Attack', 'Takedown'],
    overview: 'Close Combat represents attack accuracy with a specific close weapon group, unarmed martial style, or natural attack.',
    routine: 'Attack checks in active combat cannot be made as routine checks.',
    dcTable: [
      { dc: 'Def', label: 'Target Parry', example: 'Opponent active Parry defense score' },
      { dc: '10', label: 'Routine Attack', example: 'Strike an unattended, stationary, or defenseless object' }
    ],
    tasks: [
      { name: 'Close Attack Check', desc: 'Roll d20 + Total Close Combat bonus against the target active Parry defense.' },
      { name: 'Critical Hit', desc: 'A natural 20 or roll within your weapon threat range scores a critical hit (+5 DC bonus or added condition).' },
      { name: 'Combat Maneuvers', desc: 'Combines with combat advantages including All-out Attack, Power Attack, and Defensive Attack.' }
    ]
  },

  'Deception': {
    action: 'Standard Action',
    traits: ['Interaction'],
    trainedOnly: false,
    synergyAdvantages: ['Daze', 'Fascinate', 'Redirect', 'Set-up', 'Taunt'],
    overview: 'Deception covers misleading others through false statements, disguises, combat feints, innuendo, and psychological tricks.',
    routine: 'Routine deception cannot be used against alert, suspicious, or hostile targets.',
    dcTable: [
      { dc: 'Opp', label: 'Insight Check', example: 'Target rolls an opposed Insight check to see through lies' },
      { dc: '15', label: 'Tough Bluff', example: 'Convince a guard that your credentials are on file' },
      { dc: '20', label: 'Challenging Bluff', example: 'Present an improbable explanation supported by circumstantial evidence' },
      { dc: '25', label: 'Formidable Bluff', example: 'Impersonate a known official with no advance preparation' }
    ],
    modifierTable: [
      { situation: 'Target wants to believe the lie', mod: '-5 DC', note: 'Appeals to target existing hopes or bias' },
      { situation: 'Plausible / believable story', mod: '+0 DC', note: 'Standard opposed Insight check' },
      { situation: 'Hard to believe / questionable', mod: '+5 DC', note: 'Lacks supporting evidence or context' },
      { situation: 'Highly improbable / major risk', mod: '+10 DC', note: 'Directly contradicts observable facts' },
      { situation: 'Completely impossible / incredible', mod: '+20 DC', note: 'Defies basic physical laws or direct experience' }
    ],
    disguiseTable: [
      { observer: 'Casual stranger / passerby', bonus: '+0', note: 'Standard opposed Perception vs Deception' },
      { observer: 'Work colleague or associate', bonus: '+2', note: 'Familiar with general posture and habits' },
      { observer: 'Close friend or confidant', bonus: '+5', note: 'Recognizes subtle mannerisms and voice' },
      { observer: 'Spouse, parent, or intimate partner', bonus: '+10', note: 'Deep personal familiarity' }
    ],
    tasks: [
      { name: 'Bluffing and Misdirection', desc: 'Make a false statement seem believable. Opposed by target Insight check, modified by plausibility.' },
      { name: 'Combat Feint', desc: 'Standard action in combat. Opposed by target Insight or Deception. Success leaves target Vulnerable against your next attack.' },
      { name: 'Tricking Opponents', desc: 'Opposed Deception check vs Insight/Deception to fool an opponent into hitting an obstacle or hazard (Redirect advantage allows redirecting missed attacks into an opponent\'s ally). Failure by 2+ degrees (6+ below DC) leaves you Vulnerable.' },
      { name: 'Disguise', desc: 'Takes 10 minutes to 1 hour. Opposed by observer Perception checks with familiarity bonuses.' },
      { name: 'Innuendo', desc: 'Transmit a hidden message to allies: DC 10 (basic), DC 15 (complex), DC 20 (covert). Bystanders miss the real meaning.' }
    ]
  },

  'Expertise': {
    action: 'Varies by Task',
    traits: ['Trained Only'],
    trainedOnly: true,
    synergyAdvantages: ['Artificer', 'Eidetic Memory', 'Ritualist', 'Skill Mastery'],
    overview: 'Expertise covers knowledge, professions, crafts, and academic disciplines. Examples include Science, Law, History, Tactics, Streetwise, and Magic.',
    routine: 'Routine checks answer common questions or handle standard professional tasks in your field.',
    dcTable: [
      { dc: '10', label: 'Basic', example: 'Common professional knowledge known to entry-level practitioners' },
      { dc: '15', label: 'Intermediate', example: 'Specialized information requiring college-level study' },
      { dc: '20', label: 'Advanced', example: 'Obscure, proprietary, or classified subject matter' },
      { dc: '25', label: 'Expert', example: 'Specialized research and rare historical records' },
      { dc: '30+', label: 'Master', example: 'Decipher alien technology or forgotten ancient rituals' }
    ],
    tasks: [
      { name: 'Recall Knowledge', desc: 'Remember facts, scientific formulas, history, or legal statutes.' },
      { name: 'Crafting and Analysis', desc: 'Produce professional work or analyze technical evidence related to your specialization.' },
      { name: 'Rituals and Artifice', desc: 'Expertise: Magic works with the Ritualist and Artificer advantages to design rituals and temporary magical items.' }
    ]
  },

  'Insight': {
    action: 'Free Action',
    traits: [],
    trainedOnly: false,
    synergyAdvantages: ['Assessment', 'Trance'],
    overview: 'Insight covers reading intent, detecting lies, evaluating body language, and noticing mental influence or sensory illusions.',
    routine: 'Routine checks allow you to gauge the general mood of a crowd or casual acquaintance.',
    dcTable: [
      { dc: 'Opp', label: 'Deception Check', example: 'Opposed by speaker Deception check' },
      { dc: '15', label: 'Evaluate Intent', example: 'Evaluate whether someone is telling the truth or acting under outside influence' },
      { dc: '10+', label: 'Detect Influence', example: 'DC 10 + effect rank to notice signs of mental control, compulsion, or psychic tampering' },
      { dc: '25', label: 'Anticipate Intent', example: 'Notice an ambush or betrayal immediately before it happens' }
    ],
    mentalTable: [
      { detection: 'Evaluate / Emotion', dc: 'DC 15', note: 'Evaluate intent or detect concealed duress' },
      { detection: 'Detect Illusion', dc: 'DC 10 + Rank', note: 'Secret check vs Illusion power rank to spot sensory flaws' },
      { detection: 'Detect Mental Tampering', dc: 'DC 10 + Rank', note: 'Notice hypnotic compulsion, mind control, or psychic puppetry' },
      { detection: 'Gauge Combat Capabilities', dc: 'Opposed Insight vs Deception', note: 'Assessment advantage reveals attack & defense tradeoffs' }
    ],
    tasks: [
      { name: 'Detect Lies', desc: 'Opposed check against Deception to recognize falsehoods, evasions, or exaggerations.' },
      { name: 'Detect Mental Influence', desc: 'DC 10 + Effect Rank check to notice that a subject is acting under mental control or telepathic tampering.' },
      { name: 'Detect Illusion', desc: 'Secret check vs DC 10 + Illusion rank when encountering an illusion to recognize sensory flaws.' },
      { name: 'Resist Combat Feints', desc: 'Oppose enemy combat feints or tricks attempting to lower your active defenses.' }
    ]
  },

  'Intimidation': {
    action: 'Standard Action',
    traits: ['Interaction'],
    trainedOnly: false,
    synergyAdvantages: ['Daze', 'Fascinate', 'Startle'],
    overview: 'Intimidation covers frightening foes in combat, interrogating captives, and forcing cooperation through threats.',
    routine: 'Routine intimidation can cow average bystanders, but does not work against determined heroes or villains.',
    dcTable: [
      { dc: 'Opp', label: 'Opposed Check', example: 'Opposed by the better of target Insight or Will defense' },
      { dc: '15', label: 'Coerce Minion', example: 'Force an unarmed henchman to surrender or reveal guard patrol schedules' },
      { dc: '20', label: 'Threaten Group', example: 'Cow a hostile crowd into backing down' },
      { dc: '25', label: 'Interrogation', example: 'Extract critical information from a captured operative' }
    ],
    demoralizeTable: [
      { degree: 'Success (1 to 3 Degrees)', effect: 'Impaired (-2 circumstance penalty on checks)', duration: 'Until end of your next round' },
      { degree: '4+ Degrees (15+ over opp)', effect: 'Disabled (-5 circumstance penalty on checks)', duration: 'Until end of your next round' },
      { degree: 'Minions Check', effect: 'Single Group Resistance Check', duration: 'Compare check vs one GM resistance roll for the whole group' }
    ],
    tasks: [
      { name: 'Combat Demoralize', desc: 'Standard action. Opposed by the better of target Insight or Will defense. Inflicts Impaired (-2) or Disabled (-5 on 4+ degrees) until end of your next round.' },
      { name: 'Intimidating Minions', desc: 'Compare your Intimidation check against a single resistance check for the whole minion group; the result applies to every member.' },
      { name: 'Coercion and Interrogation', desc: 'Opposed by Insight or Will defense to force temporary cooperation; attitude drops afterward.' }
    ]
  },

  'Investigation': {
    action: 'Extended (Area)',
    traits: ['Trained Only'],
    trainedOnly: true,
    synergyAdvantages: ['Contacts', 'Skill Mastery', 'Well-informed'],
    overview: 'Investigation covers searching crime scenes, analyzing physical evidence, and conducting research in public or private records.',
    routine: 'Routine checks apply to thorough searches with proper equipment and no time pressure.',
    dcTable: [
      { dc: '10', label: 'Basic', example: 'Locate obvious physical evidence, muddy footprints, or dropped items' },
      { dc: '15', label: 'Search Scene', example: 'Discover a hidden safe behind a painting or trace an electronic burner phone' },
      { dc: '20', label: 'Forensic Analysis', example: 'Analyze microscopic bullet rifling, chemical residue, or financial records' },
      { dc: '25', label: 'Cold Case', example: 'Reconstruct a multi-stage crime scene from weeks prior with sparse evidence' }
    ],
    searchTable: [
      { area: 'Closet / Booth (~30 ft dimension)', time: '30 Seconds (Time Rank 2)', dc: 'DC 10' },
      { area: 'Room / Office (60 sq ft)', time: '1 Minute (Time Rank 3)', dc: 'DC 15' },
      { area: 'Large House / Floor (1,000 sq ft)', time: '30 Minutes (Time Rank 8)', dc: 'DC 15 - 20' },
      { area: 'Warehouse / Block (2,000 sq ft+)', time: '1 Hour (Time Rank 9)', dc: 'DC 20' },
      { area: '1 Square Mile Region', time: '2 Hours (Time Rank 10)', dc: 'DC 25+' }
    ],
    evidenceTable: [
      { condition: 'Fresh crime scene (same day)', mod: '+0 DC', note: 'Undisturbed ballistics and physical residue' },
      { condition: 'Elapsed time per day', mod: '+2 DC / day', note: 'Maximum +10 DC penalty from degradation' },
      { condition: 'Outdoors scene (weather exposure)', mod: '+5 DC', note: 'Wind, rain, sun, or temperature decay' },
      { condition: 'Disturbed / trampled scene', mod: '+2 DC', note: 'First responders or heavy foot traffic' },
      { condition: 'Deliberately cleaned scene', mod: '+5 DC', note: 'Chemical wash, wiped surfaces, or incinerated files' }
    ],
    tasks: [
      { name: 'Search Scene', desc: 'Examine an area for physical clues. Time equals (Distance Rank + 2) on the Measurements Table.' },
      { name: 'Analyze Evidence', desc: 'Evaluate forensic clues, surveillance, and documentation (no mandatory tool penalty unless specialized lab work requires Technology/crime lab access).' },
      { name: 'Gather Information', desc: 'Spend hours questioning street contacts and combing records to extract intelligence.' }
    ]
  },

  'Perception': {
    action: 'Free Action',
    traits: [],
    trainedOnly: false,
    synergyAdvantages: ['Tracking', 'Uncanny Dodge'],
    overview: 'Perception covers sensory awareness across sight, hearing, scent, and touch. It determines whether you spot concealed hazards or react to ambushes.',
    routine: 'Routine Perception checks apply when observing normally while not under pressure or threat.',
    dcTable: [
      { dc: 'Opp', label: 'Stealth Check', example: 'Opposed by target Stealth roll' },
      { dc: '10', label: 'Notice Obvious', example: 'Hear footsteps in a quiet corridor; spot a running figure in daylight' },
      { dc: '15', label: 'Notice Concealed', example: 'Hear a whisper through a door; spot a camouflaged figure in foliage' },
      { dc: '20', label: 'Notice Faint Clue', example: 'Detect faint scent of ozone before an electric trap fires; hear a timer ticking' },
      { dc: '25', label: 'Nearly Hidden', example: 'Detect a concealed microphone or silent sniper at long range' }
    ],
    sensoryTable: [
      { factor: 'Distance Modifier', mod: '-1 per 10 feet', note: 'Linear distance penalty from sound or visual source' },
      { factor: 'Through Interior Wooden Door', mod: '+5 DC', note: 'Hollow core or residential wood door' },
      { factor: 'Through Solid Brick / Stone Wall', mod: '+15 DC', note: 'Masonry barrier or structural concrete' },
      { factor: 'Through Reinforced Steel / Vault Door', mod: '+25 DC', note: 'Thick steel barrier or sealed vault door' },
      { factor: 'Character is Asleep', mod: '+10 DC', note: 'Waking requires 3+ degrees of success on a hearing check (effective DC 20 on DC 0 sound)' }
    ],
    tasks: [
      { name: 'Active Spotting', desc: 'Look or listen closely for hidden opponents, concealed objects, or traps.' },
      { name: 'Routine Perception Checks', desc: 'Notice unexpected dangers, ambushes, or environmental details when not distracted.' },
      { name: 'Barriers and Distance', desc: 'Sounds through walls and distant objects suffer standardized DC penalties.' }
    ]
  },

  'Persuasion': {
    action: 'Standard+ Action',
    traits: ['Interaction'],
    trainedOnly: false,
    synergyAdvantages: ['Attractive', 'Connected', 'Fascinate', 'Inspire', 'Leadership', 'Well-informed'],
    overview: 'Persuasion covers negotiation, diplomacy, and de-escalating tense or hostile situations through dialogue and reason.',
    routine: 'Routine checks apply when making reasonable requests of coworkers or neutral contacts.',
    dcTable: [
      { dc: '15', label: 'Favorable Request', example: 'Convince an indifferent merchant or contact to grant a small favor' },
      { dc: '20', label: 'Reluctant Target', example: 'Persuade a reluctant witness to share relevant details' },
      { dc: '25', label: 'Hostile Ceasefire', example: 'Convince actively hostile adversaries to pause combat and negotiate terms' },
      { dc: '30+', label: 'Difficult Treaty', example: 'Negotiate peace between hostile factions or defuse a hostage standoff' }
    ],
    attitudeLadder: [
      { attitude: 'Hostile', reaction: 'Will take risks to hurt or oppose you', shiftDC: 'DC 15 to Unfavorable' },
      { attitude: 'Unfavorable', reaction: 'Wishes you ill, uncooperative, obstinate', shiftDC: 'DC 15 to Indifferent' },
      { attitude: 'Indifferent', reaction: 'Neutral bystander, neither helps nor hinders', shiftDC: 'DC 15 to Favorable' },
      { attitude: 'Favorable', reaction: 'Warm, cooperative, willing to assist within reason', shiftDC: 'DC 15 to Helpful' },
      { attitude: 'Helpful', reaction: 'Devoted, willing to take substantial risks to help you', shiftDC: 'Maximum Support' }
    ],
    tasks: [
      { name: '5-Step Attitude Shift', desc: 'Hostile -> Unfavorable -> Indifferent -> Favorable -> Helpful. Check DC 15 improves attitude 1 step (+1 per 2 degrees over). Failing by 2+ degrees (6+ below DC) worsens attitude.' },
      { name: 'Action Timing', desc: 'Persuading someone is at least a Standard action and usually takes longer depending on the request and GM discretion.' },
      { name: 'De-escalation and Trust', desc: 'Calm panicked civilians, negotiate hostage releases, and broker agreements.' }
    ]
  },

  'Ranged Combat': {
    action: 'Standard Action',
    traits: [],
    trainedOnly: false,
    synergyAdvantages: ['Accurate Attack', 'Improved Aim', 'Power Attack', 'Precise Attack', 'Quick Draw', 'Ranged Attack'],
    overview: 'Ranged Combat governs accuracy with a specific ranged weapon category, such as Firearms, Bows, Throwing, or Energy Blasts.',
    routine: 'Attack checks in active combat cannot be made as routine checks.',
    dcTable: [
      { dc: 'Def', label: 'Target Dodge', example: 'Opponent active Dodge defense score' },
      { dc: '10', label: 'Stationary Target', example: 'Hit an inanimate target at short range with no cover' }
    ],
    tasks: [
      { name: 'Ranged Attack Check', desc: 'Roll d20 + Total Ranged Combat bonus against the target active Dodge defense.' },
      { name: 'Range Penalties', desc: 'Short range: no penalty; Medium range: -2 check penalty; Long range: -5 check penalty.' },
      { name: 'Cover and Concealment', desc: 'Partial cover gives -2 to hit and Total cover gives -5 (being completely behind cover blocks line of attack, which Precise Attack cannot bypass).' }
    ]
  },

  'Sleight of Hand': {
    action: 'Standard Action',
    traits: ['Trained Only', 'Manipulation'],
    trainedOnly: true,
    synergyAdvantages: ['Improvised Tools', 'Quick Draw', 'Skill Mastery'],
    overview: 'Sleight of Hand covers pickpocketing, concealing small objects, escaping bonds, and stage magic.',
    routine: 'Routine checks apply when performing stage magic tricks for willing audiences or palming loose items.',
    dcTable: [
      { dc: 'Opp', label: 'Perception Check', example: 'Opposed by bystander Perception to notice the theft or palmed item' },
      { dc: '10', label: 'Palm / Legerdemain', example: 'Make a coin or card vanish cleanly' },
      { dc: '20', label: 'Pick Pocket / Handcuffs', example: 'Lift a wallet or slip out of steel handcuffs' },
      { dc: '25', label: 'Straightjacket', example: 'Escape from a heavy straightjacket or high-security restraints' }
    ],
    escapeTable: [
      { restraint: 'Standard Ropes / Twine', dc: 'DC 15', time: '1 Minute' },
      { restraint: 'Police Steel Handcuffs', dc: 'DC 20', time: '1 Minute' },
      { restraint: 'High-Tech / Reinforced Cuffs', dc: 'DC 25', time: '1 Minute' },
      { restraint: 'Straightjacket / Medical Harness', dc: 'DC 25', time: '1 Minute' },
      { restraint: 'Rigged Bonds / Welded Chains', dc: 'DC 30', time: '1 Minute' }
    ],
    tasks: [
      { name: 'Conceal and Palm Item', desc: 'Hide small items on your person or palm them without drawing attention. Opposed by Perception.' },
      { name: 'Pick Pockets and Plant Items', desc: 'Minimum DC 20 check to pick a pocket or plant evidence on someone undetected.' },
      { name: 'Escape Restraints', desc: 'Spend 1 minute wriggling free from handcuffs, ropes, or straightjackets.' }
    ]
  },

  'Stealth': {
    action: 'Move Action',
    traits: [],
    trainedOnly: false,
    synergyAdvantages: ['Hide in Plain Sight', 'Skill Mastery'],
    overview: 'Stealth covers moving quietly, hiding from observers, and evading cameras or detection systems.',
    routine: 'Routine Stealth applies when moving quietly through familiar terrain with no active patrols.',
    dcTable: [
      { dc: 'Opp', label: 'Perception Check', example: 'Opposed by the highest Perception check among observers' },
      { dc: '15', label: 'Quiet Movement', example: 'Move quietly across creaky wooden floors or gravel without sound' },
      { dc: '20', label: 'Tailing Target', example: 'Follow a suspect through urban crowds without being noticed' },
      { dc: '25', label: 'Cover Infiltration', example: 'Cross an open, lit area monitored by active guards' }
    ],
    tasks: [
      { name: 'Hiding', desc: 'Remain undetected behind cover or concealment. Opposed by Perception (if observed, create a diversion first unless you have Hide in Plain Sight).' },
      { name: 'Tailing & Moving Quietly', desc: 'Move at up to half speed (speed rank - 1) with no penalty. Moving full speed imposes a -5 check penalty.' }
    ]
  },

  'Technology': {
    action: 'Standard / Extended',
    traits: ['Trained Only', 'Manipulation', 'Requires Tools'],
    trainedOnly: true,
    synergyAdvantages: ['Improvised Tools', 'Inventor', 'Skill Mastery'],
    overview: 'Technology covers computer hacking, electronic security bypass, hardware repair, system diagnostics, and demolitions.',
    routine: 'Routine checks handle everyday computer operation, standard system diagnostics, or simple repairs.',
    dcTable: [
      { dc: '10', label: 'Basic Operation', example: 'Set up a local network, build a basic radio, or change a security password' },
      { dc: '15', label: 'System Bypass', example: 'Rewire an electronic keycard reader or bypass a commercial burglar alarm' },
      { dc: '20', label: 'Network Infiltration', example: 'Access an encrypted corporate server; fabricate an improvised electronic jammer' },
      { dc: '25', label: 'Hardened Security', example: 'Crack a top-secret defense network or dismantle an armed tactical warhead' },
      { dc: '30+', label: 'Heroic Tech', example: 'Override an alien mainframe or catastrophic reactor overload' }
    ],
    securityTable: [
      { level: 'Simple Lock / Home Alarm', dc: 'DC 10', example: 'Basic deadbolt, home burglar alarm, simple password' },
      { level: 'Corporate / Commercial Security', dc: 'DC 20', example: 'Office magnetic swipe card, retail alarm' },
      { level: 'High Security / Bank Mainframe', dc: 'DC 25', example: 'Bank vault, encrypted financial database' },
      { level: 'Military / Top Secret Network', dc: 'DC 30', example: 'Defense department grid, orbital missile silo' },
      { level: 'Maximum / Super-Max Security', dc: 'DC 35+', example: 'Highest-tier security networks or advanced systems' }
    ],
    tasks: [
      { name: 'Hacking and Systems', desc: 'Infiltrate computer systems, bypass digital authentication, and extract classified data.' },
      { name: 'Jury-Rigging', desc: 'Temporary combat repair as a Standard action at -5 DC (-10 from build DC). Fixes one problem and lasts until the end of the scene.' },
      { name: 'Demolitions', desc: 'Disarming an explosive is normally DC 10 (or higher DC chosen by whoever set the detonator). Failing by 2+ degrees (6+ below DC) detonates the explosive.' },
      { name: 'Invention and Devices', desc: 'Design and construct temporary devices using the Inventor advantage.' }
    ]
  },

  'Treatment': {
    action: 'Standard / 1 Min',
    traits: ['Trained Only', 'Manipulation', 'Requires Tools'],
    trainedOnly: true,
    synergyAdvantages: ['Improvised Tools', 'Skill Mastery'],
    overview: 'Treatment covers first aid, stabilizing dying patients, field trauma care, and treating poisons or diseases.',
    routine: 'Routine checks apply to treating minor scrapes, cleaning burns, or administering known antidotes in a clinic.',
    dcTable: [
      { dc: '15', label: 'First Aid & Provide Care', example: 'Stabilize a dying character or tend an injured patient for 1+ day (-1 recovery time rank)' },
      { dc: '15', label: 'Treat Disease / Poison', example: 'Grant patient +2 circumstance bonus (+5 on 3+ degrees) to resist toxins or disease' },
      { dc: '15', label: 'Revive', example: 'Standard action to remove dazed or stunned; wakes damage-incapacitated subject as Staggered' },
      { dc: '20+', label: 'Complex Surgery / Exotic Ailment', example: 'Perform emergency field surgery or treat unusual alien/engineered pathogens' }
    ],
    treatmentTable: [
      { procedure: 'First Aid (Stabilize Dying)', dc: 'DC 15', action: 'Standard Action', effect: 'Prevents dying character from getting worse; stabilizes to Incapacitated' },
      { procedure: 'Revive', dc: 'DC 15', action: 'Standard Action', effect: 'Removes Dazed or Stunned; awakening an incapacitated ally leaves them Staggered' },
      { procedure: 'Provide Long-Term Care', dc: 'DC 15', action: '1 Day+', effect: 'Reduces patient recovery time by 1 time rank' },
      { procedure: 'Treat Poison or Disease', dc: 'DC 15', action: 'Standard Action', effect: 'Grants +2 circumstance bonus (+5 for 3+ degrees) on patient resistance check' }
    ],
    tasks: [
      { name: 'Stabilize Dying (First Aid)', desc: 'Standard action (DC 15) to stabilize a dying character. Failure leaves them dying.' },
      { name: 'Revive', desc: 'Standard action (DC 15) removes dazed or stunned; awakening someone incapacitated by damage leaves them Staggered.' },
      { name: 'Treat Disease & Poison', desc: 'Roll DC 15 alongside the patient resistance check: 1-2 degrees grants +2 bonus, 3+ degrees grants +5 bonus.' }
    ]
  },

  'Vehicles': {
    action: 'Move Action',
    traits: ['Trained Only', 'Manipulation'],
    trainedOnly: true,
    synergyAdvantages: ['Skill Mastery'],
    overview: 'Vehicles covers operating ground, air, water, and space vehicles under combat or hazardous conditions.',
    routine: 'Routine checks cover standard highway driving, smooth airport landings, or cruising calm coastal waters.',
    dcTable: [
      { dc: '10', label: 'Routine Maneuver', example: 'Drive at normal speed in heavy rain or traffic; turn without losing control' },
      { dc: '15', label: 'High-Speed Chase', example: 'Weave through crowded streets at speed; land an aircraft in a crosswind' },
      { dc: '20', label: 'Stunt Driving', example: 'Execute a 180-degree bootlegger turn; navigate a narrow tunnel at speed' },
      { dc: '25', label: 'Formidable Maneuver', example: 'Land a crippled aircraft on a crowded street; thread a vehicle through tight wreckage' },
      { dc: '30+', label: 'Heroic Maneuver', example: 'Navigate an active debris field or supersonic trench run' }
    ],
    maneuverTable: [
      { maneuver: 'Routine Highway Maneuver', dc: 'DC 10', effect: 'Standard speed turn in rain / traffic' },
      { maneuver: 'High-Speed Chase Weaving', dc: 'DC 15', effect: 'Avoid obstacles and pedestrian congestion at speed' },
      { maneuver: 'Bootlegger / Power Slide', dc: 'DC 20', effect: '180-degree spin into tight alleyway without spinning out' },
      { maneuver: 'Extreme Stunt / Slalom Run', dc: 'DC 25', effect: 'Drive on two wheels through a narrow gate' },
      { maneuver: 'Control Check (Avoid Crash)', dc: 'DC 15', effect: 'Prevents crash on hazardous turn/hit; on a crash occupants make Dodge DC (Damage + 10) for half damage' }
    ],
    tasks: [
      { name: 'Combat Piloting', desc: 'Control your vehicle in combat while avoiding obstacles and incoming projectile attacks.' },
      { name: 'Control Checks & Crashes', desc: 'A DC 15 Vehicles check prevents losing control; if a vehicle crashes, occupants make Dodge checks (DC Damage rank + 10) for half damage.' },
      { name: 'Stunt & Evasive Maneuvers', desc: 'Perform specialized driving/piloting stunts (bootlegger turn, tight evasive maneuvers, slalom).' }
    ]
  }
};
