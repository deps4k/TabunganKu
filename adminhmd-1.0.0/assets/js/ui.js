// ui.js - PERBAIKI fungsi t() dan tambahkan di awal file

// ================================================================
// TRANSLATIONS - DITAMBAHKAN DI AWAL FILE
// ================================================================

const translations = {
    id: {
        overview: 'Overview',
        dashboard: 'Dashboard',
        dashboard_desc: 'Monitor keuangan dari satu workspace yang bersih.',
        create_wishlist: 'Buat Target',
        sync: 'Sinkronisasi',
        subtotal: 'Subtotal',
        total_balance: 'Total Saldo',
        income: 'Pemasukan',
        total_income: 'Total Pemasukan',
        profile: 'Profil',
        active_user: 'Pengguna Aktif',
        expense: 'Pengeluaran',
        total_expense: 'Total Pengeluaran',
        income_trend: 'Trend Pendapatan',
        income_trend_desc: 'Pendapatan bulanan dibandingkan dengan target operasional.',
        view_detail: 'Lihat Detail',
        wishlist: 'Target Tabungan',
        wishlist_desc: 'Target tabungan terbaru.',
        recent_transactions: 'Transaksi Terbaru',
        recent_transactions_desc: 'Aktivitas transaksi terbaru.',
        view_all: 'Lihat Semua',
        transaction: 'Transaksi',
        type: 'Jenis',
        date: 'Tanggal',
        status: 'Status',
        amount: 'Jumlah',
        actions: 'Aksi',
        settings: 'Pengaturan',
        saving: 'Menabung',
        withdraw: 'Tarik',
        detail: 'Detail',
        account: 'Akun',
        profile_desc: 'Informasi akun dan pengaturan profil Anda.',
        reset_data: 'Reset Data',
        edit_profile: 'Edit Profil',
        premium: 'Premium',
        verified: 'Terverifikasi',
        total_wishlist: 'Total Target',
        total_transactions: 'Total Transaksi',
        member_since: 'Bergabung Sejak',
        profile_settings: 'Pengaturan Profil',
        profile_settings_desc: 'Update informasi akun dan profil Anda.',
        name: 'Nama',
        email: 'Email',
        bio: 'Bio / Catatan',
        avatar: 'Avatar',
        click_avatar: 'Klik avatar untuk memilih',
        save_profile: 'Simpan Profil',
        settings_title: 'Pengaturan',
        settings_desc: 'Kelola pengaturan aplikasi, tema, bahasa, dan data.',
        theme_language: 'Tema & Bahasa',
        theme_language_desc: 'Ubah tampilan dan bahasa aplikasi.',
        dark_mode: 'Mode Gelap',
        dark_mode_desc: 'Aktifkan tema gelap untuk kenyamanan mata.',
        language: 'Bahasa',
        language_desc: 'Pilih bahasa aplikasi.',
        accent_color: 'Warna Aksen',
        accent_color_desc: 'Pilih warna aksen aplikasi.',
        data_sync: 'Data & Sinkronisasi',
        data_sync_desc: 'Kelola data dan sinkronisasi dengan Google Sheets.',
        sync_now: 'Sinkronisasi',
        sync_desc: 'Sinkronkan data ke Google Sheets.',
        export_data: 'Ekspor Data',
        export_desc: 'Download semua data sebagai JSON.',
        import_data: 'Impor Data',
        import_desc: 'Upload file JSON untuk restore data.',
        reset_all_data: 'Reset Semua Data',
        reset_desc: 'Hapus semua data (tidak bisa dibatalkan).',
        about_app: 'Tentang Aplikasi',
        about_desc: 'Informasi versi dan teknologi yang digunakan.',
        app_name: 'Nama Aplikasi',
        version: 'Versi',
        status: 'Status',
        production_ready: 'Production Ready',
        database: 'Database',
        offline_support: 'Offline Support',
        pwa: 'PWA',
        finance: 'Keuangan',
        transactions: 'Transaksi',
        transactions_desc: 'Kelola semua transaksi keuanganmu.',
        add_transaction: 'Tambah Transaksi',
        from_all_transactions: 'dari semua transaksi',
        transaction_list: 'Daftar Transaksi',
        transaction_list_desc: 'Semua riwayat transaksi.',
        all: 'Semua',
        transaction_detail: 'Detail Transaksi',
        wishlist_list: 'Daftar Target',
        wishlist_list_desc: 'Semua target tabunganmu.',
        add: 'Tambah',
        notes: 'Catatan',
        notes_title: 'Catatan',
        notes_desc: 'Semua catatan Anda.',
        add_note: 'Catatan Baru',
        note: 'Catatan',
        welcome: 'Selamat Datang',
        welcome_desc: 'Mulai kelola keuanganmu sekarang.',
        total_savings: 'Total Tabungan',
        recent_activity: 'Aktivitas Terbaru',
        no_notes: 'Belum ada catatan',
        create_note: 'Buat Catatan',
        edit_note: 'Edit Catatan',
        delete_note: 'Hapus Catatan',
        no_transactions: 'Belum ada transaksi',
        no_wishlist: 'Belum ada target tabungan',
        no_data: 'Belum ada data',
        confirm_delete: 'Yakin ingin menghapus?',
        confirm_reset: 'Yakin reset semua data? Tidak bisa dibatalkan!',
        success: 'Berhasil',
        error: 'Gagal',
        loading: 'Memuat...',
        cancel: 'Batal',
        save: 'Simpan',
        edit: 'Edit',
        delete: 'Hapus',
        close: 'Tutup',
        description: 'Deskripsi',
        completed: 'Selesai',
        remaining: 'Sisa Target',
        saved: 'Terkumpul',
        target: 'Target',
        withdrawn: 'Ditarik',
        history: 'Riwayat',
        search: 'Cari',
        no_results: 'Tidak ada hasil'
    },
    en: {
        overview: 'Overview',
        dashboard: 'Dashboard',
        dashboard_desc: 'Monitor your finances from one clean workspace.',
        create_wishlist: 'Create Target',
        sync: 'Sync',
        subtotal: 'Subtotal',
        total_balance: 'Total Balance',
        income: 'Income',
        total_income: 'Total Income',
        profile: 'Profile',
        active_user: 'Active User',
        expense: 'Expense',
        total_expense: 'Total Expense',
        income_trend: 'Income Trend',
        income_trend_desc: 'Monthly income compared to operational targets.',
        view_detail: 'View Detail',
        wishlist: 'Savings Target',
        wishlist_desc: 'Latest savings targets.',
        recent_transactions: 'Recent Transactions',
        recent_transactions_desc: 'Latest transaction activity.',
        view_all: 'View All',
        transaction: 'Transaction',
        type: 'Type',
        date: 'Date',
        status: 'Status',
        amount: 'Amount',
        actions: 'Actions',
        settings: 'Settings',
        saving: 'Saving',
        withdraw: 'Withdraw',
        detail: 'Detail',
        account: 'Account',
        profile_desc: 'Account information and profile settings.',
        reset_data: 'Reset Data',
        edit_profile: 'Edit Profile',
        premium: 'Premium',
        verified: 'Verified',
        total_wishlist: 'Total Targets',
        total_transactions: 'Total Transactions',
        member_since: 'Member Since',
        profile_settings: 'Profile Settings',
        profile_settings_desc: 'Update your account and profile information.',
        name: 'Name',
        email: 'Email',
        bio: 'Bio / Note',
        avatar: 'Avatar',
        click_avatar: 'Click avatar to select',
        save_profile: 'Save Profile',
        settings_title: 'Settings',
        settings_desc: 'Manage application settings, theme, language, and data.',
        theme_language: 'Theme & Language',
        theme_language_desc: 'Change application appearance and language.',
        dark_mode: 'Dark Mode',
        dark_mode_desc: 'Enable dark theme for eye comfort.',
        language: 'Language',
        language_desc: 'Select application language.',
        accent_color: 'Accent Color',
        accent_color_desc: 'Select application accent color.',
        data_sync: 'Data & Synchronization',
        data_sync_desc: 'Manage data and sync with Google Sheets.',
        sync_now: 'Synchronize',
        sync_desc: 'Sync data to Google Sheets.',
        export_data: 'Export Data',
        export_desc: 'Download all data as JSON.',
        import_data: 'Import Data',
        import_desc: 'Upload JSON file to restore data.',
        reset_all_data: 'Reset All Data',
        reset_desc: 'Delete all data (cannot be undone).',
        about_app: 'About Application',
        about_desc: 'Version and technology information.',
        app_name: 'Application Name',
        version: 'Version',
        status: 'Status',
        production_ready: 'Production Ready',
        database: 'Database',
        offline_support: 'Offline Support',
        pwa: 'PWA',
        finance: 'Finance',
        transactions: 'Transactions',
        transactions_desc: 'Manage all your financial transactions.',
        add_transaction: 'Add Transaction',
        from_all_transactions: 'from all transactions',
        transaction_list: 'Transaction List',
        transaction_list_desc: 'All transaction history.',
        all: 'All',
        transaction_detail: 'Transaction Detail',
        wishlist_list: 'Target List',
        wishlist_list_desc: 'All your savings targets.',
        add: 'Add',
        notes: 'Notes',
        notes_title: 'Notes',
        notes_desc: 'All your notes.',
        add_note: 'Add Note',
        note: 'Note',
        welcome: 'Welcome',
        welcome_desc: 'Start managing your finances now.',
        total_savings: 'Total Savings',
        recent_activity: 'Recent Activity',
        no_notes: 'No notes yet',
        create_note: 'Create Note',
        edit_note: 'Edit Note',
        delete_note: 'Delete Note',
        no_transactions: 'No transactions yet',
        no_wishlist: 'No savings targets yet',
        no_data: 'No data yet',
        confirm_delete: 'Are you sure you want to delete?',
        confirm_reset: 'Are you sure you want to reset all data? This cannot be undone!',
        success: 'Success',
        error: 'Error',
        loading: 'Loading...',
        cancel: 'Cancel',
        save: 'Save',
        edit: 'Edit',
        delete: 'Delete',
        close: 'Close',
        description: 'Description',
        completed: 'Completed',
        remaining: 'Remaining',
        saved: 'Saved',
        target: 'Target',
        withdrawn: 'Withdrawn',
        history: 'History',
        search: 'Search',
        no_results: 'No results'
    }
};

