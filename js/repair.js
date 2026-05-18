// ===== REPAIR SERVICES PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderRepairPage();
});

function renderRepairPage() {
  const mc = document.getElementById('mainContent');
  if (!mc) return;

  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="services.html" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <h2 class="text-3xl font-bold">${t('repair_service')}</h2>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    ${repairServices.map(r => `
    <div class="glass rounded-2xl p-6 card-hover">
      <h3 class="font-bold text-lg mb-2">${t(r.nameKey)}</h3>
      <p class="text-txtDim text-sm mb-4">${t(r.descKey)}</p>
      <div class="flex items-center justify-between">
        <span class="font-semibold text-accent">${r.cost}</span>
        <button data-namekey="${r.nameKey}" data-price="${r.cost}" data-type="service" data-cat="repair"
          onclick="addToCart({name:t(this.dataset.namekey),price:this.dataset.price,type:this.dataset.type,cat:this.dataset.cat})"
          class="btn-press text-xs bg-accent/20 hover:bg-accent/30 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1">
          <i data-lucide="plus" style="width:14px;height:14px"></i>${t('add')}
        </button>
      </div>
    </div>`).join('')}
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}

