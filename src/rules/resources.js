// js/rules/resources.js
// Mutants & Masterminds 3rd Edition (Deluxe Hero's Handbook - Chapter 7: Gadgets & Gear)

export const RESOURCE_CATEGORIES = [
  { id: 'all', label: 'All Items', icon: 'ri-apps-line' },
  { id: 'Weapons', label: 'Weapons', icon: 'ri-sword-line' },
  { id: 'Armor', label: 'Armor & Defense', icon: 'ri-shield-line' },
  { id: 'Gadget', label: 'Gadgets & Tech', icon: 'ri-smartphone-line' },
  { id: 'Vehicle', label: 'Vehicles', icon: 'ri-car-line' },
  { id: 'Headquarters', label: 'Headquarters (HQ)', icon: 'ri-building-line' }
];

export const WEAPON_TRAITS = [
  { id: 'Multiattack', label: 'Multiattack', cost: 1, desc: 'Covers spray fire, autofire against one target, or multiple adjacent targets.' },
  { id: 'Penetrating', label: 'Penetrating', cost: 1, desc: 'Overcomes Impervious Toughness.' },
  { id: 'Subtle', label: 'Subtle', cost: 1, desc: 'Concealable or silent firing (suppressor/silencer).' },
  { id: 'Reach', label: 'Reach (5 ft)', cost: 1, desc: '+5 ft melee reach per rank.' },
  { id: 'Ricochet', label: 'Ricochet', cost: 1, desc: 'Bounce attacks off hard surfaces around corners.' },
  { id: 'Area Burst', label: 'Area (Burst 30 ft)', cost: 1, desc: 'Dodge check DC 10+rank for half effect; targets area.' },
  { id: 'Area Cone', label: 'Area (Cone 60 ft)', cost: 1, desc: 'Cone shaped blast from user.' },
  { id: 'Area Line', label: 'Area (Line 30 ft)', cost: 1, desc: 'Linear path effect.' },
  { id: 'Homing', label: 'Homing', cost: 1, desc: 'Reroll attack on following round if missed.' }
];

export const VEHICLE_SIZES = [
  { size: 'Medium', strBase: 0, defMod: 0, toughBase: 5, epCost: 0, desc: 'Motorcycle, compact car, ATV' },
  { size: 'Large', strBase: 4, defMod: -1, toughBase: 7, epCost: 1, desc: 'Sedan, SUV, pickup, speedboat' },
  { size: 'Huge', strBase: 8, defMod: -2, toughBase: 9, epCost: 2, desc: 'Armored SWAT van, helicopter, limousine' },
  { size: 'Gargantuan', strBase: 12, defMod: -4, toughBase: 11, epCost: 3, desc: 'Fighter jet, battle tank, yacht' },
  { size: 'Colossal', strBase: 16, defMod: -8, toughBase: 13, epCost: 4, desc: 'Jumbo jet, space shuttle, cargo ship' },
  { size: 'Awesome', strBase: 20, defMod: -12, toughBase: 15, epCost: 5, desc: 'Aircraft carrier, space cruiser, mecha carrier' }
];

export const VEHICLE_FEATURES = [
  'Alarm',
  'Autopilot',
  'Caltrops',
  'Communications',
  'Computer',
  'Dual Size',
  'Hidden Compartments',
  'Navigation System',
  'Oil Slick',
  'Remote Control',
  'Armor Plating (Impervious Power)',
  'Cloaking (Concealment Power)',
  'Mounted Weapon (Power)',
  'Smokescreen (Power)'
];

