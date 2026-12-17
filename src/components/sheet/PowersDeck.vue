<template>
  <div class="sheet-card powers-deck-section">
    <div class="card-header-row">
      <div class="card-title-group">
        <i class="ri-pulse-line icon-primary" aria-hidden="true"></i>
        <h3>Powers &amp; Devices</h3>
        <span class="deck-pp-total tabular-nums">{{ heroStore.powersCost }} PP</span>
      </div>

      <div class="header-right-actions">
        <button
          v-if="heroStore.character.powers.length > 0"
          type="button"
          class="btn-toggle-all-powers"
          :class="{ 'all-active': isAnyPowerActive, 'all-off': !isAnyPowerActive }"
          @click="handleToggleAllPowers"
        >
          <i :class="isAnyPowerActive ? 'ri-toggle-fill' : 'ri-toggle-line'" aria-hidden="true"></i>
          <span>{{ isAnyPowerActive ? 'Disable All' : 'Enable All' }}</span>
        </button>

        <div ref="addMenuWrapRef" class="add-power-dropdown-wrap">
          <button
            type="button"
            class="btn-add-power"
            aria-haspopup="menu"
            :aria-expanded="showAddMenu"
            @click="showAddMenu = !showAddMenu"
          >
            <i class="ri-add-line" aria-hidden="true"></i>
            <span>Add Power</span>
            <i :class="showAddMenu ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i>
          </button>

          <div v-if="showAddMenu" class="add-power-menu" role="menu">
            <button type="button" class="add-power-option" role="menuitem" @click="handleCreatePower('standard')">
              <i class="ri-pulse-line text-sky" aria-hidden="true"></i>
              <div class="opt-text">
                <strong>Standard Power</strong>
                <span>Single effect or alternate-effect Array</span>
              </div>
            </button>
            <button type="button" class="add-power-option" role="menuitem" @click="handleCreatePower('compound')">
              <i class="ri-stack-line text-purple" aria-hidden="true"></i>
              <div class="opt-text">
                <strong>Compound Power</strong>
                <span>Bundled traits sharing modifiers or suite</span>
              </div>
            </button>
            <button type="button" class="add-power-option" role="menuitem" @click="handleCreatePower('device')">
              <i class="ri-shield-keyhole-line text-amber" aria-hidden="true"></i>
              <div class="opt-text">
                <strong>Device</strong>
                <span>Removable gear or armored suit systems</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty Powers Hint -->
    <div v-if="heroStore.character.powers.length === 0" class="empty-powers-box">
      <i class="ri-pulse-line" aria-hidden="true"></i>
      <p>No powers added yet. Use <strong>Add Power</strong> to open Power Studio.</p>
    </div>

    <!-- Powers Cards List -->
    <div v-else class="powers-cards-deck">
      <PowerCard
        v-for="(pow, idx) in heroStore.character.powers"
        :key="pow.id || idx"
        :pow="pow"
        :idx="idx"
        :is-selected="isPowerSelected(pow, idx)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useHeroStore } from '../../stores/heroStore.js';
import { useUiStore } from '../../stores/uiStore.js';
import { usePowerBuilderStore } from '../../stores/powerBuilderStore.js';
import PowerCard from './powers/PowerCard.vue';

const heroStore = useHeroStore();
const uiStore = useUiStore();
const builderStore = usePowerBuilderStore();

const showAddMenu = ref(false);
const addMenuWrapRef = ref(null);

const isAnyPowerActive = computed(() => {
  return (heroStore.character.powers || []).some(p => p.active !== false);
});

function isPowerSelected(pow, idx) {
  if (!uiStore.inspector?.isOpen || uiStore.inspector?.type !== 'power') return false;
  const data = uiStore.inspector.data || {};
  if (pow.id && data.powerId) {
    return data.powerId === pow.id;
  }
  return data.idx === idx;
}

function handleToggleAllPowers() {
  const target = !isAnyPowerActive.value;
  (heroStore.character.powers || []).forEach(p => {
    p.active = target;
  });
  heroStore.saveToStorage();
}

function handleCreatePower(type) {
  showAddMenu.value = false;
  builderStore.openNewPower(type);
}

function handleDocumentClick(e) {
  if (!showAddMenu.value) return;
  if (addMenuWrapRef.value && !addMenuWrapRef.value.contains(e.target)) {
    showAddMenu.value = false;
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape' && showAddMenu.value) {
    e.preventDefault();
    showAddMenu.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick);
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.powers-deck-section {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1.15rem;
  box-shadow: var(--shadow-sm);
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.85rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--border-subtle);
  flex-wrap: wrap;
  gap: 0.65rem;
}

.card-title-group {
  display: flex;
  align-items: baseline;
  gap: 0.55rem;
}

.icon-primary {
  font-size: 1.15rem;
  color: #38bdf8;
  align-self: center;
}

.card-title-group h3 {
  font-size: 1.02rem;
  font-weight: 800;
  margin: 0;
}

.deck-pp-total {
  font-family: var(--font-mono, monospace);
  font-size: 0.78rem;
  font-weight: 700;
  color: #38bdf8;
}

.header-right-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-toggle-all-powers {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.34rem 0.65rem;
  border-radius: var(--radius-xs);
  cursor: pointer;
  transition: color var(--trans-fast), background-color var(--trans-fast), border-color var(--trans-fast);
}

.btn-toggle-all-powers.all-active {
  color: #34d399;
  border-color: rgba(16, 185, 129, 0.3);
  background: rgba(16, 185, 129, 0.08);
}

.btn-toggle-all-powers.all-active:hover {
  background: rgba(16, 185, 129, 0.16);
  border-color: rgba(16, 185, 129, 0.48);
}

.btn-toggle-all-powers.all-off {
  color: #f87171;
  border-color: rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.08);
}

.btn-toggle-all-powers.all-off:hover {
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(239, 68, 68, 0.48);
}

.add-power-dropdown-wrap {
  position: relative;
}

.btn-add-power {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: var(--accent-primary, #006fb8);
  border: 1px solid rgba(56, 189, 248, 0.45);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.36rem 0.75rem;
  border-radius: var(--radius-xs);
  cursor: pointer;
  transition: background-color var(--trans-fast), transform var(--trans-fast);
}

.btn-add-power:hover {
  background: #0284c7;
}

.btn-add-power:focus-visible,
.btn-toggle-all-powers:focus-visible,
.add-power-option:focus-visible {
  outline: 2px solid #38bdf8;
  outline-offset: 2px;
}

.add-power-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 245px;
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: var(--radius-sm, 6px);
  padding: 0.35rem;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.55);
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.add-power-option {
  width: 100%;
  background: transparent;
  border: none;
  border-radius: var(--radius-xs, 4px);
  padding: 0.5rem 0.6rem;
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  text-align: left;
  cursor: pointer;
  color: #f8fafc;
  transition: background-color 0.14s ease;
}

.add-power-option:hover {
  background: rgba(56, 189, 248, 0.12);
}

.add-power-option i {
  font-size: 1rem;
  margin-top: 0.1rem;
  flex-shrink: 0;
}

.opt-text {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.opt-text strong {
  font-size: 0.8rem;
  font-weight: 700;
  color: #f8fafc;
}

.opt-text span {
  font-size: 0.7rem;
  color: #94a3b8;
  line-height: 1.3;
}

.text-sky { color: #38bdf8; }
.text-purple { color: #c084fc; }
.text-amber { color: #fbbf24; }

.empty-powers-box {
  padding: 2.25rem 1.25rem;
  text-align: center;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
}

.empty-powers-box i {
  font-size: 2rem;
}

.powers-cards-deck {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}
</style>
