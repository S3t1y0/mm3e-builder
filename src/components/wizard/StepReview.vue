<template>
  <div class="step-review-container">
    <div class="step-banner">
      <div class="step-banner-icon"><i class="ri-checkbox-circle-line"></i></div>
      <div>
        <h3 class="step-title">Character Review & Audit</h3>
        <p class="step-subtitle">Check Power Level caps, point totals (PP), and equipment capacity (EP) before opening the character sheet.</p>
      </div>
    </div>

    <!-- AUDIT SUMMARY CARDS -->
    <div class="audit-grid mb-4">
      <!-- 1. POINT BUDGET STATUS -->
      <div class="card audit-card" :class="heroStore.remainingPP < 0 ? 'card-danger' : 'card-success'">
        <div class="audit-icon">
          <i :class="heroStore.remainingPP < 0 ? 'ri-error-warning-line' : 'ri-check-double-line'"></i>
        </div>
        <div>
          <div class="audit-label">PP Budget Balance</div>
          <div class="audit-val tabular-nums">
            {{ heroStore.totalSpentPP }} / {{ heroStore.totalBudgetPP }} PP
            <span v-if="heroStore.remainingPP >= 0" style="color: #10b981; font-size: 0.85rem;">({{ heroStore.remainingPP }} PP Remaining)</span>
            <span v-else style="color: #ef4444; font-size: 0.85rem;">({{ Math.abs(heroStore.remainingPP) }} PP OVER BUDGET)</span>
          </div>
        </div>
      </div>

      <!-- 2. PL DEFENSE CAPS -->
      <div class="card audit-card" :class="isDefenseCapsValid ? 'card-success' : 'card-danger'">
        <div class="audit-icon">
          <i :class="isDefenseCapsValid ? 'ri-shield-check-line' : 'ri-shield-flash-line'"></i>
        </div>
        <div>
          <div class="audit-label">Defense Caps (PL {{ heroStore.character.powerLevel }})</div>
          <div class="audit-val">
            {{ isDefenseCapsValid ? 'All Defenses Within Limits' : 'One or More Caps Exceeded' }}
          </div>
        </div>
      </div>

      <!-- 3. MOTIVATIONS & COMPLICATIONS CHECK -->
      <div class="card audit-card" :class="heroStore.narrativeTraitsStatus.isValid ? 'card-success' : 'card-warning'">
        <div class="audit-icon">
          <i :class="heroStore.narrativeTraitsStatus.isValid ? 'ri-shield-check-line' : 'ri-compass-3-line'"></i>
        </div>
        <div>
          <div class="audit-label">Motivations & Complications</div>
          <div class="audit-val">
            <template v-if="heroStore.narrativeTraitsStatus.isValid">
              <span style="color: #10b981; font-weight: 700;">Complete</span>
              <span style="font-size: 0.8rem; color: var(--text-secondary); margin-left: 0.4rem;">
                ({{ heroStore.motivations.length }} Mot, {{ heroStore.generalComplications.length }} Comp)
              </span>
            </template>
            <template v-else>
              <span style="color: #f59e0b; font-weight: 700; font-size: 0.85rem;">
                {{ !heroStore.narrativeTraitsStatus.hasMotivation ? 'Needs 1 motivation' : 'Needs 1 complication' }}
              </span>
            </template>
          </div>
        </div>
      </div>

      <!-- 4. EQUIPMENT CAPACITY (EP) -->
      <div class="card audit-card" :class="heroStore.equipmentBudget.isOverBudget ? 'card-warning' : 'card-success'">
        <div class="audit-icon">
          <i :class="heroStore.equipmentBudget.isOverBudget ? 'ri-alert-line' : 'ri-tools-line'"></i>
        </div>
        <div>
          <div class="audit-label">Equipment Capacity (EP)</div>
          <div class="audit-val tabular-nums">
            {{ heroStore.equipmentBudget.totalEP }} / {{ heroStore.equipmentBudget.maxEP }} EP
            <span v-if="!heroStore.equipmentBudget.isOverBudget" style="color: #10b981; font-size: 0.85rem;">(Capacity OK)</span>
            <span v-else style="color: #f59e0b; font-size: 0.85rem;">(Deficit: {{ heroStore.equipmentBudget.totalEP - heroStore.equipmentBudget.maxEP }} EP)</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ITEMIZED POINT BREAKDOWN -->
    <div class="card mb-4 point-breakdown-card">
      <h4 class="section-title">Point Allocation Breakdown</h4>
      <div class="breakdown-grid">
        <div class="breakdown-item">
          <span class="breakdown-label">Abilities</span>
          <span class="breakdown-val tabular-nums">{{ heroStore.abilitiesCost }} PP</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Defenses Bought</span>
          <span class="breakdown-val tabular-nums">{{ heroStore.defensesCost }} PP</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Skills</span>
          <span class="breakdown-val tabular-nums">{{ heroStore.skillsCost }} PP</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Advantages</span>
          <span class="breakdown-val tabular-nums">{{ heroStore.advantagesCost }} PP</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Powers & Devices</span>
          <span class="breakdown-val tabular-nums">{{ heroStore.powersCost }} PP</span>
        </div>
        <div class="breakdown-item highlight">
          <span class="breakdown-label">TOTAL SPENT</span>
          <span class="breakdown-val tabular-nums">{{ heroStore.totalSpentPP }} PP</span>
        </div>
      </div>
    </div>

    <!-- ACTION CALLOUT -->
    <div class="card launch-ready-card" :class="{ 'has-warnings': buildAuditIssues.length > 0 }">
      <h4 class="launch-ready-title">
        <i :class="buildAuditIssues.length > 0 ? 'ri-alert-fill text-amber' : 'ri-checkbox-circle-fill text-emerald'"></i>
        {{ buildAuditIssues.length > 0 ? 'Review Warnings Before Play' : 'Hero Ready for Play' }}
      </h4>
      <p v-if="buildAuditIssues.length === 0" class="launch-ready-desc">
        All audit checks passed. Use Finish &amp; Open Sheet below to start tracking rolls, powers, and conditions.
      </p>
      <p v-else class="launch-ready-desc">
        Remaining items to review: {{ buildAuditIssues.join(', ') }}. You can still open the sheet anytime to continue editing.
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useHeroStore } from '../../stores/heroStore.js';
import { useUiStore } from '../../stores/uiStore.js';
import { isEmbedMode, sendWizardCompleted } from '../../services/embedBridge.js';