// ================================================================
// GLOBAL VARIABLES
// ================================================================
let currentView = 'dashboard';
let currentLanguage = localStorage.getItem('language') || 'id';
let currentAccent = localStorage.getItem('accent') || 'blue';
let activeWishlist = null;
let currentEditNoteId = null;

// ================================================================
// TRANSLATION FUNCTION - DIPERBAIKI
// ================================================================
function t(key) {
    const lang = currentLanguage || 'id';
    const result = translations[lang]?.[key] || translations['id'][key] || key;
    return result;
}

// ================================================================
// UI HELPERS
// ================================================================
function formatRp(num) {
    if (num === undefined || num === null || isNaN(num)) {
        return 'Rp 0';
    }
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(num || 0);
}

function showToast(msg, type = 'success') {
    let tEl = document.getElementById('toast');
    if (!tEl) {
        tEl = document.createElement('div');
        tEl.id = 'toast';
        tEl.className = 'toast-notification';
        document.body.appendChild(tEl);
    }
    tEl.textContent = msg;
    tEl.className = 'toast-notification show ' + type;
    clearTimeout(tEl._timeout);
    tEl._timeout = setTimeout(() => tEl.className = 'toast-notification', 2500);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('open');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        const translation = t(key);
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = translation;
        } else {
            el.textContent = translation;
        }
    });
}

