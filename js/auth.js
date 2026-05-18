// ===== AUTH PAGE — only reached when clicking "Оформить заказ" =====
let authMode = 'login';
const redirectTarget = new URLSearchParams(window.location.search).get('redirect') || 'index';

window.addEventListener('DOMContentLoaded', () => {
  // If already logged in, go back to redirect target
  if (getSessionUser()) {
    window.location.href = redirectTarget + '.html';
    return;
  }
  renderAuthScreen('login');
  if (window.lucide && lucide.createIcons) lucide.createIcons();
});

function renderAuthScreen(mode) {
  authMode = mode;
  const root = document.getElementById('authRoot');
  if (!root) return;

  if (mode === 'login') {
    root.innerHTML = `
    <div class="auth-shell">
      <div class="glass auth-card">
        <div class="auth-checkout-note">
          <i data-lucide="shopping-cart" style="width:16px;height:16px"></i>
          ${t('auth_login_note')}
        </div>
        <div class="auth-top-note">
          <i data-lucide="log-in" style="width:18px;height:18px"></i>
          <span>${t('auth_login_header')}</span>
        </div>
        <div class="auth-title">${t('auth_login_title')}</div>
        <div class="auth-subtitle">${t('auth_login_subtitle')}</div>
        <div class="auth-fields">
          <input id="loginUsername" class="auth-input" type="text" placeholder="${t('auth_username')}" autocomplete="username">
          <input id="loginPassword" class="auth-input" type="password" placeholder="${t('auth_password')}" autocomplete="current-password">
        </div>
        <div class="auth-error" id="authError"></div>
        <div class="auth-actions">
          <button class="auth-button auth-button-primary btn-press" onclick="loginUser()">${t('auth_login_button')}</button>
          <button class="auth-button auth-button-secondary btn-press" onclick="renderAuthScreen('register')">${t('auth_register_button')}</button>
          <a href="${redirectTarget}.html" class="auth-button auth-button-secondary btn-press" style="text-align:center;text-decoration:none;display:block">${t('auth_back_to_cart')}</a>
        </div>
      </div>
    </div>`;
    ['loginUsername','loginPassword'].forEach(id => {
      document.getElementById(id)?.addEventListener('keydown', e => { if (e.key==='Enter') loginUser(); });
    });
  }

  if (mode === 'register') {
    root.innerHTML = `
    <div class="auth-shell">
      <div class="glass auth-card">
        <div class="auth-top-note">
          <i data-lucide="user-plus" style="width:18px;height:18px"></i>
          <span>${t('auth_register_top_note')}</span>
        </div>
        <div class="auth-title">${t('auth_register_title')}</div>
        <div class="auth-subtitle">${t('auth_register_subtitle')}</div>
        <div class="auth-fields">
          <input id="regUsername" class="auth-input" type="text" placeholder="${t('auth_username')}" autocomplete="username">
          <input id="regEmail"    class="auth-input" type="email" placeholder="${t('auth_email')}" autocomplete="email">
          <input id="regPassword" class="auth-input" type="password" placeholder="${t('auth_password')}" autocomplete="new-password">
          <input id="regPassword2" class="auth-input" type="password" placeholder="${t('auth_password_confirm')}" autocomplete="new-password">
        </div>
        <div class="auth-error" id="authError"></div>
        <div class="auth-actions">
          <button id="regContinueBtn" class="auth-button auth-button-primary btn-press" disabled onclick="registerUser()">${t('auth_continue')}</button>
          <button class="auth-button auth-button-secondary btn-press" onclick="renderAuthScreen('login')">${t('auth_back_to_login')}</button>
        </div>
      </div>
    </div>`;
    ['regUsername','regEmail','regPassword','regPassword2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', validateRegisterForm); el.addEventListener('keydown', e => { if (e.key==='Enter') registerUser(); }); }
    });
    validateRegisterForm();
  }

  if (window.lucide && lucide.createIcons) lucide.createIcons();
}

function setAuthError(msg) {
  const el = document.getElementById('authError');
  if (el) el.textContent = msg || '';
}

function validateRegisterForm() {
  const u = document.getElementById('regUsername')?.value.trim() || '';
  const e = document.getElementById('regEmail')?.value.trim() || '';
  const p = document.getElementById('regPassword')?.value || '';
  const p2 = document.getElementById('regPassword2')?.value || '';
  const btn = document.getElementById('regContinueBtn');
  const ok = u && e && p && p2 && p === p2;
  if (btn) btn.disabled = !ok;
  if (p && p2 && p !== p2) setAuthError(t('auth_passwords_mismatch'));
  else setAuthError('');
}

async function loginUser() {
  const username = document.getElementById('loginUsername')?.value.trim();
  const password = document.getElementById('loginPassword')?.value;
  if (!username || !password) { setAuthError(t('auth_fill_credentials')); return; }
  try {
    const res = await fetch(`${AUTH_BACKEND_URL}/login`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({username, password})
    });
    const data = await res.json();
    if (!res.ok) { setAuthError(data?.message || t('auth_error_login')); return; }
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      username: data.user.username, email: data.user.email, token: data.token || null
    }));
    window.location.href = redirectTarget + '.html';
  } catch { setAuthError(t('auth_error_connect')); }
}

async function registerUser() {
  const username = document.getElementById('regUsername')?.value.trim();
  const email    = document.getElementById('regEmail')?.value.trim();
  const password = document.getElementById('regPassword')?.value;
  const password2= document.getElementById('regPassword2')?.value;
  if (!username||!email||!password||!password2) { setAuthError(t('auth_fill_all_fields')); return; }
  if (password !== password2) { setAuthError(t('auth_passwords_mismatch')); return; }
  try {
    const res = await fetch(`${AUTH_BACKEND_URL}/register`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({username, email, password})
    });
    const data = await res.json();
    if (!res.ok) { setAuthError(data?.message || t('auth_error_register')); return; }
    // After register → show login with prefilled username
    renderAuthScreen('login');
    const li = document.getElementById('loginUsername');
    if (li) li.value = username;
  } catch { setAuthError(t('auth_error_connect')); }
}
