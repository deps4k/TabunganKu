// ================================================================
// 1. KONFIGURASI & VARIABEL GLOBAL
// ================================================================

const DB_NAME = 'TabunganFullDB';
const DB_VERSION = 27;
let db = null;
let currentView = 'dashboard';
let currentLanguage = 'id';
let currentAccent = 'blue';
let calcExp = '';
let activeWishlist = null;
let currentEditNoteId = null;
let isDraggingTable = false;
let lastToggledCell = null;

// ================================================================
// 2. TRANSLATIONS
// ================================================================

const translations = {
    id: {
        home: 'Beranda', target: 'Target', profile: 'Profil', settings: 'Pengaturan',
        nabung: 'Nabung', rincian: 'Rincian', tarik: 'Tarik', hapus: 'Hapus',
        simpan: 'Simpan', jumlah: 'Jumlah', keterangan: 'Keterangan', tanggal: 'Tanggal',
        jenis_transaksi: 'Jenis Transaksi', pemasukan: 'Pemasukan', pengeluaran: 'Pengeluaran',
        belum_ada_target: 'Belum ada target', belum_ada_transaksi: 'Belum ada transaksi',
        sisa: 'Sisa', kurang: 'Kurang', tercapai: 'Tercapai!', limit: 'Limit',
        nolimit: 'Tanpa Batas', buat_target: 'Buat Target', nama_target: 'Nama Target',
        target_jumlah: 'Target Jumlah', catatan: 'Catatan', kalkulator: 'Kalkulator',
        export_excel: 'Export Excel', export_pdf: 'Export PDF', sync_sheets: 'Sync Google Sheets',
        edit_profil: 'Edit Profil', dark_mode: 'Mode Gelap', light_mode: 'Mode Terang',
        reset_data: 'Reset Semua Data', tambah_transaksi: 'Tambah Transaksi',
        total_saldo: 'Total Saldo', pemasukan: 'Pemasukan', pengeluaran: 'Pengeluaran',
        target_impian: 'Target Impian', lihat_semua: 'Lihat Semua', notes: 'Catatan'
    },
    en: {
        home: 'Home', target: 'Target', profile: 'Profile', settings: 'Settings',
        nabung: 'Save', rincian: 'Details', tarik: 'Withdraw', hapus: 'Delete',
        simpan: 'Save', jumlah: 'Amount', keterangan: 'Note', tanggal: 'Date',
        jenis_transaksi: 'Type', pemasukan: 'Income', pengeluaran: 'Expense',
        belum_ada_target: 'No target yet', belum_ada_transaksi: 'No transactions yet',
        sisa: 'Remaining', kurang: 'Shortfall', tercapai: 'Achieved!', limit: 'Limit',
        nolimit: 'No Limit', buat_target: 'Create Target', nama_target: 'Target Name',
        target_jumlah: 'Target Amount', catatan: 'Notes', kalkulator: 'Calculator',
        export_excel: 'Export Excel', export_pdf: 'Export PDF', sync_sheets: 'Sync Sheets',
        edit_profil: 'Edit Profile', dark_mode: 'Dark Mode', light_mode: 'Light Mode',
        reset_data: 'Reset All Data', tambah_transaksi: 'Add Transaction',
        total_saldo: 'Total Balance', pemasukan: 'Income', pengeluaran: 'Expense',
        target_impian: 'Dream Target', lihat_semua: 'View All', notes: 'Notes'
    }
};

function t(key) { return translations[currentLanguage][key] || key; }

// ================================================================
// 3. FUNGSI UTILITY
// ================================================================

function formatRp(num) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0
    }).format(num || 0);
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.innerText = msg;
    t.style.display = 'block';
    setTimeout(() => t.style.display = 'none', 2000);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('open');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
}

function formatDate() {
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return new Date().toLocaleDateString('id-ID', options);
}

// ================================================================
// 4. DATABASE OPERATIONS
// ================================================================

function openDB() {
    return new Promise((resolve) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onerror = () => resolve(null);
        req.onsuccess = () => { db = req.result; resolve(db); };
        req.onupgradeneeded = (e) => {
            const up = req.result;
            const stores = ['wishlists', 'transactions', 'savings', 'notes', 'table_targets'];
            stores.forEach(store => {
                if (!up.objectStoreNames.contains(store)) {
                    up.createObjectStore(store, { keyPath: 'id', autoIncrement: true });
                }
            });
            if (!up.objectStoreNames.contains('profile')) {
                const store = up.createObjectStore('profile', { keyPath: 'id' });
                store.add({ id: 'main', name: 'Pengguna', email: 'user@tabunganku.com', avatar: '' });
            }
        };
    });
}

async function getAll(store) {
    if (!db) return [];
    return new Promise(resolve => {
        db.transaction(store, 'readonly').objectStore(store).getAll().onsuccess = e => resolve(e.target.result || []);
    });
}

async function addItem(store, data) {
    if (!db) return;
    return new Promise(resolve => {
        const tx = db.transaction(store, 'readwrite');
        const req = tx.objectStore(store).add(data);
        req.onsuccess = () => resolve(req.result);
    });
}

async function updateItem(store, data) {
    if (!db) return;
    return new Promise(resolve => {
        const tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(data);
        tx.oncomplete = () => resolve();
    });
}

async function deleteItem(store, id) {
    if (!db) return;
    return new Promise(resolve => {
        db.transaction(store, 'readwrite').objectStore(store).delete(id);
        resolve();
    });
}

// ================================================================
// 5. DATA GETTERS
// ================================================================

async function getProfile() {
    const p = await getAll('profile');
    return p[0] || { id: 'main', name: 'Pengguna', email: 'user@tabunganku.com', avatar: '' };
}

async function updateProfile(profile) {
    await updateItem('profile', profile);
}

async function getMyWishlists() { return await getAll('wishlists'); }
async function getMyTransactions() {
    const all = await getAll('transactions');
    return all.sort((a, b) => new Date(b.date) - new Date(a.date));
}
async function getMySavings() { return await getAll('savings'); }
async function getNotes() { return await getAll('notes'); }
async function getTableTargets() { return await getAll('table_targets'); }

async function getBalance() {
    const trans = await getMyTransactions();
    let inc = 0, exp = 0;
    trans.forEach(t => {
        if (t.type === 'income') inc += Number(t.amount);
        else exp += Number(t.amount);
    });
    return { balance: inc - exp, income: inc, expense: exp };
}

// ================================================================
// 6. SETTINGS & THEME
// ================================================================

function changeAccent(color) {
    currentAccent = color;
    localStorage.setItem('accent', color);
    const root = document.documentElement;
    const colors = {
        blue: ['#6366f1', '#8b5cf6'],
        green: ['#10b981', '#059669'],
        purple: ['#8b5cf6', '#7c3aed'],
        orange: ['#f59e0b', '#d97706']
    };
    if (colors[color]) {
        root.style.setProperty('--primary', colors[color][0]);
        root.style.setProperty('--accent', colors[color][1]);
    }
    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
        refreshCurrentView();
    }
}

function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    refreshCurrentView();
}

function toggleTheme() {
    const body = document.body;
    const newTheme = body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    refreshCurrentView();
}

function showSettingsModal() {
    const isLight = document.body.getAttribute('data-theme') === 'light';
    document.getElementById('settingsModalBody').innerHTML = `
 <div class="switch-row">
 <span>Mode Gelap</span>
 <label class="switch">
 <input type="checkbox" id="themeToggle" ${!isLight ? 'checked' : ''} onchange="toggleTheme()">
 <span class="slider"></span>
 </label>
 </div>
 <div class="form-group">
 <label class="form-label">Warna Aksen</label>
 <div style="display:flex;gap:10px;">
 <div class="color-option" style="background:#6366f1;" onclick="changeAccent('blue')"></div>
 <div class="color-option" style="background:#10b981;" onclick="changeAccent('green')"></div>
 <div class="color-option" style="background:#8b5cf6;" onclick="changeAccent('purple')"></div>
 <div class="color-option" style="background:#f59e0b;" onclick="changeAccent('orange')"></div>
 </div>
 </div>
 <div class="form-group">
 <label class="form-label">Bahasa</label>
 <div style="display:flex;gap:10px;">
 <div class="language-option ${currentLanguage === 'id' ? 'active' : ''}" onclick="changeLanguage('id')">Indonesia</div>
 <div class="language-option ${currentLanguage === 'en' ? 'active' : ''}" onclick="changeLanguage('en')">English</div>
 </div>
 </div>
 <button class="btn-block" onclick="checkDataConsistency()" style="background:#8b5cf6;"> Cek Konsistensi Data</button>
 <button class="btn-block" onclick="resetAllData()" style="background:#ef4444;"> Reset Semua Data</button>
 `;
    document.getElementById('settingsModal').classList.add('open');
}

async function resetAllData() {
    if (confirm('Yakin reset semua data? Tidak bisa dibatalkan!')) {
        await clearUserData();
        renderDashboard();
    }
}

async function clearUserData() {
    const stores = ['transactions', 'wishlists', 'savings', 'notes', 'table_targets'];
    for (const store of stores) {
        const items = await getAll(store);
        for (const item of items) {
            await deleteItem(store, item.id);
        }
    }
    showToast('Data direset');
    refreshCurrentView();
}

// ================================================================
// 7. PROFILE
// ================================================================

