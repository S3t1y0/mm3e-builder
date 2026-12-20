<template>
  <div class="app-container" :class="{ 'is-embed-mode': isEmbed }">
    <!-- Top Navigation Bar -->
    <header v-if="!isEmbed" class="top-menubar">
      <div class="menubar-left">
        <div class="app-logo">
          <div class="logo-icon-box">
            <i class="ri-shield-flash-line"></i>
          </div>
          <div class="logo-text-wrap">
            <span class="app-title">M&M 3e Builder</span>
          </div>
        </div>

        <nav class="nav-tabs">
          <a
            href="/"
            class="nav-tab-btn"
            :class="{ active: uiStore.activeTab === 'sheet' }"
            @click.prevent="uiStore.setActiveTab('sheet')"
          >
            <i class="ri-file-user-line"></i>
            <span>Character Sheet</span>
          </a>
          <a
            href="/wizard"
            class="nav-tab-btn"
            :class="{ active: uiStore.activeTab === 'wizard' }"
            @click.prevent="uiStore.setActiveTab('wizard')"
          >
            <i class="ri-compass-3-line"></i>
            <span>Character Wizard</span>
          </a>
          <a
            href="https://s3t1y0.github.io/mm3e-reference/"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-tab-btn"
          >
            <i class="ri-book-open-line"></i>
            <span>Rules Reference</span>
            <i class="ri-external-link-line nav-external-icon"></i>
          </a>
        </nav>
      </div>

      <!-- Active Hero Status Bar -->
      <div v-if="heroStore.character.name" class="menubar-center">
        <div class="header-hero-pill">
          <i class="ri-shield-user-line hero-pill-icon"></i>
          <span class="hero-pill-name">{{ heroStore.character.name }}</span>
          <span class="hero-pill-pl">PL {{ heroStore.character.powerLevel }}</span>
          <span class="hero-pill-pp" :class="{ 'pp-over': heroStore.remainingPP < 0 }">
            {{ heroStore.totalSpentPP }} / {{ heroStore.totalBudgetPP }} PP
          </span>
        </div>

        <!-- Local Storage Autosave Status Pill -->
        <button
          class="header-save-indicator"
          :class="{ 'is-saving': heroStore.isSaving }"
          @click="handleToolAction('storage')"
        >
          <i :class="heroStore.isSaving ? 'ri-loader-4-line spin' : 'ri-hard-drive-2-line'"></i>
          <span class="save-status-text">{{ heroStore.isSaving ? 'Saving...' : 'Saved' }}</span>
        </button>
      </div>

      <div class="menubar-right">
        <!-- Primary Action: Share -->
        <button class="nav-btn-share" @click="uiStore.openModal('share')">
          <i class="ri-share-forward-line"></i>
          <span>Share</span>
        </button>

        <!-- Secondary Actions: Tools Dropdown -->
        <div class="nav-dropdown-wrap" ref="toolsDropdownRef">
          <button
            class="nav-btn-tools"
            :class="{ active: isToolsOpen }"
            @click="isToolsOpen = !isToolsOpen"
          >
            <i class="ri-tools-line"></i>
            <span>Tools</span>
            <i class="ri-arrow-down-s-line chevron-icon" :class="{ rotated: isToolsOpen }"></i>
          </button>

          <!-- Dropdown Menu Card -->
          <div v-if="isToolsOpen" class="nav-dropdown-menu">
            <div class="dropdown-section-label">File & Storage</div>
            <button class="dropdown-item" @click="handleToolAction('storage')">
              <i class="ri-hard-drive-2-line icon-teal"></i>
              <div class="dropdown-item-text">
                <strong>Saved Heroes Vault</strong>
              </div>
            </button>

            <button class="dropdown-item" @click="handleToolAction('exportImport')">
              <i class="ri-folder-transfer-line icon-teal"></i>
              <div class="dropdown-item-text">
                <strong>Export / Import JSON</strong>
              </div> 
            </button>

            <button class="dropdown-item" @click="handleToolAction('printOfficial')">
              <i class="ri-printer-line icon-sapphire"></i>
              <div class="dropdown-item-text">
                <strong>Print Deluxe Sheet (PDF)</strong>
              </div>
            </button>

            <button class="dropdown-item" @click="handleToolAction('markdown')">
              <i class="ri-markdown-line icon-teal"></i>
              <div class="dropdown-item-text">
                <strong>Export Markdown &amp; Text</strong>
              </div>
            </button>

            <button class="dropdown-item" @click="handleToolAction('roll20')">
              <i class="ri-terminal-box-line icon-sapphire"></i>
              <div class="dropdown-item-text">
                <strong>Roll20 Sheet &amp; Macros</strong>
              </div>
            </button>

            <button class="dropdown-item" @click="handleToolAction('exportStructure')">
              <i class="ri-equalizer-line icon-teal"></i>
              <div class="dropdown-item-text">
                <strong>Export Structure &amp; Options</strong>
              </div>
            </button>

            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label">Roll20 VTT Extension</div>

            <a
              href="https://github.com/S3t1y0/mm3e-builder/releases/download/extension-v2.1.0/mm3e-extension-vue.rar"
              target="_blank"
              rel="noopener noreferrer"
              class="dropdown-item"
              @click="isToolsOpen = false"
            >
              <i class="ri-download-cloud-2-line icon-amber"></i>
              <div class="dropdown-item-text">
                <div style="display: flex; align-items: center; gap: 0.35rem;">
                  <strong>Download Extension</strong>
                  <i class="ri-external-link-line" style="font-size: 0.72rem; opacity: 0.65;"></i>
                </div>
                <span>Chrome bridge for live Roll20 rolls</span>
              </div>
            </a>


            <div class="dropdown-divider"></div>
            <div class="dropdown-section-label danger">Danger Zone</div>

            <button class="dropdown-item danger" @click="handleToolAction('reset')">
              <i class="ri-restart-line icon-red"></i>
              <div class="dropdown-item-text">
                <strong>Reset Sheet</strong>
                <span>Clear all hero stats and powers</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- MAIN BODY / ACTIVE WORKSPACE -->
    <main
      class="main-content"
      :class="{ 'is-embed-main': isEmbed }"
      :aria-hidden="builderStore.isOpen ? 'true' : undefined"
    >
      <!-- Runtime Error Boundary Fallback -->
      <div v-if="runtimeError" class="card mb-3 runtime-error-banner">
        <i class="ri-alert-line error-icon"></i>
        <h3 class="error-title">Sheet Recovery</h3>
        <p class="error-desc">{{ runtimeError.message || 'An unexpected rendering error occurred.' }}</p>
        <button class="btn btn-secondary btn-sm" @click="runtimeError = null">
          <i class="ri-refresh-line"></i> Dismiss & Retry
        </button>
      </div>
      <!-- Hero Command Hub Banner (For Wizard & Rules Reference views) -->
      <div v-if="!isEmbed && uiStore.activeTab !== 'sheet'" class="card mb-3 hero-command-hub">
        <div class="hub-inner-row">
          <div class="hub-identity-block">
            <div class="hub-avatar">
              <i class="ri-shield-user-line"></i>
            </div>
            <div>
              <h1 class="hub-name-row">
                <span>{{ uiStore.activeTab === 'wizard' ? 'Character Builder' : 'SRD Rules Reference' }}</span>
              </h1>
              <div class="hub-meta-desc">
                <template v-if="heroStore.character.concept?.archetype">{{ heroStore.character.concept.archetype }} &bull; </template>{{ heroStore.character.identity || 'Secret Identity' }} &bull; {{ heroStore.character.player || 'Player' }} &bull; {{ heroStore.character.concept?.origin || 'Origin Unspecified' }}
              </div>
            </div>
          </div>
          <div class="hub-actions">
            <button
              class="btn btn-secondary btn-sm"
              @click="uiStore.openModal('printOfficial')"
            >
              <i class="ri-printer-line"></i> Print Sheet
            </button>
          </div>
        </div>
      </div>

      <!-- TAB 1: CHARACTER SHEET -->
      <div v-if="uiStore.activeTab === 'sheet'">
        <TacticalCharacterSheet />
      </div>

      <!-- TAB 2: CHARACTER CREATION WIZARD -->
      <div v-else-if="uiStore.activeTab === 'wizard'">
        <CharacterWizard />
      </div>

      <!-- TAB 3: RULES REFERENCE -->
      <div v-else-if="uiStore.activeTab === 'rules'">
        <RulesReference />
      </div>

      <!-- VISIBLE APP OVERVIEW & FAQ (SEO + User Reference) -->
      <section v-if="!isEmbed && uiStore.activeTab === 'sheet'" class="app-seo-overview" aria-labelledby="builder-overview-heading">
        <div class="overview-intro">
          <h1
            id="builder-overview-heading"
            class="overview-heading"
          >
            Mutants &amp; Masterminds 3e Character Builder &amp; Sheet
          </h1>
          <p class="overview-desc">
            Free browser-based character creator, tactical sheet, and power editor for Mutants &amp; Masterminds 3rd Edition (D20 Hero System).
          </p>
        </div>

        <div class="overview-features-grid">
          <div class="overview-feature-item">
            <strong>Power Point &amp; PL Validation</strong>
            <span>Tracks spent PP against your Power Level budget and flags Dodge/Parry + Toughness, Fortitude + Will, and attack + effect caps.</span>
          </div>
          <a href="/wizard" class="overview-feature-item is-link" @click.prevent="uiStore.setActiveTab('wizard')">
            <strong>9-Step Character Wizard</strong>
            <span>Start from PL 10 archetypes (Battlesuit, Speedster, Mystic, Paragon, Martial Artist, and more) or build from scratch.</span>
          </a>
          <a href="/power-studio" class="overview-feature-item is-link" @click.prevent="builderStore.openNewPower('standard')">
            <strong>Power Studio</strong>
            <span>Configure extras, flaws, fractional costs, linked effects, alternate effect arrays, and removable devices.</span>
          </a>
          <a href="/roll20" class="overview-feature-item is-link" @click.prevent="uiStore.openModal('roll20')">
            <strong>PDF Print &amp; Roll20 Export</strong>
            <span>Print a two-page A4/Letter sheet, generate Roll20 macros, or export JSON, Markdown, BBCode, and plain text.</span>
          </a>
        </div>

        <div class="overview-faq-wrap">
          <details class="overview-faq-item">
            <summary>How does the Power Point and Power Level calculator work?</summary>
            <p>The builder tracks Power Points spent across abilities, defenses, skills, advantages, and powers against your Power Level budget (default PL 10 = 150 PP), while checking Dodge+Toughness, Parry+Toughness, Fortitude+Will, and attack+effect caps.</p>
          </details>
          <details class="overview-faq-item">
            <summary>Can I build alternate effect arrays, linked effects, and devices?</summary>
            <p>Yes. Power Studio supports standard powers, compound powers, removable and easily removable devices, linked effects, flat and per-rank extras and flaws, fractional costs, and regular or dynamic alternate effect arrays.</p>
          </details>
          <details class="overview-faq-item">
            <summary>What export and VTT options are included?</summary>
            <p>You can print a two-page A4/Letter PDF sheet, generate a Roll20 sheet and macro set, use the companion Chrome extension to send rolls to Roll20, or export JSON, Markdown, BBCode, and plain text statblocks.</p>
          </details>
          <details class="overview-faq-item">
            <summary>Where are my characters saved?</summary>
            <p>Characters save automatically in your browser local storage. You can also back up a JSON file or generate a shareable link to move sheets between devices.</p>
          </details>
        </div>

        <div class="overview-links-row">
          <a href="/wizard" @click.prevent="uiStore.setActiveTab('wizard')">Character Wizard</a>
          <a href="/power-studio" @click.prevent="builderStore.openNewPower('standard')">Power Studio</a>
          <a href="/roll20" @click.prevent="uiStore.openModal('roll20')">Roll20 Sheet &amp; Macros</a>
          <a href="https://s3t1y0.github.io/mm3e-reference/" target="_blank" rel="noopener noreferrer">M&amp;M 3e SRD Quick Reference</a>
        </div>
      </section>

      <!-- LEGAL DISCLAIMER FOOTER -->
      <footer class="app-disclaimer-footer">
        <div class="disclaimer-content">
          <p>
            <strong>Mutants &amp; Masterminds</strong> is a trademark of Green Ronin Publishing, LLC. This application is an unofficial, non-commercial fan-created utility and is not affiliated with, authorized, or endorsed by Green Ronin Publishing. Game mechanics are referenced under the Open Game License (OGL v1.0a).
          </p>
        </div>
      </footer>
    </main>

    <!-- DEDICATED FULL-WINDOW POWER STUDIO (NOT FLOATING MODAL) -->
    <PowerStudioWorkspace v-if="builderStore.isOpen" />

    <!-- MODALS -->
    <ExportImportModal v-if="uiStore.modals.exportImport" />
    <ShareModal v-if="uiStore.modals.share" />
    <GreenRoninPrintModal v-if="uiStore.modals.printOfficial" />
    <Roll20PrintModal v-if="uiStore.modals.roll20" />
    <MarkdownExportModal v-if="uiStore.modals.markdown" />
    <AdvantageLibraryModal v-if="uiStore.modals.advantage" />
    <ConditionPickerModal v-if="uiStore.modals.conditions" />
    <ExportStructureModal v-if="uiStore.modals.exportStructure" />

    <!-- FLOATING TACTICAL DICE ROLL HUD -->
    <DiceRollHud />

    <!-- SLIDING CONTEXTUAL DETAIL INSPECTOR DRAWER -->
    <SheetInspectorDrawer />

    <!-- TOAST NOTIFICATIONS CONTAINER -->
    <div class="app-toast-stack">
      <div
        v-for="toast in uiStore.toasts"
        :key="toast.id"
        class="toast-notification"
        style="background: #1e293b; border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.65rem 1rem; color: #fff; font-size: 0.82rem; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,0.5); display: flex; align-items: center; gap: 0.5rem;"
      >
        <i class="ri-checkbox-circle-fill" style="color: #34d399;"></i>
        <span>{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, onErrorCaptured, defineAsyncComponent } from 'vue';
