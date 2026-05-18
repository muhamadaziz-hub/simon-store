// ===== CATEGORY PAGE =====
window.addEventListener('DOMContentLoaded', () => {
  initShared();
  renderCategoryPage();
});

function renderCategoryPage() {
  const params = new URLSearchParams(window.location.search);
  const catId = params.get('cat') || 'laptops';
  const mc = document.getElementById('mainContent');
  const items = products[catId] || [];
  const catObj = categories.find(c => c.id === catId);

  mc.innerHTML = `
  <div class="mb-8 flex items-center gap-3">
    <a href="index.html" class="btn-press glass rounded-xl px-3 py-2 btn-hover" style="text-decoration:none;color:inherit">
      <i data-lucide="arrow-left" style="width:20px;height:20px"></i>
    </a>
    <h2 class="text-3xl font-bold">${emojis[catId]||'📦'} ${t(catObj?.tKey||'cat_home')}</h2>
    <span class="text-txtDim text-sm ml-auto">${items.length} ${t('products')}</span>
  </div>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
    ${items.map((p,i) => {
      if (window.adminPendingDeletes && window.adminPendingDeletes.includes(p.id)) return '';
      const imgUrl = p.image_url || getProductImage(p.name, catId);
      const isNew = p.isNew ? 'admin-new-card' : '';
      const name = (lang === 'ru' ? p.name_ru : p.name_en) || p.name;

      return `
      <div class="relative group fade-in" style="animation-delay:${i*30}ms"
           ${window.isAdminMode ? `draggable="true" ondragstart="handleDragStart(event, '${catId}', ${i})" ondragover="handleDragOver(event)" ondrop="handleDrop(event, '${catId}', ${i})"` : ''}>
        <a href="product.html?cat=${catId}&idx=${i}" class="card-hover glass rounded-2xl overflow-hidden text-left btn-press group block ${isNew}" style="text-decoration:none;color:inherit">
          <div class="product-img group-hover:scale-105 transition-transform" style="font-size:0">
            <img src="${imgUrl}" alt="${name}" loading="lazy"
                 style="width:100%;height:100%;object-fit:cover;border-radius:20px 20px 0 0"
                 onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
            <span class="emoji-fallback" style="display:none;font-size:3.5rem">${emojis[catId]||'📦'}</span>
          </div>
          <div class="p-4">
            <p class="text-sm font-semibold leading-tight line-clamp-2 group-hover:text-accent transition-colors">${name}</p>
            <p class="text-accent font-bold mt-2 text-lg">${p.price}</p>
          </div>
        </a>
        ${window.isAdminMode && window.isDeleteMode ? `<button onclick="deleteCard('${catId}', ${i}, '${p.id||''}')" class="delete-overlay"><i data-lucide="x" class="w-4 h-4"></i></button>` : ''}
      </div>`;
    }).join('')}
  </div>`;
  if (window.lucide && lucide.createIcons) lucide.createIcons();
}
