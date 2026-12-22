<template>
  <div class="config-body config-trait-picker">
    <!-- Active Targets Grouped by Category with Per-Trait Rank Steppers -->
    <div v-if="traitEntries.length > 0" class="selected-traits-ribbon">
      <div class="ribbon-title">
        <i class="ri-checkbox-circle-fill text-blue"></i>
        <span>Active Targets ({{ traitEntries.length }} across {{ groupedActiveEntries.length }} {{ groupedActiveEntries.length === 1 ? 'category' : 'categories' }}):</span>
      </div>

      <div class="active-targets-groups">
        <div
          v-for="group in groupedActiveEntries"
          :key="group.category"
          class="active-group-block"
        >
          <span class="active-group-label">
            <i :class="getCategoryIcon(group.category)"></i>
            <span>{{ getCategoryShortLabel(group.category) }} ({{ group.items.length }})</span>
          </span>

          <div class="active-group-chips">
            <div
              v-for="entry in group.items"
              :key="`${entry.category}-${entry.name}`"
              class="trait-entry-chip"
            >
              <span class="trait-entry-name">{{ entry.name }}</span>

              <span
                v-if="!isEntryRanked(entry)"
                class="trait-entry-locked-rank font-mono"
                title="Non-ranked advantage (fixed at rank 1)"
              >
                +1
              </span>
              <div v-else class="trait-entry-stepper">
                <button
                  type="button"
                  class="trait-entry-step-btn"
                  :disabled="entry.ranks <= 1"
                  :aria-label="`Decrease ${entry.name} rank`"
                  @click="stepEntryRank(entry, -1)"
                >
                  -
                </button>
                <span class="trait-entry-rank-val font-mono">+{{ entry.ranks }}</span>
                <button
                  type="button"
                  class="trait-entry-step-btn"
                  :disabled="getEntryMaxRanks(entry) && entry.ranks >= getEntryMaxRanks(entry)"
                  :aria-label="`Increase ${entry.name} rank`"
                  @click="stepEntryRank(entry, 1)"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                class="trait-entry-remove-btn"
                :disabled="traitEntries.length <= 1"
                :aria-label="`Remove ${entry.name}`"
                @click="removeEntry(entry)"
              >
                <i class="ri-close-line"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="trait-picker-horizontal-layout">
      <!-- Category Sidebar (Switching Preserves All Selections) -->
      <div class="trait-category-sidebar">
        <div class="sidebar-section-title">
          <i class="ri-folder-settings-line"></i>
          <span>1. Trait Category</span>
        </div>
        <div class="trait-category-list">
          <button
            v-for="(cat, catKey) in cfg.categories"
            :key="catKey"
            type="button"
            class="trait-cat-btn"
            :class="{ active: currentTraitCategory === catKey }"
            @click="selectTraitCategory(catKey)"
          >
            <div class="cat-btn-left">
              <i :class="getCategoryIcon(catKey)"></i>
              <span class="cat-label">{{ cat.label.split(' (')[0] }}</span>
            </div>
            <div class="cat-btn-right">
              <span v-if="categoryCounts[catKey] > 0" class="cat-count-badge font-mono">
                {{ categoryCounts[catKey] }}
              </span>
              <span class="cat-cost-badge">{{ cat.costDisplay }}</span>
            </div>
          </button>
        </div>
      </div>

      <!-- Multi-Select Traits Grid for Active Category -->
      <div class="trait-selector-box">
        <div class="selector-header">
          <span class="selector-prompt">
            <i class="ri-focus-3-line"></i>
            <span>2. Add/Remove {{ currentCategoryObj?.label.split(' (')[0] || 'Traits' }}:</span>
          </span>

          <div class="selector-header-actions">
            <div class="trait-search-wrapper">
              <i class="ri-search-line"></i>
              <input
                v-model="traitSearch"
                type="text"
                class="trait-search-input"
                :placeholder="`Filter ${currentCategoryObj?.label.split(' (')[0]}...`"
              />
              <button
                v-if="traitSearch"
                type="button"
                class="clear-search-btn"
                aria-label="Clear filter"
                @click="traitSearch = ''"
              >
                <i class="ri-close-line"></i>
              </button>
            </div>
            <button
              type="button"
              class="btn-custom-sub-target"
              @click="openCustomSubModal('Enhanced Trait')"
            >
              <i class="ri-add-line"></i>
              <span>Custom Target</span>
            </button>
          </div>
        </div>

        <div v-if="currentTraitCategory === 'abilities' || currentTraitCategory === 'defenses'" class="trait-presets-strip">
          <span class="presets-label"><i class="ri-bookmark-line"></i> Presets:</span>
          <template v-if="currentTraitCategory === 'abilities'">
            <button type="button" class="preset-pill-btn" @click="applyTraitPreset(['Strength', 'Agility', 'Stamina'])">
              Physical (STR, AGL, STA)
            </button>
            <button type="button" class="preset-pill-btn" @click="applyTraitPreset(['Fighting', 'Dexterity'])">
              Combat (FGT, DEX)
            </button>
            <button type="button" class="preset-pill-btn" @click="applyTraitPreset(['Intellect', 'Awareness', 'Presence'])">
              Mental (INT, AWE, PRE)
            </button>
          </template>
          <template v-else-if="currentTraitCategory === 'defenses'">
            <button type="button" class="preset-pill-btn" @click="applyTraitPreset(['Dodge', 'Parry'])">
              Active Defenses (Dodge, Parry)
            </button>
            <button type="button" class="preset-pill-btn" @click="applyTraitPreset(['Fortitude', 'Will'])">
              Resistances (Fort, Will)
            </button>
          </template>
        </div>

        <div class="trait-chips-grid" :class="{ 'scrollable-grid': currentTraitCategory === 'advantages' }" data-seamless-scroll>
          <div
            v-for="trait in filteredTraits"
            :key="trait"
            class="trait-chip"
            :class="{ active: isTraitSelected(trait), 'custom-trait-chip': isCustomTrait(trait) }"
            @click="toggleTrait(trait)"
          >
            <i :class="isTraitSelected(trait) ? 'ri-checkbox-circle-fill chip-check' : 'ri-checkbox-blank-circle-line chip-uncheck'"></i>
            <span>{{ trait }}</span>
            <span v-if="isCustomTrait(trait)" class="custom-badge-pill-micro">CUSTOM</span>
            <div v-if="isCustomTrait(trait)" class="custom-chip-actions" @click.stop>
              <button type="button" class="btn-micro-action edit" @click="editCustomTrait(trait)">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="btn-micro-action delete" @click="deleteCustomTrait(trait)">
                <i class="ri-close-line"></i>
              </button>
            </div>
          </div>
          <div v-if="filteredTraits.length === 0" class="no-results-msg">
            No traits found matching "{{ traitSearch }}"
          </div>
        </div>
      </div>
    </div>

    <div class="config-summary-bar">
      <i class="ri-information-line"></i>
      <span>
        Enhancing ({{ traitEntries.length }}): <strong>{{ selectedTraitsDisplay }}</strong>
        &bull; Base Cost: <strong>{{ baseCostSummaryDisplay }}</strong>
        &bull; Total: <strong>{{ calculatedTotalPPDisplay }}</strong>
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import {
  ENHANCED_TRAIT_CATEGORY_ORDER,
  calculateEffectCost,
  getAdvantageRankRule,
  getEnhancedTraitEntries,
  normalizeTraitEntryRank
} from '../../../rules/powerEngine.js';
import { useCustomSubModal } from './useCustomSubModal.js';