async function renderProfile() {
    const p = await getProfile();
    const txns = await getMyTransactions();
    const wl = await getMyWishlists();
    const sav = await getMySavings();
    const totalIncome = txns.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount), 0);
    const totalExpense = txns.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount), 0);
    const totalSaved = sav.filter(s => s.amount > 0).reduce((a, b) => a + Number(b.amount), 0);

    document.getElementById('mainContent').innerHTML = `
 <div class="profile-card">
 <div class="profile-avatar">${p.avatar}</div>
 <div class="profile-name">${p.name}</div>
 <div class="profile-email">${p.email}</div>
 <button class="btn-block" style="margin-bottom:1rem;background:var(--bg-body);border:1px solid var(--border);" onclick="showEditProfileModal()">Edit Profil</button>
 <div class="profile-stats">
 <div><div class="profile-stat-value">${txns.length}</div><div>Transaksi</div></div>
 <div><div class="profile-stat-value">${wl.length}</div><div>Target</div></div>
 <div><div class="profile-stat-value">${formatRp(totalSaved)}</div><div>Total Nabung</div></div>
 </div>
 <div class="fin-row">
 <div class="fin-box inc"><i class="fas fa-arrow-down"></i><div><div class="fin-label">Pemasukan</div><div>+ ${formatRp(totalIncome)}</div></div></div>
 <div class="fin-box exp"><i class="fas fa-arrow-up"></i><div><div class="fin-label">Pengeluaran</div><div>- ${formatRp(totalExpense)}</div></div></div>
 </div>
 </div>

 <div class="section-header"><div class="section-title"> Backup & Restore</div></div>
 <div class="list-container">
 <div class="list-item" onclick="exportToExcel()">
 <div><i class="fas fa-file-excel" style="color:#217346;"></i> Export Excel (Lengkap)</div>
 <i class="fas fa-chevron-right"></i>
 </div>
 <div class="list-item" onclick="exportPDF()">
 <div><i class="fas fa-file-pdf" style="color:#ff0000;"></i> Export PDF (Laporan)</div>
 <i class="fas fa-chevron-right"></i>
 </div>
 <div class="list-item" onclick="showImportModal()">
 <div><i class="fas fa-file-import" style="color:#f59e0b;"></i> Import Data (Excel)</div>
 <i class="fas fa-chevron-right"></i>
 </div>
 <div class="list-item" onclick="syncToSheets()">
 <div><i class="fas fa-cloud-upload-alt" style="color:#4285f4;"></i> Sync Google Sheets</div>
 <i class="fas fa-chevron-right"></i>
 </div>
 </div>

 <div class="section-header"><div class="section-title"> Pengaturan</div></div>
 <div class="list-container">
 <div class="list-item" onclick="showSettingsModal()">
 <div><i class="fas fa-sliders-h"></i> Pengaturan Aplikasi</div>
 <i class="fas fa-chevron-right"></i>
 </div>
 </div>
 `;
}

function showEditProfileModal() {
    getProfile().then(p => {
        document.getElementById('profileModalBody').innerHTML = `
 <div class="form-group"><label class="form-label">Nama</label><input id="profileName" class="form-input" value="${p.name}"></div>
 <div class="form-group"><label class="form-label">Email</label><input id="profileEmail" class="form-input" value="${p.email}"></div>
 <div class="form-group"><label class="form-label">Avatar</label><input id="profileAvatar" class="form-input" value="${p.avatar}" maxlength="2"></div>
 <button class="btn-block" onclick="saveProfile()">Simpan</button>
 `;
        document.getElementById('profileModal').classList.add('open');
    });
}

async function saveProfile() {
    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const avatar = document.getElementById('profileAvatar').value;
    await updateProfile({ id: 'main', name, email, avatar });
    closeModal('profileModal');
    renderProfile();
    showToast('Profil diperbarui');
}

// ================================================================
// 8. TRANSACTIONS
// ================================================================

function showTransactionModal(data = null) {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transactionModalTitle').innerHTML = data ? 'Edit Transaksi' : 'Tambah Transaksi';
    document.getElementById('transactionModalBody').innerHTML = `
 <input type="hidden" id="transId" value="${data ? data.id : ''}">
 <div class="form-group">
 <label class="form-label">Jenis</label>
 <select id="transType" class="form-select">
 <option value="income" ${data?.type === 'income' ? 'selected' : ''}>Pemasukan (+)</option>
 <option value="expense" ${data?.type === 'expense' ? 'selected' : ''}>Pengeluaran (-)</option>
 </select>
 </div>
 <div class="form-group"><label class="form-label">Jumlah</label><input type="number" id="transAmount" class="form-input" value="${data?.amount || ''}"></div>
 <div class="form-group"><label class="form-label">Keterangan</label><input type="text" id="transDesc" class="form-input" value="${data?.description || ''}"></div>
 <div class="form-group"><label class="form-label">Tanggal</label><input type="date" id="transDate" class="form-input" value="${data?.date || today}"></div>
 <button class="btn-block" onclick="saveTransaction()">Simpan</button>
 ${data ? `<button class="btn-block btn-danger" onclick="deleteTransaction(${data.id})">Hapus</button>` : ''}
 `;
    document.getElementById('transactionModal').classList.add('open');
}

async function saveTransaction() {
    const id = document.getElementById('transId').value;
    const type = document.getElementById('transType').value;
    const amount = Number(document.getElementById('transAmount').value);
    const desc = document.getElementById('transDesc').value;
    const date = document.getElementById('transDate').value;
    if (!amount || !desc) return showToast('Isi semua data');
    if (id) await updateItem('transactions', { id: Number(id), type, amount, description: desc, date });
    else await addItem('transactions', { type, amount, description: desc, date });
    closeModal('transactionModal');
    refreshCurrentView();
}

async function deleteTransaction(id) {
    if (!confirm('Hapus transaksi ini?')) return;

    const transactions = await getMyTransactions();
    const trans = transactions.find(t => t.id === id);

    if (trans) {
        if (trans.isSaving && trans.wishlistId) {
            const savings = await getMySavings();
            const relatedSavings = savings.filter(s =>
                s.wishlistId === trans.wishlistId &&
                Math.abs(s.amount) === trans.amount &&
                s.date === trans.date
            );
            for (const s of relatedSavings) {
                await deleteItem('savings', s.id);
            }
        }
        await deleteItem('transactions', id);
        showToast('Transaksi dan data terkait dihapus');
    }

    closeModal('transactionModal');
    refreshCurrentView();
}

function editTransaction(id) {
    getMyTransactions().then(ts => {
        const t = ts.find(t => t.id === id);
        if (t) showTransactionModal(t);
    });
}

async function renderTransactionsFull() {
    const txns = await getMyTransactions();
    document.getElementById('mainContent').innerHTML = `
 <div class="section-header"><div class="section-title">Riwayat Transaksi</div><div class="see-all" onclick="showTransactionModal()">+ Baru</div></div>
 <div class="list-container">${txns.map(t => `
 <div class="list-item">
 <div class="item-left">
 <div class="item-icon ${t.type === 'income' ? 'income' : 'expense'}">
 <i class="fas ${t.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
 </div>
 <div class="item-info"><h4>${t.description}</h4><p>${t.date}</p></div>
 </div>
 <div class="item-right">
 <div class="item-amount ${t.type === 'income' ? 'inc' : 'exp'}">${t.type === 'income' ? '+' : '-'} ${formatRp(t.amount)}</div>
 <div>
 <button class="btn-action-icon" onclick="editTransaction(${t.id})"><i class="fas fa-pen"></i></button>
 <button class="btn-action-icon" onclick="deleteTransaction(${t.id})"><i class="fas fa-trash"></i></button>
 </div>
 </div>
 </div>
 `).join('')}</div>
 `;
}

// ================================================================
// 9. WISHLIST (TARGET)
// ================================================================

function showWishlistModal() {
    document.getElementById('wishlistModalTitle').innerHTML = `
 <i class="bi bi-bullseye" aria-hidden="true"></i> Buat Wishlist Baru
 `;

    document.getElementById('wishlistModalBody').innerHTML = `
 <form id="wishlistForm">
 <div class="mb-3">
 <label class="form-label" for="wName">Nama Target</label>
 <input type="text" class="form-control" id="wName" placeholder="Contoh: Beli Laptop" required>
 </div>
 <div class="mb-3">
 <label class="form-label" for="wType">Jenis Target</label>
 <select class="form-select" id="wType">
 <option value="limit">Target Limit</option>
 <option value="nolimit">Target No-Limit</option>
 </select>
 </div>
 <div class="mb-3" id="wTargetGroup">
 <label class="form-label" for="wTarget">Target Jumlah</label>
 <input type="number" class="form-control" id="wTarget" placeholder="Masukkan target jumlah" min="1">
 </div>
 <div class="d-flex gap-2 justify-content-end">
 <button type="button" class="btn btn-outline-secondary" onclick="closeModal('wishlistModal')">Batal</button>
 <button type="button" class="btn btn-primary" onclick="saveWishlist()">
 <i class="bi bi-save"></i> Buat Target
 </button>
 </div>
 </form>
 `;

    document.getElementById('wType').onchange = function () {
        const targetGroup = document.getElementById('wTargetGroup');
        if (this.value === 'nolimit') {
            targetGroup.style.display = 'none';
        } else {
            targetGroup.style.display = 'block';
        }
    };

    toggleModal('wishlistModal');
}

async function saveWishlist() {
    const name = document.getElementById('wName').value.trim();
    const type = document.getElementById('wType').value;
    let targetAmount = 0;

    if (!name) {
        showToast('Isi nama target');
        return;
    }

    if (type === 'limit') {
        targetAmount = Number(document.getElementById('wTarget').value);
        if (!targetAmount || targetAmount <= 0) {
            showToast('Isi target jumlah dengan benar');
            return;
        }
    }

    await addItem('wishlists', {
        name,
        targetAmount,
        targetType: type,
        date: new Date().toISOString().split('T')[0]
    });

    closeModal('wishlistModal');
    refreshCurrentView();
    showToast('Target berhasil dibuat!');
}

