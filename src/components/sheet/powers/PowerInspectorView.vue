<template>
  <div v-if="livePower" class="inspector-content-pane power-inspector-view">
    <!-- 1. Compact Tactical Ledger (Zero Duplication) -->
    <div class="dndb-stat-ledger">
      <div class="ledger-row is-total-row">
        <span class="ledger-label">Structure</span>
        <span class="ledger-val text-cyan">{{ structureLabel }}</span>
      </div>
      <div class="ledger-row">
        <span class="ledger-label">Total Cost</span>
        <span class="ledger-val font-mono text-amber tabular-nums">{{ getPowerCost(livePower) }} PP</span>
      </div>
      <div class="ledger-row">
        <span class="ledger-label">Status</span>
        <div class="ledger-val">
          <button
            type="button"
            class="status-toggle-chip"
            :class="livePower.active !== false ? 'is-active' : 'is-off'"
            @click="togglePowerActive"
          >
            <span class="dot"></span>
            <span>{{ livePower.active !== false ? 'Active' : 'Offline' }}</span>
          </button>
        </div>
      </div>
      <div class="ledger-row">
        <span class="ledger-label">Action</span>
        <span class="ledger-val">{{ focusedEffect.action || 'Standard' }}</span>
      </div>
      <div class="ledger-row">
        <span class="ledger-label">Range</span>
        <span class="ledger-val">{{ formatRange(focusedEffect) }}</span>
      </div>
      <div class="ledger-row">
        <span class="ledger-label">Duration</span>
        <span class="ledger-val">{{ focusedEffect.duration || 'Instant' }}</span>
      </div>
      <div v-if="focusedDC" class="ledger-row">
        <span class="ledger-label">Resistance</span>
        <span class="ledger-val font-mono text-sky tabular-nums">{{ focusedDC }}</span>
      </div>
      <div v-if="livePower.activation && livePower.activation !== 'none'" class="ledger-row">
        <span class="ledger-label">Activation</span>
        <span class="ledger-val text-amber">
          {{ livePower.activation === 'move' ? 'Move Action (-1 PP)' : 'Standard Action (-2 PP)' }}
        </span>
      </div>
    </div>

    <!-- Descriptors & Device Specs -->
    <div v-if="descriptorsList.length || livePower.type === 'device'" class="meta-chips-strip">
      <template v-if="livePower.type === 'device'">
        <span class="meta-chip device-chip">
          {{
            livePower.deviceConfig?.type === 'easily_removable'
              ? `Easily Removable (-2/5 PP)${livePower.deviceConfig?.indestructible ? ', Indestructible' : ''}`
              : (livePower.deviceConfig?.type === 'none'
                ? 'Not Removable'
                : `Removable (-1/5 PP)${livePower.deviceConfig?.indestructible ? ', Indestructible' : ''}`)
          }}
        </span>
        <span class="meta-chip font-mono">Toughness {{ livePower.deviceConfig?.toughness || 10 }}</span>
        <span v-if="livePower.deviceConfig?.descriptor" class="meta-chip">{{ livePower.deviceConfig.descriptor }}</span>
      </template>
      <span v-for="desc in descriptorsList" :key="desc" class="meta-chip desc-chip">
        {{ desc }}
      </span>
    </div>

    <!-- 2A. Array Mode Switcher -->
    <div v-if="isArrayPower" class="drawer-section">
      <h4 class="section-heading">
        <i class="ri-shuffle-line" aria-hidden="true"></i> Active Slot
      </h4>
      <div class="sub-switcher-row">
        <button
          type="button"
          class="sub-pill-btn"
          :class="{ active: (livePower.activeSlotId || 'main') === 'main' }"
          @click="heroStore.setActivePowerSlot(livePower.id, 'main')"
        >
          <i class="ri-star-fill text-amber" aria-hidden="true"></i>
          <span>{{ livePower.mainEffect?.name || 'Primary' }}</span>
        </button>
        <button
          v-for="alt in (livePower.alternateEffects || [])"
          :key="alt.id"
          type="button"
          class="sub-pill-btn"
          :class="{ active: livePower.activeSlotId === alt.id }"
          @click="heroStore.setActivePowerSlot(livePower.id, alt.id)"
        >
          <span>{{ alt.name }}</span>
        </button>
      </div>
    </div>

    <!-- 2B. Device Sub-System Selector -->
    <div v-if="livePower.type === 'device' && deviceSystems.length" class="drawer-section">
      <h4 class="section-heading">
        <i class="ri-cpu-line" aria-hidden="true"></i> Installed Systems ({{ deviceSystems.length }})
      </h4>
      <div class="sub-switcher-row">
        <button
          v-for="(sub, sIdx) in deviceSystems"
          :key="sub.id || sIdx"
          type="button"
          class="sub-pill-btn"
          :class="{ active: selectedSubIdx === sIdx, offline: sub.active === false }"
          @click="selectedSubIdx = sIdx"
        >
          <span
            class="mini-dot"
            :class="sub.active !== false && livePower.active !== false ? 'on' : 'off'"
            @click.stop="toggleSubPower(sub)"
          ></span>
          <span>{{ sub.name || `System ${sIdx + 1}` }}</span>
        </button>
      </div>
    </div>

    <!-- 2C. Compound Component Selector -->
    <div v-if="livePower.type === 'compound' && compoundComponents.length" class="drawer-section">
      <h4 class="section-heading">
        <i class="ri-stack-line" aria-hidden="true"></i> Bundled Effects ({{ compoundComponents.length }})
      </h4>
      <div class="sub-switcher-row">
        <button
          v-for="(sub, sIdx) in compoundComponents"
          :key="sub.id || sIdx"
          type="button"
          class="sub-pill-btn"
          :class="{ active: selectedSubIdx === sIdx }"
          @click="selectedSubIdx = sIdx"
        >
          <i v-if="isCompoundPrimary(sub, sIdx)" class="ri-star-fill text-amber" aria-hidden="true"></i>
          <span>{{ sub.name || `Component #${sIdx + 1}` }}</span>
        </button>
      </div>

      <div v-if="livePower.sharedModifiers?.length" class="shared-mods-line">
        <strong>Shared Modifiers:</strong>
        <span>{{ formatModifierList(livePower.sharedModifiers) }}</span>
      </div>
    </div>

    <!-- 3. Primary / Focused Effect Mechanics -->
    <div class="drawer-section">
      <div class="section-header-bar">
        <h4 class="section-heading">
          <i class="ri-flashlight-line" aria-hidden="true"></i>
          <span>{{ focusedEffectTitle }}</span>
        </h4>
        <button
          type="button"
          class="btn-inline-toggle"
          @click="showPrimaryRules = !showPrimaryRules"
        >
          <span>{{ showPrimaryRules ? 'Hide Effect Rules' : 'Effect Rules' }}</span>
          <i :class="showPrimaryRules ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i>
        </button>
      </div>

      <div class="effect-summary-strip">
        <strong>{{ focusedEffect.baseEffect || focusedEffect.name || 'Effect' }}</strong>
        <span class="font-mono text-cyan tabular-nums">Rank {{ focusedEffect.ranks || 1 }}</span>
      </div>

      <!-- Configurable Effect Details (e.g. Affliction Degrees, Senses, Immunities) -->
      <div v-if="focusedConfig" class="config-block">
        <div class="config-header">
          <span class="config-title">{{ focusedConfig.title }}</span>
          <span v-if="focusedConfig.badge" class="config-badge">{{ focusedConfig.badge }}</span>
        </div>
        <template v-if="focusedConfig.type === 'illusion'">
          <div class="config-chips-wrap">
            <span v-for="(item, iIdx) in focusedConfig.items" :key="iIdx" class="meta-chip desc-chip">
              {{ item.name }}
            </span>
          </div>
          <p v-if="focusedConfig.summaryNote" class="config-summary-note">{{ focusedConfig.summaryNote }}</p>
        </template>
        <div v-else class="config-items-list">
          <div v-for="(item, iIdx) in focusedConfig.items" :key="iIdx" class="config-item-row">
            <strong>{{ item.name }}</strong>
            <span v-if="item.desc">{{ item.desc }}</span>
          </div>
        </div>
      </div>

      <!-- Collapsible SRD Rules Text -->
      <p v-if="showPrimaryRules" class="srd-rules-callout">
        {{ getEffectDesc(focusedEffect.baseEffect || focusedEffect.name) }}
      </p>
    </div>

    <!-- 4. Applied Modifiers (Extras & Flaws) - Compact 1-Line Rows + On-Demand Rules -->
    <div v-if="focusedExtras.length || focusedFlaws.length" class="drawer-section">
      <div class="section-header-bar">
        <h4 class="section-heading">
          <i class="ri-equalizer-line" aria-hidden="true"></i>
          <span>Modifiers ({{ focusedExtras.length + focusedFlaws.length }})</span>
        </h4>
        <button
          type="button"
          class="btn-inline-toggle"
          @click="showAllModRules = !showAllModRules"
        >
          <span>{{ showAllModRules ? 'Hide SRD Rules' : 'Show SRD Rules' }}</span>
        </button>
      </div>

      <div v-if="focusedExtraRows.length" class="mod-group">
        <span class="mod-group-label is-extra">Extras ({{ focusedExtraRows.length }})</span>
        <div class="mod-rows-list">
          <div
            v-for="row in focusedExtraRows"
            :key="row.key"
            class="mod-row-item is-extra"
          >
            <button type="button" class="mod-row-trigger" @click="toggleModRule(row.key)">
              <span class="mod-row-left">
                <span class="mod-sign">+</span>
                <span class="mod-title">{{ row.name }}</span>
                <span v-if="row.customText" class="mod-spec">: {{ row.customText }}</span>
                <span v-if="row.ranks && row.ranks > 1" class="mod-ranks font-mono">x{{ row.ranks }}</span>
              </span>
              <span class="mod-row-right">
                <span class="mod-cost font-mono tabular-nums">{{ row.costLabel }}</span>
                <i
                  :class="isModRuleOpen(row.key) ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                  class="mod-chevron"
                  aria-hidden="true"
                ></i>
              </span>
            </button>
            <p v-if="isModRuleOpen(row.key)" class="mod-rule-body">{{ row.ruleDesc }}</p>
          </div>
        </div>
      </div>

      <div v-if="focusedFlawRows.length" class="mod-group">
        <span class="mod-group-label is-flaw">Flaws ({{ focusedFlawRows.length }})</span>
        <div class="mod-rows-list">
          <div
            v-for="row in focusedFlawRows"
            :key="row.key"
            class="mod-row-item is-flaw"
          >
            <button type="button" class="mod-row-trigger" @click="toggleModRule(row.key)">
              <span class="mod-row-left">
                <span class="mod-sign">-</span>
                <span class="mod-title">{{ row.name }}</span>
                <span v-if="row.customText" class="mod-spec">: {{ row.customText }}</span>
                <span v-if="row.ranks && row.ranks > 1" class="mod-ranks font-mono">x{{ row.ranks }}</span>
              </span>
              <span class="mod-row-right">
                <span class="mod-cost font-mono tabular-nums">{{ row.costLabel }}</span>
                <i
                  :class="isModRuleOpen(row.key) ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                  class="mod-chevron"
                  aria-hidden="true"
                ></i>
              </span>
            </button>
            <p v-if="isModRuleOpen(row.key)" class="mod-rule-body">{{ row.ruleDesc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 5. Simultaneous Linked Effects (Flat Editorial Flow, Zero Box-in-Box) -->
    <div v-if="focusedLinked.length" class="drawer-section">
      <div class="section-header-bar">
        <h4 class="section-heading">
          <i class="ri-links-line" aria-hidden="true"></i>
          <span>Linked Effects ({{ focusedLinked.length }})</span>
        </h4>
        <button
          v-if="!focusedExtras.length && !focusedFlaws.length && hasAnyLinkedModifiers"
          type="button"
          class="btn-inline-toggle"
          @click="showAllModRules = !showAllModRules"
        >
          <span>{{ showAllModRules ? 'Hide SRD Rules' : 'Show SRD Rules' }}</span>
        </button>
      </div>

      <div class="linked-list">
        <div v-for="(le, lIdx) in focusedLinked" :key="le.id || lIdx" class="linked-entry">
          <div class="linked-head-row">
            <strong class="linked-title">{{ getLinkedDisplayName(le) }}</strong>
            <span class="linked-rank font-mono tabular-nums">{{ le.baseEffect }} {{ le.ranks || 1 }}</span>
            <button
              type="button"
              class="btn-inline-toggle linked-rules-btn"
              @click="toggleModRule('lnk_rule_' + lIdx)"
            >
              <span>{{ isModRuleOpen('lnk_rule_' + lIdx) ? 'Hide Rules' : 'Rules' }}</span>
            </button>
          </div>

          <div class="linked-meta-row">
            <template v-if="calculateDC(le)">
              <span class="linked-dc font-mono tabular-nums">{{ calculateDC(le) }}</span>
              <span>&bull;</span>
            </template>
            <span>{{ le.action || 'Standard' }}</span>
            <span>&bull;</span>
            <span>{{ formatRange(le) }}</span>
            <span>&bull;</span>
            <span>{{ le.duration || 'Instant' }}</span>
          </div>

          <div v-if="getEffectConfigDetails(le)" class="config-block is-compact">
            <div class="config-header">
              <span class="config-title">{{ getEffectConfigDetails(le).title }}</span>
            </div>
            <template v-if="getEffectConfigDetails(le).type === 'illusion'">
              <div class="config-chips-wrap">
                <span v-for="(item, ciIdx) in getEffectConfigDetails(le).items" :key="ciIdx" class="meta-chip desc-chip">
                  {{ item.name }}
                </span>
              </div>
              <p v-if="getEffectConfigDetails(le).summaryNote" class="config-summary-note">
                {{ getEffectConfigDetails(le).summaryNote }}
              </p>
            </template>
            <div v-else class="config-items-list">
              <div v-for="(item, ciIdx) in getEffectConfigDetails(le).items" :key="ciIdx" class="config-item-row">
                <strong>{{ item.name }}</strong>
                <span v-if="item.desc">{{ item.desc }}</span>
              </div>
            </div>
          </div>

          <div v-if="getLinkedModRows(le, lIdx).length" class="mod-rows-list linked-mod-rows">
            <div
              v-for="row in getLinkedModRows(le, lIdx)"
              :key="row.key"
              class="mod-row-item"
              :class="row.isFlaw ? 'is-flaw' : 'is-extra'"
            >
              <button type="button" class="mod-row-trigger" @click="toggleModRule(row.key)">
                <span class="mod-row-left">
                  <span class="mod-sign">{{ row.isFlaw ? '-' : '+' }}</span>
                  <span class="mod-title">{{ row.name }}</span>
                  <span v-if="row.customText" class="mod-spec">: {{ row.customText }}</span>
                  <span v-if="row.ranks && row.ranks > 1" class="mod-ranks font-mono">x{{ row.ranks }}</span>
                </span>
                <span class="mod-row-right">
                  <span class="mod-cost font-mono tabular-nums">{{ row.costLabel }}</span>
                  <i
                    :class="isModRuleOpen(row.key) ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                    class="mod-chevron"
                    aria-hidden="true"
                  ></i>
                </span>
              </button>
              <p v-if="isModRuleOpen(row.key)" class="mod-rule-body">{{ row.ruleDesc }}</p>
            </div>
          </div>

          <p v-if="isModRuleOpen('lnk_rule_' + lIdx)" class="srd-rules-callout">
            {{ getEffectDesc(le.baseEffect || le.name) }}
          </p>
        </div>
      </div>
    </div>

    <!-- 6. Action Buttons Footer -->
    <div class="drawer-actions-strip">
      <button
        type="button"
        class="btn-drawer-action btn-broadcast"
        @click="broadcastPower(livePower)"
      >
        <i class="ri-broadcast-line" aria-hidden="true"></i>
        <span>Broadcast to Roll20</span>
      </button>
      <button
        type="button"
        class="btn-drawer-action btn-edit-studio"
        @click="openInPowerStudio"
      >
        <i class="ri-edit-line" aria-hidden="true"></i>
        <span>Edit in Power Studio</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useHeroStore } from '../../../stores/heroStore.js';
import { usePowerBuilderStore } from '../../../stores/powerBuilderStore.js';
import {
  getPowerCost,
  getActiveEffect,
  getActiveLinkedEffects,
  getActiveSlotTitle,
  getSubPowerActiveEffect,
  getSubPowerActiveLinkedEffects,
  getEffectConfigDetails,
  calculateDC,
  formatRange,
  getEffectDesc,
  getModifierInfo,
  getLinkedDisplayName,
  formatModifierList,
  broadcastPower
} from './powersDeckHelper.js';

const props = defineProps({
  powerId: { type: [String, Number], default: null },
  powerIndex: { type: Number, default: -1 },
  initialSubIndex: { type: Number, default: null }
});

const emit = defineEmits(['close']);

const heroStore = useHeroStore();
const builderStore = usePowerBuilderStore();

const selectedSubIdx = ref(props.initialSubIndex ?? 0);
const showPrimaryRules = ref(false);
const showAllModRules = ref(false);
const expandedMods = ref(new Set());

watch(
  () => [props.powerId, props.powerIndex, props.initialSubIndex],
  ([, , newSub]) => {
    selectedSubIdx.value = typeof newSub === 'number' ? newSub : 0;
    showPrimaryRules.value = false;
    showAllModRules.value = false;
    expandedMods.value = new Set();
  }
);

const resolvedIndex = computed(() => {
  const list = heroStore.character.powers || [];
  if (props.powerId !== null && props.powerId !== undefined) {
    const byId = list.findIndex(p => p.id === props.powerId);
    if (byId !== -1) return byId;
  }
  if (props.powerIndex >= 0 && props.powerIndex < list.length) {
    return props.powerIndex;
  }
  return -1;
});

const livePower = computed(() => {
  const idx = resolvedIndex.value;
  return idx >= 0 ? heroStore.character.powers[idx] : null;
});

watch(livePower, (val) => {
  if (!val) emit('close');
});

const isArrayPower = computed(() => {
  const p = livePower.value;
  return Boolean(p && (p.type === 'array' || (Array.isArray(p.alternateEffects) && p.alternateEffects.length > 0)));
});

const deviceSystems = computed(() => {
  const p = livePower.value;
  return Array.isArray(p?.devicePowers) ? p.devicePowers : [];
});

const compoundComponents = computed(() => {
  const p = livePower.value;
  if (!p) return [];
  return Array.isArray(p.compoundEffects)
    ? p.compoundEffects
    : (Array.isArray(p.compoundPowers) ? p.compoundPowers : []);
});

const structureLabel = computed(() => {
  const p = livePower.value;
  if (!p) return 'STANDARD';
  if (p.type === 'device') return 'DEVICE';
  if (p.type === 'compound') return `COMPOUND (${compoundComponents.value.length})`;
  if (isArrayPower.value) return `ARRAY (${(p.alternateEffects?.length || 0) + 1} MODES)`;
  return 'STANDARD';
});

const descriptorsList = computed(() => {
  const p = livePower.value;
  if (!p) return [];
  if (Array.isArray(p.descriptors)) return p.descriptors.filter(Boolean);
  if (typeof p.descriptors === 'string') {
    return p.descriptors.split(',').map(s => s.trim()).filter(Boolean);
  }
  return [];
});

const focusedSubItem = computed(() => {
  const p = livePower.value;
  if (!p) return null;
  if (p.type === 'device' && deviceSystems.value.length > 0) {
    const idx = Math.min(Math.max(0, selectedSubIdx.value), deviceSystems.value.length - 1);
    return deviceSystems.value[idx];
  }
  if (p.type === 'compound' && compoundComponents.value.length > 0) {
    const idx = Math.min(Math.max(0, selectedSubIdx.value), compoundComponents.value.length - 1);
    return compoundComponents.value[idx];
  }
  return null;
});

const focusedEffect = computed(() => {
  const p = livePower.value;
  if (!p) return {};
  if (focusedSubItem.value) {
    return getSubPowerActiveEffect(focusedSubItem.value);
  }
  return getActiveEffect(p);
});

const focusedLinked = computed(() => {
  const p = livePower.value;
  if (!p) return [];
  if (focusedSubItem.value) {
    return getSubPowerActiveLinkedEffects(focusedSubItem.value);
  }
  return getActiveLinkedEffects(p);
});

const focusedEffectTitle = computed(() => {
  const p = livePower.value;
  if (!p) return 'Effect Mechanics';
  if (focusedSubItem.value?.name) return focusedSubItem.value.name;
  const slotTitle = getActiveSlotTitle(p);
  if (slotTitle) return `Slot: ${slotTitle}`;
  return 'Primary Effect Mechanics';
});

const focusedDC = computed(() => calculateDC(focusedEffect.value));
const focusedConfig = computed(() => getEffectConfigDetails(focusedEffect.value));

const focusedExtras = computed(() => Array.isArray(focusedEffect.value?.extras) ? focusedEffect.value.extras : []);
const focusedFlaws = computed(() => Array.isArray(focusedEffect.value?.flaws) ? focusedEffect.value.flaws : []);

function buildModifierRows(mods = [], isFlaw = false, prefix = '') {
  return (Array.isArray(mods) ? mods : []).map((mod, idx) => ({
    key: `${prefix}_${isFlaw ? 'fl' : 'ex'}_${idx}`,
    isFlaw,
    name: mod.name || (isFlaw ? 'Flaw' : 'Extra'),
    customText: mod.customText || '',
    ranks: mod.ranks,
    costLabel: formatCostBadge(mod, isFlaw),
    ruleDesc: getModifierInfo(mod.name, isFlaw).desc
  }));
}

const focusedExtraRows = computed(() => buildModifierRows(focusedExtras.value, false, 'pri'));
const focusedFlawRows = computed(() => buildModifierRows(focusedFlaws.value, true, 'pri'));

const hasAnyLinkedModifiers = computed(() => {
  return focusedLinked.value.some(le => (le.extras?.length || 0) + (le.flaws?.length || 0) > 0);
});

function getLinkedModRows(le, lIdx) {
  const prefix = `lnk_${lIdx}`;
  return [
    ...buildModifierRows(le?.extras, false, prefix),
    ...buildModifierRows(le?.flaws, true, prefix)
  ];
}

function isCompoundPrimary(sub, sIdx) {
  if (sub?.isPrimaryAction) return true;
  if (!compoundComponents.value.some(c => c.isPrimaryAction) && sIdx === 0) return true;
  return false;
}

function togglePowerActive() {
  if (!livePower.value) return;
  livePower.value.active = livePower.value.active === false;
  heroStore.saveToStorage();
}

function toggleSubPower(sub) {
  if (!sub) return;
  sub.active = sub.active === false;
  heroStore.saveToStorage();
}

function formatCostBadge(mod, isFlaw = false) {
  const val = mod.cost ?? mod.costPerRank ?? 1;
  const abs = Math.abs(val);
  const sign = isFlaw || val < 0 ? '-' : '+';
  const suffix = mod.type === 'flat' || mod.isFlat ? ' Flat' : '/R';
  return `${sign}${abs}${suffix}`;
}

function toggleModRule(key) {
  const next = new Set(expandedMods.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  expandedMods.value = next;
}

function isModRuleOpen(key) {
  if (key.startsWith('lnk_rule_')) return expandedMods.value.has(key);
  return showAllModRules.value || expandedMods.value.has(key);
}

function openInPowerStudio() {
  if (!livePower.value || resolvedIndex.value < 0) return;
  const targetPow = livePower.value;
  const targetIdx = resolvedIndex.value;
  emit('close');
  if (typeof builderStore.openPowerForEdit === 'function') {
    builderStore.openPowerForEdit(targetIdx, targetPow);
  } else if (typeof builderStore.openEditPower === 'function') {
    builderStore.openEditPower(targetIdx, targetPow);
  }
}
</script>

<style scoped>
.power-inspector-view {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.dndb-stat-ledger {
  display: flex;
  flex-direction: column;
  background: rgba(17, 24, 39, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  overflow: hidden;
}

.ledger-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.55rem 0.85rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.ledger-row:last-child {
  border-bottom: none;
}

.ledger-row.is-total-row {
  background: rgba(245, 158, 11, 0.04);
}

.ledger-label {
  font-size: 0.88rem;
  font-weight: 700;
  color: #f1f5f9;
}

.ledger-val {
  font-size: 0.94rem;
  font-weight: 700;
  color: #e2e8f0;
  text-align: right;
}

.text-cyan { color: #38bdf8; }
.text-sky { color: #7dd3fc; }
.text-amber { color: #fbbf24; }

.status-toggle-chip {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 4px;
  padding: 0.3rem 0.65rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(15, 23, 42, 0.8);
  color: #cbd5e1;
}

.status-toggle-chip .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.status-toggle-chip.is-active {
  border-color: rgba(16, 185, 129, 0.45);
  color: #34d399;
}

.status-toggle-chip.is-active .dot {
  background: #10b981;
}

.status-toggle-chip.is-off .dot {
  background: #64748b;
}

.meta-chips-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.meta-chip {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.25rem 0.55rem;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

.meta-chip.device-chip {
  color: #fbbf24;
  border-color: rgba(245, 158, 11, 0.35);
}

.drawer-section {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.section-header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.section-heading {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 800;
  color: #cbd5e1;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.section-heading i {
  color: #38bdf8;
}

.btn-inline-toggle {
  appearance: none;
  background: transparent;
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 4px;
  color: #94a3b8;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.3rem 0.65rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.btn-inline-toggle:hover {
  color: #f8fafc;
  border-color: rgba(56, 189, 248, 0.45);
}

.sub-switcher-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.sub-pill-btn {
  appearance: none;
  background: rgba(11, 17, 34, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 4px;
  padding: 0.35rem 0.7rem;
  font-size: 0.84rem;
  font-weight: 600;
  color: #cbd5e1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.sub-pill-btn.active {
  background: rgba(56, 189, 248, 0.14);
  border-color: rgba(56, 189, 248, 0.55);
  color: #38bdf8;
}

.sub-pill-btn.offline {
  border-style: dashed;
  color: #94a3b8;
}

.mini-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.mini-dot.on { background: #10b981; }
.mini-dot.off { background: #475569; }

.shared-mods-line {
  font-size: 0.84rem;
  color: #cbd5e1;
  padding: 0.4rem 0.65rem;
  background: rgba(11, 17, 34, 0.65);
  border-radius: 4px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  line-height: 1.5;
}

.effect-summary-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.4rem 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
  font-size: 0.94rem;
  color: #f8fafc;
}

.config-block {
  padding: 0.35rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.config-block.is-compact {
  margin-top: 0.15rem;
}

.config-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.82rem;
}

.config-title {
  font-weight: 700;
  color: #7dd3fc;
}

.config-badge {
  color: #94a3b8;
  font-size: 0.78rem;
}

.config-chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.config-summary-note {
  margin: 0;
  font-size: 0.86rem;
  color: #cbd5e1;
  line-height: 1.5;
}

.config-items-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.config-item-row {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  font-size: 0.86rem;
  color: #cbd5e1;
  line-height: 1.5;
}

.config-item-row strong {
  color: #f1f5f9;
}

.srd-rules-callout {
  margin: 0;
  padding: 0.25rem 0;
  font-size: 0.88rem;
  color: #cbd5e1;
  line-height: 1.55;
}

/* Compact 1-line Modifier Rows (Flat Editorial) */
.mod-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.mod-group-label {
  font-size: 0.82rem;
  font-weight: 800;
}

.mod-group-label.is-extra { color: #34d399; }
.mod-group-label.is-flaw { color: #f87171; }

.mod-rows-list {
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.linked-mod-rows {
  margin-top: 0.2rem;
}

.mod-row-item {
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.mod-row-trigger {
  appearance: none;
  width: 100%;
  background: transparent;
  border: none;
  padding: 0.55rem 0.25rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.55rem;
  cursor: pointer;
  text-align: left;
  color: #e2e8f0;
  font-size: 0.88rem;
  line-height: 1.45;
}

.mod-row-trigger:hover {
  background: rgba(255, 255, 255, 0.03);
}

.mod-row-left {
  min-width: 0;
  flex: 1;
}

.mod-sign {
  font-weight: 800;
  margin-right: 0.25rem;
}

.mod-row-item.is-extra .mod-sign { color: #34d399; }
.mod-row-item.is-flaw .mod-sign { color: #f87171; }

.mod-title {
  font-weight: 700;
  color: #f8fafc;
}

.mod-spec {
  color: #cbd5e1;
}

.mod-ranks {
  margin-left: 0.3rem;
  color: #94a3b8;
  font-size: 0.82rem;
}

.mod-row-right {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
}

.mod-cost {
  font-size: 0.82rem;
  font-weight: 700;
}

.mod-row-item.is-extra .mod-cost { color: #34d399; }
.mod-row-item.is-flaw .mod-cost { color: #f87171; }

.mod-chevron {
  color: #94a3b8;
  font-size: 1rem;
}

.mod-rule-body {
  margin: 0;
  padding: 0 0.25rem 0.6rem 0.95rem;
  font-size: 0.86rem;
  color: #cbd5e1;
  line-height: 1.55;
}

/* Linked Effects (Flat Flow with Left Accent + Hairline Divider) */
.linked-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.linked-entry {
  border-left: 2px solid rgba(56, 189, 248, 0.45);
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
  padding: 0.1rem 0 0.85rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.linked-entry:last-child {
  border-bottom: none;
  padding-bottom: 0.15rem;
}

.linked-head-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.linked-title {
  color: #f8fafc;
  font-size: 0.94rem;
}

.linked-rank {
  color: #38bdf8;
  font-size: 0.82rem;
  font-weight: 700;
}

.linked-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.82rem;
  color: #94a3b8;
}

.linked-dc {
  color: #7dd3fc;
  font-weight: 700;
}

.linked-rules-btn {
  margin-left: auto;
  font-size: 0.78rem;
  padding: 0.22rem 0.55rem;
}

/* Actions Footer */
.drawer-actions-strip {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.35rem;
}

.btn-drawer-action {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.65rem 0.9rem;
  border-radius: 5px;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
  white-space: nowrap;
}

.btn-drawer-action.btn-broadcast {
  background: rgba(2, 132, 199, 0.15);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: #38bdf8;
}

.btn-drawer-action.btn-broadcast:hover {
  background: rgba(2, 132, 199, 0.28);
  border-color: #38bdf8;
}

.btn-drawer-action.btn-edit-studio {
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.35);
  color: #fbbf24;
}

.btn-drawer-action.btn-edit-studio:hover {
  background: rgba(245, 158, 11, 0.28);
  border-color: #fbbf24;
}

@media (pointer: coarse) {
  .btn-inline-toggle,
  .mod-row-trigger,
  .linked-rules-btn,
  .status-toggle-chip,
  .sub-pill-btn,
  .btn-drawer-action {
    min-height: 44px;
  }
}
</style>