const props = defineProps({
  effect: { type: Object, required: true },
  cfg: { type: Object, required: true }
});
const cfg = computed(() => props.cfg);
const emit = defineEmits(['update', 'open-custom']);

const {
  updateConfig,
  openCustomSubModal,
  isCustomTrait,
  editCustomTrait,
  deleteCustomTrait
} = useCustomSubModal(emit, props);

const traitSearch = ref('');

const currentTraitCategory = computed(() => {
  return props.effect?.config?.traitCategory || 'abilities';
});

const currentCategoryObj = computed(() => {
  return cfg.value?.categories?.[currentTraitCategory.value] || null;
});

const traitEntries = computed(() => {
  return getEnhancedTraitEntries(props.effect?.config, props.effect?.ranks || 1);
});

const categoryCounts = computed(() => {
  const counts = { abilities: 0, defenses: 0, skills: 0, advantages: 0 };
  for (const entry of traitEntries.value) {
    if (counts[entry.category] !== undefined) counts[entry.category] += 1;
  }
  return counts;
});

const groupedActiveEntries = computed(() => {
  return ENHANCED_TRAIT_CATEGORY_ORDER
    .map(cat => ({
      category: cat,
      items: traitEntries.value.filter(e => e.category === cat)
    }))
    .filter(g => g.items.length > 0);
});