async function deleteWishlist(id) {
    if (!confirm('Hapus target ini dan semua data terkait?')) return;

    const savings = await getMySavings();
    const relatedSavings = savings.filter(s => s.wishlistId === id);
    for (const s of relatedSavings) {
        await deleteItem('savings', s.id);
    }

    const transactions = await getMyTransactions();
    const relatedTrans = transactions.filter(t => t.wishlistId === id);
    for (const t of relatedTrans) {
        await deleteItem('transactions', t.id);
    }

    await deleteItem('wishlists', id);
    refreshCurrentView();
    showToast('Target dan semua data terkait dihapus');
}

async function renderWishlistFull() {
    const wishlists = await getMyWishlists();
    const savings = await getMySavings();

    let html = `
 <div class="panel">
 <div class="panel-header">
 <div>
 <h2 class="h5 mb-1 section-title">
 <i class="bi bi-list-check" aria-hidden="true"></i>
 <span>Daftar Target</span>
 </h2>
 <p class="text-muted mb-0">Manage your savings goals.</p>
 </div>
 <button class="btn btn-primary btn-sm" onclick="showWishlistModal()">
 <i class="bi bi-plus-lg"></i> Target Baru
 </button>
 </div>

 ${wishlists.length === 0 ? `
 <div class="empty-state">
 <i class="fas fa-star" style="font-size:2rem;color:var(--text-muted);"></i>
 <p style="margin-top:12px;">Belum ada target</p>
 <button class="btn btn-primary btn-sm" onclick="showWishlistModal()">Buat Target Sekarang</button>
 </div>
 ` : wishlists.map(w => {
        const saved = savings.filter(s => s.wishlistId === w.id && s.amount > 0)
            .reduce((a, b) => a + Number(b.amount), 0);
        const withdrawn = savings.filter(s => s.wishlistId === w.id && s.amount < 0)
            .reduce((a, b) => a + Math.abs(b.amount), 0);
        const available = saved - withdrawn;
        const pct = w.targetType === 'limit' && w.targetAmount > 0
            ? Math.min(100, (saved / w.targetAmount) * 100)
            : 0;

        return `
 <div class="wish-card">
 <div class="wish-header">
 <div class="wish-title">${w.name}
 <span class="badge">${w.targetType === 'limit' ? 'Limit' : 'No-Limit'}</span>
 </div>
 <div class="wish-percent">${w.targetType === 'limit' ? pct.toFixed(0) + '%' : (saved > 0 ? formatRp(saved) : 'Mulai')}</div>
 </div>
 ${w.targetType === 'limit' ?
                `<div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:var(--primary);"></div></div>
 <div class="wish-detail"><span>${formatRp(saved)}</span><span>${formatRp(w.targetAmount)}</span></div>` :
                `<div class="wish-detail"><span>Total: ${formatRp(saved)}</span></div>`
            }
 <div class="wish-actions">
 <button class="wish-btn wish-btn-primary" onclick='showSavingModal(${JSON.stringify(w)})'>
 <i class="fas fa-plus"></i> Nabung
 </button>
 ${available > 0 ? `
 <button class="wish-btn wish-btn-warning" onclick='showWithdrawModal(${JSON.stringify(w)})'>
 <i class="fas fa-hand-holding-usd"></i> Tarik
 </button>
 ` : ''}
 <button class="wish-btn wish-btn-info" onclick='showWishlistDetail(${w.id})'>
 <i class="fas fa-info-circle"></i> Rincian
 </button>
 <button class="wish-btn wish-btn-danger" onclick="deleteWishlist(${w.id})">
 <i class="fas fa-trash"></i> Hapus
 </button>
 </div>
 </div>
 `;
    }).join('')}
 </div>
 `;

    document.getElementById('mainContent').innerHTML = html;
}

// ================================================================
// 10. SAVINGS (NABUNG & TARIK)
// ================================================================

async function showSavingModal(wishlist) {
    activeWishlist = wishlist;
    const savings = await getMySavings();
    const saved = savings.filter(s => s.wishlistId === wishlist.id && s.amount > 0)
        .reduce((a, b) => a + Number(b.amount), 0);
    const withdrawn = savings.filter(s => s.wishlistId === wishlist.id && s.amount < 0)
        .reduce((a, b) => a + Math.abs(b.amount), 0);
    const available = saved - withdrawn;
    const remaining = wishlist.targetType === 'limit' ? wishlist.targetAmount - saved : Infinity;

    document.getElementById('savingModalTitle').innerHTML = `Nabung: ${wishlist.name}`;
    document.getElementById('savingModalBody').innerHTML = `
 <div class="info-card" style="background:var(--bg-card);border-radius:12px;padding:1rem;margin-bottom:1rem;">
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
 <div><strong>Target:</strong> ${wishlist.targetType === 'limit' ? formatRp(wishlist.targetAmount) : 'Tanpa Batas'}</div>
 <div><strong>Terkumpul:</strong> ${formatRp(saved)}</div>
 <div><strong>Sudah Tarik:</strong> ${formatRp(withdrawn)}</div>
 <div><strong>Sisa Saldo:</strong> ${formatRp(available)}</div>
 ${wishlist.targetType === 'limit' ? `<div style="grid-column:1/3;"><strong>Sisa Target:</strong> ${formatRp(Math.max(0, remaining))}</div>` : ''}
 </div>
 </div>
 <div class="form-group">
 <label class="form-label">Jumlah Nabung</label>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
 ${[5000, 10000, 25000, 50000, 100000, 200000].map(n =>
        `<button type="button" onclick="document.getElementById('savingAmount').value=${n}" style="padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-body);cursor:pointer;font-size:0.8rem;">${formatRp(n)}</button>`
    ).join('')}
 </div>
 <input type="number" id="savingAmount" class="form-input" placeholder="Masukkan jumlah nabung" min="1" step="1000">
 </div>
 <div class="form-group">
 <label class="form-label">Catatan (Opsional)</label>
 <input type="text" id="savingNote" class="form-input" placeholder="Contoh: Nabung minggu ke-1">
 </div>
 <button class="btn-block" onclick="processSaving()" style="background:var(--primary);">Nabung Sekarang</button>
 `;
    document.getElementById('savingModal').classList.add('open');
}

async function processSaving() {
    if (!activeWishlist) return;
    const amount = Number(document.getElementById('savingAmount').value);
    const note = document.getElementById('savingNote').value || 'Nabung';
    if (!amount || amount <= 0) return showToast('Isi jumlah dengan benar');

    if (activeWishlist.targetType === 'limit') {
        const savings = await getMySavings();
        const saved = savings.filter(s => s.wishlistId === activeWishlist.id && s.amount > 0)
            .reduce((a, b) => a + Number(b.amount), 0);
        const remaining = activeWishlist.targetAmount - saved;
        if (amount > remaining) {
            return showToast(`Melebihi sisa target! Sisa: ${formatRp(remaining)}`);
        }
    }

    await addItem('savings', {
        wishlistId: activeWishlist.id,
        amount: amount,
        note: note,
        date: new Date().toISOString().split('T')[0]
    });

    await addItem('transactions', {
        type: 'income',
        amount: amount,
        description: `Nabung: ${activeWishlist.name}`,
        date: new Date().toISOString().split('T')[0],
        isSaving: true,
        wishlistId: activeWishlist.id
    });

    closeModal('savingModal');
    refreshCurrentView();
    showToast(`Berhasil nabung ${formatRp(amount)}!`);
}

async function showWithdrawModal(wishlist) {
    activeWishlist = wishlist;
    const savings = await getMySavings();
    const saved = savings.filter(s => s.wishlistId === wishlist.id && s.amount > 0)
        .reduce((a, b) => a + Number(b.amount), 0);
    const withdrawn = savings.filter(s => s.wishlistId === wishlist.id && s.amount < 0)
        .reduce((a, b) => a + Math.abs(b.amount), 0);
    const available = saved - withdrawn;

    if (available <= 0) return showToast('Target kosong, tidak bisa tarik');

    document.getElementById('withdrawModalTitle').innerHTML = `Tarik: ${wishlist.name}`;
    document.getElementById('withdrawModalBody').innerHTML = `
 <div class="info-card" style="background:var(--bg-card);border-radius:12px;padding:1rem;margin-bottom:1rem;">
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
 <div><strong>Total Nabung:</strong> ${formatRp(saved)}</div>
 <div><strong>Total Tarik:</strong> ${formatRp(withdrawn)}</div>
 <div style="grid-column:1/3;"><strong>Tersedia:</strong> ${formatRp(available)}</div>
 </div>
 </div>
 <div class="form-group">
 <label class="form-label">Jumlah Tarik</label>
 <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
 ${[10000, 25000, 50000, 100000, 200000].filter(n => n <= available).map(n =>
        `<button type="button" onclick="document.getElementById('withdrawAmount').value=${n}" style="padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-body);cursor:pointer;font-size:0.8rem;">${formatRp(n)}</button>`
    ).join('')}
 <button type="button" onclick="document.getElementById('withdrawAmount').value=${available}" style="padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-body);cursor:pointer;font-size:0.8rem;">Semua</button>
 </div>
 <input type="number" id="withdrawAmount" class="form-input" placeholder="Masukkan jumlah tarik" min="1" max="${available}" step="1000">
 </div>
 <div class="form-group">
 <label class="form-label">Keperluan</label>
 <input type="text" id="withdrawNote" class="form-input" placeholder="Untuk apa uang ini?">
 </div>
 <button class="btn-block" onclick="processWithdraw()" style="background:#f59e0b;">Tarik Sekarang</button>
 `;
    document.getElementById('withdrawModal').classList.add('open');
}