export const HQ_FEATURES = [
  { name: 'Combat Simulator', desc: 'Training arena capable of simulating attack effects and environments up to the installation PL' },
  { name: 'Communications', desc: 'Global & satellite communications transceiver and monitoring station' },
  { name: 'Computer', desc: 'Dedicated state-of-the-art computer system serving the installation' },
  { name: 'Concealed', desc: 'Disguised or hidden location (+10 DC to locate; +5 per additional rank, max +30)' },
  { name: 'Deathtraps', desc: 'Hazardous traps installed against intruders' },
  { name: 'Defense System', desc: 'Automated defensive weapon emplacements (up to 2x installation PL cost)' },
  { name: 'Dimensional Portal', desc: 'Two-way gateway to another dimension or related dimensions' },
  { name: 'Fire Prevention System', desc: 'Automatic fire detection and suppression (Nullify Fire 5)' },
  { name: 'Garage', desc: 'Maintenance bay and access ramp/elevator for ground vehicles' },
  { name: 'Gym', desc: 'Physical conditioning, weight-training, and athletics equipment' },
  { name: 'Hangar', desc: 'Docking or launch pad and maintenance bay for air and space vehicles' },
  { name: 'Holding Cells', desc: 'Secure confinement cells for prisoners' },
  { name: 'Infirmary', desc: 'Medical beds and equipment for the full use of the Treatment skill' },
  { name: 'Isolated', desc: 'Located far from civilization (Arctic, ocean, mountain, desert, or orbit)' },
  { name: 'Laboratory', desc: 'Science and forensics analysis lab supporting Technology and Investigation checks' },
  { name: 'Library', desc: 'Extensive reference archives supporting Expertise research checks' },
  { name: 'Living Space', desc: 'Bedrooms, kitchen, and sanitary facilities for full-time residents' },
  { name: 'Power System', desc: 'Independent generators with emergency backup power' },
  { name: 'Sealed', desc: 'Sealed off from outside entry with no exterior doors or windows' },
  { name: 'Security System', desc: 'Locks and alarms (Technology DC 20; +5 DC per additional Feature rank, max DC 40)' },
  { name: 'Teleport Lock', desc: 'Emits a beacon making authorized Teleport effects to the base Accurate' },
  { name: 'Workshop', desc: 'Tools and workbenches for crafting, repairs, and inventing' }
];

