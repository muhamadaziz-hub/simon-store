// ===== CART PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderCartPage();
});

function renderCartPage() {
  const mc = document.getElementById('mainContent');
  const cart = loadCart();

  if (!cart.length) {
    mc.innerHTML = `
    <div class="flex flex-col items-center justify-center text-center" style="min-height:60vh">
      <span class="text-7xl mb-6">🛒</span>
      <h2 class="text-3xl font-bold mb-2">${t('cart_title')}</h2>
      <p class="text-txtDim mb-8">${t('cart_empty')}</p>
      <a href="index.html" class="btn-press btn-hover bg-accent hover:bg-accentHover text-white px-8 py-3 rounded-2xl font-semibold transition-all" style="text-decoration:none">
        ${t('back_to_home')}
      </a>
    </div>`;
    if (window.lucide && lucide.createIcons) lucide.createIcons();
    return;
  }

  const totalNum = cart.reduce((s,c) => {
    const n = parseInt(String(c.price).replace(/\D/g,''), 10);
    return s + (Number.isFinite(n) ? n : 0);
  }, 0);

  mc.innerHTML = `
  <div class="mb-8">
    <h2 class="text-3xl font-bold flex items-center gap-3">🛒 ${t('cart_title')} <span class="text-lg text-txtDim font-normal">(${cart.length})</span></h2>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2">
      <div class="space-y-4" id="cartItemsList">
        ${cart.map(c => `
        <div class="glass rounded-2xl p-6 flex items-center justify-between group">
          <div class="flex items-center gap-4">
            <span class="text-3xl">${emojis[c.cat]||'📦'}</span>
            <div>
              <p class="font-bold">${c.name}</p>
              <p class="text-accent text-sm font-semibold">${c.price}</p>
            </div>
          </div>
          <button onclick="removeFromCart(${c.cartId})"
            class="btn-press text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all px-4 py-2 rounded-lg border border-red-400/30 hover:bg-red-400/10 text-sm font-semibold">
            <i data-lucide="trash-2" style="width:18px;height:18px"></i>
          </button>
        </div>`).join('')}
      </div>
    </div>
    <div class="glass rounded-2xl p-6 h-fit sticky top-[100px]">
      <h3 class="font-bold text-lg mb-4 pb-4 border-b border-white/5">${t('cart_order_summary')}</h3>
      <div class="space-y-3 mb-6">
        <div class="flex justify-between text-sm">
          <span class="text-txtDim">${t('cart_items_count')}</span><span>${cart.length} ${t('cart_items_unit')}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-txtDim">${t('cart_delivery')}</span><span>${t('cart_delivery_val')}</span>
        </div>
      </div>
      <div class="flex justify-between items-center mb-6 pb-6 border-t border-white/5 pt-6">
        <span class="font-bold">${t('cart_total_label')}</span>
        <span class="text-3xl font-bold text-accent">${totalNum.toLocaleString()} сом</span>
      </div>
      <button onclick="placeOrder()"
        class="btn-press btn-hover w-full bg-gradient-to-r from-accent to-accentHover text-white px-6 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-accent/30 flex items-center justify-center gap-2">
        <i data-lucide="check-circle" style="width:20px;height:20px"></i>${t('order_btn')}
      </button>
      <a href="index.html" class="btn-press w-full mt-3 bg-surface hover:bg-white/10 px-6 py-3 rounded-xl font-semibold border border-white/10 transition-all block text-center" style="text-decoration:none;color:inherit">
        ${t('cart_continue')}
      </a>
    </div>
  </div>
  <div id="orderToast" class="hidden fixed bottom-20 left-1/2 -translate-x-1/2 bg-green-600/90 backdrop-blur text-white px-8 py-4 rounded-2xl font-bold shadow-2xl z-50 fade-in max-w-md text-center"></div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}

function removeFromCart(cartId) {
  const cart = loadCart().filter(c => c.cartId !== cartId);
  saveCart(cart);
  updateCartBadge();
  renderCartPage();
}

async function placeOrder() {
  const cart = loadCart();
  if (!cart.length) return;

  // Require login — redirect to auth if not logged in
  const user = getSessionUser();
  if (!user) {
    window.location.href = 'auth.html?redirect=cart';
    return;
  }

  // Show toast
  const toast = document.getElementById('orderToast');
  if (toast) {
    toast.textContent = t('order_success');
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 5000);
  }

  // Send each item to DB
  for (const item of cart) {
    await sendOrderToServer(user, item.name, item.price);
  }

  // Clear cart
  saveCart([]);
  updateCartBadge();
  renderCartPage();
  alert(t('order_saved'));
}

async function sendOrderToServer(user, productName, productPrice) {
  try {
    const response = await fetch(`${AUTH_BACKEND_URL}/place-order`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        username: user.username,
        email: user.email || 'Почта не указана',
        product_name: productName,
        price: productPrice
      })
    });
    if (response.ok) {
      console.log(`Товар "${productName}" записан в таблицу orders!`);
    }
  } catch (error) {
    console.error('Ошибка связи с сервером:', error);
  }
}