async function processWithdraw() {
    if (!activeWishlist) return;
    const amount = Number(document.getElementById('withdrawAmount').value);
    const note = document.getElementById('withdrawNote').value;
    if (!amount || amount <= 0 || !note) return showToast('Isi semua data');

    const savings = await getMySavings();
    const saved = savings.filter(s => s.wishlistId === activeWishlist.id && s.amount > 0)
        .reduce((a, b) => a + Number(b.amount), 0);
    const withdrawn = savings.filter(s => s.wishlistId === activeWishlist.id && s.amount < 0)
        .reduce((a, b) => a + Math.abs(b.amount), 0);
    const available = saved - withdrawn;

    if (amount > available) {
        return showToast(`Saldo target tidak cukup! Tersedia: ${formatRp(available)}`);
    }

    await addItem('savings', {
        wishlistId: activeWishlist.id,
        amount: -amount,
        note: `Tarik: ${note}`,
        date: new Date().toISOString().split('T')[0]
    });

    await addItem('transactions', {
        type: 'expense',
        amount: amount,
        description: `Tarik: ${activeWishlist.name} - ${note}`,
        date: new Date().toISOString().split('T')[0],
        isSaving: true,
        wishlistId: activeWishlist.id
    });

    closeModal('withdrawModal');
    refreshCurrentView();
    showToast(`Berhasil tarik ${formatRp(amount)}`);
}

// ================================================================
// 11. WISHLIST DETAIL
// ================================================================

async function showWishlistDetail(id) {
    const wishlists = await getMyWishlists();
    const w = wishlists.find(w => w.id === id);
    if (!w) return;

    const savings = await getMySavings();
    const history = savings.filter(s => s.wishlistId === id).sort((a, b) => new Date(b.date) - new Date(a.date));
    const totalSaved = history.filter(s => s.amount > 0).reduce((a, b) => a + Number(b.amount), 0);
    const totalWithdrawn = history.filter(s => s.amount < 0).reduce((a, b) => a + Math.abs(b.amount), 0);

    document.getElementById('detailModalTitle').innerHTML = w.name;
    document.getElementById('detailModalBody').innerHTML = `
 <div class="info-card">
 <div>Nabung: ${formatRp(totalSaved)}</div>
 <div>Tarik: ${formatRp(totalWithdrawn)}</div>
 <div>Sisa: ${formatRp(totalSaved - totalWithdrawn)}</div>
 </div>
 <div class="section-header">
 <div class="sheet-title" style="font-size:0.9rem;">Riwayat</div>
 <button class="see-all" onclick="closeModal('detailModal');showSavingModal(${JSON.stringify(w)})">+ Nabung</button>
 </div>
 ${history.length === 0 ? '<div class="empty-state">Belum ada riwayat</div>' : history.map(s => `
 <div class="list-item">
 <div><i class="fas ${s.amount > 0 ? 'fa-piggy-bank' : 'fa-hand-holding-usd'}"></i> ${s.amount > 0 ? 'Nabung' : 'Tarik'}</div>
 <div>${formatRp(Math.abs(s.amount))}</div>
 <div><small>${s.date}</small></div>
 </div>
 `).join('')}
 `;
    document.getElementById('detailModal').classList.add('open');
}

// ================================================================
// 12. QUICK ACTIONS
// ================================================================

async function showQuickActionsModal() {
    const wishlists = await getMyWishlists();
    if (wishlists.length === 0) { showToast('Buat target dulu!'); showWishlistModal(); return; }

    document.getElementById('quickActionsModalBody').innerHTML = `
 <div class="form-group">
 <label class="form-label">Pilih Target</label>
 <select id="quickTargetSelect" class="form-select">
 <option value="">-- Pilih Target --</option>
 ${wishlists.map(w => `<option value="${w.id}" data-name="${w.name}" data-type="${w.targetType}" data-target="${w.targetAmount}">${w.name}</option>`).join('')}
 </select>
 </div>
 <div class="form-group">
 <label class="form-label">Nominal Nabung</label>
 <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
 ${[5000, 10000, 20000, 50000, 100000].map(n =>
        `<button type="button" class="quick-nominal-btn" data-nominal="${n}" style="padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--bg-body);cursor:pointer;">${formatRp(n)}</button>`
    ).join('')}
 </div>
 <input type="number" id="quickCustomAmount" class="form-input" placeholder="Atau masukkan sendiri" style="margin-top:8px;">
 </div>
 <button class="btn-block" id="quickActionExecuteBtn" style="background:var(--primary);">Nabung Sekarang</button>
 `;

    document.getElementById('quickActionsModal').classList.add('open');

    document.querySelectorAll('.quick-nominal-btn').forEach(btn => {
        btn.onclick = () => document.getElementById('quickCustomAmount').value = btn.dataset.nominal;
    });

    document.getElementById('quickActionExecuteBtn').onclick = async () => {
        const select = document.getElementById('quickTargetSelect');
        if (select.selectedIndex === 0) return showToast('Pilih target dulu');

        const opt = select.options[select.selectedIndex];
        const amount = parseInt(document.getElementById('quickCustomAmount').value);
        if (!amount || amount <= 0) return showToast('Masukkan nominal yang valid');

        const wishlistId = parseInt(select.value);
        const targetName = opt.dataset.name;
        const targetType = opt.dataset.type;
        const targetAmount = parseFloat(opt.dataset.target);

        if (targetType === 'limit') {
            const savings = await getMySavings();
            const saved = savings.filter(s => s.wishlistId === wishlistId && s.amount > 0)
                .reduce((a, b) => a + Number(b.amount), 0);
            const remaining = targetAmount - saved;
            if (amount > remaining) {
                return showToast(`Melebihi sisa target! Sisa: ${formatRp(remaining)}`);
            }
        }

        await addItem('savings', {
            wishlistId,
            amount,
            note: 'Aksi Cepat',
            date: new Date().toISOString().split('T')[0]
        });

        await addItem('transactions', {
            type: 'income',
            amount,
            description: `Cepat: ${targetName}`,
            date: new Date().toISOString().split('T')[0],
            isSaving: true,
            wishlistId: wishlistId
        });

        closeModal('quickActionsModal');
        refreshCurrentView();
        showToast(`Berhasil nabung ${formatRp(amount)} ke ${targetName}!`);
    };
}

// ================================================================
// 13. NOTES
// ================================================================

async function showNotebookPage() {
    const notes = await getNotes();
    let html = `
 <div class="notebook-header">
 <h2><i class="fas fa-book"></i> Catatan</h2>
 <button class="btn-block" style="width:auto;padding:8px 16px;" onclick="showAddNoteModal()">+ Catatan Baru</button>
 </div>
 <div class="notes-container">
 `;
    if (notes.length === 0) {
        html += '<div class="empty-state">Belum ada catatan</div>';
    } else {
        const sortedNotes = [...notes].sort((a, b) => new Date(b.date) - new Date(a.date));
        for (const note of sortedNotes) {
            const preview = note.content.length > 100 ? note.content.substring(0, 100) + '...' : note.content;
            html += `
 <div class="note-card" onclick="showNoteDetail(${note.id})">
 <div class="note-title"><span><i class="fas fa-file-alt"></i> Catatan ${note.id}</span><i class="fas fa-chevron-right"></i></div>
 <div class="note-preview">${escapeHtml(preview)}</div>
 <div class="note-date"><span>${note.date}</span></div>
 <div class="note-actions">
 <button class="note-btn note-btn-edit" onclick="event.stopPropagation();showEditNoteModal(${note.id})">Edit</button>
 <button class="note-btn note-btn-delete" onclick="event.stopPropagation();deleteNoteItem(${note.id})">Hapus</button>
 </div>
 </div>
 `;
        }
    }
    html += `</div>`;
    document.getElementById('mainContent').innerHTML = html;
}

function showAddNoteModal() {
    currentEditNoteId = null;
    document.getElementById('notebookModalTitle').innerHTML = 'Buat Catatan Baru';
    document.getElementById('notebookModalBody').innerHTML = `
 <div class="form-group"><label class="form-label">Isi Catatan</label><textarea id="noteContent" class="form-input" rows="6" placeholder="Tulis catatan Anda..."></textarea></div>
 <button class="btn-block" onclick="saveNote()">Simpan</button>
 `;
    document.getElementById('notebookModal').classList.add('open');
}

function showEditNoteModal(id) {
    currentEditNoteId = id;
    getNotes().then(notes => {
        const note = notes.find(n => n.id === id);
        if (note) {
            document.getElementById('notebookModalTitle').innerHTML = 'Edit Catatan';
            document.getElementById('notebookModalBody').innerHTML = `
 <div class="form-group"><label class="form-label">Isi Catatan</label><textarea id="noteContent" class="form-input" rows="6">${escapeHtml(note.content)}</textarea></div>
 <button class="btn-block" onclick="saveNote()">Simpan</button>
 <button class="btn-block btn-danger" onclick="deleteNoteItem(${id})">Hapus</button>
 `;
            document.getElementById('notebookModal').classList.add('open');
        }
    });
}

async function saveNote() {
    const content = document.getElementById('noteContent').value;
    if (!content.trim()) return showToast('Isi catatan tidak boleh kosong');
    const now = new Date().toLocaleString('id-ID');
    if (currentEditNoteId) {
        await updateItem('notes', { id: currentEditNoteId, content, date: now });
        showToast('Catatan diperbarui');
    } else {
        await addItem('notes', { content, date: now });
        showToast('Catatan disimpan');
    }
    closeModal('notebookModal');
    showNotebookPage();
}

async function deleteNoteItem(id) {
    if (confirm('Hapus catatan ini?')) {
        await deleteItem('notes', id);
        showToast('Catatan dihapus');
        closeModal('notebookModal');
        showNotebookPage();
    }
}

