// ===== PC PRODUCT DETAIL PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderPcProductPage();
});

function renderPcProductPage() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type') || 'office';
  const idx = parseInt(params.get('idx'), 10);
  const b = pcBuilds[type] && pcBuilds[type][idx];
  const mc = document.getElementById('mainContent');

  if (!b) {
    mc.innerHTML = `<div class="flex flex-col items-center justify-center text-center" style="min-height:60vh">
      <span class="text-6xl mb-4">😕</span><h2 class="text-2xl font-bold mb-4">${t('build_not_found')}</h2>
      <a href="pc-builds.html?type=office" class="bg-accent text-white px-6 py-3 rounded-xl font-semibold" style="text-decoration:none">${t('to_builds')}</a>
    </div>`;
    if (window.lucide && lucide.createIcons) lucide.createIcons();
    return;
  }

  const buildName = t(b.nameKey);
  const safeName = buildName.replace(/'/g,"\\'").replace(/"/g,'&quot;');
  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="pc-builds.html?type=${type}" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <h2 class="text-2xl font-bold">${t('pc_builds')}</h2>
  </div>
  <div class="glass rounded-3xl p-8 mb-6">
    <div class="flex flex-col md:flex-row gap-8">
      <div class="flex-1">
        <h1 class="text-3xl font-bold mb-6">${buildName}</h1>
        <div class="space-y-1 mb-8 text-sm">
          <p><span class="font-semibold text-txtDim">${t('processor')}:</span> ${b.cpu}</p>
          <p><span class="font-semibold text-txtDim">${t('gpu')}:</span> ${b.gpu}</p>
          <p><span class="font-semibold text-txtDim">${t('ram')}:</span> ${b.ram}</p>
          <p><span class="font-semibold text-txtDim">${t('storage')}:</span> ${b.ssd}</p>
          <p><span class="font-semibold text-txtDim">${t('motherboard')}:</span> ${b.mobo}</p>
          <p><span class="font-semibold text-txtDim">${t('power_supply')}:</span> ${b.psu}</p>
          <p><span class="font-semibold text-txtDim">${t('case')}:</span> ${b['case']}</p>
        </div>
        <div class="bg-white/[.02] rounded-xl p-4 mb-6">
          <p class="text-sm text-txtDim mb-2 font-semibold">${t('build_usage')}:</p>
          <ul class="space-y-1">
            ${b.specs.map(s=>`<li class="text-sm flex items-start gap-2"><i data-lucide="check" style="width:16px;height:16px;color:#6c5ce7;flex-shrink:0;margin-top:2px"></i>${t(s)}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="flex-1 flex flex-col justify-between">
        <div class="bg-gradient-to-br from-accent/20 to-surface rounded-2xl p-12 flex items-center justify-center mb-6">
          <span class="text-6xl">${type==='office'?'📊':'🎮'}</span>
        </div>
        <p class="text-3xl font-bold text-accent text-center mb-4">${b.price}</p>
        <button onclick="addToCart({name:'${safeName}',price:'${b.price}',type:'build',cat:'${type}',idx:${idx}})"
          class="btn-press btn-hover bg-accent hover:bg-accentHover text-white px-6 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-accent/30 w-full text-center flex items-center justify-center gap-2">
          <i data-lucide="shopping-cart" style="width:20px;height:20px"></i>${t('add_to_cart')}
        </button>
      </div>
    </div>
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}
