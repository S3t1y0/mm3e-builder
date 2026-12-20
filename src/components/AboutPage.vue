<template>
  <article class="about-page">
    <header class="about-hero-card">
      <div class="about-hero-copy">
        <h1 class="about-title">Mutants &amp; Masterminds 3e Character Builder &amp; Sheet</h1>
        <p class="about-subtitle">
          Free browser-based character creator, tactical play sheet, and power editor for Mutants &amp; Masterminds 3rd Edition (D20 Hero System).
        </p>
      </div>
      <div class="about-cta-row">
        <a href="/" class="btn btn-primary btn-sm" @click.prevent="openSheet">
          <i class="ri-file-user-line"></i> Open Character Sheet
        </a>
        <a href="/wizard" class="btn btn-secondary btn-sm" @click.prevent="openWizard">
          <i class="ri-compass-3-line"></i> Start Character Wizard
        </a>
        <a href="/power-studio" class="btn btn-secondary btn-sm" @click.prevent="openPowerStudio">
          <i class="ri-flashlight-line"></i> Open Power Studio
        </a>
      </div>
    </header>

    <section class="about-section" aria-labelledby="about-features-heading">
      <h2 id="about-features-heading" class="about-section-title">Features</h2>
      <div class="about-features-grid">
        <div class="about-feature-card">
          <h3>Power Point &amp; PL Validation</h3>
          <p>Tracks spent PP across abilities, defenses, skills, advantages, and powers against your Power Level budget, flagging Dodge/Parry + Toughness, Fortitude + Will, and attack + effect caps.</p>
        </div>
        <a href="/wizard" class="about-feature-card is-link" @click.prevent="openWizard">
          <h3>9-Step Character Wizard</h3>
          <p>Build a hero from scratch or start from PL 10 archetypes (Battlesuit, Speedster, Mystic, Paragon, Martial Artist, and more) with live PP balance tracking.</p>
        </a>
        <a href="/power-studio" class="about-feature-card is-link" @click.prevent="openPowerStudio">
          <h3>Power Studio</h3>
          <p>Configure extras, flaws, fractional costs, linked effects, compound powers, alternate effect arrays, and removable devices using M&amp;M 3e point math.</p>
        </a>
        <a href="/roll20" class="about-feature-card is-link" @click.prevent="openRoll20">
          <h3>PDF Print &amp; Roll20 Export</h3>
          <p>Print a two-page A4/Letter sheet, generate Roll20 macros, connect the Chrome companion extension, or export JSON, Markdown, BBCode, and plain text statblocks.</p>
        </a>
      </div>
    </section>

    <section class="about-section" aria-labelledby="about-faq-heading">
      <h2 id="about-faq-heading" class="about-section-title">Frequently Asked Questions</h2>
      <div class="about-faq-list">
        <details v-for="(item, idx) in faqItems" :key="idx" class="about-faq-item" :open="idx === 0">
          <summary>{{ item.question }}</summary>
          <p>{{ item.answer }}</p>
        </details>
      </div>
    </section>

    <section class="about-section" aria-labelledby="about-refs-heading">
      <h2 id="about-refs-heading" class="about-section-title">References &amp; Companion Tools</h2>
      <ul class="about-refs-list">
        <li>
          <a href="https://s3t1y0.github.io/mm3e-reference/" target="_blank" rel="noopener noreferrer">M&amp;M 3e SRD Quick Reference</a>
          <span>Searchable action economy, conditions, maneuvers, and Measurements Table calculator.</span>
        </li>
        <li>
          <a href="https://greenronin.com/" target="_blank" rel="noopener noreferrer">Green Ronin Publishing</a>
          <span>Publisher of Mutants &amp; Masterminds.</span>
        </li>
        <li>
          <a href="https://www.d20herosrd.com/" target="_blank" rel="noopener noreferrer">D20 Hero SRD</a>
          <span>Open Game License rules reference for M&amp;M 3e.</span>
        </li>
        <li>
          <a href="https://roll20.net/" target="_blank" rel="noopener noreferrer">Roll20 Virtual Tabletop</a>
          <span>Virtual tabletop platform supported by our macro exporter and companion extension.</span>
        </li>
        <li>
          <a href="https://github.com/S3t1y0/mm3e-builder" target="_blank" rel="noopener noreferrer">MM3E Builder GitHub Repository</a>
          <span>Source code, issue tracker, and Chrome extension releases.</span>
        </li>
      </ul>
    </section>
  </article>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useUiStore } from '../stores/uiStore.js';
