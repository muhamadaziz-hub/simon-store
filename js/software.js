// ===== SOFTWARE INSTALL PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderSoftwarePage();
});

function renderSoftwarePage() {
  const mc = document.getElementById('mainContent');
  if (!mc) return;

  const tableHeaders = [
    'software_table_name',
    'software_table_description',
    'software_table_cost',
    'software_table_action'
  ];

  const cards = [
    {icon:'⚙️', titleKey:'software_card_windows', nameKey:'software_cart_name_windows', price:'1300 сом'},
    {icon:'📦', titleKey:'software_card_package', nameKey:'software_cart_name_package', price:'2200 сом'},
    {icon:'🔧', titleKey:'software_card_full_setup', nameKey:'software_cart_name_full_setup', price:'3100 сом'}
  ];

  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="services.html" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <h2 class="text-3xl font-bold" data-t="soft_install">${t('soft_install')}</h2>
  </div>
  <div class="glass rounded-2xl overflow-hidden mb-6">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-white/5 bg-white/[.02]">
            ${tableHeaders.map(key => `<th class="text-left px-4 py-3 font-semibold">${t(key)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${softwareInstall.map((s,i) => `
          <tr class="${i%2?'bg-white/[.02]':''}">
            <td class="px-4 py-3 font-semibold">${t(s.nameKey)}</td>
            <td class="px-4 py-3 text-txtDim text-xs">${t(s.descKey)}</td>
            <td class="px-4 py-3 text-right text-accent font-bold">${s.cost}</td>
            <td class="px-4 py-3 text-right">
              <button data-namekey="${s.nameKey}" data-price="${s.cost}" data-type="service" data-cat="software"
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
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
    ${cards.map(card => `
      <button data-namekey="${card.nameKey}" data-price="${card.price}" data-type="service" data-cat="software"
        onclick="addToCart({name:t(this.dataset.namekey),price:this.dataset.price,type:this.dataset.type,cat:this.dataset.cat})"
        class="glass rounded-2xl p-4 text-center transition-all hover:scale-[1.01] btn-press">
        <div class="text-3xl mb-2">${card.icon}</div>
        <p class="font-semibold mb-1">${t(card.titleKey)}</p>
        <p class="text-accent font-bold">${card.price}</p>
      </button>`).join('')}
  </div>`;

  if (window.lucide && lucide.createIcons) lucide.createIcons();
}