import { useHeroStore } from './stores/heroStore.js';
import { useUiStore } from './stores/uiStore.js';
import { usePowerBuilderStore } from './stores/powerBuilderStore.js';
import { parseSharedCharacterFromHash } from './services/shareService.js';
import { isEmbedMode, getEmbedType, initEmbedBridge } from './services/embedBridge.js';
import { initUrlSync, syncUiStateToUrl } from './utils/urlSync.js';

import TacticalCharacterSheet from './components/sheet/TacticalCharacterSheet.vue';
import DiceRollHud from './components/sheet/DiceRollHud.vue';
import SheetInspectorDrawer from './components/sheet/SheetInspectorDrawer.vue';

const CharacterWizard = defineAsyncComponent(() => import('./components/wizard/CharacterWizard.vue'));
const RulesReference = defineAsyncComponent(() => import('./components/rules/RulesReference.vue'));
const PowerStudioWorkspace = defineAsyncComponent(() => import('./components/power-studio/PowerStudioWorkspace.vue'));
const ExportImportModal = defineAsyncComponent(() => import('./components/modals/ExportImportModal.vue'));
const ShareModal = defineAsyncComponent(() => import('./components/modals/ShareModal.vue'));
const GreenRoninPrintModal = defineAsyncComponent(() => import('./components/modals/GreenRoninPrintModal.vue'));
const Roll20PrintModal = defineAsyncComponent(() => import('./components/modals/Roll20PrintModal.vue'));
const MarkdownExportModal = defineAsyncComponent(() => import('./components/modals/MarkdownExportModal.vue'));
const AdvantageLibraryModal = defineAsyncComponent(() => import('./components/modals/AdvantageLibraryModal.vue'));
const ConditionPickerModal = defineAsyncComponent(() => import('./components/modals/ConditionPickerModal.vue'));
const ExportStructureModal = defineAsyncComponent(() => import('./components/modals/ExportStructureModal.vue'));

