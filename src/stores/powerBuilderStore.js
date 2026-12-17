import { defineStore } from 'pinia';
import { useHeroStore } from './heroStore.js';
import {
  BASE_EFFECTS,
  EFFECT_CATEGORIES,
  CONFIGURABLE_EFFECTS,
  EXTRAS,
  FLAWS,
  createEmptyPower,
  createEmptyEffect,
  createEmptyCompoundEffect,
  createEmptyDeviceSubPower,
  normalizePower,
  normalizeEffect,
  normalizeAlternateSlot,
  normalizeModifier,
  isModifierCompatible,
  calculateEffectCost,
  calculatePowerTotalCost,
  calculatePowerDetailedBreakdown,
  calculateDeviceDiscount,
  calculatePowerCombatMetrics,
  validateCompoundPower,
  harmonizeCompoundEffects
} from '../rules/powerEngine.js';

export const usePowerBuilderStore = defineStore('powerBuilder', {
  state: () => ({
    isOpen: false,
    editingIndex: -1, // -1 means new power
    power: createEmptyPower(),
    activeSubPowerIndex: 0,
    activeCompoundIndex: 0,
    activeTargetType: 'main', // 'main' | 'linked' | 'slot' | 'compound'
    activeLinkedIndex: 0,
    activeSlotIndex: 0,

    // Modifier Inspector Modal state
    isModifierInspectorOpen: false,
    modifierSearchQuery: '',
    modifierCategory: 'all', // 'all' | 'Combat' | 'Duration & Action' | 'Range & Area' | 'Utility'
    modifierFilterType: 'all', // 'all' | 'extras' | 'flaws'
    targetEffectRef: null,

    // Effects Library Modal state
    isEffectsLibraryOpen: false,
    targetForEffectsLibrary: null
  }),

  getters: {
    isDeviceMode(state) {
      return state.power.type === 'device';
    },

    isCompoundMode(state) {
      return state.power.type === 'compound';
    },

    isArrayMode(state) {
      return state.power.type === 'array';
    },

    breakdown(state) {
      try {
        return calculatePowerDetailedBreakdown(state.power);
      } catch (err) {
        console.warn('Error calculating breakdown:', err);
        return null;
      }
    },

    totalCost(state) {
      try {
        return calculatePowerTotalCost(state.power);
      } catch (err) {
        console.warn('Error calculating total cost:', err);
        return 1;
      }
    },

    activeSubPower(state) {
      if (state.power.type === 'device' && Array.isArray(state.power.devicePowers)) {
        return state.power.devicePowers[state.activeSubPowerIndex] || state.power.devicePowers[0] || null;
      }
      return null;
    },

    activeCompoundEffect(state) {
      if (state.power.type === 'compound' && Array.isArray(state.power.compoundEffects)) {
        return state.power.compoundEffects[state.activeCompoundIndex] || state.power.compoundEffects[0] || null;
      }
      return null;
    },

    compoundValidation(state) {
      if (state.power.type === 'compound') {
        return validateCompoundPower(state.power);
      }
      return { isValid: true, warnings: [], linkedMismatchCount: 0 };
    },

    currentEditingEffect(state) {
      if (state.power.type === 'device') {
        const sub = this.activeSubPower;
        if (!sub) return state.power.mainEffect;

        if (state.activeTargetType === 'linked') {
          return sub.linkedEffects?.[state.activeLinkedIndex] || sub.effect;
        }
        if (state.activeTargetType === 'slot') {
          const slot = sub.alternateEffects?.[state.activeSlotIndex];
          return slot?.effect || sub.effect;
        }
        if (state.activeTargetType === 'slot_linked') {
          const slot = sub.alternateEffects?.[state.activeSlotIndex];
          return slot?.linkedEffects?.[state.activeLinkedIndex] || slot?.effect || sub.effect;
        }
        return sub.effect;
      } else if (state.power.type === 'compound') {
        const comp = this.activeCompoundEffect;
        if (!comp) return state.power.mainEffect;

        if (state.activeTargetType === 'compound_linked') {
          return comp.linkedEffects?.[state.activeLinkedIndex] || comp.effect;
        }
        if (state.activeTargetType === 'compound_slot') {
          const slot = comp.alternateEffects?.[state.activeSlotIndex];
          return slot?.effect || comp.effect;
        }
        if (state.activeTargetType === 'compound_slot_linked') {
          const slot = comp.alternateEffects?.[state.activeSlotIndex];
          return slot?.linkedEffects?.[state.activeLinkedIndex] || slot?.effect || comp.effect;
        }
        return comp.effect || state.power.mainEffect;
      } else {
        if (state.activeTargetType === 'linked') {
          return state.power.linkedEffects?.[state.activeLinkedIndex] || state.power.mainEffect;
        }
        if (state.activeTargetType === 'slot') {
          const slot = state.power.alternateEffects?.[state.activeSlotIndex];
          return slot?.effect || state.power.mainEffect;
        }
        if (state.activeTargetType === 'slot_linked') {
          const slot = state.power.alternateEffects?.[state.activeSlotIndex];
          return slot?.linkedEffects?.[state.activeLinkedIndex] || slot?.effect || state.power.mainEffect;
        }
        return state.power.mainEffect;
      }
    },

    currentEffectCost() {
      if (!this.currentEditingEffect) return { netPerRank: 1, basePointCost: 1, flatTotal: 0, totalCost: 1 };
      return calculateEffectCost(this.currentEditingEffect, 0);
    },

    combatMetrics(state) {
      try {
        const heroStore = useHeroStore();
        const heroPL = heroStore.character?.powerLevel || 10;
        const abilities = heroStore.effectiveAbilities || heroStore.character?.abilities || {};
        const skills = heroStore.character?.skills || [];
        const advantages = heroStore.effectiveAdvantages || heroStore.character?.advantages || [];
        const activeEff = this.currentEditingEffect || state.power.mainEffect;
        return calculatePowerCombatMetrics(state.power, heroPL, abilities, skills, activeEff, advantages);
      } catch (e) {
        console.warn('Error calculating combat metrics:', e);
        return null;
      }
    },

    // Filtered extras for inspector
    filteredExtras(state) {
      const q = (state.modifierSearchQuery || '').trim().toLowerCase();
      const target = state.targetEffectRef || state.currentEditingEffect;
      const effName = target?.baseEffect || target?.name || '';
      return EXTRAS.filter(e => {
        const matchName = e.name.toLowerCase().includes(q) || (e.desc && e.desc.toLowerCase().includes(q));
        const matchCat = state.modifierCategory === 'all' || e.category === state.modifierCategory;
        const matchCompat = isModifierCompatible(e, effName);
        return matchName && matchCat && matchCompat;
      });
    },

    // Filtered flaws for inspector
    filteredFlaws(state) {
      const q = (state.modifierSearchQuery || '').trim().toLowerCase();
      const target = state.targetEffectRef || state.currentEditingEffect;
      const effName = target?.baseEffect || target?.name || '';
      return FLAWS.filter(f => {
        const matchName = f.name.toLowerCase().includes(q) || (f.desc && f.desc.toLowerCase().includes(q));
        const matchCat = state.modifierCategory === 'all' || f.category === state.modifierCategory;
        const matchCompat = isModifierCompatible(f, effName);
        return matchName && matchCat && matchCompat;
      });
    },

    // Active linked owner based on structure and editing target
    currentLinkedOwner(state) {
      if (state.power.type === 'device') {
        const sub = state.power.devicePowers?.[state.activeSubPowerIndex];
        if (state.activeTargetType === 'slot' || state.activeTargetType === 'slot_linked') {
          return sub?.alternateEffects?.[state.activeSlotIndex] || null;
        }
        return sub || null;
      }
      if (state.power.type === 'compound') {
        const comp = state.power.compoundEffects?.[state.activeCompoundIndex];
        if (state.activeTargetType === 'compound_slot' || state.activeTargetType === 'compound_slot_linked') {
          return comp?.alternateEffects?.[state.activeSlotIndex] || null;
        }
        return comp || null;
      }
      if (state.activeTargetType === 'slot' || state.activeTargetType === 'slot_linked') {
        return state.power.alternateEffects?.[state.activeSlotIndex] || null;
      }
      return state.power;
    },

    // Active linked effects based on structure and editing target
    currentLinkedEffects(state) {
      const owner = this.currentLinkedOwner;
      return Array.isArray(owner?.linkedEffects) ? owner.linkedEffects : [];
    },

    isEditingLinkedEffect(state) {
      return ['linked', 'slot_linked', 'compound_linked', 'compound_slot_linked'].includes(state.activeTargetType);
    },

    currentLinkedParentEffect(state) {
      if (!this.isEditingLinkedEffect) return null;
      const owner = this.currentLinkedOwner;
      if (!owner) return null;
      if (owner.mainEffect) return owner.mainEffect;
      if (owner.effect) {
        return {
          ...owner.effect,
          name: owner.name || owner.effect.name || owner.effect.baseEffect
        };
      }
      return owner;
    },

    // Active slot context for capacity warnings & meters
    activeSlotContext(state) {
      if (state.power.type === 'compound') {
        const comp = state.power.compoundEffects?.[state.activeCompoundIndex];
        const isSlotActive = state.activeTargetType === 'compound_slot' || state.activeTargetType === 'compound_slot_linked';
        if (!isSlotActive || !comp || !comp.alternateEffects?.[state.activeSlotIndex]) return null;
        const slot = comp.alternateEffects[state.activeSlotIndex];
        const bd = this.breakdown?.compoundBreakdowns?.[state.activeCompoundIndex];
        const slotBd = bd?.alternateBreakdowns?.[state.activeSlotIndex];
        const capacity = bd?.subArrayCapacity || 0;
        const slotValue = slotBd?.effectCost || 0;
        return {
          isCompound: true,
          compoundName: comp.name,
          slot,
          capacity,
          slotValue,
          isOverflow: slotValue > capacity
        };
      } else {
        const isSlotActive = state.activeTargetType === 'slot' || state.activeTargetType === 'slot_linked';
        const slots = state.power.type === 'device'
          ? state.power.devicePowers?.[state.activeSubPowerIndex]?.alternateEffects
          : state.power.alternateEffects;
        if (!isSlotActive || !slots?.[state.activeSlotIndex]) return null;
        const slot = slots[state.activeSlotIndex];
        const capacity = this.breakdown?.arrayCapacity || 0;
        const slotBd = this.breakdown?.alternateBreakdowns?.[state.activeSlotIndex];
        const slotValue = slotBd?.effectCost || 0;
        return {
          isCompound: false,
          slot,
          capacity,
          slotValue,
          isOverflow: slotValue > capacity
        };
      }
    }
  },

  actions: {
    openNewPower(type = 'standard') {
      const p = createEmptyPower();
      p.type = type;
      p.name = type === 'device' ? 'New Device' : type === 'compound' ? 'New Compound Power' : type === 'array' ? 'New Power Array' : 'New Power';

      if (type === 'device') {
        p.deviceConfig = { type: 'removable', descriptor: 'High-Tech Equipment', toughness: 10, indestructible: false };
        p.devicePowers = [
          createEmptyDeviceSubPower('Primary Weapon System', 'Damage')
        ];
        p.mainEffect = p.devicePowers[0].effect;
      } else if (type === 'compound') {
        p.compoundMode = 'suite';
        p.compoundEffects = [
          createEmptyCompoundEffect('Component #1', 'Damage', true, false),
          createEmptyCompoundEffect('Component #2', 'Affliction', false, false)
        ];
        p.mainEffect = p.compoundEffects[0].effect;
      } else if (type === 'array') {
        p.mainEffect = createEmptyEffect('Damage');
        p.alternateEffects = [
          normalizeAlternateSlot({ name: 'Alternate Effect', effect: createEmptyEffect('Damage') })
        ];
      }

      this.power = normalizePower(p);
      this.editingIndex = -1;
      this.activeSubPowerIndex = 0;
      this.activeCompoundIndex = 0;
      this.activeTargetType = type === 'compound' ? 'compound' : 'main';
      this.activeLinkedIndex = 0;
      this.activeSlotIndex = 0;
      this.isOpen = true;
    },

    openPowerStudio(type = 'standard') {
      return this.openNewPower(type);
    },

    openEditPower(index, rawPower) {
      this.editingIndex = index;
      let powerData = rawPower;
      if (!powerData && index >= 0) {
        try {
          const heroStore = useHeroStore();
          powerData = heroStore.character.powers?.[index];
        } catch (err) {
          console.warn('[PowerBuilder] Could not retrieve heroStore:', err);
        }
      }

      if (!powerData) {
        console.warn(`[PowerBuilder] Cannot open power editor: no power found at index ${index}`);
        return;
      }

      let clone;
      try {
        clone = JSON.parse(JSON.stringify(powerData));
      } catch (err) {
        console.error('[PowerBuilder] Failed to clone power:', err);
        clone = { ...powerData };
      }

      this.power = normalizePower(clone);
      this.activeSubPowerIndex = 0;
      this.activeCompoundIndex = 0;
      this.activeTargetType = this.power.type === 'compound' ? 'compound' : 'main';
      this.activeLinkedIndex = 0;
      this.activeSlotIndex = 0;
      this.isOpen = true;
    },

    openPowerForEdit(index, rawPower) {
      return this.openEditPower(index, rawPower);
    },

    closeModal() {
      this.isOpen = false;
      this.isModifierInspectorOpen = false;
    },

    closeStudio() {
      this.closeModal();
    },

    setStructureType(newType) {
      if (this.power.type === newType) return;
      const prevType = this.power.type;
      this.power.type = newType;

      if (newType === 'device') {
        if (prevType === 'compound' && this.power.compoundEffects?.length > 0) {
          const primary = this.power.compoundEffects.find(c => c.isPrimaryAction) || this.power.compoundEffects[0];
          this.power.mainEffect = normalizeEffect(primary.effect);
        }
        this.power.deviceConfig = this.power.deviceConfig || { type: 'removable', toughness: 10, indestructible: false };
        if (this.power.deviceConfig.type === 'none') {
          this.power.deviceConfig.type = 'removable';
        }
        if (!Array.isArray(this.power.devicePowers) || this.power.devicePowers.length === 0) {
          this.power.devicePowers = [
            createEmptyDeviceSubPower(this.power.name || 'Primary System', this.power.mainEffect?.baseEffect || 'Damage')
          ];
          if (this.power.mainEffect) {
            this.power.devicePowers[0].effect = normalizeEffect(this.power.mainEffect);
          }
          if (Array.isArray(this.power.linkedEffects) && this.power.linkedEffects.length > 0) {
            this.power.devicePowers[0].linkedEffects = [...this.power.linkedEffects];
          }
          if (Array.isArray(this.power.alternateEffects) && this.power.alternateEffects.length > 0) {
            this.power.devicePowers[0].alternateEffects = [...this.power.alternateEffects];
          }
        }
        this.power.alternateEffects = [];
        this.power.linkedEffects = [];
      } else if (newType === 'compound') {
        if (prevType === 'device' && this.power.devicePowers?.length > 0) {
          this.power.compoundEffects = this.power.devicePowers.map((dp, idx) => ({
            id: 'comp_eff_' + Date.now() + '_' + idx,
            name: dp.name || `Sub-Effect #${idx + 1}`,
            isPrimaryAction: idx === 0,
            isLinked: idx > 0,
            linkGroupId: 'link_group_1',
            effect: normalizeEffect(dp.effect),
            linkedEffects: Array.isArray(dp.linkedEffects) ? [...dp.linkedEffects] : [],
            alternateEffects: Array.isArray(dp.alternateEffects) ? [...dp.alternateEffects] : [],
            active: true
          }));
        } else if (!Array.isArray(this.power.compoundEffects) || this.power.compoundEffects.length === 0) {
          const base = this.power.mainEffect ? normalizeEffect(this.power.mainEffect) : createEmptyEffect('Damage');
          const primaryComp = createEmptyCompoundEffect(base.name || 'Primary Effect', base.baseEffect || 'Damage', true, false);
          if (Array.isArray(this.power.alternateEffects) && this.power.alternateEffects.length > 0) {
            primaryComp.alternateEffects = [...this.power.alternateEffects];
          }
          this.power.compoundEffects = [primaryComp];
          if (Array.isArray(this.power.linkedEffects) && this.power.linkedEffects.length > 0) {
            primaryComp.linkedEffects = [...this.power.linkedEffects];
            this.power.compoundEffects.push(createEmptyCompoundEffect('Component #2', 'Affliction', false, false));
          } else {
            this.power.compoundEffects.push(createEmptyCompoundEffect('Component #2', 'Affliction', false, false));
          }
        }
        this.power.devicePowers = [];
        this.power.alternateEffects = [];
        this.power.linkedEffects = [];
        this.activeCompoundIndex = 0;
      } else if (newType === 'array') {
        if (prevType === 'device' && this.power.devicePowers?.length > 0) {
          const first = this.power.devicePowers[0];
          this.power.mainEffect = normalizeEffect(first.effect);
          this.power.linkedEffects = Array.isArray(first.linkedEffects) ? [...first.linkedEffects] : [];
          this.power.alternateEffects = Array.isArray(first.alternateEffects) ? [...first.alternateEffects] : [];
        } else if (prevType === 'compound' && this.power.compoundEffects?.length > 0) {
          const primary = this.power.compoundEffects.find(c => c.isPrimaryAction) || this.power.compoundEffects[0];
          this.power.mainEffect = normalizeEffect(primary.effect);
          this.power.linkedEffects = Array.isArray(primary.linkedEffects) ? [...primary.linkedEffects] : [];
          this.power.alternateEffects = Array.isArray(primary.alternateEffects) ? [...primary.alternateEffects] : [];
        }
        if (!Array.isArray(this.power.alternateEffects) || this.power.alternateEffects.length === 0) {
          this.power.alternateEffects = [
            normalizeAlternateSlot({ name: 'Alternate Slot #1', effect: createEmptyEffect('Affliction') })
          ];
        }
      } else {
        // Standard
        if (prevType === 'device' && this.power.devicePowers?.length > 0) {
          this.power.mainEffect = normalizeEffect(this.power.devicePowers[0].effect);
          this.power.linkedEffects = Array.isArray(this.power.devicePowers[0].linkedEffects) ? [...this.power.devicePowers[0].linkedEffects] : [];
          this.power.alternateEffects = Array.isArray(this.power.devicePowers[0].alternateEffects) ? [...this.power.devicePowers[0].alternateEffects] : [];
        } else if (prevType === 'compound' && this.power.compoundEffects?.length > 0) {
          const primary = this.power.compoundEffects.find(c => c.isPrimaryAction) || this.power.compoundEffects[0];
          this.power.mainEffect = normalizeEffect(primary.effect);
          this.power.linkedEffects = Array.isArray(primary.linkedEffects) ? [...primary.linkedEffects] : [];
          this.power.alternateEffects = Array.isArray(primary.alternateEffects) ? [...primary.alternateEffects] : [];
        }
      }

      this.power = normalizePower(this.power);
      this.activeSubPowerIndex = 0;
      this.activeCompoundIndex = 0;
      this.activeTargetType = newType === 'compound' ? 'compound' : 'main';
    },

    // Compound Power actions
    selectCompoundEffect(idx) {
      if (!Array.isArray(this.power.compoundEffects) || this.power.compoundEffects.length === 0) return;
      this.activeCompoundIndex = Math.max(0, Math.min(idx, this.power.compoundEffects.length - 1));
      this.activeTargetType = 'compound';
      this.power = normalizePower(this.power);
    },

    addCompoundEffect(name = '', baseEffect = 'Damage') {
      if (!Array.isArray(this.power.compoundEffects)) this.power.compoundEffects = [];
      const num = this.power.compoundEffects.length + 1;
      const sub = createEmptyCompoundEffect(name || `Component #${num}`, baseEffect, false, false);
      this.power.compoundEffects.push(sub);
      this.activeCompoundIndex = this.power.compoundEffects.length - 1;
      this.activeTargetType = 'compound';
      this.power = normalizePower(this.power);
    },

    removeCompoundEffect(idx) {
      if (!this.power.compoundEffects || this.power.compoundEffects.length <= 1) return;
      const removed = this.power.compoundEffects.splice(idx, 1)[0];
      if (removed?.isPrimaryAction && this.power.compoundEffects.length > 0) {
        this.power.compoundEffects[0].isPrimaryAction = true;
      }
      if (this.activeCompoundIndex >= this.power.compoundEffects.length) {
        this.activeCompoundIndex = this.power.compoundEffects.length - 1;
      }
      this.activeTargetType = 'compound';
      this.power = normalizePower(this.power);
    },

    setPrimaryCompoundEffect(idx) {
      if (!this.power.compoundEffects || !this.power.compoundEffects[idx]) return;
      this.power.compoundEffects.forEach((eff, i) => {
        eff.isPrimaryAction = (i === idx);
      });
      this.power.mainEffect = this.power.compoundEffects[idx].effect;
      this.activeCompoundIndex = idx;
      this.activeTargetType = 'compound';
      this.power = normalizePower(this.power);
    },

    toggleCompoundEffectLink(idx) {
      // Deprecated: sub-effects in compound mode are independent suite components.
      // Linked effects are configured directly on each effect's linkedEffects array.
    },

    reorderCompoundEffects(fromIdx, toIdx) {
      if (!this.power.compoundEffects) return;
      if (fromIdx < 0 || fromIdx >= this.power.compoundEffects.length) return;
      if (toIdx < 0 || toIdx >= this.power.compoundEffects.length) return;
      const item = this.power.compoundEffects.splice(fromIdx, 1)[0];
      this.power.compoundEffects.splice(toIdx, 0, item);
      this.activeCompoundIndex = toIdx;
      this.activeTargetType = 'compound';
      this.power = normalizePower(this.power);
    },

    harmonizeLinkedCompoundEffects() {
      const primaryIdx = this.power.compoundEffects?.findIndex(c => c.isPrimaryAction);
      this.power = harmonizeCompoundEffects(this.power, primaryIdx >= 0 ? primaryIdx : 0);
      this.power = normalizePower(this.power);
    },

    setCompoundMode(mode) {
      this.power.compoundMode = mode || 'suite';
      this.power = normalizePower(this.power);
    },

    addSharedModifier(mod) {
      if (!Array.isArray(this.power.sharedModifiers)) this.power.sharedModifiers = [];
      this.power.sharedModifiers.push(normalizeModifier(mod));
      this.power = normalizePower(this.power);
    },

    removeSharedModifier(idx) {
      if (!Array.isArray(this.power.sharedModifiers)) return;
      this.power.sharedModifiers.splice(idx, 1);
      this.power = normalizePower(this.power);
    },

    setDeviceDiscountType(discountType) {
      if (!this.power.deviceConfig) {
        this.power.deviceConfig = { type: discountType, descriptor: '', toughness: 10, indestructible: false };
      } else {
        this.power.deviceConfig.type = discountType;
      }
      if (discountType !== 'none' && !this.power.deviceConfig.descriptor) {
        this.power.deviceConfig.descriptor = 'Device / Equipment';
      }
      this.power = normalizePower(this.power);
    },

    setDeviceIndestructible(val) {
      if (!this.power.deviceConfig) {
        this.power.deviceConfig = { type: 'removable', descriptor: 'Device / Equipment', toughness: 10, indestructible: Boolean(val) };
      } else {
        this.power.deviceConfig.indestructible = Boolean(val);
      }
      this.power = normalizePower(this.power);
    },

    setActivation(type) {
      this.power.activation = type || 'none';
      this.power.activationCost = type === 'move' ? -1 : type === 'standard' ? -2 : 0;
    },

    // Sub-power actions
    selectSubPower(idx) {
      this.activeSubPowerIndex = Math.max(0, Math.min(idx, (this.power.devicePowers?.length || 1) - 1));
      this.activeTargetType = 'main';
      this.activeSlotIndex = 0;
      this.activeLinkedIndex = 0;
    },

    addDeviceSubPower(name = '', baseEffect = 'Damage') {
      if (!Array.isArray(this.power.devicePowers)) this.power.devicePowers = [];
      const num = this.power.devicePowers.length + 1;
      const sub = createEmptyDeviceSubPower(name || `Sub-Power #${num}`, baseEffect);
      this.power.devicePowers.push(sub);
      this.activeSubPowerIndex = this.power.devicePowers.length - 1;
      this.activeTargetType = 'main';
      this.power = normalizePower(this.power);
    },

    removeDeviceSubPower(idx) {
      if (!this.power.devicePowers || this.power.devicePowers.length <= 1) return;
      this.power.devicePowers.splice(idx, 1);
      if (this.activeSubPowerIndex >= this.power.devicePowers.length) {
        this.activeSubPowerIndex = this.power.devicePowers.length - 1;
      }
      this.activeTargetType = 'main';
      this.power = normalizePower(this.power);
    },

    // Array slots in sub-power or top-level
    addArraySlot(isSubPower = false, name = '', baseEffect = 'Damage') {
      const slotName = name || `Alternate Slot #${Date.now().toString().slice(-3)}`;
      const newSlot = normalizeAlternateSlot({
        name: slotName,
        isDynamic: false,
        effect: createEmptyEffect(baseEffect)
      });

      if (isSubPower && this.activeSubPower) {
        if (!Array.isArray(this.activeSubPower.alternateEffects)) {
          this.activeSubPower.alternateEffects = [];
        }
        this.activeSubPower.alternateEffects.push(newSlot);
        this.activeSlotIndex = this.activeSubPower.alternateEffects.length - 1;
        this.activeTargetType = 'slot';
      } else {
        if (!Array.isArray(this.power.alternateEffects)) {
          this.power.alternateEffects = [];
        }
        this.power.alternateEffects.push(newSlot);
        this.activeSlotIndex = this.power.alternateEffects.length - 1;
        this.activeTargetType = 'slot';
      }
    },

    removeArraySlot(isSubPower = false, slotIdx) {
      const list = (isSubPower && this.activeSubPower)
        ? this.activeSubPower.alternateEffects
        : this.power.alternateEffects;

      if (!Array.isArray(list) || !list[slotIdx]) return;
      list.splice(slotIdx, 1);

      if (this.activeTargetType === 'slot' && this.activeSlotIndex === slotIdx) {
        this.activeTargetType = 'main';
        this.activeSlotIndex = 0;
      } else if (this.activeSlotIndex > slotIdx) {
        this.activeSlotIndex--;
      }
    },

    toggleSlotDynamic(isSubPower = false, slotIdx) {
      const list = (isSubPower && this.activeSubPower)
        ? this.activeSubPower.alternateEffects
        : this.power.alternateEffects;

      if (list && list[slotIdx]) {
        list[slotIdx].isDynamic = !list[slotIdx].isDynamic;
      }
    },

    // Compound sub-effect Alternate Stunt actions
    addCompoundArraySlot(compoundIdx = null, name = '', baseEffect = 'Damage') {
      const targetCompoundIdx = compoundIdx !== null ? compoundIdx : this.activeCompoundIndex;
      const comp = this.power.compoundEffects?.[targetCompoundIdx];
      if (!comp) return;

      if (!Array.isArray(comp.alternateEffects)) {
        comp.alternateEffects = [];
      }
      const slotNum = comp.alternateEffects.length + 1;
      const slotName = name || `${comp.name || 'Component'} Alternate #${slotNum}`;
      const newSlot = normalizeAlternateSlot({
        name: slotName,
        isDynamic: false,
        effect: createEmptyEffect(baseEffect)
      });
      comp.alternateEffects.push(newSlot);
      this.activeCompoundIndex = targetCompoundIdx;
      this.activeSlotIndex = comp.alternateEffects.length - 1;
      this.activeTargetType = 'compound_slot';
      this.power = normalizePower(this.power);
    },

    removeCompoundArraySlot(compoundIdx, slotIdx) {
      const comp = this.power.compoundEffects?.[compoundIdx];
      if (!comp || !Array.isArray(comp.alternateEffects) || !comp.alternateEffects[slotIdx]) return;
      comp.alternateEffects.splice(slotIdx, 1);
      if ((this.activeTargetType === 'compound_slot' || this.activeTargetType === 'compound_slot_linked') && this.activeSlotIndex === slotIdx && this.activeCompoundIndex === compoundIdx) {
        this.activeTargetType = 'compound';
        this.activeSlotIndex = 0;
      } else if (this.activeSlotIndex > slotIdx) {
        this.activeSlotIndex--;
      }
      this.power = normalizePower(this.power);
    },

    toggleCompoundSlotDynamic(compoundIdx, slotIdx) {
      const comp = this.power.compoundEffects?.[compoundIdx];
      if (comp?.alternateEffects?.[slotIdx]) {
        comp.alternateEffects[slotIdx].isDynamic = !comp.alternateEffects[slotIdx].isDynamic;
        this.power = normalizePower(this.power);
      }
    },

    // Universal Target Selection
    selectSlotForEditing(isSubPower = false, slotIdx, isCompound = false) {
      this.activeSlotIndex = slotIdx;
      if (isCompound || this.power.type === 'compound') {
        this.activeTargetType = 'compound_slot';
      } else {
        this.activeTargetType = 'slot';
      }
    },

    selectSlotLinkedForEditing(slotIdx, linkedIdx, isCompound = false) {
      this.activeSlotIndex = slotIdx;
      this.activeLinkedIndex = linkedIdx;
      this.activeTargetType = (isCompound || this.power.type === 'compound') ? 'compound_slot_linked' : 'slot_linked';
    },

    selectLinkedForEditing(idx) {
      this.activeLinkedIndex = idx;
      if (this.activeTargetType === 'compound_slot' || this.activeTargetType === 'compound_slot_linked') {
        this.activeTargetType = 'compound_slot_linked';
      } else if (this.power.type === 'compound') {
        this.activeTargetType = 'compound_linked';
      } else if (this.activeTargetType === 'slot' || this.activeTargetType === 'slot_linked') {
        this.activeTargetType = 'slot_linked';
      } else {
        this.activeTargetType = 'linked';
      }
    },

    selectMainForEditing() {
      if (this.power.type === 'compound') {
        this.activeTargetType = 'compound';
      } else {
        this.activeTargetType = 'main';
      }
    },

    // Effect editing actions
    setEffectBase(effect, baseName) {
      const ref = BASE_EFFECTS.find(b => b.name === baseName);
      if (!ref) return;
      const prevBase = effect.baseEffect;
      effect.baseEffect = ref.name;

      const isDefaultLinked = Boolean(effect.name && (
        effect.name === `${prevBase} (Linked)` ||
        effect.name.toLowerCase() === 'affliction (linked)' ||
        BASE_EFFECTS.some(b => effect.name.trim().toLowerCase() === `${b.name.toLowerCase()} (linked)`)
      ));

      const isLinkedEffect = isDefaultLinked ||
        (Array.isArray(this.currentLinkedEffects) && this.currentLinkedEffects.includes(effect)) ||
        (Array.isArray(this.power.linkedEffects) && this.power.linkedEffects.includes(effect)) ||
        (Array.isArray(this.activeSubPower?.linkedEffects) && this.activeSubPower.linkedEffects.includes(effect));

      const isDefaultBase = !effect.name ||
        effect.name === prevBase ||
        effect.name === 'Unnamed Effect' ||
        effect.name === 'Damage' ||
        BASE_EFFECTS.some(b => b.name.toLowerCase() === (effect.name || '').trim().toLowerCase());

      if (isDefaultLinked || (isLinkedEffect && isDefaultBase)) {
        effect.name = `${ref.name} (Linked)`;
      } else if (isDefaultBase) {
        effect.name = ref.name;
      }

      if (this.power.type !== 'device' && (!this.power.name || this.power.name === prevBase || this.power.name === 'Unnamed Power' || this.power.name === 'Damage')) {
        this.power.name = ref.name;
      }
      effect.baseCost = ref.cost;
      effect.action = ref.action;
      effect.range = ref.range;
      effect.duration = ref.duration;
      effect.resistance = ref.resistance || (ref.category === 'Attack' ? (ref.name === 'Affliction' ? 'Fortitude' : 'Toughness') : '');

      // Normalize to initialize full configuration for all 12 configurable types
      const norm = normalizeEffect(effect);
      Object.assign(effect, norm);
    },

    updateEffectRank(effect, delta) {
      effect.ranks = Math.max(1, (Number(effect.ranks) || 1) + delta);
    },

    // Modifier Inspector Actions
    openModifierInspector(targetEffect = null) {
      this.targetEffectRef = targetEffect || this.currentEditingEffect;
      this.modifierSearchQuery = '';
      this.isModifierInspectorOpen = true;
    },

    closeModifierInspector() {
      this.isModifierInspectorOpen = false;
    },

    addModifierToTarget(modDef, isFlaw = false) {
      if (!this.targetEffectRef) {
        this.targetEffectRef = this.currentEditingEffect;
      }
      const target = this.targetEffectRef;
      if (!target) return;

      const norm = normalizeModifier({
        name: modDef.name,
        cost: modDef.cost,
        type: modDef.type,
        ranks: 1,
        desc: modDef.desc,
        category: modDef.category,
        options: modDef.options,
        hasRanks: modDef.hasRanks,
        hasConfig: modDef.hasConfig,
        hasCustomText: modDef.hasCustomText,
        allowMultiple: modDef.allowMultiple,
        customTextLabel: modDef.customTextLabel,
        customTextPlaceholder: modDef.customTextPlaceholder,
        customText: modDef.customText || ''
      });

      if (isFlaw) {
        if (!Array.isArray(target.flaws)) target.flaws = [];
        target.flaws.push(norm);
      } else {
        if (!Array.isArray(target.extras)) target.extras = [];
        target.extras.push(norm);
      }
    },

    removeModifierFromTarget(targetEffect, isFlaw, indexOrId) {
      const list = isFlaw ? targetEffect?.flaws : targetEffect?.extras;
      if (!Array.isArray(list)) return;
      if (typeof indexOrId === 'number' && list[indexOrId]) {
        list.splice(indexOrId, 1);
      } else if (typeof indexOrId === 'string') {
        const idx = list.findIndex(m => m.id === indexOrId);
        if (idx !== -1) list.splice(idx, 1);
      }
    },

    stepModifierRank(mod, delta) {
      mod.ranks = Math.max(1, (Number(mod.ranks) || 1) + delta);
    },

    // Effects Library Actions
    openEffectsLibrary(targetEffect = null) {
      this.targetForEffectsLibrary = targetEffect || this.currentEditingEffect;
      this.isEffectsLibraryOpen = true;
    },

    closeEffectsLibrary() {
      this.isEffectsLibraryOpen = false;
      this.targetForEffectsLibrary = null;
    },

    selectBaseEffectForTarget(baseName) {
      const target = this.targetForEffectsLibrary || this.currentEditingEffect;
      if (target) {
        this.setEffectBase(target, baseName);
      }
      this.closeEffectsLibrary();
    },

    // Linked Effects Actions (Simultaneous Action Effects)
    addLinkedEffect(parentEffect = null, baseName = 'Affliction') {
      const newLinked = createEmptyEffect(baseName);
      newLinked.name = `${baseName} (Linked)`;

      if (parentEffect && Array.isArray(parentEffect.linkedEffects)) {
        parentEffect.linkedEffects.push(newLinked);
        const newIdx = parentEffect.linkedEffects.length - 1;
        this.activeLinkedIndex = newIdx;

        // Auto-select target type based on parentEffect identity
        if (this.power.type === 'compound') {
          const compIdx = (this.power.compoundEffects || []).indexOf(parentEffect);
          if (compIdx !== -1) {
            this.activeCompoundIndex = compIdx;
            this.activeTargetType = 'compound_linked';
          } else {
            // Target is an alternate slot within a compound effect
            this.activeTargetType = 'compound_slot_linked';
          }
        } else if (this.power.type === 'device') {
          const devIdx = (this.power.devicePowers || []).indexOf(parentEffect);
          if (devIdx !== -1) {
            this.activeSubPowerIndex = devIdx;
            this.activeTargetType = 'linked';
          } else {
            this.activeTargetType = 'slot_linked';
          }
        } else {
          const slotIdx = (this.power.alternateEffects || []).indexOf(parentEffect);
          if (slotIdx !== -1) {
            this.activeSlotIndex = slotIdx;
            this.activeTargetType = 'slot_linked';
          } else {
            this.activeTargetType = 'linked';
          }
        }

        this.power = normalizePower(this.power);
        return;
      }

      // Context-aware fallback based on structure and active target
      if (this.power.type === 'device') {
        const sub = this.activeSubPower;
        if (this.activeTargetType === 'slot' || this.activeTargetType === 'slot_linked') {
          const slot = sub?.alternateEffects?.[this.activeSlotIndex];
          if (slot) {
            if (!Array.isArray(slot.linkedEffects)) slot.linkedEffects = [];
            slot.linkedEffects.push(newLinked);
            this.activeLinkedIndex = slot.linkedEffects.length - 1;
            this.activeTargetType = 'slot_linked';
          }
        } else if (sub) {
          if (!Array.isArray(sub.linkedEffects)) sub.linkedEffects = [];
          sub.linkedEffects.push(newLinked);
          this.activeLinkedIndex = sub.linkedEffects.length - 1;
          this.activeTargetType = 'linked';
        }
      } else if (this.power.type === 'compound') {
        const comp = this.activeCompoundEffect;
        if (this.activeTargetType === 'compound_slot' || this.activeTargetType === 'compound_slot_linked') {
          const slot = comp?.alternateEffects?.[this.activeSlotIndex];
          if (slot) {
            if (!Array.isArray(slot.linkedEffects)) slot.linkedEffects = [];
            slot.linkedEffects.push(newLinked);
            this.activeLinkedIndex = slot.linkedEffects.length - 1;
            this.activeTargetType = 'compound_slot_linked';
          }
        } else if (comp) {
          if (!Array.isArray(comp.linkedEffects)) comp.linkedEffects = [];
          comp.linkedEffects.push(newLinked);
          this.activeLinkedIndex = comp.linkedEffects.length - 1;
          this.activeTargetType = 'compound_linked';
        }
      } else {
        if (this.activeTargetType === 'slot' || this.activeTargetType === 'slot_linked') {
          const slot = this.power.alternateEffects?.[this.activeSlotIndex];
          if (slot) {
            if (!Array.isArray(slot.linkedEffects)) slot.linkedEffects = [];
            slot.linkedEffects.push(newLinked);
            this.activeLinkedIndex = slot.linkedEffects.length - 1;
            this.activeTargetType = 'slot_linked';
          }
        } else {
          if (!Array.isArray(this.power.linkedEffects)) {
            this.power.linkedEffects = [];
          }
          this.power.linkedEffects.push(newLinked);
          this.activeLinkedIndex = this.power.linkedEffects.length - 1;
          this.activeTargetType = 'linked';
        }
      }
      this.power = normalizePower(this.power);
    },

    removeLinkedEffect(parentEffect = null, index = 0) {
      const targetParent = parentEffect || this.currentLinkedOwner;
      if (targetParent && Array.isArray(targetParent.linkedEffects)) {
        if (targetParent.linkedEffects[index] !== undefined) {
          targetParent.linkedEffects.splice(index, 1);
          if (this.activeLinkedIndex >= targetParent.linkedEffects.length) {
            this.activeLinkedIndex = Math.max(0, targetParent.linkedEffects.length - 1);
          }
          if (targetParent.linkedEffects.length === 0 || this.isEditingLinkedEffect) {
            // Safely revert active target back to parent
            if (this.activeTargetType === 'compound_slot_linked') {
              this.activeTargetType = 'compound_slot';
            } else if (this.activeTargetType === 'compound_linked') {
              this.activeTargetType = 'compound';
            } else if (this.activeTargetType === 'slot_linked') {
              this.activeTargetType = 'slot';
            } else {
              this.activeTargetType = 'main';
            }
          }
        }
      }
      this.power = normalizePower(this.power);
    },

    // On-demand Array / Alternate Effects Suite actions
    enableArrayForCurrentPower(defaultBaseEffect = 'Damage') {
      if (!Array.isArray(this.power.alternateEffects)) {
        this.power.alternateEffects = [];
      }
      const slotNum = this.power.alternateEffects.length + 1;
      const newSlot = normalizeAlternateSlot({
        name: `Alternate Mode #${slotNum}`,
        isDynamic: false,
        effect: createEmptyEffect(defaultBaseEffect)
      });
      this.power.alternateEffects.push(newSlot);
      this.activeSlotIndex = this.power.alternateEffects.length - 1;
      this.activeTargetType = 'slot';
    },

    clearArrayForCurrentPower() {
      this.power.alternateEffects = [];
      this.activeTargetType = 'main';
      this.activeSlotIndex = 0;
    }
  }
});
