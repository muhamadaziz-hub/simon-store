// ===== SHARED UTILITIES — NO defaultConfig HERE (defined in data.js) =====

let lang = localStorage.getItem('simon_lang_v1') || 'ru';
let menuOpen = false;
let langDropOpen = false;

// ---- Language definitions ----
const LANGS = [
  { code: 'ru', label: 'Русский', flag: '🇷🇺', short: 'RU' },
  { code: 'kg', label: 'Кыргызча', flag: '🇰🇬', short: 'KG' },
  { code: 'en', label: 'English', flag: '🇬🇧', short: 'EN' },
  { code: 'zh', label: '中文', flag: '🇨🇳', short: '中文' },
  { code: 'ja', label: '日本語', flag: '🇯🇵', short: '日本語' }
];

function getLangInfo(code) {
  return LANGS.find(l => l.code === code) || LANGS[0];
}

function toggleLang() {
  // This is now replaced by the dropdown — kept for backward compat
  openLangDropdown();
}

function openLangDropdown() {
  langDropOpen = !langDropOpen;
  const drop = document.getElementById('langDropdown');
  if (!drop) { buildLangDropdown(); return; }
  drop.style.display = langDropOpen ? 'block' : 'none';
}

function buildLangDropdown() {
  const btn = document.getElementById('langBtnWrap');
  if (!btn) return;
  let drop = document.getElementById('langDropdown');
  if (!drop) {
    drop = document.createElement('div');
    drop.id = 'langDropdown';
    drop.style.cssText = 'position:absolute;top:calc(100% + 8px);right:0;z-index:1000;background:rgba(26,26,46,.97);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:8px;min-width:180px;box-shadow:0 24px 48px rgba(0,0,0,.5);display:none';
    btn.style.position = 'relative';
    btn.appendChild(drop);
  }
  drop.innerHTML = LANGS.map(l => `
    <button onclick="setLang('${l.code}')" style="display:flex;align-items:center;gap:10px;width:100%;padding:10px 14px;border:none;background:${lang===l.code?'rgba(108,92,231,.25)':'transparent'};color:${lang===l.code?'#7c6cf7':'#e8e8f0'};border-radius:10px;cursor:pointer;font-size:14px;font-weight:${lang===l.code?'700':'500'};transition:background .2s;font-family:'Outfit',sans-serif" onmouseover="this.style.background='rgba(108,92,231,.2)'" onmouseout="this.style.background='${lang===l.code?'rgba(108,92,231,.25)':'transparent'}'">
      <span style="font-size:18px">${l.flag}</span><span>${l.label}</span>${lang===l.code?'<span style="margin-left:auto;color:#7c6cf7">✓</span>':''}
    </button>
  `).join('');
  drop.style.display = langDropOpen ? 'block' : 'none';
}

function setLang(code) {
  lang = code;
  localStorage.setItem('simon_lang_v1', lang);
  langDropOpen = false;
  const drop = document.getElementById('langDropdown');
  if (drop) drop.style.display = 'none';
  updateLangBtn();
  buildLangDropdown();
  updateTexts();
}

function updateLangBtn() {
  const btn = document.getElementById('langBtn');
  if (!btn) return;
  const info = getLangInfo(lang);
  btn.innerHTML = `${info.flag} <span style="margin-left:6px">${info.short}</span> <span style="margin-left:4px;opacity:.6;font-size:11px">▼</span>`;
}

function updateTexts() {
  document.querySelectorAll('[data-t]').forEach(el => {
    const k = el.getAttribute('data-t');
    if (T[lang] && T[lang][k]) el.textContent = T[lang][k];
  });
  document.querySelectorAll('[data-tp]').forEach(el => {
    const k = el.getAttribute('data-tp');
    if (T[lang] && T[lang][k]) el.placeholder = T[lang][k];
  });
  updateLangBtn();
  const renderers = [
    'renderIndexPage', 'renderCategoryPage', 'renderProductPage',
    'renderPcBuildsPage', 'renderPcProductPage', 'renderServicesPage',
    'renderSoftwarePage', 'renderRepairPage', 'renderVirusPage', 'renderSupportPage',
    'renderCartPage'
  ];
  renderers.forEach(fnName => {
    if (typeof window[fnName] === 'function') window[fnName]();
  });
  if (typeof window.renderAuthScreen === 'function') window.renderAuthScreen(window.authMode || 'login');
  if (menuOpen) buildMenu();
}

// Close lang dropdown on outside click
document.addEventListener('click', e => {
  const wrap = document.getElementById('langBtnWrap');
  if (langDropOpen && wrap && !wrap.contains(e.target)) {
    langDropOpen = false;
    const drop = document.getElementById('langDropdown');
    if (drop) drop.style.display = 'none';
  }
});

// ---- Cart (localStorage) ----
function loadCart() {
  try { return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]'); } catch { return []; }
}
function saveCart(c) { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(c)); }
function addToCart(item) {
  const cart = loadCart();
  cart.push({...item, cartId: Date.now() + Math.random()});
  saveCart(cart);
  updateCartBadge();
  showAddedToast();
}
function updateCartBadge() {
  const b = document.getElementById('cartBadge');
  if (!b) return;
  const n = loadCart().length;
  if (n > 0) { b.classList.remove('hidden'); b.textContent = n; }
  else b.classList.add('hidden');
}
function showAddedToast() {
  const toast = document.getElementById('addedToast');
  if (!toast) return;
  toast.textContent = t('added');
  toast.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.add('hidden'), 2000);
}

// ---- Session ----
function getSessionUser() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) || 'null'); } catch { return null; }
}

