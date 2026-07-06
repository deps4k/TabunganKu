// app.js
// ================================================================
// APP.JS - MAIN APPLICATION CONTROLLER
// ================================================================

// ================================================================
// SETTINGS MODAL
// ================================================================

function showSettingsModal() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const savedLang = localStorage.getItem('language') || 'id';
    const savedAccent = localStorage.getItem('accent') || 'blue';

    document.getElementById('settingsModalBody').innerHTML = `
        <div class="settings-list">
            <label class="settings-row">
                <span>
                    <strong><i class="bi bi-moon me-2"></i><span data-i18n="dark_mode">Mode Gelap</span></strong>
                    <small data-i18n="dark_mode_desc">Aktifkan tema gelap untuk kenyamanan mata.</small>
                </span>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="themeToggle" ${!isLight ? 'checked' : ''} onchange="toggleTheme()">
                </div>
            </label>
            <label class="settings-row">
                <span>
                    <strong><i class="bi bi-globe me-2"></i><span data-i18n="language">Bahasa</span></strong>
                    <small data-i18n="language_desc">Pilih bahasa aplikasi.</small>
                </span>
                <select class="form-select form-select-sm" style="width:auto;" id="languageSelect" onchange="changeLanguage(this.value)">
                    <option value="id" ${savedLang === 'id' ? 'selected' : ''}>Indonesia</option>
                    <option value="en" ${savedLang === 'en' ? 'selected' : ''}>English</option>
                </select>
            </label>
            <label class="settings-row">
                <span>
                    <strong><i class="bi bi-palette me-2"></i><span data-i18n="accent_color">Warna Aksen</span></strong>
                    <small data-i18n="accent_color_desc">Pilih warna aksen aplikasi.</small>
                </span>
                <div class="d-flex gap-2">
                    <div class="color-option" style="background:#2563eb;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${savedAccent === 'blue' ? 'white' : 'transparent'};" onclick="changeAccent('blue')" data-color="blue"></div>
                    <div class="color-option" style="background:#10b981;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${savedAccent === 'green' ? 'white' : 'transparent'};" onclick="changeAccent('green')" data-color="green"></div>
                    <div class="color-option" style="background:#8b5cf6;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${savedAccent === 'purple' ? 'white' : 'transparent'};" onclick="changeAccent('purple')" data-color="purple"></div>
                    <div class="color-option" style="background:#f59e0b;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${savedAccent === 'orange' ? 'white' : 'transparent'};" onclick="changeAccent('orange')" data-color="orange"></div>
                </div>
            </label>
        </div>
        <div class="mt-3">
            <button class="btn btn-danger w-100" onclick="resetAllData()"><span data-i18n="reset_all_data">Reset Semua Data</span></button>
        </div>
    `;
    applyTranslations();
    document.getElementById('settingsModal').classList.add('open');
}

// ================================================================
// APP INITIALIZATION
// ================================================================

async function initApp() {
    console.log('Initializing app...');

    if (window._appInitialized) {
        console.log('App already initialized, skipping...');
        return;
    }
    window._appInitialized = true;

    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedAccent = localStorage.getItem('accent') || 'blue';
    const savedLang = localStorage.getItem('language') || 'id';

    document.documentElement.setAttribute('data-theme', savedTheme);
    document.body.setAttribute('data-theme', savedTheme);
    currentLanguage = savedLang;
    changeAccent(savedAccent);

    await openDB();
    console.log('Database opened');

    attachModalOverlayClose();
    updateThemeToggle();

    renderDashboard();
    console.log('App initialized');
}

// ================================================================
// EXPOSE FUNCTIONS
// ================================================================

window.showSettingsModal = showSettingsModal;
window.initApp = initApp;

console.log('App.js loaded');