const heroStore = useHeroStore();
const uiStore = useUiStore();

const maxCap = computed(() => (heroStore.character.powerLevel || 10) * 2);

const isDefenseCapsValid = computed(() => {
  const cap = maxCap.value;
  const dt = heroStore.defenseTotals || {};
  const dodge = dt.DODGE;
  const parry = dt.PARRY;
  const fort = dt.FORTITUDE;
  const will = dt.WILL;
  const tough = dt.TOUGHNESS ?? 0;

  const dodgeOk = dodge === null || (dodge + tough <= cap);
  const parryOk = parry === null || (parry + tough <= cap);
  let willFortOk = true;
  if (fort !== null && will !== null) {
    willFortOk = (fort + will) <= cap;
  } else if (will !== null) {
    willFortOk = will <= (heroStore.character.powerLevel || 10);
  } else if (fort !== null) {
    willFortOk = fort <= (heroStore.character.powerLevel || 10);
  }

  return dodgeOk && parryOk && willFortOk;
});

const isComplicationsValid = computed(() => {
  return heroStore.narrativeTraitsStatus.isValid;
});

const buildAuditIssues = computed(() => {
  const issues = [];
  if (heroStore.remainingPP < 0) issues.push(`PP budget exceeded (${Math.abs(heroStore.remainingPP)} PP over)`);
  if (!isDefenseCapsValid.value) issues.push('Defense PL caps exceeded');
  if (heroStore.equipmentBudget.isOverBudget) {
    issues.push(`Equipment deficit (${heroStore.equipmentBudget.totalEP - heroStore.equipmentBudget.maxEP} EP)`);
  }
  if (!heroStore.narrativeTraitsStatus.isValid) {
    issues.push(!heroStore.narrativeTraitsStatus.hasMotivation ? 'missing motivation' : 'missing complication');
  }
  return issues;
});