const heroStore = useHeroStore();
const uiStore = useUiStore();
const builderStore = usePowerBuilderStore();

const isEmbed = ref(isEmbedMode());
const isToolsOpen = ref(false);
const toolsDropdownRef = ref(null);
const runtimeError = ref(null);

onErrorCaptured((err) => {
  runtimeError.value = err;
  console.error('[MM3e Error Boundary]:', err);
  return false;
});

// Automatic continuous saving to local storage
let autosaveTimer = null;
watch(
  () => heroStore.character,
  () => {
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      heroStore.saveToStorage();
    }, 350);
  },
  { deep: true }
);

// Synchronize body scroll lock and URL query parameters when store modals/tabs change
watch(
  [() => uiStore.activeTab, () => uiStore.modals, () => builderStore.isOpen],
  () => {
    const isAnyModalOpen = Object.values(uiStore.modals).some(Boolean) || Boolean(builderStore.isOpen);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('modal-open', isAnyModalOpen);
      document.body.classList.toggle('modal-open', isAnyModalOpen);
    }
    if (!isEmbed.value) {
      syncUiStateToUrl(uiStore, builderStore);
    }
  },
  { deep: true }
);

function flushSave() {
  heroStore.saveToStorage();
}

function handleClickOutside(event) {
  if (isToolsOpen.value && toolsDropdownRef.value && !toolsDropdownRef.value.contains(event.target)) {
    isToolsOpen.value = false;
  }
}

