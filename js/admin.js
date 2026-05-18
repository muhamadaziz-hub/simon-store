/**
 * SIMON Store — Admin Panel Logic
 */

(function() {
    window.isAdminMode = sessionStorage.getItem('simon_admin_v1') === 'true';
    window.adminPendingDeletes = [];
    window.adminPendingAdds = [];

    function initAdmin() {
        injectLoginButton();
        if (window.isAdminMode) {
            activateAdminMode();
        }
    }

    function injectLoginButton() {
        if (document.getElementById('adminLoginBtn')) return;
        const btn = document.createElement('button');
        btn.id = 'adminLoginBtn';
        btn.className = 'fixed bottom-20 right-4 z-50 bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all shadow-lg';
        btn.setAttribute('data-t', 'admin_login_btn');
        btn.textContent = t('admin_login_btn');
        btn.onclick = openAdminLoginModal;
        document.body.appendChild(btn);

        // Hide if already in admin mode
        if (window.isAdminMode) btn.style.display = 'none';
    }

    function openAdminLoginModal() {
        const modalHtml = `
            <div id="adminModal" class="admin-modal-backdrop">
                <div class="admin-modal-card glass p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <h2 class="text-2xl font-bold mb-6 text-center" data-t="admin_modal_title">${t('admin_modal_title')}</h2>
                    <div class="space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_username">${t('admin_username')}</label>
                            <input type="text" id="adminUser" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent" placeholder="${t('admin_username')}">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_password">${t('admin_password')}</label>
                            <input type="password" id="adminPass" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent" placeholder="${t('admin_password')}">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_confirm_password">${t('admin_confirm_password')}</label>
                            <input type="password" id="adminConfirmPass" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent" placeholder="${t('admin_confirm_password')}">
                        </div>
                        <div id="adminLoginError" class="text-red-500 text-xs hidden"></div>
                        <div class="flex gap-3 pt-4">
                            <button onclick="closeAdminModal()" class="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm font-bold hover:bg-white/5 transition-all" data-t="admin_cancel">${t('admin_cancel')}</button>
                            <button onclick="handleAdminLogin()" class="flex-1 bg-accent hover:bg-accentHover text-white px-4 py-3 rounded-xl text-sm font-bold transition-all" data-t="admin_login_btn_submit">${t('admin_login_btn_submit')}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        setTimeout(() => document.getElementById('adminModal').classList.add('active'), 10);
    }

    window.closeAdminModal = function() {
        const modal = document.getElementById('adminModal');
        if (!modal) return;
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    };

    window.handleAdminLogin = function() {
        const u = document.getElementById('adminUser').value;
        const p = document.getElementById('adminPass').value;
        const cp = document.getElementById('adminConfirmPass').value;
        const err = document.getElementById('adminLoginError');

        if (u === 'admin' && p === 'weri@7879_Di00' && p === cp) {
            window.isAdminMode = true;
            sessionStorage.setItem('simon_admin_v1', 'true');
            closeAdminModal();
            const loginBtn = document.getElementById('adminLoginBtn');
            if (loginBtn) loginBtn.style.display = 'none';
            activateAdminMode();
        } else {
            err.textContent = t('admin_wrong_credentials');
            err.classList.remove('hidden');
        }
    };

    function activateAdminMode() {
        console.log("Admin Mode Activated");
        injectAdminToolbar();
        document.body.classList.add('admin-mode');
        loadAdminData();
        if (window.renderIndexPage) renderIndexPage(); // Re-render if on main page
        if (window.renderCategoryPage) renderCategoryPage();
    }

    async function loadAdminData() {
        // Load from localStorage
        const storedCards = JSON.parse(localStorage.getItem('simon_admin_cards_v1') || '[]');
        const storedDeletes = JSON.parse(localStorage.getItem('simon_admin_deletes_v1') || '[]');

        window.adminPendingDeletes = storedDeletes;

        // Fetch from backend
        try {
            const res = await fetch(`${AUTH_BACKEND_URL}/admin/cards`);
            const serverCards = await res.json();

            // Merge with products
            serverCards.forEach(card => {
                if (!products[card.category]) products[card.category] = [];
                // Avoid duplicates
                if (!products[card.category].find(p => p.id === card.id)) {
                    products[card.category].push({
                        ...card,
                        name_ru: card.name,
                        name_en: card.name
                    });
                }
            });
        } catch (e) { console.error("Failed to fetch admin cards:", e); }

        updateAllProducts();

        if (typeof window.renderCategoryPage === 'function') renderCategoryPage();
        if (typeof window.renderIndexPage === 'function') renderIndexPage();
    }

    function updateAllProducts() {
        if (typeof allProducts !== 'undefined') {
            allProducts.length = 0;
            Object.keys(products).forEach(cat => {
                products[cat].forEach((p, i) => {
                    const isDeleted = window.adminPendingDeletes.includes(p.id) ||
                                      window.adminPendingDeletes.includes(`${cat}_${i}`);
                    if (!isDeleted) {
                        allProducts.push({ ...p, cat, idx: i });
                    }
                });
            });
        }
    }

    function injectAdminToolbar() {
        if (document.getElementById('adminToolbar')) return;
        const toolbar = document.createElement('div');
        toolbar.id = 'adminToolbar';
        toolbar.className = 'fixed right-4 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3';

        const actions = [
            { id: 'addCard', icon: 'plus-square', tKey: 'admin_add_card', action: 'openAddCardModal' },
            { id: 'deleteMode', icon: 'trash-2', tKey: 'admin_delete_card', action: 'toggleDeleteMode' },
            { id: 'addSearch', icon: 'search', tKey: 'admin_add_search', action: 'toggleSearch' },
            { id: 'addTab', icon: 'layout', tKey: 'admin_add_tab', action: 'openAddTabModal' },
            { id: 'saveChanges', icon: 'save', tKey: 'admin_save', action: 'saveAdminChanges' },
            { id: 'resetChanges', icon: 'rotate-ccw', tKey: 'admin_reset', action: 'resetAdminChanges' },
            { id: 'logoutAdmin', icon: 'log-out', tKey: 'admin_logout', action: 'logoutAdmin' }
        ];

        toolbar.innerHTML = `
            <div id="adminToolbarContent" class="hidden flex-col gap-3 mb-3">
                ${actions.map(a => `
                    <button onclick="${a.action}()" class="admin-tool-btn bg-surface border border-white/10 shadow-xl group">
                        <i data-lucide="${a.icon}" class="w-5 h-5"></i>
                        <span class="admin-tooltip" data-t="${a.tKey}">${t(a.tKey)}</span>
                    </button>
                `).join('')}
            </div>
            <button id="crownBtn" onclick="toggleAdminToolbar()" class="w-14 h-14 rounded-full bg-accent hover:bg-accentHover text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95">
                <i data-lucide="crown" class="w-7 h-7"></i>
            </button>
        `;
        document.body.appendChild(toolbar);
        if (window.lucide) lucide.createIcons();
    }

    window.toggleAdminToolbar = function() {
        const content = document.getElementById('adminToolbarContent');
        const isHidden = content.classList.contains('hidden');
        if (isHidden) {
            content.classList.remove('hidden');
            content.classList.add('flex');
            // Animation would go here
        } else {
            content.classList.add('hidden');
            content.classList.remove('flex');
        }
    };

    window.openAddCardModal = function() {
        const modalHtml = `
            <div id="addCardModal" class="admin-modal-backdrop">
                <div class="admin-modal-card glass p-8 rounded-3xl border border-white/10 shadow-2xl max-h-[90vh] overflow-auto">
                    <h2 class="text-2xl font-bold mb-6 text-center" data-t="admin_add_card">${t('admin_add_card')}</h2>
                    <div class="space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_card_name">${t('admin_card_name')}</label>
                            <input type="text" id="newCardName" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm" required>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_card_category">${t('admin_card_category')}</label>
                            <select id="newCardCat" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm">
                                ${categories.map(c => `<option value="${c.id}">${t(c.tKey)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_card_desc">${t('admin_card_desc')} (RU)</label>
                            <textarea id="newCardDescRu" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm h-24"></textarea>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_card_desc">${t('admin_card_desc')} (EN)</label>
                            <textarea id="newCardDescEn" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm h-24"></textarea>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_card_price">${t('admin_card_price')}</label>
                            <input type="text" id="newCardPrice" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="15 990 сом">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim" data-t="admin_card_image">${t('admin_card_image')}</label>
                            <input type="text" id="newCardImg" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm">
                        </div>
                        <div class="flex gap-3 pt-4">
                            <button onclick="closeAddCardModal()" class="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm font-bold hover:bg-white/5 transition-all" data-t="admin_cancel">${t('admin_cancel')}</button>
                            <button onclick="handleAddCardSubmit()" class="flex-1 bg-accent hover:bg-accentHover text-white px-4 py-3 rounded-xl text-sm font-bold transition-all" data-t="admin_add_card">${t('admin_add_card')}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        setTimeout(() => document.getElementById('addCardModal').classList.add('active'), 10);
    };

    window.closeAddCardModal = function() {
        const modal = document.getElementById('addCardModal');
        if (!modal) return;
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    };

    window.handleAddCardSubmit = function() {
        const name = document.getElementById('newCardName').value;
        const cat = document.getElementById('newCardCat').value;
        const descRu = document.getElementById('newCardDescRu').value;
        const descEn = document.getElementById('newCardDescEn').value;
        const price = document.getElementById('newCardPrice').value;
        const img = document.getElementById('newCardImg').value;

        if (!name) return alert('Name is required');

        const newCard = {
            id: 'temp_' + Date.now(),
            name: name,
            name_ru: name,
            name_en: name,
            category: cat,
            description_ru: descRu,
            description_en: descEn,
            price: price,
            image_url: img,
            isNew: true
        };

        // Add to global products array
        if (!products[cat]) products[cat] = [];
        products[cat].push(newCard);
        window.adminPendingAdds.push(newCard);

        updateAllProducts();

        closeAddCardModal();

        // Re-render
        if (typeof window.renderIndexPage === 'function') renderIndexPage();
        if (typeof window.renderCategoryPage === 'function') renderCategoryPage();

        showAddedToast();
    };

    window.toggleDeleteMode = function() {
        window.isDeleteMode = !window.isDeleteMode;
        const btn = document.querySelector('[onclick="toggleDeleteMode()"]');
        if (window.isDeleteMode) {
            btn.classList.add('bg-red-500/20', 'border-red-500/50');
        } else {
            btn.classList.remove('bg-red-500/20', 'border-red-500/50');
        }
        if (typeof window.renderCategoryPage === 'function') renderCategoryPage();
    };

    window.handleDragStart = function(e, cat, idx) {
        e.dataTransfer.setData('text/plain', JSON.stringify({ cat, idx }));
        e.dataTransfer.effectAllowed = 'move';
    };

    window.handleDragOver = function(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    window.handleDrop = function(e, cat, targetIdx) {
        e.preventDefault();
        const data = JSON.parse(e.dataTransfer.getData('text/plain'));
        if (data.cat !== cat) return; // Only allow drag within same category

        const items = products[cat];
        const item = items.splice(data.idx, 1)[0];
        items.splice(targetIdx, 0, item);

        // Mark as pending position change
        window.adminPendingPositions = true;

        if (typeof window.renderCategoryPage === 'function') renderCategoryPage();
    };

    window.saveAdminChanges = async function() {
        // Save pending deletes
        for (const id of window.adminPendingDeletes) {
            if (id.toString().includes('_')) {
                // It was a default product marked by cat_idx
            } else {
                try {
                    await fetch(`${AUTH_BACKEND_URL}/admin/cards/${id}`, { method: 'DELETE' });
                } catch (e) { console.error(e); }
            }
        }

        // Save pending adds
        for (const card of window.adminPendingAdds) {
            try {
                const res = await fetch(`${AUTH_BACKEND_URL}/admin/cards`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: card.name,
                        category: card.category,
                        description: card.description_ru,
                        price: card.price,
                        image_url: card.image_url,
                        position: 0 // logic for position needs to be more robust
                    })
                });
                const data = await res.json();
                card.id = data.id;
                delete card.isNew;
            } catch (e) { console.error(e); }
        }

        // Persist to local storage
        localStorage.setItem('simon_admin_cards_v1', JSON.stringify(Object.values(products).flat().filter(p => p.id && !p.id.startsWith('temp_'))));
        localStorage.setItem('simon_admin_deletes_v1', JSON.stringify(window.adminPendingDeletes));

        window.adminPendingAdds = [];
        window.adminPendingDeletes = [];
        window.adminPendingPositions = false;

        alert(t('admin_saved_ok'));
        if (typeof window.renderCategoryPage === 'function') renderCategoryPage();
    };

    window.resetAdminChanges = function() {
        window.adminPendingAdds = [];
        window.adminPendingDeletes = [];
        window.adminPendingPositions = false;
        location.reload(); // Simplest way to reset everything
    };

    window.logoutAdmin = function() {
        window.isAdminMode = false;
        sessionStorage.removeItem('simon_admin_v1');
        location.reload();
    };

    window.toggleSearch = function() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            const parent = searchInput.parentElement;
            parent.classList.toggle('hidden');
            parent.classList.toggle('sm:block');
        }
    };

    window.openAddTabModal = function() {
        const modalHtml = `
            <div id="addTabModal" class="admin-modal-backdrop">
                <div class="admin-modal-card glass p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <h2 class="text-2xl font-bold mb-6 text-center" data-t="admin_add_tab">${t('admin_add_tab')}</h2>
                    <div class="space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim">Tab Name (RU)</label>
                            <input type="text" id="newTabNameRu" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium text-txtDim">Tab ID (slug)</label>
                            <input type="text" id="newTabId" class="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder="e.g. accessories">
                        </div>
                        <div class="flex gap-3 pt-4">
                            <button onclick="closeAddTabModal()" class="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm font-bold hover:bg-white/5 transition-all" data-t="admin_cancel">${t('admin_cancel')}</button>
                            <button onclick="handleAddTabSubmit()" class="flex-1 bg-accent hover:bg-accentHover text-white px-4 py-3 rounded-xl text-sm font-bold transition-all">Add</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        setTimeout(() => document.getElementById('addTabModal').classList.add('active'), 10);
    };

    window.closeAddTabModal = function() {
        const modal = document.getElementById('addTabModal');
        if (!modal) return;
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    };

    window.handleAddTabSubmit = function() {
        const nameRu = document.getElementById('newTabNameRu').value;
        const id = document.getElementById('newTabId').value;
        if (!nameRu || !id) return alert('Fill all fields');

        const tKey = 'cat_' + id;
        T.ru[tKey] = nameRu;
        T.en[tKey] = nameRu;
        // Fallback for others
        T.kg[tKey] = nameRu; T.zh[tKey] = nameRu; T.ja[tKey] = nameRu;

        categories.push({ id, icon: 'package', tKey });
        products[id] = [];

        closeAddTabModal();
        if (typeof renderIndexPage === 'function') renderIndexPage();
        alert('Category added successfully!');
    };

    window.deleteCard = function(cat, idx, id) {
        if (id && id.toString().startsWith('temp_')) {
            // New card not yet saved, just remove from memory
            products[cat].splice(idx, 1);
            window.adminPendingAdds = window.adminPendingAdds.filter(p => p.id !== id);
        } else {
            // Existing card or admin-added card already in DB
            window.adminPendingDeletes.push(id || `${cat}_${idx}`);
        }
        updateAllProducts();
        if (typeof window.renderCategoryPage === 'function') renderCategoryPage();
    };

    // Export to global scope
    window.initAdmin = initAdmin;

    // Run on load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAdmin);
    } else {
        initAdmin();
    }

    // Call loadAdminData even if not in admin mode to show admin-added products
    loadAdminData();
})();
