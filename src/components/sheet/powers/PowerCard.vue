<template>
  <div
    class="power-item-card"
    :class="{
      'type-device': pow.type === 'device',
      'type-compound': pow.type === 'compound',
      'type-array': isArrayPower,
      'type-standard': pow.type !== 'device' && pow.type !== 'compound' && !isArrayPower,
      'is-deactivated': pow.active === false,
      'is-selected': isSelected
    }"
    role="button"
    tabindex="0"
    :aria-label="'Inspect power ' + (pow.name || 'Unnamed Power')"
    @click="openPowerInspector()"
    @keydown.enter.self="openPowerInspector()"
    @keydown.space.self.prevent="openPowerInspector()"
  >
    <!-- Row 1: Identity & Primary Actions -->
    <div class="pow-card-header">
      <div class="pow-title-area">
        <button
          type="button"
          class="power-toggle-btn tactile-dot"
          :class="{ 'is-active': pow.active !== false, 'is-off': pow.active === false }"
          :aria-label="pow.active !== false ? 'Deactivate power ' + (pow.name || '') : 'Activate power ' + (pow.name || '')"
          @click.stop="handleTogglePower(pow)"
        >
          <span class="status-glow-dot"></span>
        </button>

        <h4 class="pow-name">{{ pow.name || 'Unnamed Power' }}</h4>
      </div>

      <div class="pow-card-actions">
        <span class="pow-cost-text tabular-nums">{{ getPowerCost(pow) }} PP</span>

        <button
          type="button"
          class="pow-icon-btn"
          :aria-label="'Broadcast ' + (pow.name || 'power') + ' to Roll20'"
          @click.stop="broadcastPower(pow)"
        >
          <i class="ri-broadcast-line" aria-hidden="true"></i>
        </button>

        <button
          type="button"
          class="pow-icon-btn"
          :aria-label="'Edit ' + (pow.name || 'power') + ' in Power Studio'"
          @click.stop="handleEditPower(idx, pow)"
        >
          <i class="ri-edit-line" aria-hidden="true"></i>
        </button>

        <button
          type="button"
          class="pow-icon-btn text-danger"
          :aria-label="'Delete ' + (pow.name || 'power')"
          @click.stop="heroStore.removePower(idx)"
        >
          <i class="ri-delete-bin-line" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Row 2: Flat Submeta Context (when applicable) -->
    <div v-if="subMetaSegments.length > 0" class="pow-submeta-line">
      <span
        v-for="(seg, sIdx) in subMetaSegments"
        :key="sIdx"
        class="submeta-seg"
        :class="seg.tone || ''"
      >
        <template v-if="sIdx > 0"><span class="submeta-sep" aria-hidden="true">&middot;</span></template>
        <span>{{ seg.text }}</span>
      </span>
    </div>

    <!-- Array Slot Switcher (stays directly interactive on sheet) -->
    <div v-if="isArrayPower" class="array-slot-bar" @click.stop>
      <span class="slot-bar-label">Mode:</span>
      <div class="slot-buttons-group">
        <button
          type="button"
          class="slot-btn"
          :class="{ active: (pow.activeSlotId || 'main') === 'main' }"
          @click="heroStore.setActivePowerSlot(pow.id, 'main')"
        >
          <i class="ri-star-fill slot-star" aria-hidden="true"></i>
          <span>{{ pow.mainEffect?.name || 'Primary' }}</span>
        </button>
        <button
          v-for="alt in (pow.alternateEffects || [])"
          :key="alt.id"
          type="button"
          class="slot-btn"
          :class="{ active: pow.activeSlotId === alt.id }"
          @click="heroStore.setActivePowerSlot(pow.id, alt.id)"
        >
          {{ alt.name }}
        </button>
      </div>
    </div>

    <!-- Row 3A: Standard & Array Compact Tactical Line -->
    <template v-if="pow.type !== 'device' && pow.type !== 'compound'">
      <div class="pow-tactical-line">
        <strong class="eff-highlight">
          {{ activeEff.baseEffect || activeEff.name || 'Effect' }} {{ activeEff.ranks || 1 }}
        </strong>
        <span v-if="quickConfigText" class="eff-config">({{ quickConfigText }})</span>
        <span class="meta-sep" aria-hidden="true">&bull;</span>
        <span>{{ activeEff.action || 'Standard' }}</span>
        <span class="meta-sep" aria-hidden="true">&bull;</span>
        <span>{{ formatRange(activeEff) }}</span>
        <template v-if="activeDC">
          <span class="meta-sep" aria-hidden="true">&bull;</span>
          <span class="dc-accent tabular-nums">{{ activeDC }}</span>
        </template>
      </div>

      <div class="pow-footer-row">
        <div class="pow-counts-line tabular-nums">
          <span v-if="extrasCount > 0" class="cnt-extra">+{{ extrasCount }} {{ extrasCount === 1 ? 'Extra' : 'Extras' }}</span>
          <span v-if="flawsCount > 0" class="cnt-flaw">-{{ flawsCount }} {{ flawsCount === 1 ? 'Flaw' : 'Flaws' }}</span>
          <span v-if="linkedCount > 0" class="cnt-linked">{{ linkedCount }} Linked</span>
          <span v-if="extrasCount === 0 && flawsCount === 0 && linkedCount === 0" class="cnt-plain">Standard parameters</span>
        </div>
        <span class="inspect-cue">Details <i class="ri-arrow-right-s-line" aria-hidden="true"></i></span>
      </div>
    </template>

    <!-- Row 3B: Device Compact Sub-Systems List -->
    <div v-else-if="pow.type === 'device'" class="pow-sub-list">
      <div
        v-for="(sub, sIdx) in (pow.devicePowers || [])"
        :key="sub.id || sIdx"
        class="pow-sub-row"
        :class="{ 'is-sub-offline': sub.active === false || pow.active === false }"
        @click.stop="openPowerInspector(sIdx)"
      >
        <button
          type="button"
          class="sub-dot-btn"
          :class="{ online: sub.active !== false && pow.active !== false, offline: sub.active === false || pow.active === false }"
          :disabled="pow.active === false"
          :aria-label="'Toggle system ' + (sub.name || 'System')"
          @click.stop="handleToggleSubPower(sub)"
        >
          <span class="sub-dot"></span>
        </button>
        <span class="sub-row-name">{{ sub.name || `System ${sIdx + 1}` }}</span>
        <span class="sub-row-eff tabular-nums">
          {{ getSubPowerActiveEffect(sub).baseEffect }} {{ getSubPowerActiveEffect(sub).ranks || 1 }}
        </span>
        <span v-if="calculateDC(getSubPowerActiveEffect(sub))" class="sub-row-dc tabular-nums">
          {{ calculateDC(getSubPowerActiveEffect(sub)) }}
        </span>
      </div>
      <div v-if="!(pow.devicePowers || []).length" class="pow-footer-row">
        <span class="cnt-plain">No systems installed</span>
        <span class="inspect-cue">Details <i class="ri-arrow-right-s-line" aria-hidden="true"></i></span>
      </div>
    </div>

    <!-- Row 3C: Compound Compact Components List -->
    <div v-else class="pow-sub-list">
      <div
        v-for="(sub, sIdx) in (pow.compoundEffects || [])"
        :key="sub.id || sIdx"
        class="pow-sub-row"
        @click.stop="openPowerInspector(sIdx)"
      >
        <i
          :class="isCompoundSubPrimary(pow, sub, sIdx) ? 'ri-star-fill sub-primary-star' : 'ri-flashlight-line sub-type-icon'"
          aria-hidden="true"
        ></i>
        <span class="sub-row-name">{{ sub.name || `Component #${sIdx + 1}` }}</span>
        <span class="sub-row-eff tabular-nums">
          {{ getSubPowerActiveEffect(sub).baseEffect }} {{ getSubPowerActiveEffect(sub).ranks || 1 }}
        </span>
        <span v-if="calculateDC(getSubPowerActiveEffect(sub))" class="sub-row-dc tabular-nums">
          {{ calculateDC(getSubPowerActiveEffect(sub)) }}
        </span>
      </div>
      <div v-if="pow.sharedModifiers?.length > 0" class="pow-footer-row">
        <span class="cnt-linked">Shared: {{ pow.sharedModifiers.length }} {{ pow.sharedModifiers.length === 1 ? 'Modifier' : 'Modifiers' }}</span>
        <span class="inspect-cue">Details <i class="ri-arrow-right-s-line" aria-hidden="true"></i></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useHeroStore } from '../../../stores/heroStore.js';
