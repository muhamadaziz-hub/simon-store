// ===== PRODUCT DETAIL PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderProductPage();
});

function renderProductPage() {
  const params = new URLSearchParams(window.location.search);
  const catId = params.get('cat');
  const idx = parseInt(params.get('idx'), 10);
  const mc = document.getElementById('mainContent');
  const p = products[catId] && products[catId][idx];

  if (!p) {
    mc.innerHTML = `<div class="flex flex-col items-center justify-center text-center" style="min-height:60vh">
      <span class="text-6xl mb-4">😕</span>
      <h2 class="text-2xl font-bold mb-4">${t('product_not_found')}</h2>
      <a href="index.html" class="bg-accent text-white px-6 py-3 rounded-xl font-semibold" style="text-decoration:none">${t('back_to_home')}</a>
    </div>`;
    if (window.lucide && lucide.createIcons) lucide.createIcons();
    return;
  }

  const catObj = categories.find(c => c.id === catId);
  const imgUrl = p.image_url || getProductImage(p.name, catId);
  const name = (lang === 'ru' ? p.name_ru : p.name_en) || p.name;
  const desc = (lang === 'ru' ? p.description_ru : p.description_en) || p.description || '';

  const specLabels = {
    name: t('name'), mobo: t('motherboard'), cpu: t('processor'),
    gpu: t('gpu'), ssd: t('storage'), price: t('price')
  };
  const specData = [['name',name],['mobo',p.mobo],['cpu',p.cpu],['gpu',p.gpu],['ssd',p.ssd],['price',p.price]]
    .filter(s => s[1] && s[1] !== '-');

  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="category.html?cat=${catId}" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <span class="text-sm text-txtDim">${t(catObj?.tKey||'')}</span>
  </div>
  <div class="glass rounded-3xl p-8 md:p-12 flex flex-col lg:flex-row gap-12">
    <div class="flex-1">
      <h2 class="text-3xl md:text-4xl font-bold mb-8">${name}</h2>
      ${desc ? `<p class="text-txtDim mb-6">${desc}</p>` : ''}
      <div class="space-y-0 mb-8">
        ${specData.map(([k,v])=>`
        <div class="flex items-center justify-between py-3 border-b border-white/5">
          <span class="text-txtDim font-semibold">${specLabels[k]}</span>
          <span class="font-bold">${v}</span>
        </div>`).join('')}
      </div>
      <button onclick="addToCart({name:'${p.name.replace(/'/g,"\\'").replace(/"/g,'&quot;')}',price:'${p.price}',cat:'${catId}',idx:${idx}})"
        class="btn-press btn-hover w-full bg-accent hover:bg-accentHover text-white px-6 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-accent/30 flex items-center justify-center gap-2 text-lg">
        <i data-lucide="shopping-cart" style="width:22px;height:22px"></i>${t('order_btn')}
      </button>
    </div>
    <div class="flex-1 flex flex-col items-center justify-center">
      <div class="w-full aspect-square rounded-3xl bg-gradient-to-br from-accent/20 to-surface overflow-hidden flex items-center justify-center">
        <img src="${imgUrl}" alt="${p.name}"
             style="width:100%;height:100%;object-fit:cover;border-radius:24px"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
        <span style="display:none;font-size:5rem">${emojis[catId]||'📦'}</span>
      </div>
    </div>
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}