import { usePowerBuilderStore } from '../stores/powerBuilderStore.js';

const uiStore = useUiStore();
const builderStore = usePowerBuilderStore();

const FAQ_SCRIPT_ID = 'mm3e-faq-jsonld';

const faqItems = [
  {
    question: 'How does the Power Point and Power Level calculator work?',
    answer: 'The builder tracks Power Points spent across abilities, defenses, skills, advantages, and powers against your Power Level budget (default PL 10 = 150 PP), while checking Dodge+Toughness, Parry+Toughness, Fortitude+Will, and attack+effect caps.'
  },
  {
    question: 'Can I build alternate effect arrays, linked effects, and devices?',
    answer: 'Yes. Power Studio supports standard powers, compound powers, removable and easily removable devices, linked effects, flat and per-rank extras and flaws, fractional costs, and regular or dynamic alternate effect arrays.'
  },
  {
    question: 'What export and VTT options are included?',
    answer: 'You can print a two-page A4/Letter PDF sheet, generate a Roll20 sheet and macro set, use the companion Chrome extension to send rolls to Roll20, or export JSON, Markdown, BBCode, and plain text statblocks.'
  },
  {
    question: 'Where are my characters saved?',
    answer: 'Characters save automatically in your browser local storage. You can also back up a JSON file or generate a shareable link to move sheets between devices.'
  }
];

function scrollTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function openSheet() {
  uiStore.setActiveTab('sheet');
  scrollTop();
}

function openWizard() {
  uiStore.setActiveTab('wizard');
  scrollTop();
}

function openPowerStudio() {
  builderStore.openNewPower('standard');
}

function openRoll20() {
  uiStore.openModal('roll20');
}

onMounted(() => {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(FAQ_SCRIPT_ID);
  if (existing) existing.remove();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': 'https://mm3e-builder.vercel.app/about#faq',
    mainEntity: faqItems.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  };

  const script = document.createElement('script');
  script.id = FAQ_SCRIPT_ID;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
});

onUnmounted(() => {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(FAQ_SCRIPT_ID);
  if (existing) existing.remove();
});
</script>

<style scoped>
.about-page {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  padding: 0.5rem 0 1rem;
}

.about-hero-card {
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.about-title {
  font-size: 1.65rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0 0 0.45rem;
  line-height: 1.2;
}

.about-subtitle {
  font-size: 0.92rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.55;
  max-width: 68ch;
}

.about-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.about-cta-row a {
  text-decoration: none;
}

.about-section {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.about-section-title {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid var(--border-subtle);
}

.about-features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 0.85rem;
}

.about-feature-card {
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 1rem 1.15rem;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  transition: border-color var(--trans-fast), background-color var(--trans-fast);
}

.about-feature-card.is-link:hover {
  border-color: rgba(56, 189, 248, 0.45);
  background: rgba(15, 23, 42, 0.95);
}

.about-feature-card h3 {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.about-feature-card p {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

.about-faq-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.about-faq-item {
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 0.75rem 1rem;
}

.about-faq-item summary {
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-primary);
  list-style-position: inside;
}

.about-faq-item p {
  font-size: 0.83rem;
  color: var(--text-secondary);
  margin: 0.5rem 0 0;
  line-height: 1.55;
  max-width: 78ch;
}

.about-refs-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 0.65rem;
}

.about-refs-list li {
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 0.75rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.about-refs-list a {
  color: #38bdf8;
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
}

.about-refs-list a:hover {
  text-decoration: underline;
}

.about-refs-list span {
  font-size: 0.77rem;
  color: var(--text-secondary);
  line-height: 1.45;
}

@media (max-width: 640px) {
  .about-hero-card {
    padding: 1.15rem;
  }
  .about-title {
    font-size: 1.3rem;
  }
}
</style>