function handleKeyDown(event) {
  if (event.key === 'Escape' || event.code === 'Escape') {
    isToolsOpen.value = false;
    if (builderStore.isOpen) {
      builderStore.closeStudio();
      return;
    }
    const hasOpenModal = Object.values(uiStore.modals).some(Boolean);
    if (hasOpenModal) {
      uiStore.closeAllModals();
      return;
    }
  }
}

function handleToolAction(action) {
  isToolsOpen.value = false;
  if (action === 'storage') {
    uiStore.openExportImport('storage');
  } else if (action === 'exportImport') {
    uiStore.openExportImport('export');
  } else if (action === 'printOfficial') {
    uiStore.openModal('printOfficial');
  } else if (action === 'markdown') {
    uiStore.openModal('markdown');
  } else if (action === 'roll20') {
    uiStore.openModal('roll20');
  } else if (action === 'exportStructure') {
    uiStore.openModal('exportStructure');
  } else if (action === 'reset') {
    if (window.confirm('Reset this character sheet? All current hero stats and powers will be cleared.')) {
      heroStore.resetCharacter();
      uiStore.showToast('Character sheet has been reset.', 'info');
    }
  }
}

async function loadFromHash() {
  if (typeof window === 'undefined' || !window.location.hash) return;

  const hash = window.location.hash;
  const isKvLink = hash.startsWith('#s=');

  if (isKvLink) {
    uiStore.showToast('Loading shared character...', 'info', 2000);
  }

  try {
    const sharedChar = await parseSharedCharacterFromHash(hash);
    if (sharedChar && (sharedChar.name || sharedChar.abilities)) {
      heroStore.loadCharacter(sharedChar);
      uiStore.showToast(
        `Loaded "${sharedChar.name || 'Hero'}" (PL ${sharedChar.powerLevel || 10})`,
        'success',
        3500
      );
    } else if (isKvLink) {
      uiStore.showToast('Character not found or link has expired.', 'error', 4000);
    }
  } catch (err) {
    console.error('Failed to load shared character from hash:', err);
    uiStore.showToast('Unable to load character from link.', 'error', 4000);
  }
}

