// ===== SERVICES PAGE =====
const cards = [
  {icon:'🔨', titleKey:'service_pc', descKey:'service_pc_desc'},
  {icon:'🔧', titleKey:'service_repair', descKey:'service_repair_desc'},
  {icon:'💿', titleKey:'service_soft', descKey:'service_soft_desc'},
  {icon:'🛡️', titleKey:'service_virus', descKey:'service_virus_desc'}
];

window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderServicesPage();
});

function renderServicesPage() {
  const mc = document.getElementById('mainContent');
  mc.innerHTML = `
  <div class="mb-8">
    <h2 class="text-4xl font-bold mb-2" data-t="services_title">${t('services_title')}</h2>
    <p class="text-txtDim" data-t="services_sub">${t('services_sub')}</p>
  </div>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    ${cards.map(card => `
    <a href="${card.titleKey === 'service_pc' ? 'pc-builds.html?type=office' : card.titleKey === 'service_repair' ? 'repair.html' : card.titleKey === 'service_soft' ? 'software.html' : 'virus.html'}" class="card-hover glass rounded-2xl p-6 text-left group" style="text-decoration:none;color:inherit">
      <div class="text-5xl mb-3 group-hover:scale-110 transition-transform">${card.icon}</div>
      <h3 class="font-bold text-lg mb-2">${t(card.titleKey)}</h3>
      <p class="text-txtDim text-sm mb-3">${t(card.descKey)}</p>
      <div class="flex items-center gap-2 text-accent"><span class="text-sm">→</span></div>
    </a>`).join('')}
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}
