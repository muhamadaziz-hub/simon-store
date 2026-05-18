// ===== SUPPORT PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderSupportPage();
});

function renderSupportPage() {
  const cfg = window.elementSdk ? window.elementSdk.config : defaultConfig;
  const mc = document.getElementById('mainContent');
  mc.innerHTML = `
  <div class="flex flex-col items-center justify-center" style="min-height:60vh">
    <span class="text-7xl mb-6 animate-bounce" style="animation-duration:2s">🎧</span>
    <h2 class="text-4xl font-bold mb-4" data-t="support_title">${t('support_title')}</h2>
    <p class="text-txtDim text-lg mb-2" data-t="support_text">${t('support_text')}</p>
    <p class="text-txtDim text-sm mb-8" data-t="support_hours">${t('support_hours')}</p>
    <div class="glass rounded-2xl px-8 py-6 mb-12 text-center">
      <span class="text-lg font-bold">📞 ${cfg.phone_number||defaultConfig.phone_number}</span>
    </div>
    <div class="w-full max-w-md">
      <h3 class="font-bold mb-4 text-lg">${t('support_leave_msg')}</h3>
      <div class="glass rounded-2xl p-6">
        <textarea id="supportMsg" data-tp="support_msg" placeholder="${t('support_msg')}"
          class="bg-surface border border-white/10 rounded-xl px-4 py-3 w-full text-sm focus:outline-none focus:border-accent/50 resize-none"
          rows="4"></textarea>
        <button onclick="sendSupport()"
          class="btn-press btn-hover mt-4 w-full bg-accent hover:bg-accentHover text-white px-4 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
          <i data-lucide="send" style="width:18px;height:18px"></i>
          <span data-t="support_send">${t('support_send')}</span>
        </button>
      </div>
    </div>
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}

function sendSupport() {
  const msg = document.getElementById('supportMsg')?.value;
  if (!msg?.trim()) { alert(t('support_msg')); return; }
  alert(t('order_success') || 'Спасибо! Мы свяжемся с вами.');
  document.getElementById('supportMsg').value = '';
}