// ---- Side Menu ----
function toggleMenu() {
  menuOpen = !menuOpen;
  const m = document.getElementById('sideMenu');
  if (!m) return;
  if (menuOpen) {
    m.style.width = '240px'; m.style.opacity = '1'; m.style.padding = '8px';
    buildMenu();
  } else {
    m.style.width = '0'; m.style.opacity = '0'; m.style.padding = '0';
  }
}
function buildMenu() {
  const nav = document.getElementById('menuNav');
  if (!nav) return;
  nav.innerHTML = categories.map((c, i) => {
    const href = c.id === 'home' ? 'index.html' : `category.html?cat=${c.id}`;
    return `<a href="${href}" onclick="menuOpen=false" class="btn-press slide-in flex items-center gap-2 w-full text-left px-4 py-2.5 rounded-xl hover:bg-accent/20 text-sm font-semibold transition-all no-underline text-txt" style="animation-delay:${i*30}ms;text-decoration:none;color:inherit"><i data-lucide="${c.icon}" style="width:18px;height:18px;color:#6c5ce7"></i><span>${t(c.tKey)}</span></a>`;
  }).join('');
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}

// Close menu on outside click
document.addEventListener('click', e => {
  const m = document.getElementById('sideMenu');
  const menuBtn = document.querySelector('[onclick="toggleMenu()"]');
  const exploreBtn = document.getElementById('exploreCatalogBtn');
  if (menuOpen && m && !m.contains(e.target) && menuBtn && !menuBtn.contains(e.target) && !(exploreBtn && exploreBtn.contains(e.target))) {
    menuOpen = false;
    m.style.width = '0'; m.style.opacity = '0'; m.style.padding = '0';
  }
});

// ---- Search ----
function handleSearch(q) {
  const sr = document.getElementById('searchResults');
  if (!sr) return;
  if (!q.trim()) { sr.classList.add('hidden'); return; }
  const results = allProducts.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
  if (!results.length) {
    sr.innerHTML = `<p class="text-txtDim text-sm p-2 text-center">${t('search_not_found')}</p>`;
  } else {
    sr.innerHTML = results.slice(0, 10).map(r =>
      `<a href="product.html?cat=${r.cat}&idx=${r.idx}" class="btn-press w-full text-left px-3 py-2 rounded-lg hover:bg-accent/20 text-sm transition-all block" style="text-decoration:none;color:inherit">${emojis[r.cat]||'📦'} <span class="font-semibold">${r.name}</span><br/><span class="text-xs text-txtDim">${r.price}</span></a>`
    ).join('');
  }
  sr.classList.remove('hidden');
}
function handleSearchEnter() {
  const sr = document.getElementById('searchResults');
  if (sr) sr.querySelector('a')?.click();
}
document.addEventListener('click', e => {
  const sr = document.getElementById('searchResults');
  const si = document.getElementById('searchInput');
  if (sr && !sr.contains(e.target) && e.target !== si) sr.classList.add('hidden');
});

// ---- Config / SDK ----
function applyConfig(cfg) {
  document.body.style.background = cfg.background_color || defaultConfig.background_color;
  document.body.style.color = cfg.text_color || defaultConfig.text_color;
  document.body.style.fontFamily = (cfg.font_family || defaultConfig.font_family) + ', sans-serif';
  const ph = document.getElementById('phoneDisplay');
  if (ph) ph.textContent = cfg.phone_number || defaultConfig.phone_number;
}
if (typeof window.elementSdk !== 'undefined') {
  window.elementSdk.init({
    defaultConfig,
    onConfigChange: async (cfg) => applyConfig(cfg),
    mapToCapabilities: (cfg) => ({
      recolorables: [
        {get:()=>cfg.background_color||defaultConfig.background_color,set:v=>{cfg.background_color=v;window.elementSdk.setConfig({background_color:v})}},
        {get:()=>cfg.surface_color||defaultConfig.surface_color,set:v=>{cfg.surface_color=v;window.elementSdk.setConfig({surface_color:v})}},
        {get:()=>cfg.text_color||defaultConfig.text_color,set:v=>{cfg.text_color=v;window.elementSdk.setConfig({text_color:v})}},
        {get:()=>cfg.accent_color||defaultConfig.accent_color,set:v=>{cfg.accent_color=v;window.elementSdk.setConfig({accent_color:v})}}
      ],
      borderables:[],
      fontEditable:{get:()=>cfg.font_family||defaultConfig.font_family,set:v=>{cfg.font_family=v;window.elementSdk.setConfig({font_family:v})}},
      fontSizeable:{get:()=>cfg.font_size||defaultConfig.font_size,set:v=>{cfg.font_size=v;window.elementSdk.setConfig({font_size:v})}}
    }),
    mapToEditPanelValues:(cfg)=>new Map([['store_name',cfg.store_name||defaultConfig.store_name],['phone_number',cfg.phone_number||defaultConfig.phone_number]])
  });
}

// ---- Init (call on every page) ----
function initShared() {
  updateTexts();
  updateCartBadge();
  // Wrap the lang button for dropdown
  const langBtn = document.getElementById('langBtn');
  if (langBtn && langBtn.parentElement && !document.getElementById('langBtnWrap')) {
    const wrap = document.createElement('div');
    wrap.id = 'langBtnWrap';
    wrap.style.cssText = 'position:relative;display:inline-block';
    langBtn.parentNode.insertBefore(wrap, langBtn);
    wrap.appendChild(langBtn);
  }
  buildLangDropdown();
  updateLangBtn();
  if (window.lucide && lucide.createIcons) lucide.createIcons();
  // Update phone from config
  const cfg = window.elementSdk ? window.elementSdk.config : defaultConfig;
  const ph = document.getElementById('phoneDisplay');
  if (ph) ph.textContent = cfg.phone_number || defaultConfig.phone_number;
}