onMounted(() => {
  if (isEmbed.value) {
    const embedType = getEmbedType();
    if (embedType === 'wizard') {
      uiStore.setActiveTab('wizard');
      // Initialize with query params if provided
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const faction = params.get('faction');
        const role = params.get('role');
        const pl = params.get('pl');
        const name = params.get('name');
        if (faction) heroStore.character.faction = faction;
        if (role) heroStore.character.role = role;
        if (pl && !isNaN(Number(pl))) {
          heroStore.character.powerLevel = Number(pl);
          heroStore.character.powerPoints = Number(pl) * 15;
        }
        if (name) heroStore.character.name = name;
      }
    } else {
      uiStore.setActiveTab('sheet');
    }

    initEmbedBridge({
      onLoadCharacter: (charData) => {
        if (charData) {
          heroStore.loadCharacter(charData);
        }
      },
      onInitWizard: (wizardConfig) => {
        uiStore.setActiveTab('wizard');
        if (wizardConfig) {
          if (wizardConfig.character) {
            heroStore.loadCharacter(wizardConfig.character);
          }
          if (wizardConfig.faction) heroStore.character.faction = wizardConfig.faction;
          if (wizardConfig.role) heroStore.character.role = wizardConfig.role;
          if (wizardConfig.pl) {
            heroStore.character.powerLevel = Number(wizardConfig.pl);
            heroStore.character.powerPoints = Number(wizardConfig.pl) * 15;
          }
          if (wizardConfig.name) heroStore.character.name = wizardConfig.name;
        }
      }
    });
  } else {
    loadFromHash();
    initUrlSync(uiStore, builderStore);
  }

  if (typeof window !== 'undefined') {
    if (!isEmbed.value) {
      window.addEventListener('hashchange', loadFromHash);
      window.addEventListener('beforeunload', flushSave);
      window.addEventListener('pagehide', flushSave);
    }
    document.addEventListener('click', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    if (!isEmbed.value) {
      window.removeEventListener('hashchange', loadFromHash);
      window.removeEventListener('beforeunload', flushSave);
      window.removeEventListener('pagehide', flushSave);
    }
    document.removeEventListener('click', handleClickOutside);
    window.removeEventListener('keydown', handleKeyDown);
  }
});
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  min-height: 100dvh;
  background-color: var(--bg-app);
  color: var(--text-primary);
  font-family: var(--font-sans);
  overflow-x: clip;
}

