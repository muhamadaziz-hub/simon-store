// ===== PC BUILDS PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderPcBuildsPage();
});

function renderPcBuildsPage() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type') || 'office';
  const builds = pcBuilds[type] || [];
  const title = type === 'office' ? t('pc_office') : t('pc_gaming');
  const mc = document.getElementById('mainContent');

  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="services.html" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <div>
      <h2 class="text-3xl font-bold">${t('pc_builds')}</h2>
      <p class="text-txtDim text-sm">${title}</p>
    </div>
    <div class="ml-auto flex gap-2">
      <a href="pc-builds.html?type=office" class="btn-press px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${type==='office'?'bg-accent text-white border-accent':'bg-surface border-white/10 hover:bg-accent/20'}" style="text-decoration:none;color:inherit">
        ${t('pc_office')}
      </a>
      <a href="pc-builds.html?type=gaming" class="btn-press px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${type==='gaming'?'bg-accent text-white border-accent':'bg-surface border-white/10 hover:bg-accent/20'}" style="text-decoration:none;color:inherit">
        ${t('pc_gaming')}
      </a>
    </div>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    ${builds.map((b,i) => `
    <a href="pc-product.html?type=${type}&idx=${i}" class="card-hover glass rounded-2xl overflow-hidden text-left btn-press group" style="text-decoration:none;color:inherit">
      <div class="p-6 border-b border-white/5">
        <div class="text-5xl mb-3 text-accent group-hover:scale-110 transition-transform">${type==='office'?'📊':'🎮'}</div>
        <h3 class="font-bold text-lg leading-tight">${t(b.nameKey)}</h3>
      </div>
      <div class="p-6 bg-white/[.02]">
        <div class="space-y-2 text-sm mb-4">
          <p><span class="text-txtDim">${t('processor')}:</span> ${b.cpu}</p>
          <p><span class="text-txtDim">${t('gpu')}:</span> ${b.gpu}</p>
          <p><span class="text-txtDim">${t('ram')}:</span> ${b.ram}</p>
        </div>
        <div class="space-y-2 text-sm text-txtDim mb-4">
          ${b.specs.map(specKey => `<p>• ${t(specKey)}</p>`).join('')}
        </div>
        <div class="flex items-end justify-between">
          <span class="text-2xl font-bold text-accent">${b.price}</span>
          <i data-lucide="arrow-right" style="width:20px;height:20px;color:#6c5ce7"></i>
        </div>
      </div>
    </a>`).join('')}
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}