// ================================================================
// THEME FUNCTIONS
// ================================================================
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggle();
}

function updateThemeToggle() {
    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const toggle = document.getElementById('themeToggle');
    if (toggle) toggle.checked = theme === 'dark';
    const icon = document.querySelector('[data-theme-icon]');
    if (icon) {
        icon.className = theme === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun';
    }
}

// ================================================================
// LANGUAGE FUNCTIONS
// ================================================================
function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    const select = document.getElementById('languageSelect');
    if (select) select.value = lang;
    applyTranslations();
    refreshCurrentView();
}

// ================================================================
// ACCENT FUNCTIONS
// ================================================================
function changeAccent(color) {
    currentAccent = color;
    localStorage.setItem('accent', color);
    const colors = {
        blue: ['#2563eb', '#1d4ed8'],
        green: ['#10b981', '#059669'],
        purple: ['#8b5cf6', '#7c3aed'],
        orange: ['#f59e0b', '#d97706']
    };
    if (colors[color]) {
        document.documentElement.style.setProperty('--admin-primary', colors[color][0]);
        document.documentElement.style.setProperty('--admin-primary-dark', colors[color][1]);
    }
    document.querySelectorAll('.color-option').forEach(el => {
        el.style.borderColor = el.dataset.color === color ? 'white' : 'transparent';
    });
}