.main-content {
  padding: 1.25rem 1.5rem;
  max-width: 1560px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.main-content.is-embed-main {
  padding: 0.5rem 0.75rem 2rem;
  max-width: 100%;
}

.app-toast-stack {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: calc(100vw - 1.5rem);
}

.app-container.is-embed-mode {
  min-height: auto;
  background-color: transparent;
}

.top-menubar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 1.5rem;
  background: rgba(11, 16, 32, 0.98);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  gap: 1rem;
}

.menubar-left {
  display: flex;
  align-items: center;
  gap: 1.75rem;
}

/* App Logo */
.app-logo {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  user-select: none;
}

.logo-icon-box {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: rgba(0, 111, 184, 0.15);
  border: 1px solid rgba(0, 111, 184, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #38bdf8;
  font-size: 1.1rem;
  box-shadow: var(--shadow-sm);
  transition: transform var(--trans-fast), border-color var(--trans-fast);
}

.logo-icon-box:hover {
  transform: scale(1.05);
  border-color: rgba(0, 111, 184, 0.7);
}

.logo-text-wrap {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.app-title {
  font-size: 0.98rem;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.01em;
}

.logo-badge {
  font-size: 0.62rem;
  font-weight: 800;
  color: #60a5fa;
  background: rgba(0, 111, 184, 0.15);
  border: 1px solid rgba(0, 111, 184, 0.35);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  letter-spacing: 0.04em;
}

/* Minimalist Pro Studio Nav Tabs */
.nav-tabs {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  position: relative;
}

.nav-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background: transparent;
  border: 1px solid transparent;
  color: var(--text-secondary);
  font-size: 0.83rem;
  font-weight: 600;
  padding: 0.42rem 0.85rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  position: relative;
  transition: color var(--trans-fast), background-color var(--trans-fast), border-color var(--trans-fast);
  white-space: nowrap;
  text-decoration: none;
}

.nav-external-icon {
  font-size: 0.72rem !important;
  opacity: 0.6;
  margin-left: -0.15rem;
  transition: opacity var(--trans-fast), transform var(--trans-fast);
}

.nav-tab-btn:hover .nav-external-icon {
  opacity: 1;
  transform: translate(1px, -1px);
}

.nav-tab-btn i {
  font-size: 0.95rem;
  color: var(--text-muted);
  transition: color var(--trans-fast);
}

.nav-tab-btn:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.06);
}

.nav-tab-btn:hover i {
  color: var(--text-primary);
}

.nav-tab-btn.active {
  color: #ffffff;
  background: rgba(0, 111, 184, 0.12);
  border-color: rgba(0, 111, 184, 0.35);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.nav-tab-btn.active i {
  color: #38bdf8;
}

.nav-tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -0.65rem;
  left: 0.45rem;
  right: 0.45rem;
  height: 2px;
  background: var(--accent-primary);
  border-radius: 2px;
}

.nav-tab-btn:active {
  transform: scale(0.97);
}

/* Active Hero Center Bar */
.menubar-center {
  display: flex;
  align-items: center;
}

.header-hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-sm);
  padding: 0.28rem 0.65rem;
  font-size: 0.74rem;
  color: var(--text-secondary);
}

.hero-pill-icon {
  color: var(--accent-primary);
  font-size: 0.85rem;
}

