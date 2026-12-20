<template>
  <Teleport to="body">
    <div v-if="uiStore.modals.roll20" class="r20-modal-overlay" @click.self="uiStore.closeModal('roll20')">
      <div id="roll20-bridge" class="r20-modal-container">
        <!-- TOP ACTION BAR -->
        <div class="r20-modal-bar">
          <div class="r20-bar-left">
            <div class="r20-modal-title">
              <i class="ri-printer-fill" style="margin-right: 0.35rem;"></i>
              Roll20 Character Sheet &amp; Macros
            </div>
            <div class="r20-tab-pills">
              <button
                class="r20-tab-pill"
                :class="{ active: currentTab === 'preview' }"
                @click="currentTab = 'preview'"
              >
                <i class="ri-newspaper-line"></i> Sheet Preview
              </button>
              <button
                class="r20-tab-pill"
                :class="{ active: currentTab === 'macros' }"
                @click="currentTab = 'macros'"
              >
                <i class="ri-terminal-box-line"></i> Roll20 Macros
              </button>
            </div>
          </div>

          <div class="r20-bar-actions">
            <button v-if="currentTab === 'preview'" class="btn btn-primary btn-sm" @click="handlePrint">
              <i class="ri-printer-line"></i> Print / Save PDF
            </button>
            <button class="btn btn-secondary btn-sm" @click="uiStore.closeModal('roll20')">
              <i class="ri-close-line"></i> Close
            </button>
          </div>
        </div>

      <!-- TAB 1: SHEET PREVIEW -->
      <div v-if="currentTab === 'preview'" class="r20-preview-scroll">
        <!-- ================= PAGE 1: CORE COMBAT SHEET ================= -->
        <div class="roll20-sheet r20-page-1 print-target">
          <!-- HEADER BANNER -->
          <header class="r20-header">
            <div class="r20-price-stamp">
              <span class="price-num">12¢</span>
              <span class="price-label">PL {{ heroStore.character.powerLevel || 10 }}</span>
            </div>

            <div class="r20-title-block">
              <div style="font-family: var(--r20-font-header); font-size: 1.65rem; color: #ffcd29; text-shadow: 2px 2px 0 #2a2522; letter-spacing: 2px;">
                MUTANTS &amp; MASTERMINDS
              </div>
              <div class="r20-real-name-bar">Real Identity: {{ heroStore.character.identity || 'Classified' }}</div>
              <h1 class="r20-hero-name">{{ (heroStore.character.name || 'Hero Name').toUpperCase() }}</h1>
              <div class="r20-pp-equation">
                Ability <span class="highlight">{{ heroStore.abilitiesCost }}</span> + 
                Defense <span class="highlight">{{ heroStore.defensesCost }}</span> + 
                Skill <span class="highlight">{{ heroStore.skillsCost }}</span> + 
                Advantage <span class="highlight">{{ heroStore.advantagesCost }}</span> + 
                Powers <span class="highlight">{{ heroStore.powersCost }}</span> = 
                Total <span class="highlight">{{ heroStore.totalSpentPP }} / {{ heroStore.totalBudgetPP }} PP</span>
              </div>
            </div>

            <div class="r20-header-right">
              <div class="r20-hero-points-badge">
                <span>HERO POINTS</span>
                <span class="r20-hero-points-val">{{ heroStore.character.heroPoints || 1 }}</span>
              </div>
              <div class="r20-complications-box">
                <div class="r20-complications-header">COMPLICATIONS</div>
                <div class="r20-complications-content">
                  <div v-if="heroStore.character.complications?.length">
                    <div v-for="c in heroStore.character.complications" :key="c.id" style="line-height: 1.25; margin-bottom: 2px;">
                      <strong>{{ c.name }}</strong>
                    </div>
                  </div>
                  <div v-else style="font-style: italic; font-size: 0.75rem;">
                    Motivation: Justice / Responsibility.<br>Personal relationships, secret identity.
                  </div>
                </div>
              </div>
            </div>
          </header>

          <!-- CONDITIONS & MOVEMENT ROW -->
          <div class="r20-cond-move-row">
            <!-- Conditions Panel -->
            <div class="r20-panel">
              <div class="r20-panel-title conditions-title">
                <span>CONDITIONS</span>
                <small style="font-size: 0.75rem; color: #ffcd29;">Damage &amp; Penalties</small>
              </div>
              <div class="r20-conditions-body">
                <div class="r20-damage-track">
                  <span>DAMAGE PENALTIES:</span>
                  <label><input type="checkbox" :checked="(heroStore.character.injuries || 0) >= 1"> -1</label>
                  <label><input type="checkbox" :checked="(heroStore.character.injuries || 0) >= 2"> -2</label>
                  <label><input type="checkbox" :checked="(heroStore.character.injuries || 0) >= 3"> -3</label>
                  <label><input type="checkbox" :checked="(heroStore.character.injuries || 0) >= 4"> -4</label>
                  <label><input type="checkbox" :checked="(heroStore.character.injuries || 0) >= 5"> -5</label>
                  <span style="margin-left: 10px; color: var(--r20-red);">• STAGGERED: <input type="checkbox" :checked="heroStore.character.activeConditions?.includes('Staggered')"></span>
                  <span style="color: var(--r20-red);">• INCAPACITATED: <input type="checkbox" :checked="heroStore.character.activeConditions?.includes('Incapacitated')"></span>
                </div>
                <div class="r20-condition-chips-grid">
                  <label v-for="cond in basicConditions" :key="cond" class="r20-cond-chip">
                    <input type="checkbox" :checked="heroStore.character.activeConditions?.includes(cond)">
                    <span>{{ cond }}</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Movement Panel -->
            <div v-if="uiStore.exportOptions.showMovement" class="r20-panel">
              <div class="r20-panel-title movement-title">
                <span>MOVEMENT</span>
              </div>
              <div class="r20-movement-body">
                <div v-for="(m, mIdx) in movementData" :key="m.name + mIdx" class="r20-move-item">
                  <strong>{{ m.name }}</strong>
                  <span>{{ m.speed }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- DEFENSES & ATTACKS ROW -->
          <div
            v-if="uiStore.exportOptions.showDefenses || uiStore.exportOptions.showOffense"
            class="r20-defense-attack-row"
          >
            <!-- Defenses Panel -->
            <div v-if="uiStore.exportOptions.showDefenses" class="r20-panel">
              <div class="r20-panel-title defenses-title">
                <span>DEFENSES</span>
              </div>
              <table class="r20-defense-table">
                <thead>
                  <tr>
                    <th style="text-align: left;">Defense</th>
                    <th>Total</th>
                    <th>Base</th>
                    <th>Bought</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="d in defenseList" :key="d.code">
                    <td class="r20-def-name-cell">
                      {{ d.name }} <span class="r20-def-sub">({{ d.abl }})</span>
                    </td>
                    <td>
                      <span class="r20-def-total-badge">
                        {{ heroStore.getDefenseTotal(d.code) !== null ? heroStore.getDefenseTotal(d.code) : '-' }}
                      </span>
                    </td>
                    <td>
                      <span class="r20-def-pill">
                        {{ heroStore.getDefenseBase(d.code) !== null ? heroStore.getDefenseBase(d.code) : '-' }}
                      </span>
                    </td>
                    <td>
                      <span class="r20-def-pill">
                        {{ d.code === 'TOUGHNESS'
                          ? '+' + ((Number(heroStore.getDefenseTotal('TOUGHNESS')) || 0) - (Number(heroStore.getDefenseBase('TOUGHNESS')) || 0))
                          : (heroStore.character.defensesBought?.[d.code] || 0) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="r20-hits-box">
                <span>ACTIVE DAMAGE PENALTIES</span>
                <span class="r20-hits-val">{{ heroStore.character.injuries || 0 }}</span>
              </div>
            </div>

            <!-- Attacks & Initiative Panel -->
            <div v-if="uiStore.exportOptions.showOffense" class="r20-panel">
              <div class="r20-panel-title attacks-title">
                <span>ATTACKS &amp; INITIATIVE</span>
                <div class="r20-init-badge">
                  <span>INITIATIVE:</span>
                  <span class="r20-init-val">{{ formatMod(heroStore.initiativeTotal) }}</span>
                </div>
              </div>
              <table class="r20-attack-table">
                <thead>
                  <tr>
                    <th style="text-align: left;">Attack Name</th>
                    <th>Bonus</th>
                    <th>Rnk</th>
                    <th>Descriptor</th>
                    <th>DC</th>
                    <th>Crit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="atk in heroStore.targetedAttacks" :key="atk.id">
                    <td class="r20-attack-name-cell">{{ atk.name }}</td>
                    <td>
                      <span class="r20-attack-bonus-badge">
                        {{ (atk.isArea || atk.isPerception || atk.rollBonus === 'Auto') ? 'Auto' : (Number(atk.rollBonus) >= 0 ? '+' + atk.rollBonus : atk.rollBonus) }}
                      </span>
                    </td>
                    <td>{{ atk.effectRank ?? atk.rank ?? 0 }}</td>
                    <td>{{ atk.descriptor || atk.effectName || 'Damage' }}</td>
                    <td><span class="r20-dc-badge">{{ atk.dc || 15 }}</span></td>
                    <td>{{ atk.crit || 20 }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 8 ABILITIES ROW -->
          <div v-if="uiStore.exportOptions.showAbilities" class="r20-abilities-row">
            <div v-for="abl in abilityList" :key="abl.code" class="r20-ability-capsule">
              <div class="r20-abl-badge">
                {{ heroStore.effectiveAbilities[abl.code] === null ? '-' : (heroStore.effectiveAbilities[abl.code] ?? 0) }}
              </div>
              <div class="r20-abl-name">{{ abl.name }}</div>
              <div class="r20-abl-pill">
                MOD: {{ heroStore.effectiveAbilities[abl.code] === null ? '-' : formatMod(heroStore.effectiveAbilities[abl.code] ?? 0) }}
              </div>
            </div>
          </div>

          <!-- 3-COLUMN LOWER SECTION -->
          <div
            v-if="uiStore.exportOptions.showAdvantages || uiStore.exportOptions.showPowers || uiStore.exportOptions.showSkills"
            class="r20-three-col-row"
          >
            <!-- COLUMN 1: ADVANTAGES -->
            <div v-if="uiStore.exportOptions.showAdvantages" class="r20-panel">
              <div class="r20-panel-title advantages-title">
                <span>ADVANTAGES</span>
                <small style="font-size: 0.75rem; color: #ffcd29;">{{ displayAdvantages.length }} Total</small>
              </div>
              <div class="r20-adv-list">
                <div v-if="!displayAdvantages.length" style="color: #777; padding: 6px; font-style: italic;">
                  No advantages purchased.
                </div>
                <div v-for="adv in displayAdvantages" :key="adv.id || adv.name" class="r20-adv-item">
                  <span class="r20-adv-name">{{ adv.name }}{{ adv.specification ? ` (${adv.specification})` : '' }}</span>
                  <span class="r20-adv-rank">{{ adv.ranks || 1 }}</span>
                </div>
              </div>
            </div>

            <!-- COLUMN 2: POWERS -->
            <div v-if="uiStore.exportOptions.showPowers" class="r20-panel">
              <div class="r20-panel-title attacks-title">
                <span>POWERS</span>
                <small style="font-size: 0.75rem; color: #ffcd29;">{{ heroStore.character.powers?.length || 0 }} Powers</small>
              </div>
              <div class="r20-powers-list">
                <div v-if="!heroStore.character.powers?.length" style="color: #777; padding: 6px; font-style: italic;">
                  No powers defined.
                </div>
                <div v-for="p in heroStore.character.powers" :key="p.id" class="r20-power-card">
                  <div class="r20-power-header">
                    <span class="r20-power-name">{{ p.name || p.baseEffect }}</span>
                    <span class="r20-power-cost">{{ getPowerBlock(p).totalCost }} PP</span>
                  </div>
                  <div class="r20-power-body" style="font-size: 0.74rem; line-height: 1.35;">
                    <div v-if="getPowerBlock(p).mainLine"><strong>{{ getPowerBlock(p).mainLine }}</strong></div>
                    <div v-if="uiStore.exportOptions.powerMechanics && getPowerBlock(p).mechanicsLine" style="color: #444;">
                      {{ getPowerBlock(p).mechanicsLine }}
                    </div>
                    <div v-if="getPowerBlock(p).modifiersLine" style="color: #555;">
                      {{ getPowerBlock(p).modifiersLine }}
                    </div>
                    <div v-for="(sub, sIdx) in getPowerBlock(p).subEntries" :key="sIdx" style="margin-top: 2px; padding-left: 6px;">
                      • <strong>{{ sub.label }}:</strong> {{ sub.details || sub.effectName }}
                      <span v-if="sub.costBadge"> ({{ sub.costBadge }})</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- COLUMN 3: SKILLS -->
            <div v-if="uiStore.exportOptions.showSkills" class="r20-panel">
              <div class="r20-panel-title skills-title">
                <span>SKILLS</span>
                <small style="font-size: 0.75rem; color: #ffcd29;">{{ displaySkills.length }} Shown</small>
              </div>
              <div class="r20-skills-list">
                <div v-for="sk in displaySkills" :key="sk.displayName + sk.abilityCode" class="r20-skill-item">
                  <span class="r20-skill-bonus">{{ sk.isAbsent ? '-' : formatMod(sk.totalBonus) }}</span>
                  <span class="r20-skill-name">{{ sk.displayName }}</span>
                  <span class="r20-skill-breakdown">Rnk {{ sk.ranks }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ================= PAGE 2: BIO & EQUIPMENT ================= -->
        <div class="roll20-sheet r20-page-2 print-target mt-4">
          <div class="r20-panel" style="margin-bottom: 15px;">
            <div class="r20-panel-title">
              <span>CHARACTER BACKGROUND &amp; BIOGRAPHY</span>
              <span style="font-size: 0.85rem; color: #ffcd29;">{{ heroStore.character.name || 'Hero' }}</span>
            </div>
            <div class="r20-bio-grid">
              <div class="r20-bio-item"><strong>Hero Name:</strong> {{ heroStore.character.name || 'Hero' }}</div>
              <div class="r20-bio-item"><strong>Real Identity:</strong> {{ heroStore.character.identity || 'Secret Alter Ego' }}</div>
              <div class="r20-bio-item"><strong>Status:</strong> {{ heroStore.character.isSecretIdentity ? 'Secret Identity' : 'Public ID' }}</div>
              <div class="r20-bio-item"><strong>Player:</strong> {{ heroStore.character.player || '-' }}</div>
              <div class="r20-bio-item"><strong>Power Level:</strong> {{ heroStore.character.powerLevel || 10 }}</div>
              <div class="r20-bio-item"><strong>Base of Operations:</strong> {{ heroStore.character.baseOfOperations || 'Freedom City' }}</div>
            </div>
            <div v-if="uiStore.exportOptions.showNotes && heroStore.character.notes?.trim()" style="padding: 8px 14px 12px; font-size: 0.84rem; line-height: 1.45; border-top: 1px dotted #ccc; white-space: pre-wrap;">
              <strong>Notes &amp; Tactics:</strong> {{ heroStore.character.notes.trim() }}
            </div>
          </div>

          <div class="r20-equip-grid">
            <div v-if="uiStore.exportOptions.showComplications" class="r20-panel">
              <div class="r20-panel-title complications-title">
                <span>MOTIVATIONS &amp; COMPLICATIONS</span>
              </div>
              <div style="padding: 12px 14px; font-size: 0.85rem; line-height: 1.45;">
                <div v-if="heroStore.character.complications?.length">
                  <p v-for="c in heroStore.character.complications" :key="c.id" style="margin-bottom: 0.5rem;">
                    <strong>{{ c.name }} ({{ c.type || 'Motivation' }}):</strong>
                    <span> {{ c.desc || 'No details provided.' }}</span>
                  </p>
                </div>
                <div v-else style="color: #666; font-style: italic;">
                  No complications defined. Add complications to earn Hero Points during gameplay.
                </div>
              </div>
            </div>

            <div v-if="uiStore.exportOptions.showEquipment" class="r20-panel" style="margin-top: 12px;">
              <div class="r20-panel-title movement-title">
                <span>GEAR, EQUIPMENT &amp; VEHICLES</span>
                <small style="font-size: 0.75rem; color: #ffcd29;">{{ formattedEquipment.length }} Items</small>
              </div>
              <div style="padding: 10px 14px; font-size: 0.82rem; line-height: 1.4;">
                <div v-if="formattedEquipment.length">
                  <div v-for="item in formattedEquipment" :key="item.id || item.name" style="margin-bottom: 6px;">
                    <strong>{{ item.name }}</strong> ({{ item.subtypeLabel }}, {{ item.cost }} EP) [{{ item.statusLabel }}]
                    <div v-if="item.tacticalSummary" style="color: #334155;">Stats: {{ item.tacticalSummary }}</div>
                    <div v-if="item.desc" style="color: #475569;">{{ item.desc }}</div>
                    <div v-for="alt in item.arrayModes" :key="alt.id || alt.name" style="padding-left: 8px; color: #334155;">
                      • Alt: <strong>{{ alt.name }}</strong> ({{ alt.cost }} EP)<template v-if="alt.tacticalSummary"> • {{ alt.tacticalSummary }}</template>
                    </div>
                  </div>
                </div>
                <div v-else style="color: #666; font-style: italic;">
                  No equipment, vehicles, or headquarters registered.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: ROLL20 MACROS -->
      <div v-else-if="currentTab === 'macros'" class="r20-tab-scroll">
        <div class="macro-header-bar mb-3">
          <div>
            <div style="font-weight: 800; color: #fff; font-size: 1.05rem;">
              Ready-to-Use Roll20 Macro Commands
            </div>
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.2rem;">
              Compatible with Roll20 Default Template and Quick Chat /roll format
            </div>
          </div>
          <button class="btn btn-primary btn-sm" @click="copyAllMacros">
            <i class="ri-file-copy-2-line"></i> Copy All Macros
          </button>
        </div>

        <div class="macro-category-row mb-3">
          <button
            v-for="cat in ['All', 'Attacks', 'Defenses', 'Skills', 'Abilities', 'Powers', 'Initiative']"
            :key="cat"
            class="cat-filter-btn"
            :class="{ active: macroFilter === cat }"
            @click="macroFilter = cat"
          >
            {{ cat }}
          </button>
        </div>

        <div class="macros-grid">
          <div v-for="m in filteredMacros" :key="m.title" class="macro-card">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="macro-title">{{ m.title }}</span>
              <span class="badge" style="background: rgba(59, 130, 246, 0.2); color: #93c5fd; font-size: 0.68rem;">{{ m.category }}</span>
            </div>
            <div class="macro-code-box mt-2">
              <code>{{ m.command }}</code>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
              <span style="font-size: 0.72rem; color: var(--text-muted);">Format: &amp;{template:default}</span>
              <button class="btn btn-secondary btn-xs" @click="copySingleMacro(m.command)">
                <i class="ri-file-copy-line"></i> Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useClipboard } from '@vueuse/core';
import '../../styles/roll20-print.css';
import { useHeroStore } from '../../stores/heroStore.js';
import { useUiStore } from '../../stores/uiStore.js';
import { formatPowerStatblock } from '../../rules/powerFormatter.js';
import { generateRoll20Macros } from '../../utils/exporters.js';
import { getAllCharacterSkills, getMovementModes, formatEquipmentItem, formatMod } from '../../utils/exporters/helpers.js';

const { copy } = useClipboard();

const heroStore = useHeroStore();
const uiStore = useUiStore();

const currentTab = ref('preview');
const macroFilter = ref('All');

const basicConditions = [
  'Dazed', 'Defenseless', 'Disabled', 'Fatigued',
  'Hindered', 'Immobile', 'Impaired', 'Stunned',
  'Transformed', 'Unaware', 'Vulnerable', 'Weakened'
];

const abilityList = [
  { code: 'STR', name: 'STRENGTH' },
  { code: 'STA', name: 'STAMINA' },
  { code: 'AGL', name: 'AGILITY' },
  { code: 'DEX', name: 'DEXTERITY' },
  { code: 'FGT', name: 'FIGHTING' },
  { code: 'INT', name: 'INTELLECT' },
  { code: 'AWE', name: 'AWARENESS' },
  { code: 'PRE', name: 'PRESENCE' }
];

const defenseList = [
  { code: 'DODGE', name: 'Dodge', abl: 'AGL' },
  { code: 'PARRY', name: 'Parry', abl: 'FGT' },
  { code: 'FORTITUDE', name: 'Fortitude', abl: 'STA' },
  { code: 'TOUGHNESS', name: 'Toughness', abl: 'STA' },
  { code: 'WILL', name: 'Will', abl: 'AWE' }
];

const movementData = computed(() => {
  return getMovementModes(heroStore.character);
});

const displayAdvantages = computed(() => {
  if (heroStore.effectiveAdvantages?.length) return heroStore.effectiveAdvantages;
  return heroStore.character.advantages || [];
});

const displaySkills = computed(() => {
  let list = getAllCharacterSkills(heroStore.character, heroStore);
  if (uiStore.exportOptions.skillsMode === 'trained') {
    list = list.filter(sk => (Number(sk.ranks) || 0) > 0 || (Number(sk.enhBonus) || 0) > 0);
  }
  return list;
});

const formattedEquipment = computed(() => {
  return (heroStore.character.resources || []).map(r => formatEquipmentItem(r, heroStore)).filter(Boolean);
});

function getPowerBlock(power) {
  return formatPowerStatblock(power, { powerMechanics: uiStore.exportOptions.powerMechanics });
}

const macrosList = computed(() => {
  return generateRoll20Macros(heroStore.character, heroStore);
});

const filteredMacros = computed(() => {
  if (macroFilter.value === 'All') return macrosList.value;
  return macrosList.value.filter(m => m.category === macroFilter.value);
});

function handlePrint() {
  if (typeof document !== 'undefined') {
    document.body.classList.remove('printing-deluxe');
    document.body.classList.add('printing-roll20');
  }
  window.print();
}

function handleBeforePrint() {
  if (uiStore.modals.roll20 && currentTab.value === 'preview' && typeof document !== 'undefined') {
    document.body.classList.remove('printing-deluxe');
    document.body.classList.add('printing-roll20');
  }
}

function handleAfterPrint() {
  if (typeof document !== 'undefined') {
    document.body.classList.remove('printing-roll20');
  }
}

function handleKeyDown(e) {
  if (e.key === 'Escape' && uiStore.modals.roll20 && !uiStore.modals.exportStructure) {
    uiStore.closeModal('roll20');
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('beforeprint', handleBeforePrint);
  window.addEventListener('afterprint', handleAfterPrint);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('beforeprint', handleBeforePrint);
  window.removeEventListener('afterprint', handleAfterPrint);
  handleAfterPrint();
});

async function copySingleMacro(cmd) {
  await copy(cmd);
  uiStore.showToast('Macro copied to clipboard!', 'success');
}

async function copyAllMacros() {
  const text = macrosList.value.map(m => `# --- ${m.title} ---\n${m.command}\n`).join('\n');
  await copy(text);
  uiStore.showToast('All macros copied to clipboard!', 'success');
}
</script>

<style scoped>
.r20-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 15, 0.88);
  backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem;
  overflow-y: auto;
}

.r20-modal-container {
  width: 100%;
  max-width: 1120px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.r20-modal-bar {
  position: sticky;
  top: 0;
  width: 100%;
  background: #1e1b19;
  border: 2px solid var(--r20-yellow);
  border-radius: 8px;
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  z-index: 100;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
}

.r20-bar-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.r20-bar-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.r20-modal-title {
  font-family: var(--r20-font-header);
  font-size: 1.4rem;
  letter-spacing: 1px;
  color: var(--r20-yellow);
  display: flex;
  align-items: center;
}

.r20-tab-pills {
  display: flex;
  gap: 0.4rem;
}

.r20-tab-pill {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(240, 189, 23, 0.3);
  color: #fff;
  border-radius: 4px;
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  transition: all 0.2s;
}

.r20-tab-pill.active {
  background: var(--r20-yellow);
  color: #2a2522;
  border-color: var(--r20-yellow);
}

.r20-template-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(0, 0, 0, 0.45);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.template-label {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.r20-template-btn {
  background: transparent;
  border: 1px solid transparent;
  color: #cbd5e1;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;
}

.r20-template-btn:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.r20-template-btn.active {
  background: #0284c7;
  color: #fff;
  border-color: #38bdf8;
  box-shadow: var(--shadow-sm);
}

.r20-preview-scroll {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 2rem;
}

.r20-tab-scroll {
  width: 100%;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
}

.macro-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-subtle);
}

.macro-category-row {
  display: flex;
  gap: 0.4rem;
}

.cat-filter-btn {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  border-radius: var(--radius-xs);
  padding: 0.3rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}

.cat-filter-btn.active {
  background: rgba(59, 130, 246, 0.2);
  border-color: var(--accent-primary);
  color: #93c5fd;
}

.macros-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  gap: 0.85rem;
}

.macro-card {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 0.85rem;
}

.macro-title {
  font-weight: 700;
  color: #fff;
  font-size: 0.85rem;
}

.macro-code-box {
  background: #0f172a;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xs);
  padding: 0.6rem;
  font-family: 'Geist Mono', monospace;
  font-size: 0.75rem;
  color: #60a5fa;
  word-break: break-all;
  line-height: 1.4;
}

.text-format-switch {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.text-export-textarea {
  width: 100%;
  height: 500px;
  background: #0f172a;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 1rem;
  color: #e2e8f0;
  font-family: 'Geist Mono', monospace;
  font-size: 0.82rem;
  line-height: 1.5;
  resize: vertical;
}

.text-export-textarea:focus {
  outline: none;
  border-color: var(--accent-primary);
}

.text-export-textarea:focus-visible {
  outline: 2px solid var(--accent-secondary);
  outline-offset: 2px;
}

@media (max-width: 840px) {
  .r20-modal-overlay {
    padding: 0.5rem;
  }
  .r20-modal-bar {
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0.65rem 0.85rem;
  }
  .r20-bar-left {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .r20-modal-title {
    font-size: 1.05rem;
  }
  .r20-preview-scroll {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    align-items: flex-start;
  }
  .r20-tab-scroll {
    padding: 0.85rem;
  }
  .macro-category-row {
    flex-wrap: wrap;
  }
}
</style>