import { useUiStore } from '../../../stores/uiStore.js';
import { usePowerBuilderStore } from '../../../stores/powerBuilderStore.js';
import {
  getPowerCost,
  getActiveEffect,
  getActiveLinkedEffects,
  getSubPowerActiveEffect,
  getEffectConfigDetails,
  calculateDC,
  formatRange,
  getPowerDescriptorsText,
  broadcastPower
} from './powersDeckHelper.js';

const props = defineProps({
  pow: { type: Object, required: true },
  idx: { type: Number, required: true },
  isSelected: { type: Boolean, default: false }
});

const heroStore = useHeroStore();
const uiStore = useUiStore();
const builderStore = usePowerBuilderStore();

const isArrayPower = computed(() => {
  return props.pow.type === 'array' || (Array.isArray(props.pow.alternateEffects) && props.pow.alternateEffects.length > 0);
});

const activeEff = computed(() => getActiveEffect(props.pow));
const activeLinked = computed(() => getActiveLinkedEffects(props.pow));
const activeDC = computed(() => calculateDC(activeEff.value));
const quickConfigText = computed(() => getEffectConfigDetails(activeEff.value)?.quickText || '');

const extrasCount = computed(() => (Array.isArray(activeEff.value?.extras) ? activeEff.value.extras.length : 0));
const flawsCount = computed(() => (Array.isArray(activeEff.value?.flaws) ? activeEff.value.flaws.length : 0));
const linkedCount = computed(() => (Array.isArray(activeLinked.value) ? activeLinked.value.length : 0));