.hero-pill-name {
  font-weight: 700;
  color: var(--text-primary);
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-pill-pl {
  font-size: 0.66rem;
  font-weight: 800;
  background: rgba(0, 111, 184, 0.18);
  border: 1px solid rgba(0, 111, 184, 0.35);
  color: #60a5fa;
  padding: 0.08rem 0.35rem;
  border-radius: 4px;
}

.hero-pill-pp {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.hero-pill-pp.pp-over {
  color: #ef4444;
}

/* Local Storage Save Indicator */
.header-save-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #34d399;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--trans-fast);
  margin-left: 0.5rem;
  font-family: inherit;
}

.header-save-indicator:hover {
  background: rgba(16, 185, 129, 0.22);
  border-color: rgba(16, 185, 129, 0.45);
  color: #6ee7b7;
  transform: translateY(-1px);
}

.header-save-indicator.is-saving {
  background: rgba(56, 189, 248, 0.12);
  border-color: rgba(56, 189, 248, 0.3);
  color: #7dd3fc;
}

.spin {
  animation: spinLoader 0.9s linear infinite;
}

@keyframes spinLoader {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Right Actions */
.menubar-right {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.nav-btn-share {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: #0284c7;
  border: 1px solid rgba(56, 189, 248, 0.4);
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.38rem 0.85rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  transition: transform var(--trans-fast), box-shadow var(--trans-fast), background-color var(--trans-fast);
  white-space: nowrap;
}

.nav-btn-share:hover {
  background: #0ea5e9;
  border-color: #38bdf8;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  transform: translateY(-1px);
}

.nav-btn-share:active {
  background: #0369a1;
  transform: translateY(0);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.25);
}

.nav-dropdown-wrap {
  position: relative;
}

.nav-btn-tools {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.38rem 0.8rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color var(--trans-fast), border-color var(--trans-fast);
  white-space: nowrap;
}

.nav-btn-tools:hover,
.nav-btn-tools.active {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(0, 111, 184, 0.45);
  color: #ffffff;
}

.nav-btn-tools:active {
  transform: scale(0.96);
}

.chevron-icon {
  font-size: 0.85rem;
  color: var(--text-muted);
  transition: transform 0.2s ease;
}

.chevron-icon.rotated {
  transform: rotate(180deg);
}

.nav-dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 270px;
  max-width: calc(100vw - 1.5rem);
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-md);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.6), 0 0 1px rgba(255, 255, 255, 0.2);
  padding: 0.45rem;
  z-index: var(--z-dropdown);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  animation: dropdownFade 140ms ease-out;
}