function finishWizard() {
  if (isEmbedMode()) {
    sendWizardCompleted(heroStore.character, {
      faction: heroStore.character.faction || 'villains',
      role: heroStore.character.role || 'Boss'
    });
    uiStore.showToast(`${heroStore.character.name || 'Character'} sent to GM Screen!`, 'success');
  } else {
    uiStore.setActiveTab('sheet');
    uiStore.showToast(`Hero ${heroStore.character.name || 'Hero'} is ready!`, 'success');
  }
}
</script>

<style scoped>
.step-banner {
  background: rgba(16, 185, 129, 0.08);
  border-color: rgba(16, 185, 129, 0.25);
}

.step-banner-icon {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}

.section-title {
  font-size: 0.95rem;
  font-weight: 800;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.85rem;
}

.audit-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

@media (max-width: 640px) {
  .audit-grid {
    grid-template-columns: 1fr;
  }
}

.audit-card {
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  border-radius: var(--radius-md);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.card-success {
  border-color: rgba(16, 185, 129, 0.4);
  background: rgba(16, 185, 129, 0.05);
}

.card-danger {
  border-color: rgba(239, 68, 68, 0.4);
  background: rgba(239, 68, 68, 0.05);
}

.card-warning {
  border-color: rgba(245, 158, 11, 0.4);
  background: rgba(245, 158, 11, 0.05);
}

.audit-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  flex-shrink: 0;
}

.card-success .audit-icon {
  color: #34d399;
  background: rgba(16, 185, 129, 0.2);
}

.card-danger .audit-icon {
  color: #f87171;
  background: rgba(239, 68, 68, 0.2);
}

.card-warning .audit-icon {
  color: #fbbf24;
  background: rgba(245, 158, 11, 0.2);
}

.audit-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.audit-val {
  font-size: 0.95rem;
  font-weight: 800;
  color: #fff;
  margin-top: 0.15rem;
}

.breakdown-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.85rem;
}

@media (max-width: 768px) {
  .breakdown-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .breakdown-grid {
    grid-template-columns: 1fr;
  }
}

.breakdown-item {
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 0.85rem 1rem;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.breakdown-item:hover {
  border-color: rgba(255, 255, 255, 0.2);
}

.breakdown-item.highlight {
  border-color: rgba(0, 111, 184, 0.5);
  background: rgba(0, 111, 184, 0.12);
  box-shadow: var(--shadow-sm);
}

.breakdown-item.highlight:hover {
  border-color: var(--accent-secondary);
  background: rgba(0, 111, 184, 0.2);
  box-shadow: var(--shadow-md);
}

.breakdown-label {
  font-size: 0.72rem;
  color: var(--text-secondary);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.breakdown-val {
  font-size: 1.15rem;
  font-weight: 900;
  color: #fff;
  margin-top: 0.25rem;
}

.breakdown-item.highlight .breakdown-val {
  color: var(--accent-primary);
}

.point-breakdown-card {
  padding: 1.25rem;
}

.launch-ready-card {
  padding: 1.35rem 1.5rem;
  text-align: center;
  background: var(--bg-surface);
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.launch-ready-card.has-warnings {
  border-color: rgba(245, 158, 11, 0.4);
  background: rgba(245, 158, 11, 0.06);
}

.text-amber {
  color: #f59e0b;
}

.launch-ready-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: #fff;
  margin: 0 0 0.35rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.launch-ready-desc {
  font-size: 0.82rem;
  color: var(--text-secondary);
  max-width: 560px;
  margin: 0 auto;
  line-height: 1.5;
}

.btn-launch-sheet {
  padding: 0.75rem 2rem;
  font-weight: 800;
  box-shadow: var(--shadow-sm);
}
</style>