const filteredTraits = computed(() => {
  const list = [...(currentCategoryObj.value?.traits || [])];
  const customMatching = (props.effect?.config?.customItems || [])
    .filter(c => !c.category || c.category === currentTraitCategory.value)
    .map(c => c.name);
  customMatching.forEach(cName => {
    if (!list.includes(cName)) list.push(cName);
  });
  if (!traitSearch.value.trim()) return list;
  const q = traitSearch.value.toLowerCase();
  return list.filter(t => t.toLowerCase().includes(q));
});

function getCategoryIcon(catKey) {
  switch (catKey) {
    case 'abilities': return 'ri-boxing-line';
    case 'defenses': return 'ri-shield-line';
    case 'skills': return 'ri-tools-line';
    case 'advantages': return 'ri-medal-line';
    default: return 'ri-check-line';
  }
}

function getCategoryShortLabel(catKey) {
  const raw = cfg.value?.categories?.[catKey]?.label || catKey;
  return raw.split(' (')[0];
}

function isEntryRanked(entry) {
  if (entry.category !== 'advantages') return true;
  return getAdvantageRankRule(entry.name).ranked;
}

function getEntryMaxRanks(entry) {
  if (entry.category !== 'advantages') return null;
  return getAdvantageRankRule(entry.name).maxRanks;
}

function commitEntries(nextEntries) {
  props.effect.config = props.effect.config || {};
  props.effect.config.traitEntries = nextEntries;
  props.effect.config.selectedTraits = nextEntries.map(e => e.name);
  props.effect.config.traitName = nextEntries[0]?.name || 'Strength';
  // Keep effect.ranks synced to the highest entry rank as a generic fallback
  const maxRank = nextEntries.reduce((m, e) => Math.max(m, e.ranks || 1), 1);
  props.effect.ranks = maxRank;
  updateConfig();
}

function selectTraitCategory(catKey) {
  props.effect.config = props.effect.config || {};
  props.effect.config.traitCategory = catKey;
  traitSearch.value = '';
  updateConfig();
}

function isTraitSelected(trait) {
  const cat = currentTraitCategory.value;
  return traitEntries.value.some(e => e.category === cat && e.name === trait);
}

function toggleTrait(trait) {
  const cat = currentTraitCategory.value;
  const list = [...traitEntries.value];
  const idx = list.findIndex(e => e.category === cat && e.name === trait);
  if (idx !== -1) {
    if (list.length <= 1) return;
    list.splice(idx, 1);
  } else {
    list.push({
      category: cat,
      name: trait,
      ranks: normalizeTraitEntryRank(cat, trait, 1)
    });
  }
  commitEntries(list);
}

function removeEntry(entry) {
  const list = [...traitEntries.value];
  if (list.length <= 1) return;
  const next = list.filter(e => !(e.category === entry.category && e.name === entry.name));
  if (next.length > 0) commitEntries(next);
}

function stepEntryRank(entry, delta) {
  if (!isEntryRanked(entry)) return;
  const next = traitEntries.value.map(e => {
    if (e.category === entry.category && e.name === entry.name) {
      return {
        ...e,
        ranks: normalizeTraitEntryRank(e.category, e.name, e.ranks + delta)
      };
    }
    return e;
  });
  commitEntries(next);
}

function applyTraitPreset(presetTraits) {
  const cat = currentTraitCategory.value;
  const list = [...traitEntries.value];
  for (const trait of presetTraits) {
    if (!list.some(e => e.category === cat && e.name === trait)) {
      list.push({
        category: cat,
        name: trait,
        ranks: normalizeTraitEntryRank(cat, trait, 1)
      });
    }
  }
  commitEntries(list);
}

const selectedTraitsDisplay = computed(() => {
  const list = traitEntries.value.map(e => `${e.name} +${e.ranks}`);
  if (list.length <= 3) return list.join(', ');
  return `${list.slice(0, 3).join(', ')} +${list.length - 3} more`;
});

const effectCostInfo = computed(() => calculateEffectCost(props.effect));

const baseCostSummaryDisplay = computed(() => {
  const info = effectCostInfo.value;
  const bd = info.enhancedBreakdown;
  if (bd && Math.abs(bd.rawTotalPP - info.basePointCost) > 1e-6) {
    return `${info.basePointCost} PP (raw ${Number(bd.rawTotalPP.toFixed(2))} PP rounded up)`;
  }
  return `${info.basePointCost} PP`;
});

const calculatedTotalPPDisplay = computed(() => {
  return `${effectCostInfo.value.totalCost} PP`;
});
</script>