async function showNoteDetail(id) {
    const notes = await getNotes();
    const note = notes.find(n => n.id === id);
    if (note) {
        document.getElementById('detailModalTitle').innerHTML = 'Detail Catatan';
        document.getElementById('detailModalBody').innerHTML = `
 <div class="info-card"><div>Dibuat: ${note.date}</div></div>
 <div style="white-space:pre-wrap;padding:8px;">${escapeHtml(note.content)}</div>
 <div class="wish-actions">
 <button class="wish-btn wish-btn-info" onclick="closeModal('detailModal');showEditNoteModal(${id})">Edit</button>
 <button class="wish-btn wish-btn-danger" onclick="deleteNoteItem(${id});closeModal('detailModal')">Hapus</button>
 </div>
 `;
        document.getElementById('detailModal').classList.add('open');
    }
}

// ================================================================
// 14. TABLE TARGETS
// ================================================================

async function renderTableTargets() {
    const targets = await getTableTargets();
    let container = document.getElementById('tableTargetsContainer');

    const mainContent = document.getElementById('mainContent');
    if (!mainContent) {
        console.warn('mainContent tidak ditemukan, skip renderTableTargets');
        return;
    }

    if (!container) {
        container = document.createElement('div');
        container.id = 'tableTargetsContainer';
        mainContent.appendChild(container);
    }

    if (targets.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-table"></i><br>Belum ada tabel target</div>`;
        return;
    }

    let html = '<div class="table-targets-section">';
    for (const target of targets) {
        const totalTarget = target.data.reduce((s, c) => s + c.value, 0);
        const collected = target.data.filter(c => c.checked).reduce((s, c) => s + c.value, 0);
        const checkedCount = target.data.filter(c => c.checked).length;
        html += `
 <div class="table-target-card" id="table-card-${target.id}">
 <div class="table-target-header">
 <div class="table-target-title">${escapeHtml(target.name)}</div>
 <button class="table-delete-btn" onclick="deleteTableTargetItem(${target.id})"><i class="fas fa-trash"></i></button>
 </div>
 <div class="table-target-stats">
 <div>Total: ${formatRp(totalTarget)}</div>
 <div>Terkumpul: ${formatRp(collected)}</div>
 <div>Kotak: ${checkedCount}/${target.rows * target.cols}</div>
 </div>
 <div class="table-wrapper"><table class="target-table" id="table-${target.id}">${generateTableHTML(target)}</table></div>
 </div>
 `;
    }
    html += '</div>';
    container.innerHTML = html;
    for (const target of targets) setupTableDragListeners(target.id, target);
}

function generateTableHTML(target) {
    let html = '<thead><th></th>';
    for (let c = 1; c <= target.cols; c++) html += `<th>${c}</th>`;
    html += '</thead><tbody>';
    for (let r = 1; r <= target.rows; r++) {
        html += `<tr><td class="row-label">${r}</td>`;
        for (let c = 1; c <= target.cols; c++) {
            const cell = target.data.find(cell => cell.row === r && cell.col === c);
            html += `<td class="${cell?.checked ? 'checked' : ''}" data-row="${r}" data-col="${c}" data-value="${cell?.value || 0}">${formatRp(cell?.value || 0)}</td>`;
        }
        html += '</tr>';
    }
    html += '</tbody>';
    return html;
}

function setupTableDragListeners(targetId, target) {
    const table = document.getElementById(`table-${targetId}`);
    if (!table) return;

    const handleStart = (e) => {
        isDraggingTable = true;
        const cell = findTableCell(e.target);
        if (cell && !cell.classList.contains('row-label')) toggleTableCell(targetId, cell);
    };
    const handleMove = (e) => {
        if (!isDraggingTable) return;
        e.preventDefault();
        const cell = findTableCell(e.target);
        if (cell && !cell.classList.contains('row-label')) {
            const key = `${cell.dataset.row}-${cell.dataset.col}`;
            if (lastToggledCell !== key) {
                toggleTableCell(targetId, cell);
                lastToggledCell = key;
            }
        }
    };
    const handleEnd = () => {
        isDraggingTable = false;
        lastToggledCell = null;
    };

    table.addEventListener('mousedown', handleStart);
    table.addEventListener('mousemove', handleMove);
    table.addEventListener('mouseup', handleEnd);
    table.addEventListener('dragstart', e => e.preventDefault());
    table.addEventListener('touchstart', e => {
        e.preventDefault();
        const touch = e.touches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        handleStart({ target: element });
    });
    table.addEventListener('touchmove', e => {
        e.preventDefault();
        const touch = e.touches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        handleMove({ target: element });
    });
    table.addEventListener('touchend', handleEnd);
}

function findTableCell(target) {
    while (target && target.tagName !== 'TD') target = target.parentElement;
    return target;
}

async function toggleTableCell(targetId, cellElement) {
    const row = parseInt(cellElement.dataset.row);
    const col = parseInt(cellElement.dataset.col);
    const value = parseInt(cellElement.dataset.value);
    const isChecked = cellElement.classList.contains('checked');

    if (isChecked) {
        cellElement.classList.remove('checked');
        showToast(`${formatRp(value)} dibatalkan`);
    } else {
        cellElement.classList.add('checked');
        showToast(`${formatRp(value)} ditandai terkumpul!`);
    }

    const targets = await getTableTargets();
    const target = targets.find(t => t.id === targetId);
    if (target) {
        const cellIndex = target.data.findIndex(c => c.row === row && c.col === col);
        if (cellIndex !== -1) {
            target.data[cellIndex].checked = !isChecked;
            await saveTableTarget(target);
            updateTableTargetStats(targetId);
        }
    }
}

async function updateTableTargetStats(targetId) {
    const targets = await getTableTargets();
    const target = targets.find(t => t.id === targetId);
    if (target) {
        const totalTarget = target.data.reduce((sum, c) => sum + c.value, 0);
        const collected = target.data.filter(c => c.checked).reduce((sum, c) => sum + c.value, 0);
        const checkedCount = target.data.filter(c => c.checked).length;
        const totalCells = target.rows * target.cols;
        const percentage = totalTarget > 0 ? (collected / totalTarget * 100).toFixed(1) : 0;

        const card = document.getElementById(`table-card-${targetId}`);
        if (card) {
            const statsDiv = card.querySelector('.table-target-stats');
            if (statsDiv) {
                statsDiv.innerHTML = `
 <div>Total: ${formatRp(totalTarget)}</div>
 <div>Terkumpul: ${formatRp(collected)} (${percentage}%)</div>
 <div>Kotak: ${checkedCount}/${totalCells}</div>
 <button class="table-delete-btn" onclick="deleteTableTargetItem(${targetId})"><i class="fas fa-trash"></i></button>
 `;
            }
        }
    }
}

async function saveTableTarget(target) { await updateItem('table_targets', target); }
async function deleteTableTarget(id) { await deleteItem('table_targets', id); }

function showTableTargetModal() {
    document.getElementById('tableTargetModalBody').innerHTML = `
 <div class="form-group"><label class="form-label">Nama Target</label><input type="text" id="tableTargetName" class="form-input" placeholder="Contoh: Challenge 30 Hari"></div>
 <div class="form-group">
 <label class="form-label">Jenis Tabel</label>
 <select id="tableTypeSelect" class="form-select">
 <option value="custom">Custom</option>
 <option value="5ribu">5.000 per kotak (10x10) - Total 500rb</option>
 <option value="10ribu">10.000 per kotak (10x10) - Total 1jt</option>
 <option value="25ribu">25.000 per kotak (8x8) - Total 1.6jt</option>
 <option value="50ribu">50.000 per kotak (6x6) - Total 1.8jt</option>
 <option value="challenge30">Challenge 30 Hari (progresif)</option>
 </select>
 </div>
 <div id="customTableConfig">
 <div class="form-group"><label class="form-label">Baris</label><input type="number" id="tableRows" class="form-input" value="10"></div>
 <div class="form-group"><label class="form-label">Kolom</label><input type="number" id="tableCols" class="form-input" value="10"></div>
 <div class="form-group"><label class="form-label">Nilai per Kotak</label><input type="number" id="tableCellValue" class="form-input" value="5000"></div>
 </div>
 <button class="btn-block" onclick="createTableTarget()">Buat Tabel</button>
 `;
    const typeSelect = document.getElementById('tableTypeSelect');
    const customConfig = document.getElementById('customTableConfig');
    typeSelect.onchange = () => {
        customConfig.style.display = typeSelect.value === 'custom' ? 'block' : 'none';
    };
    typeSelect.onchange();
    document.getElementById('tableTargetModal').classList.add('open');
}

async function createTableTarget() {
    const name = document.getElementById('tableTargetName').value;
    const tableType = document.getElementById('tableTypeSelect').value;
    if (!name) return showToast('Masukkan nama target');

    let rows = 10, cols = 10, cellValues = [];
    const presets = {
        '5ribu': { rows: 10, cols: 10, value: 5000 },
        '10ribu': { rows: 10, cols: 10, value: 10000 },
        '25ribu': { rows: 8, cols: 8, value: 25000 },
        '50ribu': { rows: 6, cols: 6, value: 50000 }
    };

    if (tableType === 'custom') {
        rows = Math.min(parseInt(document.getElementById('tableRows').value) || 10, 20);
        cols = Math.min(parseInt(document.getElementById('tableCols').value) || 10, 15);
        const cellValue = parseInt(document.getElementById('tableCellValue').value) || 5000;
        for (let r = 1; r <= rows; r++) {
            for (let c = 1; c <= cols; c++) {
                cellValues.push({ row: r, col: c, value: cellValue, checked: false });
            }
        }
    } else if (tableType === 'challenge30') {
        rows = 3; cols = 10;
        const progressive = [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000];
        for (let r = 1; r <= rows; r++) {
            for (let c = 1; c <= cols; c++) {
                cellValues.push({ row: r, col: c, value: progressive[(c - 1) % progressive.length], checked: false });
            }
        }
    } else if (presets[tableType]) {
        const preset = presets[tableType];
        rows = preset.rows; cols = preset.cols;
        for (let r = 1; r <= rows; r++) {
            for (let c = 1; c <= cols; c++) {
                cellValues.push({ row: r, col: c, value: preset.value, checked: false });
            }
        }
    }

    if (rows * cols > 500) {
        showToast(`Terlalu banyak kotak! (${rows * cols} kotak). Maksimal 500 kotak.`);
        return;
    }

    await addItem('table_targets', {
        name, rows, cols, data: cellValues,
        createdAt: new Date().toISOString()
    });
    closeModal('tableTargetModal');
    renderTableTargets();
    showToast(`Tabel target "${name}" berhasil dibuat! (${rows} x ${cols} = ${rows * cols} kotak)`);
}

