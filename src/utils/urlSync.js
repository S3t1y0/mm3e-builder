/**
 * src/utils/urlSync.js
 * Synchronizes Pinia uiStore (active tabs & open modals) and powerBuilderStore with browser URL pathnames.
 * 
 * Why Pathnames instead of Query Strings?
 * Vercel Web Analytics strips query strings (?tab=...) from the "Pages" dashboard view for GDPR/privacy compliance.
 * By updating the actual URL pathname (/wizard, /power-studio, /print-deluxe), Vercel Analytics separates
 * each section into distinct rows in the "Pages" report, showing exact visitor counts per feature for FREE!
 * 
 * Works 100% seamlessly on Vercel thanks to vercel.json rewrite rule: { "source": "/(.*)", "destination": "/index.html" }.
 */

const SITE_ORIGIN = 'https://mm3e-builder.vercel.app';
const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, follow';

const DEFAULT_SEO_META = {
  title: 'Mutants & Masterminds 3e Character Builder & Sheet',
  description: 'Free online character builder and interactive sheet for Mutants & Masterminds 3rd Edition (M&M 3e). Automated Power Point calculator, PL caps, PDF print, and Roll20 export.',
  canonical: `${SITE_ORIGIN}/`,
  robots: INDEX_ROBOTS
};

