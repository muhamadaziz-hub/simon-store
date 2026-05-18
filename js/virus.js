// ===== VIRUS REMOVAL PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderVirusPage();
});

function renderVirusPage() {
  const mc = document.getElementById('mainContent');
  if (!mc) return;

  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="services.html" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <h2 class="text-3xl font-bold">${t('virus_protection')}</h2>
  </div>
  <div class="glass rounded-2xl overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-white/5 bg-white/[.02]">
            <th class="text-left px-4 py-3 font-semibold">${t('virus_type')}</th>
            <th class="text-left px-4 py-3 font-semibold">${t('virus_description')}</th>
            <th class="text-right px-4 py-3 font-semibold">${t('virus_price')}</th>
            <th class="text-right px-4 py-3 font-semibold">${t('virus_action')}</th>
          </tr>
        </thead>
        <tbody>
          ${virusRemoval.map((v,i) => `
          <tr class="${i%2?'bg-white/[.02]':''}">
            <td class="px-4 py-3 font-semibold">${t(v.nameKey)}</td>
            <td class="px-4 py-3 text-txtDim text-xs">${t(v.descKey)}</td>
            <td class="px-4 py-3 text-right text-accent font-bold">${v.cost}</td>
            <td class="px-4 py-3 text-right">
              <button data-namekey="${v.nameKey}" data-price="${v.cost}" data-type="service" data-cat="virus"
                onclick="addToCart({name:t(this.dataset.namekey),price:this.dataset.price,type:this.dataset.type,cat:this.dataset.cat})"
                class="btn-press text-xs bg-accent/20 hover:bg-accent/30 px-2 py-1 rounded-lg transition-all">
                <i data-lucide="plus" style="width:14px;height:14px"></i>
              </button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
  <div class="mt-6 glass rounded-2xl p-6 text-center">
    <p class="text-sm text-txtDim mb-3">⚠️ ${t('virus_warning')}</p>
    <a href="support.html" class="btn-press btn-hover bg-accent/20 hover:bg-accent/30 px-6 py-2 rounded-xl text-sm font-semibold transition-all inline-block" style="text-decoration:none;color:inherit">
      ${t('contact_support')}
    </a>
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}