async function deleteTableTargetItem(id) {
    if (confirm('Hapus tabel target ini?')) {
        await deleteTableTarget(id);
        renderTableTargets();
        showToast('Tabel target dihapus');
    }
}

// ================================================================
// 15. DATA CONSISTENCY CHECK
// ================================================================

async function checkDataConsistency() {
    const transactions = await getMyTransactions();
    const savings = await getMySavings();
    let fixed = 0;

    for (const trans of transactions) {
        if (trans.isSaving && trans.wishlistId) {
            const hasSaving = savings.some(s =>
                s.wishlistId === trans.wishlistId &&
                Math.abs(s.amount) === trans.amount &&
                s.date === trans.date
            );
            if (!hasSaving) {
                const amount = trans.type === 'income' ? trans.amount : -trans.amount;
                await addItem('savings', {
                    wishlistId: trans.wishlistId,
                    amount: amount,
                    note: trans.type === 'income' ? 'Perbaikan: Nabung' : 'Perbaikan: Tarik',
                    date: trans.date
                });
                fixed++;
            }
        }
    }

    for (const s of savings) {
        const hasTransaction = transactions.some(t =>
            t.isSaving &&
            t.wishlistId === s.wishlistId &&
            Math.abs(t.amount) === Math.abs(s.amount) &&
            t.date === s.date
        );
        if (!hasTransaction && s.wishlistId) {
            const type = s.amount > 0 ? 'income' : 'expense';
            const description = s.amount > 0 ? 'Perbaikan: Nabung ke target' : 'Perbaikan: Tarik dari target';
            await addItem('transactions', {
                type: type,
                amount: Math.abs(s.amount),
                description: description,
                date: s.date,
                isSaving: true,
                wishlistId: s.wishlistId
            });
            fixed++;
        }
    }

    if (fixed > 0) {
        showToast(`Data diperbaiki: ${fixed} data ditambahkan`);
        refreshCurrentView();
    } else {
        showToast('Data sudah konsisten');
    }
}

// ================================================================
// 16. EXPORT, IMPORT & SYNC
// ================================================================

async function exportToExcel() {
    try {
        showToast('Menyiapkan data...');

        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();
        const savings = await getMySavings();
        const notes = await getNotes();
        const tableTargets = await getTableTargets();
        const profile = await getProfile();

        const wb = XLSX.utils.book_new();

        const wishlistData = [['ID', 'Nama', 'Target Jumlah', 'Tipe Target', 'Tanggal Dibuat']];
        wishlists.forEach(w => wishlistData.push([w.id, w.name, w.targetAmount, w.targetType, w.date]));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wishlistData), 'Target');

        const transData = [['ID', 'Tipe', 'Jumlah', 'Deskripsi', 'Tanggal', 'IsSaving', 'WishlistId']];
        transactions.forEach(t => transData.push([t.id, t.type, t.amount, t.description, t.date, t.isSaving || false, t.wishlistId || '']));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(transData), 'Transaksi');

        const savingData = [['ID', 'WishlistId', 'Jumlah', 'Catatan', 'Tanggal']];
        savings.forEach(s => savingData.push([s.id, s.wishlistId, s.amount, s.note || '', s.date]));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(savingData), 'Nabungan');

        const noteData = [['ID', 'Konten', 'Tanggal']];
        notes.forEach(n => noteData.push([n.id, n.content, n.date]));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(noteData), 'Catatan');

        const tableData = [['ID', 'Nama', 'Baris', 'Kolom', 'Data (JSON)', 'Tanggal Dibuat']];
        tableTargets.forEach(t => tableData.push([t.id, t.name, t.rows, t.cols, JSON.stringify(t.data), t.createdAt]));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(tableData), 'Tabel Target');

        const profileData = [['ID', 'Nama', 'Email', 'Avatar']];
        profileData.push([profile.id, profile.name, profile.email, profile.avatar]);
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(profileData), 'Profil');

        const filename = `tabungan_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, filename);
        showToast('Export Excel berhasil!');
    } catch (error) {
        console.error('Export error:', error);
        showToast('Gagal export: ' + error.message);
    }
}

function exportPDF() {
    try {
        showToast('Menyiapkan PDF...');
        const element = document.getElementById('mainContent');
        html2pdf()
            .set({
                margin: 10,
                filename: `laporan_tabungan_${new Date().toISOString().split('T')[0]}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, letterRendering: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            })
            .from(element)
            .save()
            .then(() => showToast('Export PDF berhasil!'))
            .catch(err => {
                console.error('PDF error:', err);
                showToast('Gagal export PDF: ' + err.message);
            });
    } catch (error) {
        console.error('Export error:', error);
        showToast('Gagal export PDF: ' + error.message);
    }
}

async function syncToSheets() {
    try {
        showToast('Menyinkronkan ke Google Sheets...');

        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();
        const savings = await getMySavings();
        const notes = await getNotes();
        const tableTargets = await getTableTargets();
        const profile = await getProfile();

        const payload = {
            action: "syncAll",
            timestamp: new Date().toISOString(),
            data: { profile, wishlists, transactions, savings, notes, tableTargets }
        };

        await fetch(
            "https://script.google.com/macros/s/AKfycbzqlkwxtl0_CNG0368L-PN9096jvXOlaUdxHc649CzoGpv0-LiAnC1hxcevZQo2ihgGLw/exec",
            { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
        );

        showToast('Sync berhasil!');
    } catch (error) {
        console.error('Sync error:', error);
        showToast('Gagal sync: ' + error.message);
    }
}

function showImportModal() {
    document.getElementById('importModalBody').innerHTML = `
 <div class="info-card" style="margin-bottom:1rem;">
 <p style="color:var(--text-secondary);font-size:0.9rem;">
 Pilih file Excel (.xlsx) hasil export dari aplikasi ini.
 Perhatian: Data yang ada akan ditimpa!
 </p>
 </div>
 <div class="form-group">
 <label class="form-label">Pilih File Excel</label>
 <input type="file" id="importFileInput" class="form-input" accept=".xlsx,.xls">
 </div>
 <button class="btn-block" onclick="importFromExcel()" style="background:#10b981;">Import Data</button>
 <button class="btn-block" onclick="closeModal('importModal')" style="background:var(--bg-body);border:1px solid var(--border);">Batal</button>
 `;
    document.getElementById('importModal').classList.add('open');
}

async function importFromExcel() {
    const fileInput = document.getElementById('importFileInput');
    if (!fileInput.files || !fileInput.files[0]) {
        return showToast('Pilih file terlebih dahulu!');
    }

    try {
        showToast('Membaca file...');
        const file = fileInput.files[0];
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });

        if (!confirm('Data yang ada akan DITIMPA! Lanjutkan?')) return;

        showToast('Menghapus data lama...');
        await clearUserData();

        const sheets = workbook.SheetNames;
        let imported = 0;

        for (const sheetName of sheets) {
            const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
            if (sheetData.length === 0) continue;

            if (sheetName === 'Target' || sheetName === 'Wishlists') {
                for (const row of sheetData) {
                    if (row.ID) {
                        await addItem('wishlists', {
                            id: row.ID,
                            name: row.Nama || row.name || 'Target',
                            targetAmount: row['Target Jumlah'] || row.targetAmount || 0,
                            targetType: row['Tipe Target'] || row.targetType || 'limit',
                            date: row['Tanggal Dibuat'] || row.date || new Date().toISOString().split('T')[0]
                        });
                        imported++;
                    }
                }
            }
            else if (sheetName === 'Transaksi' || sheetName === 'Transactions') {
                for (const row of sheetData) {
                    if (row.ID) {
                        await addItem('transactions', {
                            id: row.ID,
                            type: row.Tipe || row.type || 'income',
                            amount: row.Jumlah || row.amount || 0,
                            description: row.Deskripsi || row.description || 'Import',
                            date: row.Tanggal || row.date || new Date().toISOString().split('T')[0],
                            isSaving: row.IsSaving || row.isSaving || false,
                            wishlistId: row.WishlistId || row.wishlistId || null
                        });
                        imported++;
                    }
                }
            }
            else if (sheetName === 'Nabungan' || sheetName === 'Savings') {
                for (const row of sheetData) {
                    if (row.ID) {
                        await addItem('savings', {
                            id: row.ID,
                            wishlistId: row.WishlistId || row.wishlistId || 0,
                            amount: row.Jumlah || row.amount || 0,
                            note: row.Catatan || row.note || '',
                            date: row.Tanggal || row.date || new Date().toISOString().split('T')[0]
                        });
                        imported++;
                    }
                }
            }
            else if (sheetName === 'Catatan' || sheetName === 'Notes') {
                for (const row of sheetData) {
                    if (row.ID) {
                        await addItem('notes', {
                            id: row.ID,
                            content: row.Konten || row.content || '',
                            date: row.Tanggal || row.date || new Date().toLocaleString('id-ID')
                        });
                        imported++;
                    }
                }
            }
            else if (sheetName === 'Tabel Target' || sheetName === 'Table Targets') {
                for (const row of sheetData) {
                    if (row.ID) {
                        let data = [];
                        try {
                            data = JSON.parse(row['Data (JSON)'] || row.data || '[]');
                        } catch (e) { data = []; }
                        await addItem('table_targets', {
                            id: row.ID,
                            name: row.Nama || row.name || 'Tabel Import',
                            rows: row.Baris || row.rows || 10,
                            cols: row.Kolom || row.cols || 10,
                            data: data,
                            createdAt: row['Tanggal Dibuat'] || row.createdAt || new Date().toISOString()
                        });
                        imported++;
                    }
                }
            }
            else if (sheetName === 'Profil' || sheetName === 'Profile') {
                for (const row of sheetData) {
                    if (row.ID === 'main') {
                        await updateProfile({
                            id: 'main',
                            name: row.Nama || row.name || 'Pengguna',
                            email: row.Email || row.email || 'user@tabunganku.com',
                            avatar: row.Avatar || row.avatar || ''
                        });
                        imported++;
                    }
                }
            }
        }

        showToast(`Import berhasil! ${imported} data diimpor.`);
        closeModal('importModal');
        refreshCurrentView();

    } catch (error) {
        console.error('Import error:', error);
        showToast('Gagal import: ' + error.message);
    }
}

