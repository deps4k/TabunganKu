// load.js
function getSidebarHTML() {
    return `
        <div class="sidebar-header">
            <a class="brand-mark" href="/index.html" aria-label="TabunganKu dashboard">
                <img class="avatar-img avatar-md sidebar-user-avatar" src="/Brand.png" alt="">
                <span class="brand-copy">
                    <span class="brand-title">TabunganKu V3</span>
                    <span class="brand-subtitle">TabunganKu Finance</span>
                </span>
            </a>
        </div>

        <nav class="sidebar-nav">
            <a class="nav-link active" href="/index.html" aria-current="page">
                <span class="nav-icon"><i class="bi bi-speedometer2" aria-hidden="true"></i></span>
                <span class="nav-text" data-i18n="dashboard">Dashboard</span>
            </a>
            <a class="nav-link" href="/transactions.html">
                <span class="nav-icon"><i class="bi bi-list-ul" aria-hidden="true"></i></span>
                <span class="nav-text" data-i18n="transactions">Transaksi</span>
            </a>
            <a class="nav-link" href="/wishlist.html">
                <span class="nav-icon"><i class="bi bi-bullseye" aria-hidden="true"></i></span>
                <span class="nav-text" data-i18n="wishlist">Target</span>
            </a>
            <a class="nav-link" href="/notes.html">
                <span class="nav-icon"><i class="bi bi-book" aria-hidden="true"></i></span>
                <span class="nav-text" data-i18n="notes">Catatan</span>
            </a>
            <a class="nav-link" href="/profile.html">
                <span class="nav-icon"><i class="bi bi-person" aria-hidden="true"></i></span>
                <span class="nav-text" data-i18n="profile">Profil</span>
            </a>
            <a class="nav-link" href="/settings.html">
                <span class="nav-icon"><i class="bi bi-gear" aria-hidden="true"></i></span>
                <span class="nav-text" data-i18n="settings">Settings</span>
            </a>
        </nav>
    `;
}

function getNavbarHTML() {
    return `
        <div class="container-fluid px-3 px-lg-4">
            <button class="sidebar-toggle" type="button" data-sidebar-toggle aria-controls="adminSidebar" aria-expanded="true"
                aria-label="Toggle sidebar">
                <span></span>
                <span></span>
                <span></span>
            </button>

            <form class="d-none d-md-flex ms-3 flex-grow-1" role="search">
                <input class="form-control search-input" type="search" placeholder="Search..." aria-label="Search">
            </form>

            <span class="profile-name d-none d-sm-inline" id="navbarNameDisplay">👤 Pengguna</span>

            <div class="navbar-actions ms-auto">
                <button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch color theme"
                    title="Switch color theme" onclick="toggleTheme()">
                    <i class="bi bi-moon-stars" data-theme-icon aria-hidden="true"></i>
                </button>
                <button class="icon-button" type="button" onclick="showSettingsModal()" title="Settings">
                    <i class="bi bi-gear" aria-hidden="true"></i>
                </button>
                <div class="dropdown">
                    <button class="profile-button dropdown-toggle" type="button" data-bs-toggle="dropdown"
                        aria-expanded="false">
                        <img class="avatar-img avatar-sm" src="/avatar.jpg" alt="Profile">
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><a class="dropdown-item" href="/profile.html"><i class="bi bi-person me-2"></i> Profile</a></li>
                        <li><a class="dropdown-item" href="/settings.html"><i class="bi bi-gear me-2"></i> Settings</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item" href="#" onclick="resetAllData()"><i class="bi bi-trash me-2 text-danger"></i> Reset Data</a></li>
                    </ul>
                </div>
            </div>
        </div>
    `;
}

let appInitialized = false;

document.addEventListener('DOMContentLoaded', function () {
    console.log('Loading sidebar & navbar...');

    // Pastikan t() tersedia
    if (typeof t === 'undefined') {
        console.warn('t() function not available, using fallback');
        window.t = function(key) { return key; };
    }

    // LOAD SIDEBAR
    const sidebar = document.getElementById('adminSidebar');
    if (sidebar) {
        sidebar.innerHTML = getSidebarHTML();
    }

    // LOAD NAVBAR
    const navbar = document.getElementById('adminNavbar');
    if (navbar) {
        navbar.innerHTML = getNavbarHTML();
    }


    // SIDEBAR TOGGLE
    const sidebarToggle = document.querySelector('[data-sidebar-toggle]');
    const sidebarBackdrop = document.querySelector('.sidebar-backdrop');
    const body = document.body;

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            body.classList.toggle('sidebar-open');
            const expanded = body.classList.contains('sidebar-open');
            this.setAttribute('aria-expanded', String(expanded));
        });
    }

    if (sidebarBackdrop) {
        sidebarBackdrop.addEventListener('click', function () {
            body.classList.remove('sidebar-open');
            if (sidebarToggle) {
                sidebarToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // DARK MODE
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.body.setAttribute('data-theme', savedTheme);

    // LANGUAGE
    const savedLang = localStorage.getItem('language') || 'id';
    currentLanguage = savedLang;
    const langSelect = document.getElementById('languageSelect');
    if (langSelect) langSelect.value = savedLang;

    // ACCENT
    const savedAccent = localStorage.getItem('accent') || 'blue';
    currentAccent = savedAccent;
    changeAccent(savedAccent);

    // APPLY TRANSLATIONS
    applyTranslations();
    updateThemeToggle();

    // ============================================================
    // INIT PER HALAMAN
    // ============================================================
    if (appInitialized) {
        console.log('App already initialized, skipping...');
        return;
    }

    setTimeout(async function () {
        try {
            await openDB();
            console.log('Database opened');

            const path = window.location.pathname;
            console.log('Current page:', path);

            if (path.includes('wishlist.html')) {
                await renderWishlistFull();
            } else if (path.includes('transactions.html')) {
                await renderTransactionsFull();
            } else if (path.includes('notes.html')) {
                await renderNotesPage();
            } else if (path.includes('profile.html')) {
                if (typeof renderProfileDirect === 'function') {
                    await renderProfileDirect();
                } else {
                    await renderProfile();
                }
            } else if (path.includes('settings.html')) {
                renderSettingsPage();
            } else {
                await renderDashboard();
            }

            appInitialized = true;
            console.log('App initialized successfully!');

        } catch (error) {
            console.error('Init error:', error);
            if (typeof renderDashboard === 'function') {
                renderDashboard();
                appInitialized = true;
            }
        }
    }, 200);
});