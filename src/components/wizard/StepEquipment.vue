<template>
  <div class="step-equipment-container">
    <!-- STEP BANNER -->
    <div class="step-banner">
      <div class="step-banner-icon" aria-hidden="true"><i class="ri-tools-line"></i></div>
      <div>
        <h3 class="step-title">Equipment &amp; Gear</h3>
        <p class="step-subtitle">
          Purchased with <strong>Equipment Points (EP)</strong> at <strong>1 PP Advantage = 5 EP</strong>.
        </p>
      </div>
    </div>

    <!-- EP BUDGET & ACTION STRIP -->
    <div class="ep-budget-bar mb-4" :class="budgetInfo.isOverBudget ? 'bar-warn' : 'bar-ok'">
      <div class="ep-budget-row">
        <div class="ep-budget-left">
          <div class="ep-stat-group">
            <span class="ep-stat-label">Used</span>
            <span class="ep-stat-val tabular-nums text-cyan">{{ budgetInfo.totalEP }} EP</span>
          </div>
          <span class="ep-stat-divider" aria-hidden="true">/</span>
          <div class="ep-stat-group">
            <span class="ep-stat-label">Capacity</span>
            <span class="ep-stat-val tabular-nums">
              {{ budgetInfo.maxEP }} EP
              <span class="ep-rank-note">({{ budgetInfo.ranks }} {{ budgetInfo.ranks === 1 ? 'Rank' : 'Ranks' }})</span>
            </span>
          </div>
          <span class="ep-status-inline" :class="budgetInfo.isOverBudget ? 'is-warn' : 'is-ok'">
            <i :class="budgetInfo.isOverBudget ? 'ri-alert-line' : 'ri-checkbox-circle-line'" aria-hidden="true"></i>
            <template v-if="budgetInfo.isOverBudget">
              Deficit <strong class="tabular-nums">{{ budgetInfo.totalEP - budgetInfo.maxEP }} EP</strong> (Needs Rank {{ budgetInfo.neededRanks }})
            </template>
            <template v-else>
              Balanced (<strong class="tabular-nums">{{ budgetInfo.remainingEP }} EP</strong> left)
            </template>
          </span>
        </div>

        <div class="ep-budget-actions">
          <button
            v-if="budgetInfo.isOverBudget"
            type="button"
            class="btn btn-danger btn-sm"
            @click="syncEquipmentAdvantage"
          >
            <i class="ri-refresh-line" aria-hidden="true"></i> Auto-Sync ({{ budgetInfo.neededRanks }} PP)
          </button>
          <button
            v-else-if="budgetInfo.ranks > budgetInfo.neededRanks"
            type="button"
            class="btn btn-secondary btn-xs"
            @click="syncEquipmentAdvantage"
          >
            <i class="ri-refresh-line" aria-hidden="true"></i> Adjust to {{ budgetInfo.neededRanks }} {{ budgetInfo.neededRanks === 1 ? 'Rank' : 'Ranks' }}
          </button>

          <button
            type="button"
            class="btn btn-secondary btn-sm"
            @click="openCustomStudio(activeFilter !== 'all' ? activeFilter : 'Weapons')"
          >
            <i class="ri-tools-line" aria-hidden="true"></i> Custom Gear Studio
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="showPresetModal = true">
            <i class="ri-book-read-line" aria-hidden="true"></i> Preset Library
          </button>
        </div>
      </div>

      <div class="ep-progress-track" aria-hidden="true">
        <div
          class="ep-progress-fill"
          :class="budgetInfo.isOverBudget ? 'fill-warn' : 'fill-ok'"
          :style="{ width: budgetPercent + '%' }"
        ></div>
      </div>
    </div>

    <!-- CATEGORY UNDERLINE TABS -->
    <div class="category-tabs mb-4" role="tablist" aria-label="Equipment categories">
      <button
        v-for="cat in categories"
        :key="cat.id"
        type="button"
        role="tab"
        :aria-selected="activeFilter === cat.id"
        class="cat-tab"
        :class="{ active: activeFilter === cat.id }"
        @click="activeFilter = cat.id"
      >
        <i v-if="cat.icon" :class="cat.icon" aria-hidden="true"></i>
        <span>{{ cat.label }}</span>
        <span v-if="getCategoryCount(cat.id) > 0" class="tab-count tabular-nums">{{ getCategoryCount(cat.id) }}</span>
      </button>
    </div>

    <!-- ACTIVE EQUIPMENT ITEMS GRID -->
    <div v-if="filteredResources.length === 0" class="empty-equipment-card">
      <i class="ri-inbox-archive-line empty-icon" aria-hidden="true"></i>
      <div v-if="(heroStore.character.resources || []).length === 0">
        <h4 class="empty-equip-title">No Equipment Added</h4>
        <p class="empty-equip-desc">
          Browse standard gear presets or build custom weapons, armor, gadgets, vehicles, and headquarters.
        </p>
        <div class="empty-actions">
          <button type="button" class="btn btn-primary btn-sm" @click="showPresetModal = true">
            <i class="ri-book-read-line" aria-hidden="true"></i> Preset Library
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="openCustomStudio('Weapons')">
            <i class="ri-tools-line" aria-hidden="true"></i> Custom Gear Studio
          </button>
        </div>
      </div>
      <div v-else>
        <p class="empty-equip-filter-notice">
          No gear in <strong>{{ activeFilterLabel }}</strong>.
        </p>
        <button type="button" class="btn btn-secondary btn-xs" @click="activeFilter = 'all'">
          Show All Gear
        </button>
      </div>
    </div>

    <div v-else class="equipment-grid">
      <div
        v-for="item in filteredResources"
        :key="item.id"
        class="equipment-item-card"
        :class="{ 'card-unequipped': item.status && item.status !== 'equipped' }"
      >
        <div class="item-card-header">
          <div class="item-meta-info">
            <div class="item-icon-box" aria-hidden="true">
              <i :class="getResIconClass(item)"></i>
            </div>
            <div class="item-title-block">
              <h5 class="item-name">{{ item.name }}</h5>
              <div class="item-submeta">
                <span class="item-type-label">{{ getSubtypeLabel(item) }}</span>
                <span class="submeta-sep" aria-hidden="true">&middot;</span>
                <button
                  type="button"
                  class="status-toggle-btn"
                  :class="'status-' + (item.status || 'equipped')"
                  @click="toggleStatus(item.id)"
                >
                  <i
                    v-if="item.status === 'equipped' || !item.status"
                    class="ri-checkbox-circle-fill"
                    aria-hidden="true"
                  ></i>
                  <i
                    v-else-if="item.status === 'carried'"
                    class="ri-inbox-line"
                    aria-hidden="true"
                  ></i>
                  <i v-else class="ri-archive-line" aria-hidden="true"></i>
                  <span>{{ formatStatus(item.status) }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="item-actions">
            <span class="ep-cost-tag tabular-nums">
              {{ item.epCost ?? item.cost ?? 0 }} EP
            </span>
            <button
              type="button"
              class="btn-icon"
              :aria-label="'Edit ' + item.name"
              @click="openCustomStudio(item)"
            >
              <i class="ri-edit-line" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              class="btn-icon text-danger"
              :aria-label="'Delete ' + item.name"
              @click="deleteResource(item.id, item.name)"
            >
              <i class="ri-delete-bin-line" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <!-- Equipment Array Mode Switcher -->
        <div v-if="item.isArray" class="eq-array-mode-bar">
          <span class="eq-array-mode-label">
            <i class="ri-stack-line" aria-hidden="true"></i> Mode:
          </span>
          <button
            type="button"
            class="eq-mode-chip"
            :class="{ active: (!item.activeSlotId || item.activeSlotId === 'main') }"
            @click="heroStore.setEquipmentArrayActiveSlot(item.id, 'main')"
          >
            {{ item.name }}
          </button>
          <button
            v-for="alt in (item.alternateItems || [])"
            :key="alt.id"
            type="button"
            class="eq-mode-chip"
            :class="{ active: item.activeSlotId === alt.id }"
            @click="heroStore.setEquipmentArrayActiveSlot(item.id, alt.id)"
          >
            {{ alt.name }}
          </button>
        </div>

        <!-- TACTICAL SUMMARY SPECS -->
        <div v-if="isWeapon(item)" class="tactical-specs-line tabular-nums">
          <span class="spec-atk"><i class="ri-dice-line" aria-hidden="true"></i> Atk +{{ getWeaponAttackBonus(item) }}</span>
          <span>&bull; DC {{ getWeaponDC(item) }} {{ getWeaponResistance(item) }}</span>
          <span>&bull; {{ getWeaponRange(item) }}</span>
          <span v-if="getActiveEquipmentItem(item).weapon?.crit">&bull; Crit {{ getActiveEquipmentItem(item).weapon.crit }}</span>
          <span v-if="(getActiveEquipmentItem(item).weapon?.traits || []).length">
            &bull; {{ getActiveEquipmentItem(item).weapon.traits.join(', ') }}
          </span>
        </div>

        <div v-else-if="isShield(item)" class="tactical-specs-line tabular-nums">
          <i class="ri-shield-line" aria-hidden="true"></i> +{{ getShieldBonus(item) }} Active Defense (Dodge &amp; Parry)
        </div>

        <div v-else-if="isArmor(item)" class="tactical-specs-line tabular-nums">
          <i class="ri-shield-check-line" aria-hidden="true"></i>
          +{{ getArmorProtection(item) }} Protection<template v-if="getActiveEquipmentItem(item).armor?.imperviousRank"> &bull; Impervious {{ getActiveEquipmentItem(item).armor.imperviousRank }}</template>
        </div>

        <div
          v-else-if="(getActiveEquipmentItem(item).hq || getActiveEquipmentItem(item).type === 'Headquarters') && getActiveEquipmentItem(item).hq?.features?.length"
          class="tactical-specs-line tabular-nums"
        >
          <i class="ri-building-2-line" aria-hidden="true"></i>
          {{ getActiveEquipmentItem(item).hq.features.length }} Features installed
        </div>

        <!-- ITEM DESCRIPTION -->
        <p v-if="getActiveEquipmentItem(item).desc" class="item-desc">
          {{ getActiveEquipmentItem(item).desc }}
        </p>
      </div>
    </div>

    <!-- PRESET CATALOG MODAL -->
    <div
      v-if="showPresetModal"
      class="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preset-modal-title"
      @click.self="showPresetModal = false"
    >
      <div class="modal-content preset-modal-box">
        <div class="modal-header-row">
          <h4 id="preset-modal-title" class="preset-modal-title">
            <i class="ri-book-read-line text-cyan" aria-hidden="true"></i> Standard Equipment Presets
          </h4>
          <div class="preset-modal-header-actions">
            <button
              type="button"
              class="btn btn-secondary btn-xs"
              @click="openCustomStudio(activeFilter !== 'all' ? activeFilter : 'Weapons')"
            >
              <i class="ri-tools-line" aria-hidden="true"></i> Custom Studio
            </button>
            <button
              type="button"
              class="btn-icon text-muted modal-close-btn"
              aria-label="Close dialog"
              @click="showPresetModal = false"
            >
              <i class="ri-close-line" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <div class="modal-tab-body">
          <div class="search-input-wrapper mb-3">
            <i class="ri-search-line search-icon" aria-hidden="true"></i>
            <input
              v-model="presetSearch"
              type="text"
              class="form-control search-input"
              placeholder="Search weapons, gadgets, armor, vehicles, HQ..."
              aria-label="Search equipment presets"
            />
          </div>

          <div class="preset-items-scroll">
            <div
              v-for="p in filteredPresets"
              :key="p.name"
              class="preset-list-item"
            >
              <div class="preset-info">
                <div class="preset-head">
                  <strong class="preset-name">{{ p.name }}</strong>
                  <span class="ep-cost-tag tabular-nums">{{ p.epCost }} EP</span>
                </div>
                <p class="preset-desc">{{ p.desc }}</p>
              </div>
              <button
                type="button"
                class="btn btn-secondary btn-xs shrink-0"
                @click="addPreset(p)"
              >
                <i class="ri-add-line" aria-hidden="true"></i> Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dedicated Custom Equipment Studio Modal -->
    <CustomEquipmentModal
      v-model="showCustomStudio"
      :initial-category="customStudioCategory"
      :editing-item="editingEquipmentItem"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue';
import { useHeroStore } from '../../stores/heroStore.js';
import { useUiStore } from '../../stores/uiStore.js';
import { RESOURCE_CATEGORIES } from '../../rules/resources.js';
import { useEquipmentWorkflow } from '../../rules/useEquipmentWorkflow.js';
import CustomEquipmentModal from '../modals/CustomEquipmentModal.vue';

const heroStore = useHeroStore();
const uiStore = useUiStore();
const categories = RESOURCE_CATEGORIES;

const {
  activeFilter,
  showPresetModal,
  showCustomStudio,
  customStudioCategory,
  editingEquipmentItem,
  presetSearch,
  budgetInfo,
  openCustomStudio,
  getCategoryCount,
  filteredResources,
  filteredPresets,
  syncEquipmentAdvantage,
  toggleStatus,
  formatStatus,
  deleteResource,
  addPreset,
  getResIconClass,
  getSubtypeLabel,
  isWeapon,
  isShield,
  isArmor,
  getShieldBonus,
  getWeaponAttackBonus,
  getWeaponDC,
  getWeaponResistance,
  getWeaponRange,
  getArmorProtection,
  getActiveEquipmentItem
} = useEquipmentWorkflow(heroStore, uiStore);

const budgetPercent = computed(() => {
  const used = Number(budgetInfo.value?.totalEP) || 0;
  const max = Number(budgetInfo.value?.maxEP) || 0;
  if (max <= 0) return used > 0 ? 100 : 0;
  return Math.min(100, Math.round((used / max) * 100));
});

const activeFilterLabel = computed(() => {
  const found = categories.find((cat) => cat.id === activeFilter.value);
  return found ? found.label : activeFilter.value;
});

function handleGlobalKeydown(e) {
  if (e.key === 'Escape' && showPresetModal.value && !showCustomStudio.value) {
    showPresetModal.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});
</script>

<style scoped>
.step-equipment-container {
  width: 100%;
}

.step-banner {
  background: rgba(6, 182, 212, 0.08);
  border-color: rgba(6, 182, 212, 0.25);
}

.step-banner-icon {
  background: rgba(6, 182, 212, 0.2);
  color: #22d3ee;
}

/* EP Budget & Action Strip */
.ep-budget-bar {
  position: relative;
  overflow: hidden;
  padding: 0.9rem 1.15rem 1.05rem;
  border-radius: var(--radius-md, 10px);
  border: 1px solid var(--border-color);
  background: rgba(15, 23, 42, 0.72);
}

.ep-budget-bar.bar-ok {
  border-color: rgba(16, 185, 129, 0.28);
}

.ep-budget-bar.bar-warn {
  border-color: rgba(239, 68, 68, 0.42);
  background: rgba(239, 68, 68, 0.06);
}

.ep-budget-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem 1.25rem;
  flex-wrap: wrap;
}