// ================================================================
// 17. CALCULATOR
// ================================================================

function showCalculatorModal() {
    document.getElementById('calculatorModalBody').innerHTML = `
 <div class="calc-display" id="calcDisplay">0</div>
 <div class="calc-grid">
 <button class="calc-btn" onclick="calcInput('C')">C</button>
 <button class="calc-btn" onclick="calcInput('(')">(</button>
 <button class="calc-btn" onclick="calcInput(')')">)</button>
 <button class="calc-btn op" onclick="calcInput('/')">/</button>
 <button class="calc-btn" onclick="calcInput('7')">7</button>
 <button class="calc-btn" onclick="calcInput('8')">8</button>
 <button class="calc-btn" onclick="calcInput('9')">9</button>
 <button class="calc-btn op" onclick="calcInput('*')">*</button>
 <button class="calc-btn" onclick="calcInput('4')">4</button>
 <button class="calc-btn" onclick="calcInput('5')">5</button>
 <button class="calc-btn" onclick="calcInput('6')">6</button>
 <button class="calc-btn op" onclick="calcInput('-')">-</button>
 <button class="calc-btn" onclick="calcInput('1')">1</button>
 <button class="calc-btn" onclick="calcInput('2')">2</button>
 <button class="calc-btn" onclick="calcInput('3')">3</button>
 <button class="calc-btn op" onclick="calcInput('+')">+</button>
 <button class="calc-btn" onclick="calcInput('0')">0</button>
 <button class="calc-btn" onclick="calcInput('.')">.</button>
 <button class="calc-btn eq" onclick="calcResult()">=</button>
 </div>
 `;
    document.getElementById('calculatorModal').classList.add('open');
}

function calcInput(val) {
    const display = document.getElementById('calcDisplay');
    if (val === 'C') {
        calcExp = '';
        if (display) display.innerText = '0';
    } else {
        calcExp += val;
        if (display) display.innerText = calcExp;
    }
}

function calcResult() {
    const display = document.getElementById('calcDisplay');
    try {
        const res = new Function('return ' + calcExp)();
        if (display) display.innerText = res;
        calcExp = String(res);
    } catch {
        if (display) display.innerText = 'Error';
        calcExp = '';
    }
}

// ================================================================
// 18. HISTORY / RIWAYAT
// ================================================================

async function renderHistoryFull() {
    const txns = await getMyTransactions();
    let filterType = 'all';
    let searchQuery = '';
    let currentPage = 1;
    const itemsPerPage = 10;

    const render = () => {
        let filtered = [...txns];
        if (filterType === 'income') filtered = filtered.filter(t => t.type === 'income');
        else if (filterType === 'expense') filtered = filtered.filter(t => t.type === 'expense');
        if (searchQuery) filtered = filtered.filter(t =>
            t.description.toLowerCase().includes(searchQuery.toLowerCase()) || t.date.includes(searchQuery)
        );
        const totalPages = Math.ceil(filtered.length / itemsPerPage);
        const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

        let html = `
 <div style="padding:0 1.25rem;margin:1rem;">
 <div style="display:flex;gap:8px;overflow-x:auto;margin-bottom:1rem;">
 <button class="filter-btn ${filterType === 'all' ? 'active' : ''}" onclick="setHistoryFilter('all')">Semua</button>
 <button class="filter-btn ${filterType === 'income' ? 'active' : ''}" onclick="setHistoryFilter('income')">Pemasukan</button>
 <button class="filter-btn ${filterType === 'expense' ? 'active' : ''}" onclick="setHistoryFilter('expense')">Pengeluaran</button>
 </div>
 <div><i class="fas fa-search"></i><input type="text" id="historySearch" class="form-input" placeholder="Cari..." value="${searchQuery}" oninput="searchHistory(this.value)"></div>
 </div>
 <div class="list-container">
 ${paginated.map(t => `
 <div class="list-item">
 <div class="item-left">
 <div class="item-icon ${t.type === 'income' ? 'income' : 'expense'}">
 <i class="fas ${t.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
 </div>
 <div class="item-info"><h4>${t.description}</h4><p>${t.date}</p></div>
 </div>
 <div class="item-right">
 <div class="item-amount ${t.type === 'income' ? 'inc' : 'exp'}">${t.type === 'income' ? '+' : '-'} ${formatRp(t.amount)}</div>
 <div>
 <button class="btn-action-icon" onclick="editTransaction(${t.id})"><i class="fas fa-pen"></i></button>
 <button class="btn-action-icon" onclick="deleteTransaction(${t.id})"><i class="fas fa-trash"></i></button>
 </div>
 </div>
 </div>
 `).join('')}
 </div>
 ${totalPages > 1 ? `
 <div style="display:flex;justify-content:center;gap:8px;padding:1rem;">
 <button class="pagination-btn" onclick="changeHistoryPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Sebelumnya</button>
 <span>Halaman ${currentPage} dari ${totalPages}</span>
 <button class="pagination-btn" onclick="changeHistoryPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Selanjutnya</button>
 </div>
 ` : ''}
 `;
        document.getElementById('mainContent').innerHTML = html;
    };

    window.historyState = { filterType, searchQuery, currentPage, render };
    window.setHistoryFilter = (type) => {
        window.historyState.filterType = type;
        window.historyState.currentPage = 1;
        window.historyState.render();
    };
    window.searchHistory = (query) => {
        window.historyState.searchQuery = query;
        window.historyState.currentPage = 1;
        window.historyState.render();
    };
    window.changeHistoryPage = (page) => {
        if (page >= 1) {
            window.historyState.currentPage = page;
            window.historyState.render();
        }
    };
    render();
}

// ================================================================
// 19. DASHBOARD / RENDER UTAMA
// ================================================================