const subMetaSegments = computed(() => {
  const segs = [];
  const p = props.pow;

  if (p.type === 'device') {
    segs.push({ text: 'DEVICE', tone: 'tone-device' });
    segs.push({ text: `Toughness ${p.deviceConfig?.toughness || 10}` });
    if (p.deviceConfig?.type && p.deviceConfig.type !== 'none') {
      const remText = p.deviceConfig.type === 'easily_removable' ? 'Easily Removable' : 'Removable';
      segs.push({ text: p.deviceConfig?.indestructible ? `${remText}, Indestructible` : remText });
    }
  } else if (p.type === 'compound') {
    segs.push({ text: `COMPOUND (${p.compoundEffects?.length || 0})`, tone: 'tone-compound' });
  } else if (isArrayPower.value) {
    segs.push({ text: `ARRAY (${(p.alternateEffects?.length || 0) + 1} MODES)`, tone: 'tone-array' });
    if (p.dynamic) segs.push({ text: 'Dynamic', tone: 'tone-amber' });
  }

  const desc = getPowerDescriptorsText(p);
  if (desc) {
    segs.push({ text: desc });
  }

  if (p.activation && p.activation !== 'none') {
    segs.push({
      text: `Activation: ${p.activation === 'move' ? 'Move (-1 PP)' : 'Standard (-2 PP)'}`,
      tone: 'tone-warn'
    });
  }

  return segs;
});

function powTypeLabel(p) {
  if (p.type === 'device') return 'Device';
  if (p.type === 'compound') return 'Compound';
  if (isArrayPower.value) return 'Array';
  return 'Standard';
}

function openPowerInspector(subIdx = null) {
  const cost = getPowerCost(props.pow);
  uiStore.openInspector(
    'power',
    {
      powerId: props.pow.id ?? null,
      idx: props.idx,
      subIdx
    },
    props.pow.name || 'Unnamed Power',
    `${powTypeLabel(props.pow)} • ${cost} PP`
  );
}

function handleTogglePower(pow) {
  pow.active = pow.active === false;
  heroStore.saveToStorage();
}

function handleToggleSubPower(sub) {
  sub.active = sub.active === false;
  heroStore.saveToStorage();
}

function handleEditPower(idx, pow) {
  if (typeof builderStore.openPowerForEdit === 'function') {
    builderStore.openPowerForEdit(idx, pow);
  } else if (typeof builderStore.openEditPower === 'function') {
    builderStore.openEditPower(idx, pow);
  }
}

function isCompoundSubPrimary(pow, sub, sIdx) {
  if (sub?.isPrimaryAction) return true;
  if (!pow?.compoundEffects?.some(c => c.isPrimaryAction) && sIdx === 0) return true;
  return false;
}
</script>

<style scoped src="./powerCard.css"></style>