.ep-budget-left {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.ep-stat-group {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4rem;
}

.ep-stat-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.ep-stat-val {
  font-size: 1.08rem;
  font-weight: 800;
  color: #f8fafc;
}

.ep-rank-note {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.text-cyan {
  color: #38bdf8;
}

.ep-stat-divider {
  color: var(--text-muted);
  font-size: 1rem;
}

.ep-status-inline {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  padding-left: 0.25rem;
}

.ep-status-inline.is-ok {
  color: #34d399;
}

.ep-status-inline.is-warn {
  color: #f87171;
}

.ep-budget-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.ep-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: rgba(148, 163, 184, 0.14);
}

.ep-progress-fill {
  height: 100%;
  transition: width 0.2s ease, background-color 0.2s ease;
}

.ep-progress-fill.fill-ok {
  background: #06b6d4;
}

.ep-progress-fill.fill-warn {
  background: #ef4444;
}

/* Underline Category Tabs */
.category-tabs {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  box-shadow: inset 0 -1px 0 rgba(148, 163, 184, 0.16);
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.category-tabs::-webkit-scrollbar {
  display: none;
}

.cat-tab {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 0.6rem 0.8rem;
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.cat-tab:hover {
  color: #f8fafc;
}

.cat-tab.active {
  color: #38bdf8;
  border-bottom-color: #06b6d4;
}

.cat-tab:focus-visible,
.status-toggle-btn:focus-visible,
.eq-mode-chip:focus-visible,
.btn-icon:focus-visible {
  outline: 2px solid #06b6d4;
  outline-offset: 2px;
}

.tab-count {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.cat-tab.active .tab-count {
  color: #7dd3fc;
}

/* Empty State */
.empty-equipment-card {
  padding: 2.5rem 1.25rem;
  text-align: center;
  border: 1px dashed rgba(148, 163, 184, 0.22);
  border-radius: var(--radius-md, 10px);
  background: rgba(15, 23, 42, 0.45);
}

.empty-icon {
  font-size: 2.25rem;
  color: var(--text-secondary);
  margin-bottom: 0.65rem;
  display: inline-block;
}

.empty-equip-title {
  color: #f8fafc;
  margin: 0 0 0.35rem;
  font-size: 0.98rem;
  font-weight: 700;
}

.empty-equip-desc {
  font-size: 0.8rem;
  color: var(--text-secondary);
  max-width: 460px;
  margin: 0 auto 1rem;
  line-height: 1.45;
}

.empty-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.empty-equip-filter-notice {
  font-size: 0.84rem;
  color: var(--text-secondary);
  max-width: 460px;
  margin: 0 auto 0.85rem;
  text-align: center;
}

/* Equipment Grid: max 2 spacious columns in wizard canvas */
.equipment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  gap: 0.9rem;
}

.equipment-item-card {
  padding: 0.95rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: var(--radius-sm, 6px);
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.equipment-item-card:hover {
  border-color: rgba(6, 182, 212, 0.42);
}

.equipment-item-card.card-unequipped {
  border-style: dashed;
  border-color: rgba(148, 163, 184, 0.24);
  background: rgba(11, 17, 34, 0.72);
}

.item-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.item-meta-info {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  min-width: 0;
  flex: 1;
}

.item-icon-box {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-xs, 4px);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.08rem;
  color: #38bdf8;
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.card-unequipped .item-icon-box {
  color: #94a3b8;
}

.item-title-block {
  min-width: 0;
  flex: 1;
}

.item-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: #f8fafc;
  margin: 0 0 0.2rem;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.card-unequipped .item-name {
  color: #cbd5e1;
}

.item-submeta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.74rem;
  color: var(--text-secondary);
}

.item-type-label {
  font-weight: 500;
  color: #94a3b8;
}

.submeta-sep {
  color: var(--text-muted);
}

.status-toggle-btn {
  background: transparent;
  border: none;
  padding: 0.1rem 0.2rem;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: #cbd5e1;
  border-radius: 3px;
  transition: color 0.15s ease;
}

.status-toggle-btn.status-equipped {
  color: #34d399;
}

.status-toggle-btn.status-carried {
  color: #fbbf24;
}

.status-toggle-btn.status-stored {
  color: #94a3b8;
}

.status-toggle-btn:hover {
  color: #ffffff;
  text-decoration: underline;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
}

.ep-cost-tag {
  font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 0.78rem;
  font-weight: 700;
  color: #38bdf8;
  padding-right: 0.35rem;
  white-space: nowrap;
}

.btn-icon {
  appearance: none;
  background: transparent;
  border: 1px solid transparent;
  color: #94a3b8;
  cursor: pointer;
  border-radius: var(--radius-xs, 4px);
  width: 30px;
  height: 30px;
  padding: 0;
  font-size: 0.96rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
}

.btn-icon:hover {
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(148, 163, 184, 0.22);
}

.btn-icon.text-danger {
  color: #94a3b8;
}

.btn-icon.text-danger:hover {
  color: #f87171;
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(239, 68, 68, 0.35);
}

/* Equipment Array Switcher */
.eq-array-mode-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding-top: 0.45rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.eq-array-mode-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.eq-mode-chip {
  background: rgba(11, 17, 34, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: var(--radius-xs, 4px);
  padding: 0.2rem 0.55rem;
  font-size: 0.73rem;
  font-weight: 600;
  color: #cbd5e1;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.eq-mode-chip:hover {
  border-color: rgba(6, 182, 212, 0.45);
  color: #f8fafc;
}

.eq-mode-chip.active {
  background: rgba(6, 182, 212, 0.14);
  border-color: rgba(6, 182, 212, 0.55);
  color: #38bdf8;
}

/* Tactical Specs & Description */
.tactical-specs-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.76rem;
  font-weight: 600;
  color: #cbd5e1;
}

.spec-atk {
  color: #fca5a5;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.item-desc {
  font-size: 0.78rem;
  color: #cbd5e1;
  line-height: 1.48;
  margin: 0;
  max-width: none;
}

/* Preset Modal */
.preset-modal-box {
  max-width: 650px;
  width: 90vw;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
}

.modal-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.preset-modal-title {
  font-weight: 800;
  color: #f8fafc;
  margin: 0;
  font-size: 1.05rem;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.preset-modal-header-actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.modal-close-btn {
  font-size: 1.25rem;
}

.modal-tab-body {
  overflow-y: auto;
  flex: 1;
}

.search-input-wrapper {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 1rem;
}

.search-input {
  padding-left: 2.3rem;
}

.preset-items-scroll {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 400px;
  overflow-y: auto;
  scrollbar-width: thin;
  padding-right: 0.25rem;
}

.preset-list-item {
  padding: 0.75rem 0.9rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.85rem;
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: var(--radius-sm, 6px);
}

.preset-info {
  min-width: 0;
}

.preset-head {
  display: flex;
  align-items: baseline;
  gap: 0.55rem;
  margin-bottom: 0.2rem;
  flex-wrap: wrap;
}

.preset-name {
  color: #f8fafc;
  font-size: 0.88rem;
}

.preset-desc {
  font-size: 0.75rem;
  color: #cbd5e1;
  margin: 0;
  line-height: 1.42;
  max-width: none;
}

.shrink-0 {
  flex-shrink: 0;
}

@media (max-width: 767px) {
  .equipment-grid {
    grid-template-columns: 1fr;
  }

  .ep-budget-bar {
    padding: 0.85rem 0.95rem 1rem;
  }
}

@media (pointer: coarse) {
  .cat-tab,
  .status-toggle-btn,
  .eq-mode-chip,
  .item-actions .btn-icon,
  .modal-close-btn {
    min-height: 44px;
  }

  .item-actions .btn-icon,
  .modal-close-btn {
    min-width: 44px;
  }
}
</style>