async function renderDashboard() {
    try {
        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();
        const { balance, income, expense } = await getBalance();
        const savings = await getMySavings();
        const profile = await getProfile();

        const avatarDisplay = document.getElementById('navbarAvatarDisplay');
        const nameDisplay = document.getElementById('navbarNameDisplay');
        if (avatarDisplay) avatarDisplay.textContent = profile.avatar || '';
        if (nameDisplay) nameDisplay.textContent = profile.name || 'Pengguna';

        const usernameEl = document.getElementById('usernameDisplay');
        const subtotalEl = document.getElementById('subtotalDisplay');
        const incomeEl = document.getElementById('incomeDisplay');
        const expenseEl = document.getElementById('expenseDisplay');

        if (usernameEl) usernameEl.textContent = profile.name;
        if (subtotalEl) subtotalEl.textContent = formatRp(balance);
        if (incomeEl) incomeEl.textContent = formatRp(income);
        if (expenseEl) expenseEl.textContent = formatRp(expense);

        const topWishes = wishlists.slice(0, 3).map(w => {
            const saved = savings.filter(s => s.wishlistId === w.id && s.amount > 0)
                .reduce((a, b) => a + Number(b.amount), 0);
            const pct = w.targetType === 'limit' && w.targetAmount > 0
                ? Math.min(100, (saved / w.targetAmount) * 100)
                : (w.targetType === 'nolimit' && saved > 0 ? 100 : 0);
            return { ...w, saved, pct };
        });

        document.getElementById('mainContent').innerHTML = `
 <div style="padding:1rem 1.25rem 0;">
 <div class="user-pill"><i class="fas fa-user-circle"></i> ${profile.name}</div>
 </div>
 <div class="balance-card">
 <div class="card-top"><div class="card-logo">TABUNGANKU</div><div class="card-chip"></div></div>
 <div class="balance-label">Total Saldo</div>
 <div class="balance-amount">${formatRp(balance)}</div>
 <div class="card-stats-row">
 <div class="stat-item"><span>Pemasukan</span><span>${formatRp(income)}</span></div>
 <div class="stat-item"><span>Pengeluaran</span><span>${formatRp(expense)}</span></div>
 </div>
 </div>
 <div class="quick-menu">
 <div class="menu-item" onclick="showTransactionModal()"><div class="menu-icon bg-primary"><i class="fas fa-wallet"></i></div><div class="menu-label">Transaksi</div></div>
 <div class="menu-item" onclick="showWishlistModal()"><div class="menu-icon bg-success"><i class="fas fa-bullseye"></i></div><div class="menu-label">Target</div></div>
 <div class="menu-item" onclick="showNotebookPage()"><div class="menu-icon bg-warning"><i class="fas fa-pencil-alt"></i></div><div class="menu-label">Catatan</div></div>
 <div class="menu-item" onclick="showQuickActionsModal()"><div class="menu-icon bg-info"><i class="fas fa-bolt"></i></div><div class="menu-label">Cepat</div></div>
 <div class="menu-item" onclick="showTableTargetModal()"><div class="menu-icon bg-purple"><i class="fas fa-table"></i></div><div class="menu-label">Tabel</div></div>
 <div class="menu-item" onclick="showSettingsModal()"><div class="menu-icon bg-danger"><i class="fas fa-sliders-h"></i></div><div class="menu-label">Settings</div></div>
 </div>

 <section class="row g-3">
 <div class="col-12">
 <div class="panel">
 <div class="panel-header">
 <div>
 <h2 class="h5 mb-1 section-title">
 <i class="bi bi-star" aria-hidden="true"></i>
 <span>Wishlist</span>
 </h2>
 <p class="text-muted mb-0">Recent operational updates.</p>
 </div>
 <button class="btn btn-light btn-sm" onclick="navigateToView('wishlist')">
 Lihat Semua
 </button>
 </div>
 ${topWishes.length > 0 ? topWishes.map(w => `
 <div class="wish-card">
 <div class="wish-header">
 <div class="wish-title">${w.name}
 <span class="badge">${w.targetType === 'limit' ? 'Limit' : 'No-Limit'}</span>
 </div>
 <div class="wish-percent">${w.targetType === 'limit' ? w.pct.toFixed(0) + '%' : (w.saved > 0 ? formatRp(w.saved) : 'Mulai')}</div>
 </div>
 ${w.targetType === 'limit' ?
                `<div class="progress-track"><div class="progress-fill" style="width:${w.pct}%;background:var(--primary);"></div></div>
 <div class="wish-detail"><span>${formatRp(w.saved)}</span><span>${formatRp(w.targetAmount)}</span></div>` :
                `<div class="wish-detail"><span>Total: ${formatRp(w.saved)}</span></div>`
            }
 <div class="wish-actions">
 <button class="wish-btn wish-btn-primary" onclick='showSavingModal(${JSON.stringify(w)})'>
 <i class="fas fa-plus"></i> Nabung
 </button>
 <button class="wish-btn wish-btn-info" onclick='showWishlistDetail(${w.id})'>
 <i class="fas fa-info-circle"></i> Rincian
 </button>
 </div>
 </div>
 `).join('') : '<div class="empty-state">Belum ada target</div>'}
 </div>
 </div>
 </section>

 <section class="row g-3 mt-2">
 <div class="col-12">
 <div class="panel">
 <div class="panel-header">
 <div>
 <h2 class="h5 mb-1 section-title">
 <i class="bi bi-clock-history" aria-hidden="true"></i>
 <span>Transaksi Terbaru</span>
 </h2>
 <p class="text-muted mb-0">Latest transaction activity.</p>
 </div>
 <button class="btn btn-light btn-sm" onclick="navigateToView('transactions')">
 Lihat Semua
 </button>
 </div>
 <div class="list-container">
 ${transactions.slice(0, 5).map(t => `
 <div class="list-item">
 <div class="item-left">
 <div class="item-icon ${t.type === 'income' ? 'income' : 'expense'}">
 <i class="fas ${t.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
 </div>
 <div class="item-info">
 <h4>${t.description}</h4>
 <p>${t.date}</p>
 </div>
 </div>
 <div class="item-amount ${t.type === 'income' ? 'inc' : 'exp'}">
 ${t.type === 'income' ? '+' : '-'} ${formatRp(t.amount)}
 </div>
 </div>
 `).join('')}
 ${transactions.length === 0 ? '<div class="empty-state">Belum ada transaksi</div>' : ''}
 </div>
 </div>
 </div>
 </section>
 `;

        const chartContainer = document.getElementById('incomeChart');
        if (chartContainer) {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const monthlyData = months.map((month, index) => {
                const incomeTotal = transactions
                    .filter(t => {
                        const date = new Date(t.date);
                        return t.type === 'income' && date.getMonth() === index;
                    })
                    .reduce((sum, t) => sum + Number(t.amount), 0);
                const expenseTotal = transactions
                    .filter(t => {
                        const date = new Date(t.date);
                        return t.type === 'expense' && date.getMonth() === index;
                    })
                    .reduce((sum, t) => sum + Number(t.amount), 0);
                return { income: incomeTotal, expense: expenseTotal };
            });

            const maxIncome = Math.max(...monthlyData.map(d => d.income), 1);
            const maxExpense = Math.max(...monthlyData.map(d => d.expense), 1);
            const globalMax = Math.max(maxIncome, maxExpense, 1);

            const step = Math.ceil(globalMax / 5 / 1000) * 1000;
            const maxValue = step * 5;

            chartContainer.innerHTML = `
 <div class="chart-y-axis-left">
 ${Array.from({ length: 6 }, (_, i) => {
                const val = maxValue - (i * step);
                return `<span class="y-label">${formatRp(val)}</span>`;
            }).join('')}
 </div>
 <div class="chart-bars-wrapper-horizontal">
 ${monthlyData.map((data, i) => {
                const incomePct = Math.round((data.income / maxValue) * 100);
                const expensePct = Math.round((data.expense / maxValue) * 100);
                const incomeHeight = Math.max(incomePct, 2);
                const expenseHeight = Math.max(expensePct, 2);

                return `
 <div class="chart-column-horizontal">
 <div class="chart-bars-group-horizontal">
 <span class="bar-income-horizontal" style="height: ${incomeHeight}%;">
 ${data.income > 0 ? formatRp(data.income) : ''}
 </span>
 <span class="bar-expense-horizontal" style="height: ${expenseHeight}%;">
 ${data.expense > 0 ? formatRp(data.expense) : ''}
 </span>
 </div>
 <small>${months[i]}</small>
 </div>
 `;
            }).join('')}
 </div>
 <div class="chart-y-axis-right">
 ${Array.from({ length: 6 }, (_, i) => {
                const val = maxValue - (i * step);
                return `<span class="y-label">${formatRp(val)}</span>`;
            }).join('')}
 </div>
 `;

            const lastIndex = monthlyData.findLastIndex(d => d.income > 0 || d.expense > 0);
            if (lastIndex > 5) {
                const wrapper = chartContainer.querySelector('.chart-bars-wrapper-horizontal');
                if (wrapper) {
                    wrapper.scrollLeft = (lastIndex - 5) * 60;
                }
            }
        }

        await renderTableTargets();

    } catch (error) {
        console.error('Error di renderDashboard:', error);
        showToast('Error: ' + error.message);
    }
}

// ================================================================
// 20. NAVIGASI
// ================================================================

function navigateToView(view) {
    currentView = view;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector(`.nav-item[data-nav="${view}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    const views = {
        'dashboard': renderDashboard,
        'transactions': renderTransactionsFull,
        'wishlist': renderWishlistFull,
        'profile': renderProfile,
        'history': renderHistoryFull,
        'notes': showNotebookPage
    };

    if (views[view]) views[view]();

    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
        mainContent.scrollTop = 0;
    }
}

function refreshCurrentView() {
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) {
        console.warn('mainContent belum ada, skip refresh');
        return;
    }
    navigateToView(currentView);
}

function setupNavigation() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedAccent = localStorage.getItem('accent') || 'blue';
    const savedLang = localStorage.getItem('language') || 'id';
    document.body.setAttribute('data-theme', savedTheme);
    currentLanguage = savedLang;
    changeAccent(savedAccent);

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.nav;
            if (view === 'transactions') {
                showTransactionModal();
            } else {
                navigateToView(view);
            }
        });
    });
}

function attachModalOverlayClose() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('open');
        });
    });
}

// ================================================================
// 21. FUNGSI MODAL DARI DASHBOARD
// ================================================================

function showDashboardModal(modalId) {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
        m.classList.remove('open');
    });
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('open');
    }
}

function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        if (modal.classList.contains('open')) {
            modal.classList.remove('open');
        } else {
            document.querySelectorAll('.modal-overlay.open').forEach(m => {
                if (m.id !== modalId) m.classList.remove('open');
            });
            modal.classList.add('open');
        }
    }
}

// ================================================================
// 22. INIT
// ================================================================

window.addEventListener('load', async () => {
    await openDB();
    attachModalOverlayClose();
    setupNavigation();
    renderDashboard();
});

// ================================================================
// 23. EXPOSE FUNCTIONS TO WINDOW
// ================================================================

window.showImportModal = showImportModal;
window.importFromExcel = importFromExcel;
window.showDashboardModal = showDashboardModal;
window.toggleModal = toggleModal;

window.showTransactionModal = showTransactionModal;
window.saveTransaction = saveTransaction;
window.deleteTransaction = deleteTransaction;
window.editTransaction = editTransaction;
window.showWishlistModal = showWishlistModal;
window.saveWishlist = saveWishlist;
window.deleteWishlist = deleteWishlist;
window.showSavingModal = showSavingModal;
window.processSaving = processSaving;
window.showWithdrawModal = showWithdrawModal;
window.processWithdraw = processWithdraw;
window.showWishlistDetail = showWishlistDetail;
window.showSettingsModal = showSettingsModal;
window.changeAccent = changeAccent;
window.changeLanguage = changeLanguage;
window.toggleTheme = toggleTheme;
window.resetAllData = resetAllData;
window.showNoteModal = showNotebookPage;
window.showCalculatorModal = showCalculatorModal;
window.syncToSheets = syncToSheets;
window.exportToExcel = exportToExcel;
window.exportPDF = exportPDF;
window.showEditProfileModal = showEditProfileModal;
window.saveProfile = saveProfile;
window.closeModal = closeModal;
window.navigateToView = navigateToView;
window.showTableTargetModal = showTableTargetModal;
window.showQuickActionsModal = showQuickActionsModal;
window.checkDataConsistency = checkDataConsistency;
window.renderProfile = renderProfile;