export const RESOURCE_PRESETS = [
  // ==========================================
  // 1. MELEE WEAPONS (Archaic & Modern)
  // ==========================================
  {
    name: 'Knife / Combat Dagger',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 2,
    status: 'equipped',
    desc: 'Strength-based Damage 1, Critical 19-20, Piercing.',
    weapon: {
      isStrengthBased: true,
      damageRank: 1,
      attackBonus: 0,
      range: 'Close',
      crit: '19-20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Sword',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 4,
    status: 'equipped',
    desc: 'Strength-based Damage 3, Critical 19-20, Slashing. Standard longsword or katana.',
    weapon: {
      isStrengthBased: true,
      damageRank: 3,
      attackBonus: 0,
      range: 'Close',
      crit: '19-20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Sword (Two-Handed)',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 4,
    status: 'equipped',
    desc: 'Strength-based Damage 3, Critical 19-20, Slashing.',
    weapon: {
      isStrengthBased: true,
      damageRank: 3,
      attackBonus: 0,
      range: 'Close',
      crit: '19-20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Battleaxe',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 3,
    status: 'equipped',
    desc: 'Strength-based Damage 3, Critical 20, Slashing. Cleaving martial axe.',
    weapon: {
      isStrengthBased: true,
      damageRank: 3,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Warhammer / Maul',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 3,
    status: 'equipped',
    desc: 'Strength-based Damage 3, Critical 20, Bludgeoning. Crushing heavy impact.',
    weapon: {
      isStrengthBased: true,
      damageRank: 3,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Spear',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 4,
    status: 'equipped',
    desc: 'Strength-based Damage 3, Critical 19-20, Piercing. Archaic pole-arm.',
    weapon: {
      isStrengthBased: true,
      damageRank: 3,
      attackBonus: 0,
      range: 'Close',
      crit: '19-20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Club / Quarterstaff',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 2,
    status: 'equipped',
    desc: 'Strength-based Damage 2, Critical 20, Bludgeoning.',
    weapon: {
      isStrengthBased: true,
      damageRank: 2,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Club / Police Baton',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 2,
    status: 'equipped',
    desc: 'Strength-based Damage 2, Critical 20, Bludgeoning.',
    weapon: {
      isStrengthBased: true,
      damageRank: 2,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Brass Knuckles',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 1,
    status: 'equipped',
    desc: 'Strength-based Damage 1, Critical 20, Bludgeoning.',
    weapon: {
      isStrengthBased: true,
      damageRank: 1,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Chain / Whip',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 5,
    status: 'equipped',
    desc: 'Strength-based Damage 2, Critical 20, Reach 10 ft (Reach 2), Improved Trip (Feature).',
    weapon: {
      isStrengthBased: true,
      damageRank: 2,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: ['Reach 2']
    }
  },
  {
    name: 'Stun Gun',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 5,
    status: 'equipped',
    desc: 'Affliction 5 (Dazed, Stunned, Incapacitated), Electrical, Resisted by Fortitude. DC 15.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Fortitude',
      traits: []
    }
  },
  {
    name: 'Chainsaw',
    type: 'Gear',
    subtype: 'weapon_melee',
    epCost: 6,
    status: 'equipped',
    desc: 'Damage 6, Slashing, Critical 20.',
    weapon: {
      isStrengthBased: false,
      damageRank: 6,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },

  // ==========================================
  // 2. RANGED WEAPONS (Firearms & Exotic)
  // ==========================================
  {
    name: 'Hold-out Pistol',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 5,
    status: 'equipped',
    desc: 'Ranged Damage 2, Critical 20, Subtle (pocket concealment), Range: 50/100/200 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 2,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 50,
      mediumRange: 100,
      longRange: 200,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Subtle']
    }
  },
  {
    name: 'Light Pistol (9mm)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 6,
    status: 'equipped',
    desc: 'Ranged Damage 3, Critical 20, Range: 75/150/300 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 3,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 75,
      mediumRange: 150,
      longRange: 300,
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Heavy Pistol (.45 / .50)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 8,
    status: 'equipped',
    desc: 'Ranged Damage 4, Critical 20, Range: 100/200/400 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 4,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 100,
      mediumRange: 200,
      longRange: 400,
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Submachine Gun (SMG)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 12,
    status: 'equipped',
    desc: 'Ranged Damage 4, Multiattack, Range: 100/200/400 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 4,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 100,
      mediumRange: 200,
      longRange: 400,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Multiattack']
    }
  },
  {
    name: 'Assault Rifle (5.56mm)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 15,
    status: 'equipped',
    desc: 'Ranged Damage 5, Multiattack, Range: 125/250/500 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 125,
      mediumRange: 250,
      longRange: 500,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Multiattack']
    }
  },
  {
    name: 'Sniper Rifle (7.62mm)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 11,
    status: 'equipped',
    desc: 'Ranged Damage 5, Critical 19-20, Range: 125/250/500 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 125,
      mediumRange: 250,
      longRange: 500,
      crit: '19-20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Shotgun (12 Gauge)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 10,
    status: 'equipped',
    desc: 'Ranged Damage 5, Range: 125/250/500 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 125,
      mediumRange: 250,
      longRange: 500,
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Anti-Materiel Rifle (.50 BMG)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 19,
    status: 'equipped',
    desc: 'Ranged Damage 7, Critical 19-20, Penetrating 3, Extended Range 1, Range: 350/700/1400 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 7,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 350,
      mediumRange: 700,
      longRange: 1400,
      crit: '19-20',
      resistance: 'Toughness',
      traits: ['Penetrating 3', 'Extended Range']
    }
  },
  {
    name: 'Heavy Machine Gun (.50 Cal)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 18,
    status: 'equipped',
    desc: 'Ranged Damage 6, Multiattack, Range: 150/300/600 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 6,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 150,
      mediumRange: 300,
      longRange: 600,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Multiattack']
    }
  },
  {
    name: 'Grenade Launcher (40mm)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 15,
    status: 'equipped',
    desc: 'Ranged Damage 5, Area (Burst 30 ft), Range: 125/250/500 ft. Dodge check DC 15 for half.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 125,
      mediumRange: 250,
      longRange: 500,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Area Burst']
    }
  },
  {
    name: 'Rocket Launcher / RPG',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 27,
    status: 'equipped',
    desc: 'Ranged Damage 10, Burst Area 7 (30 ft radius, DC 17 Dodge for half), Range: 250/500/1000 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 10,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 250,
      mediumRange: 500,
      longRange: 1000,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Area Burst 7']
    }
  },
  {
    name: 'Flamethrower',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 13,
    status: 'equipped',
    desc: 'Damage 6, Area (Cone 60 ft or Line 30 ft).',
    weapon: {
      isStrengthBased: false,
      damageRank: 6,
      attackBonus: 0,
      range: 'Close',
      crit: '20',
      resistance: 'Toughness',
      traits: ['Area Cone']
    }
  },
  {
    name: 'Compound Bow & Arrows',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 6,
    status: 'equipped',
    desc: 'Ranged Damage 3, Critical 20, Range: 75/150/300 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 3,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 75,
      mediumRange: 150,
      longRange: 300,
      crit: '20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Heavy Crossbow',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 7,
    status: 'equipped',
    desc: 'Ranged Damage 3, Critical 19-20, Range: 75/150/300 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 3,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 75,
      mediumRange: 150,
      longRange: 300,
      crit: '19-20',
      resistance: 'Toughness',
      traits: []
    }
  },
  {
    name: 'Taser (Prong Cartridge)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 10,
    status: 'equipped',
    desc: 'Ranged Affliction 5 (Dazed, Stunned, Incapacitated), Resisted by Fortitude. Range: 10/20/40 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 10,
      mediumRange: 20,
      longRange: 40,
      crit: '20',
      resistance: 'Fortitude',
      traits: ['Affliction']
    }
  },
  {
    name: 'Frag Grenades (Box of 5)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 15,
    status: 'equipped',
    desc: 'Ranged Damage 5, Burst Area (30 ft radius, Dodge DC 15 for half), Toughness DC 20. Throwing distance rank = STR - Mass.',
    weapon: {
      isStrengthBased: false,
      damageRank: 5,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 125,
      mediumRange: 250,
      longRange: 500,
      crit: '20',
      resistance: 'Toughness',
      traits: ['Area Burst']
    }
  },
  {
    name: 'Flashbang Grenades (Box of 5)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 16,
    status: 'equipped',
    desc: 'Ranged Burst Area Affliction 4 (Impaired, Disabled, Unaware; Visual & Auditory, Dodge/Fortitude DC 14), Burst Area 30 ft.',
    weapon: {
      isStrengthBased: false,
      damageRank: 4,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 125,
      mediumRange: 250,
      longRange: 500,
      crit: '20',
      resistance: 'Dodge or Fortitude',
      traits: ['Area Burst', 'Affliction', 'Extra Condition']
    }
  },
  {
    name: 'Smoke Grenades (Box of 5)',
    type: 'Gear',
    subtype: 'weapon_ranged',
    epCost: 12,
    status: 'equipped',
    desc: 'Ranged Cloud Area Concealment Attack 4 (All Visual Senses, 15 ft radius, lingers 1 round after expiring).',
    weapon: {
      isStrengthBased: false,
      damageRank: 4,
      attackBonus: 0,
      range: 'Ranged',
      shortRange: 100,
      mediumRange: 200,
      longRange: 400,
      crit: '20',
      resistance: 'Dodge',
      traits: ['Area Cloud']
    }
  },

  // ==========================================
  // 3. ARMOR & PROTECTIVE GEAR
  // ==========================================
  {
    name: 'Leather Armor Jacket',
    type: 'Gear',
    subtype: 'armor',
    epCost: 1,
    status: 'equipped',
    desc: 'Protection 1. Heavy leather jacket or reinforced clothing.',
    armor: {
      protectionRank: 1,
      isSubtle: false,
      activeDefenseBonus: 0,
      imperviousRank: 0
    }
  },
  {
    name: 'Undercover Shirt (Kevlar)',
    type: 'Gear',
    subtype: 'armor',
    epCost: 2,
    status: 'equipped',
    desc: 'Protection 2, Subtle, Limited to Ballistic (concealable vest under normal clothes).',
    armor: {
      protectionRank: 2,
      isSubtle: true,
      activeDefenseBonus: 0,
      imperviousRank: 0
    }
  },
  {
    name: 'Tactical Armor Vest',
    type: 'Gear',
    subtype: 'armor',
    epCost: 4,
    status: 'equipped',
    desc: 'Protection 4, Ballistic and melee blunt resistance. Standard patrol/tactical vest.',
    armor: {
      protectionRank: 4,
      isSubtle: false,
      activeDefenseBonus: 0,
      imperviousRank: 0
    }
  },
  {
    name: 'Full Riot Armor',
    type: 'Gear',
    subtype: 'armor',
    epCost: 6,
    status: 'equipped',
    desc: 'Protection 6, Heavy composite plating covering torso, shoulders, and legs.',
    armor: {
      protectionRank: 6,
      isSubtle: false,
      activeDefenseBonus: 0,
      imperviousRank: 0
    }
  },
  {
    name: 'Full Riot Armor (Impervious)',
    type: 'Gear',
    subtype: 'armor',
    epCost: 10,
    status: 'equipped',
    desc: 'Protection 6, Impervious Toughness 4. Heavy composite tactical armor.',
    armor: {
      protectionRank: 6,
      isSubtle: false,
      activeDefenseBonus: 0,
      imperviousRank: 4
    }
  },
  {
    name: 'Ballistic Tactical Shield',
    type: 'Gear',
    subtype: 'shield',
    epCost: 4,
    status: 'equipped',
    desc: 'Enhanced Active Defense: +2 Dodge, +2 Parry (2 EP per rank).',
    armor: {
      protectionRank: 0,
      isSubtle: false,
      activeDefenseBonus: 2,
      imperviousRank: 0
    }
  },
  {
    name: 'Hazmat / Radiation Suit',
    type: 'Gear',
    subtype: 'armor',
    epCost: 6,
    status: 'equipped',
    desc: 'Protection 1, Immunity 5 (Radiation, Chemical Toxins, Biological Pathogens, Suffocation).',
    armor: {
      protectionRank: 1,
      isSubtle: false,
      activeDefenseBonus: 0,
      imperviousRank: 0
    }
  },

  // ==========================================
  // 4. GADGETS, SENSORS & ESPIONAGE
  // ==========================================
  {
    name: 'Commlink',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Subtle encrypted radio communication transceiver with 1 mile range.'
  },
  {
    name: 'Smart Phone / Pocket Computer',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 2,
    status: 'equipped',
    desc: 'Audio/Video recorder, GPS navigation, internet access, database connection.'
  },
  {
    name: 'Night Vision Goggles',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Senses 1: Darkvision with -2 circumstance penalty on Perception checks.'
  },
  {
    name: 'Flash Goggles',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Grants a +5 equipment bonus to resistance checks against visual Dazzle attacks.'
  },
  {
    name: 'Binoculars (Telescopic)',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: '+5 equipment bonus on visual Perception checks to notice distant details (normal range penalty is -1 per 10 ft).'
  },
  {
    name: 'Audio Bug & Micro-Receiver',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 2,
    status: 'equipped',
    desc: 'Concealed magnetic microphone broadcasting up to 5 miles.'
  },
  {
    name: 'Mini-Tracer (GPS Beacon x3)',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 2,
    status: 'equipped',
    desc: 'Adhesive tracking bugs. Tracks position via smartphone/computer within 20 miles.'
  },
  {
    name: 'Multi-tool / Toolkit',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Improvised tool kit: reduces the -5 circumstance penalty for lacking tools to -2.'
  },
  {
    name: 'Restraints (Steel Handcuffs)',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Toughness 9 steel handcuffs; Sleight of Hand DC 20 to escape or Technology to pick.'
  },
  {
    name: 'Gas Mask / Rebreather',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Provides clean breathable air and gas filtering for up to 20 rounds.'
  },
  {
    name: 'Grapple Gun',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 2,
    status: 'equipped',
    desc: 'Movement 1 (Swinging), Range 60 ft line with high-speed motorized reel.'
  },
  {
    name: 'Lock Release Gun',
    type: 'Gadget',
    subtype: 'gadget',
    epCost: 1,
    status: 'equipped',
    desc: 'Opens cheap or average mechanical key locks as a routine check; does not affect other locks.'
  },

  // ==========================================
  // 5. VEHICLES (Land, Water, Air, Heavy)
  // ==========================================
  {
    name: 'Motorcycle',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 10,
    status: 'equipped',
    desc: 'Agile two-wheeled street vehicle. Size: Medium, Str: 0, Speed: 6 (120 MPH), Def: 0, Toughness: 8.',
    vehicle: {
      size: 'Medium',
      str: 0,
      speedRank: 6,
      speedType: 'Ground',
      speedMph: '120 MPH',
      defense: 0,
      toughness: 8,
      impervious: 0,
      features: ['Navigation System']
    }
  },
  {
    name: 'Sports Car',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 10,
    status: 'equipped',
    desc: 'High-speed performance automobile. Size: Large, Str: 4, Speed: 6 (120 MPH), Def: -1, Toughness: 8.',
    vehicle: {
      size: 'Large',
      str: 4,
      speedRank: 6,
      speedType: 'Ground',
      speedMph: '120 MPH',
      defense: -1,
      toughness: 8,
      impervious: 0,
      features: ['Alarm', 'Navigation System']
    }
  },
  {
    name: 'Police Patrol Cruiser',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 12,
    status: 'equipped',
    desc: 'Enforced sedan with sirens, radio cage, and ram bumper. Size: Large, Str: 4, Speed: 5 (60 MPH), Def: -1, Toughness: 9, Impervious 2.',
    vehicle: {
      size: 'Large',
      str: 4,
      speedRank: 5,
      speedType: 'Ground',
      speedMph: '60 MPH',
      defense: -1,
      toughness: 9,
      impervious: 2,
      features: ['Communications', 'Navigation System']
    }
  },
  {
    name: 'Armored SWAT Van / APC',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 17,
    status: 'equipped',
    desc: 'Heavily reinforced assault van. Size: Huge, Str: 8, Speed: 5 (60 MPH), Def: -2, Toughness: 11, Impervious 6.',
    vehicle: {
      size: 'Huge',
      str: 8,
      speedRank: 5,
      speedType: 'Ground',
      speedMph: '60 MPH',
      defense: -2,
      toughness: 11,
      impervious: 6,
      features: ['Armor Plating (Impervious Power)', 'Communications', 'Hidden Compartments']
    }
  },
  {
    name: 'Tactical Helicopter',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 21,
    status: 'equipped',
    desc: 'Military utility helicopter with radar and spotlight. Size: Huge, Str: 8, Flight: 7 (250 MPH), Def: -2, Toughness: 9, Impervious 2.',
    vehicle: {
      size: 'Huge',
      str: 8,
      speedRank: 7,
      speedType: 'Flight',
      speedMph: '250 MPH',
      defense: -2,
      toughness: 9,
      impervious: 2,
      features: ['Communications', 'Navigation System']
    }
  },
  {
    name: 'Supersonic Fighter Jet',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 34,
    status: 'equipped',
    desc: 'Advanced twin-engine stealth interceptor. Size: Gargantuan, Str: 12, Flight: 10 (2,000 MPH), Def: -4, Toughness: 11, Impervious 4.',
    vehicle: {
      size: 'Gargantuan',
      str: 12,
      speedRank: 10,
      speedType: 'Flight',
      speedMph: '2,000 MPH',
      defense: -4,
      toughness: 11,
      impervious: 4,
      features: ['Cloaking (Concealment Power)', 'Autopilot', 'Navigation System']
    }
  },
  {
    name: 'Speedboat / Coast Guard Cutter',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 9,
    status: 'equipped',
    desc: 'High-speed marine craft. Size: Large, Str: 4, Swimming: 5 (60 MPH), Def: -1, Toughness: 8.',
    vehicle: {
      size: 'Large',
      str: 4,
      speedRank: 5,
      speedType: 'Swimming',
      speedMph: '60 MPH',
      defense: -1,
      toughness: 8,
      impervious: 0,
      features: ['Navigation System', 'Communications']
    }
  },
  {
    name: 'Main Battle Tank',
    type: 'Vehicle',
    subtype: 'vehicle',
    epCost: 31,
    status: 'equipped',
    desc: 'Treaded combat behemoth with heavy cannon. Size: Gargantuan, Str: 12, Speed: 4 (30 MPH), Def: -4, Toughness: 14, Impervious 10.',
    vehicle: {
      size: 'Gargantuan',
      str: 12,
      speedRank: 4,
      speedType: 'Ground',
      speedMph: '30 MPH',
      defense: -4,
      toughness: 14,
      impervious: 10,
      features: ['Mounted Weapon (Power)', 'Armor Plating (Impervious Power)', 'Communications']
    }
  },

  // ==========================================
  // 6. HEADQUARTERS (Secret Bases & Sanctuaries)
  // ==========================================
  {
    name: 'Secret Warehouse Lair',
    type: 'Headquarters',
    subtype: 'headquarters',
    epCost: 8,
    status: 'equipped',
    desc: 'Disguised industrial warehouse base. Size: Large (2), Toughness: 8 (1), Features (5).',
    hq: {
      size: 'Large',
      toughness: 8,
      features: ['Concealed', 'Security System', 'Workshop', 'Living Space', 'Garage']
    }
  },
  {
    name: 'Skyscraper Penthouse',
    type: 'Headquarters',
    subtype: 'headquarters',
    epCost: 8,
    status: 'equipped',
    desc: 'High-tech downtown penthouse sanctuary. Size: Medium (1), Toughness: 10 (2), Features (5).',
    hq: {
      size: 'Medium',
      toughness: 10,
      features: ['Computer', 'Gym', 'Living Space', 'Security System', 'Hangar']
    }
  },
  {
    name: 'Underground Fortified Bunker',
    type: 'Headquarters',
    subtype: 'headquarters',
    epCost: 12,
    status: 'equipped',
    desc: 'Deep subterranean shelter with blast doors. Size: Huge (3), Toughness: 12 (3), Features (6).',
    hq: {
      size: 'Huge',
      toughness: 12,
      features: ['Sealed', 'Isolated', 'Power System', 'Holding Cells', 'Defense System', 'Infirmary']
    }
  },
  {
    name: 'Orbital Satellite Station',
    type: 'Headquarters',
    subtype: 'headquarters',
    epCost: 15,
    status: 'equipped',
    desc: 'Station in low Earth orbit. Size: Huge (3), Toughness: 14 (4), Features (8).',
    hq: {
      size: 'Huge',
      toughness: 14,
      features: ['Sealed', 'Isolated', 'Dimensional Portal', 'Computer', 'Laboratory', 'Defense System', 'Power System', 'Living Space']
    }
  },
  {
    name: 'Suburban Manor & Cave Complex',
    type: 'Headquarters',
    subtype: 'headquarters',
    epCost: 15,
    status: 'equipped',
    desc: 'Historic mansion sitting above a high-tech cavern. Size: Huge (3), Toughness: 10 (2), Features (10).',
    hq: {
      size: 'Huge',
      toughness: 10,
      features: ['Concealed', 'Computer', 'Gym', 'Hangar', 'Garage', 'Holding Cells', 'Infirmary', 'Laboratory', 'Workshop', 'Security System']
    }
  },
  {
    name: 'Island Mountaintop Fortress',
    type: 'Headquarters',
    subtype: 'headquarters',
    epCost: 17,
    status: 'equipped',
    desc: 'Volcanic island redoubt with submarine pens. Size: Gargantuan (4), Toughness: 12 (3), Features (10).',
    hq: {
      size: 'Gargantuan',
      toughness: 12,
      features: ['Isolated', 'Concealed', 'Garage', 'Hangar', 'Defense System', 'Holding Cells', 'Sealed', 'Power System', 'Living Space', 'Workshop']
    }
  }
];

