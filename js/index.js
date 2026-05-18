// ===== INDEX PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderIndexPage();
});

function renderIndexPage() {
  const mc = document.getElementById('mainContent');
  const cfg = window.elementSdk ? window.elementSdk.config : defaultConfig;
  const storeName = cfg.store_name || defaultConfig.store_name;
  mc.innerHTML = `
  <div class="flex flex-col items-center justify-center text-center mb-12" style="min-height:50vh">
    <div class="mb-6 animate-pulse"><span class="text-7xl">🖥️</span></div>
    <h1 class="text-5xl md:text-6xl font-bold mb-4 leading-tight">
      <span data-t="welcome_title">${t('welcome_title')}</span>
      <span class="bg-gradient-to-r from-accent to-accentHover bg-clip-text text-transparent" id="storeNameDisplay"> ${storeName}</span>
    </h1>
    <p class="text-txtDim text-lg mb-8 max-w-2xl" data-t="welcome_sub">${t('welcome_sub')}</p>
    <button id="exploreCatalogBtn" class="btn-press btn-hover bg-accent hover:bg-accentHover text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-accent/30 flex items-center gap-2 explore-btn">
      <i data-lucide="grid" style="width:22px;height:22px"></i>
      <span data-t="explore">${t('explore')}</span>
    </button>
    <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mt-16 w-full max-w-4xl" id="categoryGrid">
      ${categories.slice(1).map((c,i)=>`
      <a href="category.html?cat=${c.id}" class="card-hover glass rounded-2xl p-4 flex flex-col items-center gap-2 btn-press fade-in" style="animation-delay:${(i+1)*50}ms;text-decoration:none;color:inherit">
        <span class="text-4xl">${emojis[c.id]||'📦'}</span>
        <span class="text-xs font-semibold text-txtDim text-center" data-t="${c.tKey}">${t(c.tKey)}</span>
      </a>`).join('')}
    </div>
  </div>`;

  if (window.lucide && lucide.createIcons) lucide.createIcons();

  // Fix "explore" button — open the same catalog menu as the main header button
  const exploreBtn = document.getElementById('exploreCatalogBtn');
  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      toggleMenu();
    });
  }
}