// ================================================================
// NAVIGATION
// ================================================================
function navigateToView(view) {
    const viewMap = {
        'dashboard': '/index.html',
        'transactions': '/transactions.html',
        'wishlist': '/wishlist.html',
        'profile': '/profile.html',
        'notes': '/notes.html',
        'settings': '/settings.html'
    };
    const url = viewMap[view];
    if (url) window.location.href = url;
}

function refreshCurrentView() {
    if (window._refreshing) return;
    window._refreshing = true;
    try {
        const path = window.location.pathname;
        if (path.includes('transactions.html')) {
            if (typeof renderTransactionsFull === 'function') renderTransactionsFull();
        } else if (path.includes('wishlist.html')) {
            if (typeof renderWishlistFull === 'function') renderWishlistFull();
        } else if (path.includes('notes.html')) {
            if (typeof renderNotesPage === 'function') renderNotesPage();
        } else if (path.includes('profile.html')) {
            if (typeof renderProfileDirect === 'function') renderProfileDirect();
        } else if (path.includes('settings.html')) {
            if (typeof renderSettingsPage === 'function') renderSettingsPage();
        } else {
            if (typeof renderDashboard === 'function') renderDashboard();
        }
    } catch (e) {
        console.error('refreshCurrentView error:', e);
    } finally {
        window._refreshing = false;
    }
}

// ================================================================
// MODAL HELPERS
// ================================================================
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.toggle('open');
}

function attachModalOverlayClose() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('open');
        });
    });
}

// ================================================================
// RESET FUNCTIONS
// ================================================================
async function resetAllData() {
    if (!confirm(t('confirm_reset'))) return;
    await clearUserData();
    showToast(t('success') + ' - Data direset');
    refreshCurrentView();
}

// ================================================================
// EXPOSE KE WINDOW
// ================================================================
window.t = t;
window.formatRp = formatRp;
window.showToast = showToast;
window.closeModal = closeModal;
window.escapeHtml = escapeHtml;
window.applyTranslations = applyTranslations;
window.navigateToView = navigateToView;
window.refreshCurrentView = refreshCurrentView;
window.toggleModal = toggleModal;
window.attachModalOverlayClose = attachModalOverlayClose;
window.toggleTheme = toggleTheme;
window.updateThemeToggle = updateThemeToggle;
window.changeLanguage = changeLanguage;
window.changeAccent = changeAccent;
window.resetAllData = resetAllData;

console.log('UI functions exposed to window');