const ROUTE_SEO_META = {
  '/': DEFAULT_SEO_META,
  '/wizard': {
    title: 'Mutants & Masterminds 3e Character Creation Wizard | MM3E Builder',
    description: 'Step-by-step Mutants & Masterminds 3e character creator with PL 10 archetypes, automated Power Point budgeting, defenses, skills, advantages, powers, and gear.',
    canonical: `${SITE_ORIGIN}/wizard`,
    robots: INDEX_ROBOTS
  },
  '/power-studio': {
    title: 'M&M 3e Power Studio & Cost Calculator | MM3E Builder',
    description: 'Build custom Mutants & Masterminds 3e powers with extras, flaws, linked effects, alternate effect arrays, and devices using automated M&M 3e point math.',
    canonical: `${SITE_ORIGIN}/power-studio`,
    robots: INDEX_ROBOTS
  },
  '/roll20': {
    title: 'M&M 3e Roll20 Character Sheet & Macro Generator | MM3E Builder',
    description: 'Export Mutants & Masterminds 3e characters to Roll20 with printable sheet layout, attack and skill macros, and Chrome companion bridge.',
    canonical: `${SITE_ORIGIN}/roll20`,
    robots: INDEX_ROBOTS
  },
  '/about': {
    title: 'About & FAQ | Mutants & Masterminds 3e Character Builder',
    description: 'Learn how to build Mutants & Masterminds 3e characters, calculate Power Points and PL caps, design power arrays and devices, and export sheets to PDF or Roll20.',
    canonical: `${SITE_ORIGIN}/about`,
    robots: INDEX_ROBOTS
  },
  '/print-deluxe': {
    title: 'Print Deluxe PDF Sheet | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  },
  '/markdown': {
    title: 'Markdown & Text Export | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  },
  '/export-import': {
    title: 'Storage, Export & Import | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  },
  '/advantage-library': {
    title: 'Advantages Catalog | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  },
  '/skill-library': {
    title: 'Skills Catalog | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  },
  '/conditions': {
    title: 'Conditions Tracker | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  },
  '/share': {
    title: 'Share Character Sheet | MM3E Builder',
    description: DEFAULT_SEO_META.description,
    canonical: `${SITE_ORIGIN}/`,
    robots: NOINDEX_ROBOTS
  }
};

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Synchronizes document title, meta description, robots directive, canonical link,
 * and Open Graph / Twitter metadata to match the active route pathname.
 * @param {string} pathname
 */
export function applyRouteSeoMeta(pathname) {
  if (typeof document === 'undefined') return;
  const normalized = (pathname || '/').toLowerCase().replace(/\/$/, '') || '/';
  const meta = ROUTE_SEO_META[normalized] || DEFAULT_SEO_META;

  document.title = meta.title;
  upsertMeta('meta[name="title"]', 'name', 'title', meta.title);
  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  upsertMeta('meta[name="robots"]', 'name', 'robots', meta.robots);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', meta.canonical);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  upsertMeta('meta[name="twitter:url"]', 'name', 'twitter:url', meta.canonical);

  let canonicalLink = document.head.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', meta.canonical);
}

const MODAL_PATH_MAP = {
  powerStudio: '/power-studio',
  printOfficial: '/print-deluxe',
  roll20: '/roll20',
  markdown: '/markdown',
  exportImport: '/export-import',
  advantage: '/advantage-library',
  skill: '/skill-library',
  conditions: '/conditions',
  share: '/share'
};

const REVERSE_MODAL_PATH_MAP = Object.entries(MODAL_PATH_MAP).reduce((acc, [storeKey, path]) => {
  acc[path] = storeKey;
  return acc;
}, {
  '/print-official': 'printOfficial' // Legacy route backward compatibility
});

let isApplyingPopState = false;

/**
 * Computes the target pathname based on current uiStore and builderStore state.
 * @param {Object} uiStore
 * @param {Object} [builderStore]
 * @returns {string} Target pathname
 */
function getTargetPathname(uiStore, builderStore) {
  // 1. Check Power Studio Workspace
  if (builderStore && builderStore.isOpen) {
    return '/power-studio';
  }

  // 2. Check Modals
  if (uiStore && uiStore.modals) {
    for (const [key, isOpen] of Object.entries(uiStore.modals)) {
      if (isOpen && MODAL_PATH_MAP[key]) {
        return MODAL_PATH_MAP[key];
      }
    }
  }

  // 3. Check Tabs
  const activeTab = uiStore?.activeTab || 'sheet';
  if (activeTab === 'wizard') {
    return '/wizard';
  }
  if (activeTab === 'about') {
    return '/about';
  }

  return '/';
}

/**
 * Updates the browser URL based on current uiStore and builderStore state.
 * Uses window.history.pushState to register a new virtual pageview in Vercel Analytics.
 * @param {Object} uiStore - The Pinia uiStore instance
 * @param {Object} [builderStore] - The Pinia powerBuilderStore instance
 * @param {boolean} [replace=false] - If true, uses replaceState instead of pushState
 */
export function syncUiStateToUrl(uiStore, builderStore = null, replace = false) {
  if (typeof window === 'undefined' || isApplyingPopState) return;

  const targetPath = getTargetPathname(uiStore, builderStore);
  const currentPath = window.location.pathname;

  // Clean legacy ?tab= or ?modal= query params if present, while preserving other query params
  const currentParams = new URLSearchParams(window.location.search);
  currentParams.delete('tab');
  currentParams.delete('modal');
  const remainingQuery = currentParams.toString() ? `?${currentParams.toString()}` : '';
  const newUrl = `${targetPath}${remainingQuery}${window.location.hash}`;

  // Only push if the pathname or URL actually changed
  if (currentPath !== targetPath || window.location.search.includes('tab=') || window.location.search.includes('modal=')) {
    if (replace) {
      window.history.replaceState({ path: targetPath }, '', newUrl);
    } else {
      window.history.pushState({ path: targetPath }, '', newUrl);
    }
  }

  applyRouteSeoMeta(targetPath);
}

/**
 * Reads initial URL pathname (and legacy query params) on application mount and restores tab/modal state.
 * @param {Object} uiStore - The Pinia uiStore instance
 * @param {Object} [builderStore] - The Pinia powerBuilderStore instance
 */
export function initUrlSync(uiStore, builderStore = null) {
  if (typeof window === 'undefined') return;

  const pathname = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const searchParams = new URLSearchParams(window.location.search);

  // 1. Check Pathname or Legacy Query for Modals
  const modalQuery = searchParams.get('modal');
  let matchedModalKey = REVERSE_MODAL_PATH_MAP[pathname] || null;

  if (!matchedModalKey && modalQuery) {
    const formattedQuery = `/${modalQuery.replace(/^\//, '')}`;
    matchedModalKey = REVERSE_MODAL_PATH_MAP[formattedQuery] || null;
  }

  if (matchedModalKey) {
    if (matchedModalKey === 'powerStudio' && builderStore) {
      builderStore.openNewPower('standard');
    } else {
      uiStore.openModal(matchedModalKey);
    }
  }

  // 2. Check Pathname or Legacy Query for Tabs
  const tabQuery = searchParams.get('tab');
  if (pathname === '/wizard' || tabQuery === 'wizard') {
    uiStore.setActiveTab('wizard');
  } else if (pathname === '/about' || tabQuery === 'about') {
    uiStore.setActiveTab('about');
  } else if (pathname === '/' || pathname === '/sheet' || tabQuery === 'sheet') {
    uiStore.setActiveTab('sheet');
  }

  // Clean initial URL state without query param clutter
  syncUiStateToUrl(uiStore, builderStore, true);

  // 3. Listen to browser Back / Forward buttons (popstate)
  window.addEventListener('popstate', () => {
    isApplyingPopState = true;
    try {
      const currentPopPath = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';

      // Check if it's a modal route
      const popModalKey = REVERSE_MODAL_PATH_MAP[currentPopPath];
      if (popModalKey) {
        if (popModalKey === 'powerStudio' && builderStore) {
          if (!builderStore.isOpen) builderStore.openNewPower('standard');
        } else {
          uiStore.openModal(popModalKey);
        }
      } else {
        // If not a modal route, close all modals and power studio
        uiStore.closeAllModals();
        if (builderStore && builderStore.isOpen) {
          builderStore.closeStudio();
        }

        // Restore tab
        if (currentPopPath === '/wizard') {
          uiStore.setActiveTab('wizard');
        } else if (currentPopPath === '/about') {
          uiStore.setActiveTab('about');
        } else {
          uiStore.setActiveTab('sheet');
        }
      }
      applyRouteSeoMeta(getTargetPathname(uiStore, builderStore));
    } finally {
      setTimeout(() => {
        isApplyingPopState = false;
      }, 50);
    }
  });
}