@keyframes dropdownFade {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-section-label {
  font-size: 0.62rem;
  font-weight: 800;
  color: var(--text-muted);
  padding: 0.35rem 0.6rem 0.15rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.dropdown-section-label.danger {
  color: #f87171;
}

.dropdown-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 0.25rem 0.35rem;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0.65rem;
  background: transparent;
  border: none;
  border-radius: var(--radius-xs);
  cursor: pointer;
  text-align: left;
  width: 100%;
  color: var(--text-primary);
  text-decoration: none;
  box-sizing: border-box;
  transition: background-color var(--trans-fast);
}

.dropdown-item:hover {
  background: rgba(255, 255, 255, 0.07);
}

.dropdown-item:active {
  transform: scale(0.98);
}

.dropdown-item i {
  font-size: 1.15rem;
  flex-shrink: 0;
}

.icon-teal { color: #2dd4bf; }
.icon-sapphire { color: #38bdf8; }
.icon-blue { color: #38bdf8; }
.icon-amber { color: #fbbf24; }
.icon-red { color: #f87171; }

.dropdown-item-text {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.dropdown-item-text strong {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-primary);
}

.dropdown-item-text span {
  font-size: 0.68rem;
  color: var(--text-muted);
}

.dropdown-item.danger:hover {
  background: rgba(239, 68, 68, 0.15);
}

.dropdown-item.danger:hover strong {
  color: #fca5a5;
}

@media (max-width: 1024px) {
  .menubar-center {
    display: none;
  }
}

@media (max-width: 900px) {
  .top-menubar {
    flex-wrap: wrap;
    padding: 0.5rem 1rem;
    gap: 0.5rem 0.75rem;
  }
  .menubar-left {
    flex-wrap: wrap;
    gap: 0.55rem 1rem;
  }
  .app-title {
    white-space: nowrap;
  }
  .menubar-right {
    margin-left: auto;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 0.65rem 0.65rem 4.75rem;
  }
}

@media (max-width: 640px) {
  .top-menubar {
    padding: 0.45rem 0.65rem;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .menubar-left {
    display: contents;
  }
  .app-logo {
    order: 1;
  }
  .app-title {
    font-size: 0.88rem;
  }
  .menubar-right {
    order: 2;
    margin-left: auto;
    gap: 0.4rem;
  }
  .nav-btn-share,
  .nav-btn-tools {
    padding: 0.34rem 0.65rem;
    font-size: 0.76rem;
  }
  .nav-tabs {
    order: 3;
    flex: 1 0 100%;
    width: 100%;
    gap: 0.25rem;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .nav-tabs::-webkit-scrollbar {
    display: none;
  }
  .nav-tab-btn {
    flex: 1 1 0;
    min-width: 0;
    justify-content: center;
    font-size: 0.7rem;
    padding: 0.34rem 0.35rem;
    gap: 0.25rem;
  }
  .nav-tab-btn i {
    font-size: 0.85rem;
  }
  .nav-tab-btn.active::after {
    display: none;
  }
  .hero-command-hub {
    padding: 0.75rem 0.85rem;
  }
  .hub-inner-row {
    gap: 0.65rem;
  }
  .app-toast-stack {
    bottom: 4.5rem;
    right: 0.75rem;
    left: 0.75rem;
    max-width: none;
  }
}

.app-seo-overview {
  margin-top: 3rem;
  padding: 1.5rem 1.25rem;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.overview-heading {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0 0 0.35rem;
}

.overview-desc {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin: 0;
  max-width: 72ch;
}

.overview-features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 0.75rem;
}

.overview-feature-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 0.85rem;
  background: rgba(8, 13, 26, 0.55);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: inherit;
  transition: border-color var(--trans-fast), background-color var(--trans-fast);
}

.overview-feature-item.is-link:hover {
  border-color: rgba(56, 189, 248, 0.45);
  background: rgba(15, 23, 42, 0.9);
}

.overview-feature-item strong {
  font-size: 0.8rem;
  color: var(--text-primary);
}

.overview-feature-item span {
  font-size: 0.74rem;
  color: var(--text-secondary);
  line-height: 1.45;
}

.overview-faq-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.overview-faq-item {
  background: rgba(8, 13, 26, 0.4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 0.55rem 0.85rem;
}

.overview-faq-item summary {
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-primary);
  list-style-position: inside;
}

.overview-faq-item p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin: 0.45rem 0 0;
  line-height: 1.5;
  max-width: 80ch;
}

.overview-links-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.15rem;
  padding-top: 0.25rem;
  font-size: 0.76rem;
}

.overview-links-row a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 600;
}

.overview-links-row a:hover {
  text-decoration: underline;
}

.app-disclaimer-footer {
  margin-top: 1.75rem;
  padding: 1.5rem 1rem;
  border-top: 1px solid var(--border-subtle);
  text-align: center;
}

.disclaimer-content p {
  max-width: 820px;
  margin: 0 auto;
  font-size: 0.72rem;
  line-height: 1.5;
  color: var(--text-muted);
}

.disclaimer-content strong {
  color: var(--text-secondary);
}

/* Runtime Error Banner */
.runtime-error-banner {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid var(--accent-danger);
  border-radius: var(--radius-md);
  padding: 1.25rem;
  text-align: center;
}
.error-icon {
  font-size: 1.75rem;
  color: var(--accent-danger);
  display: block;
  margin-bottom: 0.5rem;
}
.error-title {
  color: #fff;
  margin-bottom: 0.35rem;
  font-size: 1.05rem;
}
.error-desc {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin-bottom: 0.85rem;
}

/* Hero Command Hub Banner */
.hero-command-hub {
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 1rem 1.25rem;
}
.hub-inner-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}
.hub-identity-block {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}
.hub-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: var(--accent-primary);
}
.hub-name-row {
  font-size: 0.95rem;
  font-weight: 800;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.hub-meta-desc {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin-top: 0.2rem;
}
.hub-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
</style>
