// view.js - Bagian 1: Transactions
// ================================================================
// VIEW.JS - TABUNGAN KU V3
// ================================================================

// ================================================================
// 1. TRANSACTIONS - FULL CRUD + FILTER + SEARCH + PAGINATION
// ================================================================

let currentTransactionFilter = 'all';
let currentTransactionSearch = '';
let currentPage = 1;
const itemsPerPage = 10;
let wishlistViewMode = 'grid';

// 1.1 RENDER FULL PAGE
async function renderTransactionsFull() {
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) {
        const tbody = document.getElementById('transactionTableBody');
        if (tbody) {
            await renderTransactionTableOnly();
            return;
        }
        console.warn('⚠️ mainContent tidak ditemukan');
        return;
    }

    try {
        const transactions = await getMyTransactions();
        const { balance, income, expense } = await getBalance();

        mainContent.innerHTML = `
            <div class="row g-3 mb-3">
                <div class="col-12 col-sm-4">
                    <div class="metric-card metric-primary">
                        <div class="metric-top">
                            <span class="metric-label" data-i18n="total_balance">Total Saldo</span>
                            <span class="metric-icon"><i class="bi bi-wallet2"></i></span>
                        </div>
                        <div class="metric-value" id="totalBalance">${formatRp(balance)}</div>
                        <div class="metric-meta">
                            <span data-i18n="from_all_transactions">dari semua transaksi</span>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-sm-4">
                    <div class="metric-card metric-success">
                        <div class="metric-top">
                            <span class="metric-label" data-i18n="income">Pemasukan</span>
                            <span class="metric-icon"><i class="bi bi-arrow-down-circle"></i></span>
                        </div>
                        <div class="metric-value" id="totalIncome">${formatRp(income)}</div>
                        <div class="metric-meta">
                            <span data-i18n="total_income">Total Pemasukan</span>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-sm-4">
                    <div class="metric-card metric-danger">
                        <div class="metric-top">
                            <span class="metric-label" data-i18n="expense">Pengeluaran</span>
                            <span class="metric-icon"><i class="bi bi-arrow-up-circle"></i></span>
                        </div>
                        <div class="metric-value" id="totalExpense">${formatRp(expense)}</div>
                        <div class="metric-meta">
                            <span data-i18n="total_expense">Total Pengeluaran</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="panel">
                <div class="panel-header">
                    <div>
                        <h2 class="h5 mb-1 section-title">
                            <i class="bi bi-table" aria-hidden="true"></i>
                            <span data-i18n="transaction_list">Daftar Transaksi</span>
                        </h2>
                        <p class="text-muted mb-0" data-i18n="transaction_list_desc">Semua riwayat transaksi.</p>
                    </div>
                    <div class="d-flex gap-2 align-items-center flex-wrap">
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-outline-primary active" data-filter="all" onclick="filterTransactions('all')"><span data-i18n="all">Semua</span></button>
                            <button class="btn btn-outline-success" data-filter="income" onclick="filterTransactions('income')"><span data-i18n="income">Pemasukan</span></button>
                            <button class="btn btn-outline-danger" data-filter="expense" onclick="filterTransactions('expense')"><span data-i18n="expense">Pengeluaran</span></button>
                        </div>
                        <input class="form-control form-control-sm table-search" type="search" 
                               placeholder="Cari transaksi..." id="searchTransaction" 
                               oninput="searchTransactions(this.value)" style="max-width:200px;">
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table align-middle mb-0" id="transactionTable">
                        <thead>
                            <tr>
                                <th data-i18n="transaction">Transaksi</th>
                                <th data-i18n="type">Jenis</th>
                                <th data-i18n="date">Tanggal</th>
                                <th data-i18n="status">Status</th>
                                <th class="text-end" data-i18n="amount">Jumlah</th>
                                <th class="text-end" data-i18n="actions">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="transactionTableBody"></tbody>
                    </table>
                </div>
                <div class="panel-footer d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                    <small class="text-muted" id="transactionCount">Menampilkan 0 transaksi</small>
                    <nav aria-label="Transaction pagination">
                        <ul class="pagination pagination-sm mb-0" id="transactionPagination"></ul>
                    </nav>
                </div>
            </div>
        `;

        applyTranslations();
        renderTransactionList(transactions);

    } catch (error) {
        console.error('❌ renderTransactionsFull error:', error);
        mainContent.innerHTML = `
            <div class="text-center text-danger py-5">
                <i class="bi bi-exclamation-triangle" style="font-size:2rem;"></i>
                <p class="mt-2">Error: ${error.message}</p>
            </div>
        `;
    }
}

// 1.2 RENDER TABLE ONLY
async function renderTransactionTableOnly() {
    const tbody = document.getElementById('transactionTableBody');
    if (!tbody) return;
    try {
        const transactions = await getMyTransactions();
        updateTransactionSummary(transactions);
        renderTransactionList(transactions);
    } catch (error) {
        console.error('❌ renderTransactionTableOnly error:', error);
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-3">Error: ${error.message}</td></tr>`;
    }
}

// 1.3 UPDATE SUMMARY
function updateTransactionSummary(transactions) {
    let totalIncome = 0, totalExpense = 0;
    transactions.forEach(t => {
        const amount = Number(t.amount) || 0;
        if (t.type === 'income') totalIncome += amount;
        else if (t.type === 'expense') totalExpense += amount;
    });
    const balance = totalIncome - totalExpense;

    const balanceEl = document.getElementById('totalBalance');
    const incomeEl = document.getElementById('totalIncome');
    const expenseEl = document.getElementById('totalExpense');

    if (balanceEl) balanceEl.textContent = formatRp(balance);
    if (incomeEl) incomeEl.textContent = formatRp(totalIncome);
    if (expenseEl) expenseEl.textContent = formatRp(totalExpense);
}

// view.js - PERBAIKI bagian renderTransactionList

// 1.4 RENDER TRANSACTION LIST - DIPERBAIKI
function renderTransactionList(transactions) {
    const tbody = document.getElementById('transactionTableBody');
    if (!tbody) return;

    let filtered = transactions;
    if (currentTransactionFilter !== 'all') {
        filtered = filtered.filter(t => t.type === currentTransactionFilter);
    }
    if (currentTransactionSearch) {
        const search = currentTransactionSearch.toLowerCase();
        filtered = filtered.filter(t => (t.description || '').toLowerCase().includes(search));
    }

    updateTransactionSummary(transactions);

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (currentPage > totalPages) currentPage = Math.max(1, totalPages);
    if (totalPages === 0) currentPage = 1;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const pageItems = filtered.slice(startIndex, endIndex);

    const countEl = document.getElementById('transactionCount');
    if (countEl) {
        countEl.textContent = `Menampilkan ${startIndex + 1}-${endIndex} dari ${totalItems} transaksi`;
    }

    renderPagination(totalPages);

    if (pageItems.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">
                    <i class="bi bi-inbox" style="font-size:2rem;display:block;opacity:0.3;"></i>
                    <span class="mt-2 d-block">${t('no_transactions')}</span>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = pageItems.map(tItem => {
        const isIncome = tItem.type === 'income';
        const icon = isIncome ? 'bi-arrow-down' : 'bi-arrow-up';
        const iconBg = isIncome ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger';
        const badgeClass = isIncome ? 'bg-success' : 'bg-danger';
        const badgeText = isIncome ? t('income') : t('expense');
        const amountClass = isIncome ? 'text-success' : 'text-danger';
        const amountSign = isIncome ? '+' : '-';
        
        return `
            <tr>
                <td>
                    <div class="table-media">
                        <span class="transaction-icon ${iconBg}">
                            <i class="bi ${icon}"></i>
                        </span>
                        <span class="fw-medium">${escapeHtml(tItem.description || 'Tanpa deskripsi')}</span>
                    </div>
                </td>
                <td><span class="badge ${badgeClass}">${badgeText}</span></td>
                <td>${tItem.date || '-'}</td>
                <td><span class="badge bg-info">${t('completed')}</span></td>
                <td class="text-end ${amountClass} fw-bold">${amountSign} ${formatRp(tItem.amount || 0)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-secondary" onclick="showTransactionDetail(${tItem.id})" title="${t('detail')}">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary" onclick="editTransaction(${tItem.id})" title="${t('edit')}">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTransaction(${tItem.id})" title="${t('delete')}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// 1.5 RENDER PAGINATION
function renderPagination(totalPages) {
    const paginationEl = document.getElementById('transactionPagination');
    if (!paginationEl) return;
    if (totalPages <= 1) { paginationEl.innerHTML = ''; return; }

    let html = '';
    html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;" aria-label="Previous">
            <span aria-hidden="true">&laquo;</span>
        </a>
    </li>`;
    for (let i = 1; i <= totalPages; i++) {
        html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
            <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
        </li>`;
    }
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;" aria-label="Next">
            <span aria-hidden="true">&raquo;</span>
        </a>
    </li>`;
    paginationEl.innerHTML = html;
}

// 1.6 CHANGE PAGE
function changePage(page) {
    currentPage = page;
    refreshTransactionTable();
}

// 1.7 FILTER & SEARCH
function filterTransactions(filter) {
    currentTransactionFilter = filter;
    currentPage = 1;
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    refreshTransactionTable();
}

function searchTransactions(value) {
    currentTransactionSearch = value;
    currentPage = 1;
    refreshTransactionTable();
}

async function refreshTransactionTable() {
    const transactions = await getMyTransactions();
    renderTransactionList(transactions);
}

// 1.8 TRANSACTION DETAIL
async function showTransactionDetail(id) {
    try {
        const transactions = await getMyTransactions();
        const t = transactions.find(t => t.id === id);
        if (!t) {
            showToast('Transaksi tidak ditemukan');
            return;
        }

        const isIncome = t.type === 'income';
        const badgeClass = isIncome ? 'bg-success' : 'bg-danger';
        const badgeText = isIncome ? t('income') : t('expense');
        const amountClass = isIncome ? 'text-success' : 'text-danger';
        const amountSign = isIncome ? '+' : '-';

        document.getElementById('detailModalTitle').innerHTML = `<i class="bi bi-info-circle"></i> <span data-i18n="transaction_detail">Detail Transaksi</span>`;
        document.getElementById('detailModalBody').innerHTML = `
            <div class="transaction-detail">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="badge ${badgeClass}" style="font-size:1rem;padding:6px 16px;">${badgeText}</span>
                    <span class="text-muted">ID: #${t.id}</span>
                </div>
                <div class="detail-row">
                    <label data-i18n="description">Deskripsi</label>
                    <p class="fw-bold">${escapeHtml(t.description || '-')}</p>
                </div>
                <div class="detail-row">
                    <label data-i18n="amount">Jumlah</label>
                    <p class="fw-bold ${amountClass}" style="font-size:1.2rem;">${amountSign} ${formatRp(t.amount || 0)}</p>
                </div>
                <div class="detail-row">
                    <label data-i18n="date">Tanggal</label>
                    <p>${t.date || '-'}</p>
                </div>
                ${t.note ? `<div class="detail-row"><label data-i18n="note">Catatan</label><p>${escapeHtml(t.note)}</p></div>` : ''}
                <div class="d-flex gap-2 mt-3">
                    <button class="btn btn-primary btn-sm" onclick="closeModal('detailModal');editTransaction(${t.id})">
                        <i class="bi bi-pencil"></i> <span data-i18n="edit">Edit</span>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="closeModal('detailModal');deleteTransaction(${t.id})">
                        <i class="bi bi-trash"></i> <span data-i18n="delete">Hapus</span>
                    </button>
                    <button class="btn btn-outline-secondary btn-sm" onclick="closeModal('detailModal')"><span data-i18n="close">Tutup</span></button>
                </div>
            </div>
        `;
        applyTranslations();
        document.getElementById('detailModal').classList.add('open');
    } catch (error) {
        console.error('❌ showTransactionDetail error:', error);
        showToast('Error: ' + error.message);
    }
}

// 1.9 TRANSACTION MODAL
function showTransactionModal(data = null) {
    const today = new Date().toISOString().split('T')[0];
    const isEdit = !!data;
    
    let modal = document.getElementById('transactionModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'transactionModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-box" style="max-width:500px;">
                <div class="modal-header">
                    <h3 id="transactionModalTitle"><i class="bi bi-plus-circle"></i> <span data-i18n="add_transaction">Tambah Transaksi</span></h3>
                    <button class="modal-close" onclick="closeModal('transactionModal')">&times;</button>
                </div>
                <div class="modal-body" id="transactionModalBody"></div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal('transactionModal');
        });
    }
    
    document.getElementById('transactionModalTitle').innerHTML = `
        <i class="bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'}"></i> 
        <span data-i18n="${isEdit ? 'edit_transaction' : 'add_transaction'}">${isEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}</span>
    `;
    
    document.getElementById('transactionModalBody').innerHTML = `
        <input type="hidden" id="transId" value="${data ? data.id : ''}">
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="type">Jenis Transaksi</label>
            <select id="transType" class="form-select">
                <option value="income" ${data?.type === 'income' ? 'selected' : ''} data-i18n="income">Pemasukan (+)</option>
                <option value="expense" ${data?.type === 'expense' ? 'selected' : ''} data-i18n="expense">Pengeluaran (-)</option>
            </select>
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="amount">Jumlah</label>
            <input type="number" id="transAmount" class="form-control" value="${data?.amount || ''}" 
                   placeholder="Masukkan jumlah" min="1" step="1000">
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="description">Deskripsi</label>
            <input type="text" id="transDesc" class="form-control" value="${data?.description || ''}" 
                   placeholder="Contoh: Gajian, Beli Makanan">
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="date">Tanggal</label>
            <input type="date" id="transDate" class="form-control" value="${data?.date || today}">
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="note">Catatan (Opsional)</label>
            <input type="text" id="transNote" class="form-control" value="${data?.note || ''}" 
                   placeholder="Catatan tambahan">
        </div>
        <div class="d-flex gap-2 justify-content-end">
            <button class="btn btn-outline-secondary" onclick="closeModal('transactionModal')"><span data-i18n="cancel">Batal</span></button>
            <button class="btn btn-primary" onclick="saveTransaction()">
                <i class="bi bi-check-lg"></i> <span data-i18n="save">Simpan</span>
            </button>
        </div>
        ${isEdit ? `
            <div class="mt-2">
                <button class="btn btn-danger btn-sm w-100" onclick="deleteTransaction(${data.id})">
                    <i class="bi bi-trash"></i> <span data-i18n="delete">Hapus Transaksi</span>
                </button>
            </div>
        ` : ''}
    `;
    applyTranslations();
    modal.classList.add('open');
}

// 1.10 SAVE TRANSACTION
async function saveTransaction() {
    try {
        const id = document.getElementById('transId').value;
        const type = document.getElementById('transType').value;
        const amount = Number(document.getElementById('transAmount').value);
        const description = document.getElementById('transDesc').value.trim();
        const date = document.getElementById('transDate').value;
        const note = document.getElementById('transNote')?.value || '';

        if (!amount || amount <= 0) { showToast('Masukkan jumlah yang valid'); return; }
        if (!description) { showToast('Masukkan deskripsi transaksi'); return; }
        if (!date) { showToast('Pilih tanggal transaksi'); return; }

        const data = { type, amount, description, date, note };
        
        if (id) {
            await updateItem('transactions', { ...data, id: Number(id) });
            showToast('✅ Transaksi berhasil diupdate!');
        } else {
            await addItem('transactions', data);
            showToast('✅ Transaksi berhasil ditambahkan!');
        }
        
        closeModal('transactionModal');
        currentPage = 1;
        refreshCurrentView();
    } catch (error) {
        console.error('❌ saveTransaction error:', error);
        showToast('Error: ' + error.message);
    }
}

// 1.11 EDIT TRANSACTION
async function editTransaction(id) {
    try {
        const transactions = await getMyTransactions();
        const t = transactions.find(t => t.id === id);
        if (t) showTransactionModal(t);
        else showToast('Transaksi tidak ditemukan');
    } catch (error) {
        console.error('❌ editTransaction error:', error);
        showToast('Error: ' + error.message);
    }
}

// 1.12 DELETE TRANSACTION
async function deleteTransaction(id) {
    if (!confirm(t('confirm_delete'))) return;
    try {
        await deleteItem('transactions', id);
        showToast('🗑️ Transaksi dihapus!');
        closeModal('transactionModal');
        closeModal('detailModal');
        currentPage = 1;
        refreshCurrentView();
    } catch (error) {
        console.error('❌ deleteTransaction error:', error);
        showToast('Error: ' + error.message);
    }
}

// ================================================================
// 2. WISHLIST FUNCTIONS
// ================================================================

// 2.1 WISHLIST VIEW TOGGLE
function setWishlistView(mode) {
    wishlistViewMode = mode;
    localStorage.setItem('wishlistView', mode);
    const gridBtn = document.getElementById('gridViewBtn');
    const flexBtn = document.getElementById('flexViewBtn');
    if (gridBtn) gridBtn.classList.toggle('active', mode === 'grid');
    if (flexBtn) flexBtn.classList.toggle('active', mode === 'flex');
    renderWishlistFull();
}

// 2.2 RENDER WISHLIST FULL
async function renderWishlistFull() {
    const container = document.getElementById('mainContent');
    if (!container) {
        console.warn('⚠️ Container mainContent tidak ditemukan');
        return;
    }

    try {
        const wishlists = await getMyWishlists();
        const savings = await getMySavings();
        
        const savedMode = localStorage.getItem('wishlistView') || 'grid';
        wishlistViewMode = savedMode;

        const gridBtn = document.getElementById('gridViewBtn');
        const flexBtn = document.getElementById('flexViewBtn');
        if (gridBtn) gridBtn.classList.toggle('active', savedMode === 'grid');
        if (flexBtn) flexBtn.classList.toggle('active', savedMode === 'flex');

        container.className = `wishlist-view-${savedMode}`;

        if (!wishlists || wishlists.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-star" style="font-size:3rem;opacity:0.3;"></i>
                    <p class="mt-3 text-muted" data-i18n="no_wishlist">Belum ada target tabungan</p>
                    <button class="btn btn-primary btn-sm" onclick="showWishlistModal()">
                        <i class="bi bi-plus-lg"></i> <span data-i18n="create_wishlist">Buat Target</span>
                    </button>
                </div>
            `;
            applyTranslations();
            return;
        }

        const wishlistData = wishlists.map(w => {
            const saved = savings.filter(s => s.wishlistId === w.id && s.amount > 0)
                .reduce((a, b) => a + Number(b.amount), 0);
            const withdrawn = savings.filter(s => s.wishlistId === w.id && s.amount < 0)
                .reduce((a, b) => a + Math.abs(b.amount), 0);
            const pct = w.targetType === 'limit' && w.targetAmount > 0
                ? Math.min(100, (saved / w.targetAmount) * 100)
                : (w.targetType === 'nolimit' && saved > 0 ? 100 : 0);
            return { ...w, saved, withdrawn, pct };
        });

        container.innerHTML = `
            <div class="row g-3">
                ${wishlistData.map(w => `
                    <div class="wishlist-card-wrapper">
                        <div class="card wishlist-card h-100">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-start">
                                    <h5 class="card-title mb-1">${escapeHtml(w.name)}</h5>
                                    <span class="badge ${w.targetType === 'limit' ? 'bg-primary' : 'bg-secondary'}">
                                        ${w.targetType === 'limit' ? 'Limit' : 'No-Limit'}
                                    </span>
                                </div>
                                ${w.targetType === 'limit' ? `
                                    <div class="mt-2">
                                        <div class="progress" style="height:8px;">
                                            <div class="progress-bar" style="width:${w.pct}%;"></div>
                                        </div>
                                        <div class="d-flex justify-content-between mt-1">
                                            <small>${formatRp(w.saved)}</small>
                                            <small>${formatRp(w.targetAmount)}</small>
                                        </div>
                                    </div>
                                ` : `
                                    <div class="mt-2">
                                        <strong>Total: ${formatRp(w.saved)}</strong>
                                    </div>
                                `}
                                <div class="mt-3 d-flex gap-2 flex-wrap">
                                    <button class="btn btn-sm btn-primary" onclick='showSavingModal(${JSON.stringify(w)})'>
                                        <i class="bi bi-piggy-bank"></i> <span data-i18n="saving">Nabung</span>
                                    </button>
                                    <button class="btn btn-sm btn-warning" onclick='showWithdrawModal(${JSON.stringify(w)})'>
                                        <i class="bi bi-hand-holding-usd"></i> <span data-i18n="withdraw">Tarik</span>
                                    </button>
                                    <button class="btn btn-sm btn-outline-secondary" onclick='showWishlistDetail(${w.id})'>
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick='deleteWishlist(${w.id})'>
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        applyTranslations();

    } catch (error) {
        console.error('❌ renderWishlistFull error:', error);
        container.innerHTML = `<div class="text-center text-danger py-5">Error: ${error.message}</div>`;
    }
}

// 2.3 SHOW WISHLIST MODAL
function showWishlistModal() {
    const modal = document.getElementById('wishlistModal');
    if (!modal) return;

    document.getElementById('wishlistModalTitle').innerHTML = `<i class="bi bi-bullseye"></i> <span data-i18n="create_wishlist">Buat Target Baru</span>`;
    document.getElementById('wishlistModalBody').innerHTML = `
        <div class="mb-3">
            <label class="form-label" data-i18n="name">Nama Target</label>
            <input type="text" class="form-control" id="wName" placeholder="Contoh: Beli Laptop">
        </div>
        <div class="mb-3">
            <label class="form-label" data-i18n="type">Jenis Target</label>
            <select class="form-select" id="wType">
                <option value="limit">Target Limit</option>
                <option value="nolimit">Target No-Limit</option>
            </select>
        </div>
        <div class="mb-3" id="wTargetGroup">
            <label class="form-label" data-i18n="amount">Target Jumlah</label>
            <input type="number" class="form-control" id="wTarget" placeholder="Masukkan target jumlah">
        </div>
        <div style="display:flex;gap:8px;justify-content:end;">
            <button class="btn btn-outline-secondary" onclick="closeModal('wishlistModal')"><span data-i18n="cancel">Batal</span></button>
            <button class="btn btn-primary" onclick="saveWishlist()"><span data-i18n="save">Buat Target</span></button>
        </div>
    `;
    applyTranslations();

    document.getElementById('wType').onchange = function () {
        document.getElementById('wTargetGroup').style.display = this.value === 'nolimit' ? 'none' : 'block';
    };

    modal.classList.add('open');
}

// 2.4 SAVE WISHLIST
async function saveWishlist() {
    const name = document.getElementById('wName').value.trim();
    const type = document.getElementById('wType').value;
    let targetAmount = 0;

    if (!name) { showToast('Isi nama target'); return; }

    if (type === 'limit') {
        targetAmount = Number(document.getElementById('wTarget').value);
        if (!targetAmount || targetAmount <= 0) { showToast('Isi target jumlah'); return; }
    }

    await addItem('wishlists', {
        name,
        targetAmount,
        targetType: type,
        date: new Date().toISOString().split('T')[0]
    });

    closeModal('wishlistModal');
    refreshCurrentView();
    showToast('✅ Target berhasil dibuat!');
}

// 2.5 DELETE WISHLIST
async function deleteWishlist(id) {
    if (!confirm(t('confirm_delete'))) return;
    await deleteItem('wishlists', id);
    refreshCurrentView();
    showToast('🗑️ Target dihapus');
}

// 2.6 SHOW WISHLIST DETAIL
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
            <div><span data-i18n="saving">Nabung</span>: ${formatRp(totalSaved)}</div>
            <div><span data-i18n="withdraw">Tarik</span>: ${formatRp(totalWithdrawn)}</div>
            <div><span data-i18n="total_balance">Sisa</span>: ${formatRp(totalSaved - totalWithdrawn)}</div>
        </div>
        <div class="section-header">
            <div class="sheet-title" style="font-size:0.9rem;" data-i18n="history">Riwayat</div>
            <button class="see-all" onclick="closeModal('detailModal');showSavingModal(${JSON.stringify(w)})"><span data-i18n="saving">+ Nabung</span></button>
        </div>
        ${history.length === 0 ? '<div class="empty-state" data-i18n="no_data">Belum ada riwayat</div>' : history.map(s => `
            <div class="list-item">
                <div><i class="fas ${s.amount > 0 ? 'fa-piggy-bank' : 'fa-hand-holding-usd'}"></i> ${s.amount > 0 ? t('saving') : t('withdraw')}</div>
                <div>${formatRp(Math.abs(s.amount))}</div>
                <div><small>${s.date}</small></div>
            </div>
        `).join('')}
    `;
    applyTranslations();
    document.getElementById('detailModal').classList.add('open');
}

// 2.7 SHOW SAVING MODAL
async function showSavingModal(wishlist) {
    activeWishlist = wishlist;
    const savings = await getMySavings();
    const saved = savings.filter(s => s.wishlistId === wishlist.id && s.amount > 0)
        .reduce((a, b) => a + Number(b.amount), 0);
    const remaining = wishlist.targetType === 'limit' ? wishlist.targetAmount - saved : Infinity;

    let modal = document.getElementById('savingModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'savingModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-box" style="max-width:500px;">
                <div class="modal-header">
                    <h3 id="savingModalTitle"><span data-i18n="saving">Menabung</span></h3>
                    <button class="modal-close" onclick="closeModal('savingModal')">&times;</button>
                </div>
                <div class="modal-body" id="savingModalBody"></div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal('savingModal');
        });
    }

    document.getElementById('savingModalTitle').innerHTML = `<span data-i18n="saving">Menabung</span>: ${wishlist.name}`;
    document.getElementById('savingModalBody').innerHTML = `
        <div style="background:var(--bg-card);border-radius:12px;padding:1rem;margin-bottom:1rem;border:1px solid var(--border);">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div><strong data-i18n="target">Target</strong>: ${wishlist.targetType === 'limit' ? formatRp(wishlist.targetAmount) : 'Tanpa Batas'}</div>
                <div><strong data-i18n="saved">Terkumpul</strong>: ${formatRp(saved)}</div>
                ${wishlist.targetType === 'limit' ? `<div style="grid-column:1/3;"><strong data-i18n="remaining">Sisa Target</strong>: ${formatRp(Math.max(0, remaining))}</div>` : ''}
            </div>
        </div>
        <div class="form-group">
            <label class="form-label" data-i18n="amount">Jumlah Nabung</label>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
                ${[5000, 10000, 25000, 50000, 100000, 200000].map(n =>
                    `<button type="button" onclick="document.getElementById('savingAmount').value=${n}" style="padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-body);cursor:pointer;font-size:0.8rem;">${formatRp(n)}</button>`
                ).join('')}
            </div>
            <input type="number" id="savingAmount" class="form-control" placeholder="Masukkan jumlah nabung" min="1" step="1000">
        </div>
        <div class="form-group">
            <label class="form-label" data-i18n="note">Catatan (Opsional)</label>
            <input type="text" id="savingNote" class="form-control" placeholder="Contoh: Nabung minggu ke-1">
        </div>
        <button class="btn btn-primary" onclick="processSaving()" style="width:100%;"><span data-i18n="saving">Nabung Sekarang</span></button>
    `;
    applyTranslations();
    modal.classList.add('open');
}

// 2.8 PROCESS SAVING
async function processSaving() {
    if (!activeWishlist) return;
    const amount = Number(document.getElementById('savingAmount').value);
    const note = document.getElementById('savingNote').value || 'Nabung';

    if (!amount || amount <= 0) { showToast('Isi jumlah'); return; }

    if (activeWishlist.targetType === 'limit') {
        const savings = await getMySavings();
        const saved = savings.filter(s => s.wishlistId === activeWishlist.id && s.amount > 0)
            .reduce((a, b) => a + Number(b.amount), 0);
        const remaining = activeWishlist.targetAmount - saved;
        if (amount > remaining) {
            showToast(`Melebihi sisa target! Sisa: ${formatRp(remaining)}`);
            return;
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
    showToast(`✅ Berhasil nabung ${formatRp(amount)}!`);
}

// 2.9 SHOW WITHDRAW MODAL
async function showWithdrawModal(wishlist) {
    activeWishlist = wishlist;
    const savings = await getMySavings();
    const saved = savings.filter(s => s.wishlistId === wishlist.id && s.amount > 0)
        .reduce((a, b) => a + Number(b.amount), 0);
    const withdrawn = savings.filter(s => s.wishlistId === wishlist.id && s.amount < 0)
        .reduce((a, b) => a + Math.abs(b.amount), 0);
    const remaining = saved - withdrawn;

    if (remaining <= 0) {
        showToast('Saldo tabungan kosong!');
        return;
    }

    let modal = document.getElementById('withdrawModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'withdrawModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-box" style="max-width:500px;">
                <div class="modal-header">
                    <h3 id="withdrawModalTitle"><span data-i18n="withdraw">Tarik</span></h3>
                    <button class="modal-close" onclick="closeModal('withdrawModal')">&times;</button>
                </div>
                <div class="modal-body" id="withdrawModalBody"></div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal('withdrawModal');
        });
    }

    document.getElementById('withdrawModalTitle').innerHTML = `<span data-i18n="withdraw">Tarik</span>: ${wishlist.name}`;
    document.getElementById('withdrawModalBody').innerHTML = `
        <div style="background:var(--bg-card);border-radius:12px;padding:1rem;margin-bottom:1rem;border:1px solid var(--border);">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div><strong data-i18n="target">Target</strong>: ${wishlist.targetType === 'limit' ? formatRp(wishlist.targetAmount) : 'Tanpa Batas'}</div>
                <div><strong data-i18n="saved">Terkumpul</strong>: ${formatRp(saved)}</div>
                <div><strong data-i18n="withdrawn">Ditarik</strong>: ${formatRp(withdrawn)}</div>
                <div style="grid-column:1/3;"><strong data-i18n="remaining">Sisa Saldo</strong>: ${formatRp(remaining)}</div>
            </div>
        </div>
        <div class="form-group">
            <label class="form-label" data-i18n="amount">Jumlah Tarik</label>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
                ${[5000, 10000, 25000, 50000, 100000, 200000].map(n => `
                    <button type="button" onclick="document.getElementById('withdrawAmount').value=${Math.min(n, remaining)}" 
                        style="padding:6px;border-radius:6px;border:1px solid var(--border);background:var(--bg-body);cursor:pointer;font-size:0.8rem;">
                        ${formatRp(Math.min(n, remaining))}
                    </button>
                `).join('')}
            </div>
            <input type="number" id="withdrawAmount" class="form-control" placeholder="Masukkan jumlah tarik" min="1" max="${remaining}" step="1000">
            <small class="text-muted">Maksimal: ${formatRp(remaining)}</small>
        </div>
        <div class="form-group">
            <label class="form-label" data-i18n="note">Catatan (Opsional)</label>
            <input type="text" id="withdrawNote" class="form-control" placeholder="Contoh: Tarik untuk beli">
        </div>
        <button class="btn btn-warning" onclick="processWithdraw()" style="width:100%;"><span data-i18n="withdraw">Tarik Sekarang</span></button>
    `;
    applyTranslations();
    modal.classList.add('open');
}

// 2.10 PROCESS WITHDRAW
async function processWithdraw() {
    if (!activeWishlist) return;
    const amount = Number(document.getElementById('withdrawAmount').value);
    const note = document.getElementById('withdrawNote').value || 'Tarik';

    if (!amount || amount <= 0) { showToast('Isi jumlah tarik'); return; }

    const savings = await getMySavings();
    const saved = savings.filter(s => s.wishlistId === activeWishlist.id && s.amount > 0)
        .reduce((a, b) => a + Number(b.amount), 0);
    const withdrawn = savings.filter(s => s.wishlistId === activeWishlist.id && s.amount < 0)
        .reduce((a, b) => a + Math.abs(b.amount), 0);
    const remaining = saved - withdrawn;

    if (amount > remaining) {
        showToast(`Saldo tidak cukup! Sisa: ${formatRp(remaining)}`);
        return;
    }

    await addItem('savings', {
        wishlistId: activeWishlist.id,
        amount: -amount,
        note: note,
        date: new Date().toISOString().split('T')[0]
    });

    await addItem('transactions', {
        type: 'expense',
        amount: amount,
        description: `Tarik: ${activeWishlist.name} - ${note}`,
        date: new Date().toISOString().split('T')[0],
        isWithdraw: true,
        wishlistId: activeWishlist.id
    });

    closeModal('withdrawModal');
    refreshCurrentView();
    showToast(`✅ Berhasil tarik ${formatRp(amount)}!`);
}

// view.js - Bagian 2: Profile, Notes, Settings, Dashboard
// ================================================================
// 3. PROFILE VIEW
// ================================================================

async function renderProfile() {
    const profile = await getProfile();
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) return;

    mainContent.innerHTML = `
        <div class="container-fluid px-3 px-lg-4 py-4">
            <div class="page-heading">
                <div class="page-heading-copy">
                    <span class="page-icon"><i class="bi bi-person" aria-hidden="true"></i></span>
                    <div>
                        <p class="eyebrow mb-1" data-i18n="account">Akun</p>
                        <h1 class="h3 mb-1" data-i18n="profile">Profil</h1>
                        <p class="text-muted mb-0" data-i18n="profile_desc">Informasi akun Anda</p>
                    </div>
                </div>
            </div>
            <div class="panel mt-3">
                <div class="p-4 text-center">
                    <div class="profile-avatar-lg mx-auto" style="font-size:3rem;">${profile.avatar || '👤'}</div>
                    <h3 class="mt-2">${escapeHtml(profile.name)}</h3>
                    <p class="text-muted">${escapeHtml(profile.email)}</p>
                    ${profile.bio ? `<p class="text-muted">${escapeHtml(profile.bio)}</p>` : ''}
                    <button class="btn btn-primary" onclick="showEditProfileModal()"><span data-i18n="edit_profile">Edit Profil</span></button>
                </div>
            </div>
        </div>
    `;
    applyTranslations();
}

// 3.1 RENDER PROFILE DIRECT
async function renderProfileDirect() {
    try {
        const profile = await getProfile();
        const { balance, income, expense } = await getBalance();
        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();

        const avatarEl = document.getElementById('profileAvatar');
        if (avatarEl) avatarEl.textContent = profile.avatar || '👤';

        const nameEl = document.getElementById('profileNameDisplay');
        if (nameEl) nameEl.textContent = profile.name || 'Pengguna';

        const emailEl = document.getElementById('profileEmailDisplay');
        if (emailEl) emailEl.textContent = profile.email || 'user@tabunganku.com';

        const balanceEl = document.getElementById('profileBalance');
        if (balanceEl) balanceEl.textContent = formatRp(balance);

        const incomeEl = document.getElementById('profileIncome');
        if (incomeEl) incomeEl.textContent = formatRp(income);

        const expenseEl = document.getElementById('profileExpense');
        if (expenseEl) expenseEl.textContent = formatRp(expense);

        const wishlistEl = document.getElementById('profileWishlistCount');
        if (wishlistEl) wishlistEl.textContent = wishlists.length;

        const transEl = document.getElementById('profileTransactionCount');
        if (transEl) transEl.textContent = transactions.length;

        const memberEl = document.getElementById('profileMemberSince');
        if (memberEl) {
            if (transactions.length > 0) {
                const firstDate = new Date(transactions[transactions.length - 1].date);
                memberEl.textContent = firstDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
            } else {
                memberEl.textContent = 'Baru bergabung';
            }
        }

        const nameInput = document.getElementById('profileNameInput');
        if (nameInput) nameInput.value = profile.name || '';

        const emailInput = document.getElementById('profileEmailInput');
        if (emailInput) emailInput.value = profile.email || '';

        const bioInput = document.getElementById('profileBioInput');
        if (bioInput) bioInput.value = profile.bio || '';

        const avatarInput = document.getElementById('profileAvatarInput');
        if (avatarInput) avatarInput.value = profile.avatar || '👤';

        const currentAvatar = profile.avatar || '👤';
        document.querySelectorAll('.avatar-option').forEach(btn => {
            btn.classList.remove('btn-primary', 'active');
            btn.classList.add('btn-outline-secondary');
            if (btn.dataset.avatar === currentAvatar) {
                btn.classList.remove('btn-outline-secondary');
                btn.classList.add('btn-primary', 'active');
            }
        });

    } catch (error) {
        console.error('❌ renderProfileDirect error:', error);
    }
}

// 3.2 SELECT AVATAR INLINE
function selectAvatarInline(emoji) {
    document.getElementById('profileAvatarInput').value = emoji;
    document.querySelectorAll('.avatar-option').forEach(btn => {
        btn.classList.remove('btn-primary', 'active');
        btn.classList.add('btn-outline-secondary');
        if (btn.dataset.avatar === emoji) {
            btn.classList.remove('btn-outline-secondary');
            btn.classList.add('btn-primary', 'active');
        }
    });
}

// 3.3 SAVE PROFILE INLINE
async function saveProfileInline() {
    const name = document.getElementById('profileNameInput').value.trim();
    const email = document.getElementById('profileEmailInput').value.trim();
    const bio = document.getElementById('profileBioInput').value.trim();
    const avatar = document.getElementById('profileAvatarInput').value || '👤';

    if (!name) { showToast('Nama harus diisi'); return; }

    const profile = { id: 'main', name, email, avatar, bio };
    await updateProfile(profile);
    showToast('✅ Profil berhasil diupdate!');
    renderProfileDirect();
    const navbarName = document.getElementById('navbarNameDisplay');
    if (navbarName) navbarName.textContent = `${avatar} ${name}`;
}

// 3.4 SHOW EDIT PROFILE MODAL
async function showEditProfileModal() {
    const profile = await getProfile();
    
    document.getElementById('editProfileModalTitle').innerHTML = `<i class="bi bi-pencil"></i> <span data-i18n="edit_profile">Edit Profil</span>`;
    document.getElementById('editProfileModalBody').innerHTML = `
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="name">Nama</label>
            <input type="text" id="editName" class="form-control" value="${escapeHtml(profile.name || '')}" placeholder="Nama lengkap">
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="email">Email</label>
            <input type="email" id="editEmail" class="form-control" value="${escapeHtml(profile.email || '')}" placeholder="email@example.com">
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="bio">Bio</label>
            <textarea id="editBio" class="form-control" rows="3" placeholder="Tuliskan bio singkat...">${escapeHtml(profile.bio || '')}</textarea>
        </div>
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="avatar">Avatar</label>
            <div class="d-flex gap-2 flex-wrap">
                ${['👤','😊','🤩','😎','🐱','🚀','🌟','💪'].map(e => `
                    <button type="button" class="btn ${e === (profile.avatar || '👤') ? 'btn-primary' : 'btn-outline-secondary'} avatar-option-modal" 
                            onclick="document.getElementById('editAvatar').value='${e}'; document.querySelectorAll('#editProfileModalBody .avatar-option-modal').forEach(b => b.className='btn btn-outline-secondary'); this.className='btn btn-primary';" 
                            style="font-size:1.5rem;padding:8px 14px;">${e}</button>
                `).join('')}
            </div>
            <input type="hidden" id="editAvatar" value="${profile.avatar || '👤'}">
        </div>
        <div class="d-flex gap-2 justify-content-end">
            <button class="btn btn-outline-secondary" onclick="closeModal('editProfileModal')"><span data-i18n="cancel">Batal</span></button>
            <button class="btn btn-primary" onclick="saveProfileFromModal()"><span data-i18n="save">Simpan</span></button>
        </div>
    `;
    applyTranslations();
    document.getElementById('editProfileModal').classList.add('open');
}

// 3.5 SAVE PROFILE FROM MODAL
async function saveProfileFromModal() {
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const avatar = document.getElementById('editAvatar').value || '👤';
    const bio = document.getElementById('editBio').value.trim();

    if (!name) { showToast('Nama harus diisi'); return; }

    const profile = { id: 'main', name, email, avatar, bio };
    await updateProfile(profile);
    closeModal('editProfileModal');
    showToast('✅ Profil berhasil diupdate!');
    renderProfileDirect();
    const navbarName = document.getElementById('navbarNameDisplay');
    if (navbarName) navbarName.textContent = `${avatar} ${name}`;
}

// ================================================================
// 4. NOTES VIEW
// ================================================================

async function renderNotesPage() {
    const notes = await getNotes();
    const container = document.getElementById('mainContent') || document.getElementById('notesContent');
    if (!container) return;

    container.innerHTML = `
        <div class="row g-3">
            ${notes.length === 0 ? `
                <div class="col-12">
                    <div class="blank-state text-center py-5">
                        <i class="bi bi-book" style="font-size: 3rem; color: var(--text-muted);"></i>
                        <p class="mt-3 text-muted" data-i18n="no_notes">Belum ada catatan</p>
                        <button class="btn btn-primary btn-sm" onclick="showAddNoteModal()">
                            <i class="bi bi-plus-lg"></i> <span data-i18n="add_note">Catatan Baru</span>
                        </button>
                    </div>
                </div>
            ` : notes.map(n => `
                <div class="col-12 col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body">
                            <p class="card-text">${escapeHtml(n.content)}</p>
                            <small class="text-muted">${n.date}</small>
                            <div class="mt-2 d-flex gap-2">
                                <button class="btn btn-sm btn-outline-primary" onclick="editNote(${n.id})">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger" onclick="deleteNote(${n.id})">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    applyTranslations();
}

// 4.1 SHOW ADD NOTE MODAL
function showAddNoteModal() {
    currentEditNoteId = null;
    const modal = document.getElementById('noteModal') || createNoteModal();
    
    document.getElementById('noteModalTitle').innerHTML = `<i class="bi bi-plus-circle"></i> <span data-i18n="add_note">Catatan Baru</span>`;
    document.getElementById('noteModalBody').innerHTML = `
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="note">Catatan</label>
            <textarea id="noteContent" class="form-control" rows="4" placeholder="Tulis catatan..."></textarea>
        </div>
        <div class="d-flex gap-2 justify-content-end">
            <button class="btn btn-outline-secondary" onclick="closeModal('noteModal')"><span data-i18n="cancel">Batal</span></button>
            <button class="btn btn-primary" onclick="saveNote()"><span data-i18n="save">Simpan</span></button>
        </div>
    `;
    applyTranslations();
    modal.classList.add('open');
}

// 4.2 CREATE NOTE MODAL
function createNoteModal() {
    const modal = document.createElement('div');
    modal.id = 'noteModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-box" style="max-width:500px;">
            <div class="modal-header">
                <h3 id="noteModalTitle"><span data-i18n="note">Catatan</span></h3>
                <button class="modal-close" onclick="closeModal('noteModal')">&times;</button>
            </div>
            <div class="modal-body" id="noteModalBody"></div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal('noteModal');
    });
    return modal;
}

// 4.3 SAVE NOTE
async function saveNote() {
    const content = document.getElementById('noteContent').value.trim();
    if (!content) { showToast('Isi catatan'); return; }

    const data = {
        content: content,
        date: new Date().toISOString().split('T')[0]
    };

    if (currentEditNoteId) {
        await updateItem('notes', { ...data, id: currentEditNoteId });
        showToast('✅ Catatan diupdate!');
    } else {
        await addItem('notes', data);
        showToast('✅ Catatan ditambahkan!');
    }
    closeModal('noteModal');
    renderNotesPage();
}

// 4.4 EDIT NOTE
async function editNote(id) {
    const notes = await getNotes();
    const note = notes.find(n => n.id === id);
    if (!note) return;

    currentEditNoteId = id;
    const modal = document.getElementById('noteModal') || createNoteModal();

    document.getElementById('noteModalTitle').innerHTML = `<i class="bi bi-pencil"></i> <span data-i18n="edit_note">Edit Catatan</span>`;
    document.getElementById('noteModalBody').innerHTML = `
        <div class="form-group mb-3">
            <label class="form-label" data-i18n="note">Catatan</label>
            <textarea id="noteContent" class="form-control" rows="4">${escapeHtml(note.content)}</textarea>
        </div>
        <div class="d-flex gap-2 justify-content-end">
            <button class="btn btn-outline-secondary" onclick="closeModal('noteModal')"><span data-i18n="cancel">Batal</span></button>
            <button class="btn btn-primary" onclick="saveNote()"><span data-i18n="save">Simpan</span></button>
        </div>
    `;
    applyTranslations();
    modal.classList.add('open');
}

// 4.5 DELETE NOTE
async function deleteNote(id) {
    if (!confirm(t('confirm_delete'))) return;
    await deleteItem('notes', id);
    showToast('🗑️ Catatan dihapus');
    renderNotesPage();
}

// ================================================================
// 5. SETTINGS VIEW
// ================================================================

function renderSettingsPage() {
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) return;

    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedLang = localStorage.getItem('language') || 'id';

    mainContent.innerHTML = `
        <div class="row g-3">
            <div class="col-12 col-xl-6">
                <div class="panel">
                    <div class="panel-header">
                        <div>
                            <h2 class="h5 mb-1 section-title">
                                <i class="bi bi-palette" aria-hidden="true"></i>
                                <span data-i18n="theme_language">Tema & Bahasa</span>
                            </h2>
                            <p class="text-muted mb-0" data-i18n="theme_language_desc">Ubah tampilan dan bahasa aplikasi.</p>
                        </div>
                    </div>
                    <div class="settings-list">
                        <label class="settings-row">
                            <span>
                                <strong><i class="bi bi-moon me-2"></i><span data-i18n="dark_mode">Mode Gelap</span></strong>
                                <small data-i18n="dark_mode_desc">Aktifkan tema gelap untuk kenyamanan mata.</small>
                            </span>
                            <div class="form-check form-switch">
                                <input class="form-check-input" type="checkbox" id="themeToggleSettings" ${savedTheme === 'dark' ? 'checked' : ''} onchange="toggleTheme()">
                            </div>
                        </label>
                        <label class="settings-row">
                            <span>
                                <strong><i class="bi bi-globe me-2"></i><span data-i18n="language">Bahasa</span></strong>
                                <small data-i18n="language_desc">Pilih bahasa aplikasi.</small>
                            </span>
                            <select class="form-select form-select-sm" style="width:auto;" id="languageSelectSettings" onchange="changeLanguage(this.value)">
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
                                <div class="color-option" style="background:#2563eb;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${currentAccent === 'blue' ? 'white' : 'transparent'};" onclick="changeAccent('blue')" data-color="blue"></div>
                                <div class="color-option" style="background:#10b981;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${currentAccent === 'green' ? 'white' : 'transparent'};" onclick="changeAccent('green')" data-color="green"></div>
                                <div class="color-option" style="background:#8b5cf6;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${currentAccent === 'purple' ? 'white' : 'transparent'};" onclick="changeAccent('purple')" data-color="purple"></div>
                                <div class="color-option" style="background:#f59e0b;width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid ${currentAccent === 'orange' ? 'white' : 'transparent'};" onclick="changeAccent('orange')" data-color="orange"></div>
                            </div>
                        </label>
                    </div>
                </div>
            </div>

            <div class="col-12 col-xl-6">
                <div class="panel h-100">
                    <div class="panel-header">
                        <div>
                            <h2 class="h5 mb-1 section-title">
                                <i class="bi bi-database" aria-hidden="true"></i>
                                <span data-i18n="data_sync">Data & Sinkronisasi</span>
                            </h2>
                            <p class="text-muted mb-0" data-i18n="data_sync_desc">Kelola data dan sinkronisasi dengan Google Sheets.</p>
                        </div>
                    </div>
                    <div class="settings-list">
                        <label class="settings-row" onclick="syncToSheets()" style="cursor:pointer;">
                            <span>
                                <strong><i class="bi bi-cloud-upload me-2"></i><span data-i18n="sync_now">Sinkronisasi</span></strong>
                                <small data-i18n="sync_desc">Sinkronkan data ke Google Sheets.</small>
                            </span>
                            <span class="badge bg-primary" data-i18n="sync">Sync</span>
                        </label>
                        <label class="settings-row" onclick="exportData()" style="cursor:pointer;">
                            <span>
                                <strong><i class="bi bi-download me-2"></i><span data-i18n="export_data">Ekspor Data</span></strong>
                                <small data-i18n="export_desc">Download semua data sebagai JSON.</small>
                            </span>
                            <span class="badge bg-success" data-i18n="export">Export</span>
                        </label>
                        <label class="settings-row">
                            <span>
                                <strong><i class="bi bi-upload me-2"></i><span data-i18n="import_data">Impor Data</span></strong>
                                <small data-i18n="import_desc">Upload file JSON untuk restore data.</small>
                            </span>
                            <input type="file" id="importFile" accept=".json" style="display:none;" onchange="importData(event)">
                            <button class="btn btn-sm btn-outline-primary" onclick="document.getElementById('importFile').click()" data-i18n="import">Import</button>
                        </label>
                        <label class="settings-row" onclick="resetAllData()" style="cursor:pointer;">
                            <span>
                                <strong><i class="bi bi-trash me-2 text-danger"></i><span data-i18n="reset_all_data">Reset Semua Data</span></strong>
                                <small data-i18n="reset_desc">Hapus semua data (tidak bisa dibatalkan).</small>
                            </span>
                            <span class="badge bg-danger" data-i18n="reset">Reset</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    `;
    applyTranslations();
    updateThemeToggle();
}

// ================================================================
// 6. SYNC FUNCTIONS
// ================================================================

// ================================================================
// SYNC - UPDATE ENDPOINT (DIPERBAIKI)
// ================================================================

async function syncToSheets() {
    try {
        showToast('🔄 Sinkronisasi ke Google Sheets...');
        
        // Ambil semua data dari IndexedDB
        const profile = await getProfile();
        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();
        const savings = await getMySavings();
        const notes = await getNotes();
        const { balance, income, expense } = await getBalance();

        console.log('📤 Data yang akan disync:');
        console.log('Profile:', profile);
        console.log('Wishlists:', wishlists);
        console.log('Transactions:', transactions);
        console.log('Savings:', savings);
        console.log('Notes:', notes);

        // Format data dengan header untuk Google Sheets
        const formatWithHeader = (data, headers, idField = 'id') => {
            if (!data || data.length === 0) {
                return [headers];
            }
            
            // Map data ke array sesuai header
            const headerKeys = headers.map(h => h.toLowerCase().replace(/ /g, '_'));
            const rows = data.map(item => {
                return headerKeys.map(key => {
                    // Handle special cases
                    if (key === 'id') return item.id || '';
                    if (key === 'nama') return item.name || '';
                    if (key === 'email') return item.email || '';
                    if (key === 'avatar') return item.avatar || '👤';
                    if (key === 'bio') return item.bio || '';
                    if (key === 'nama_target') return item.name || '';
                    if (key === 'target_amount') return item.targetAmount || 0;
                    if (key === 'target_type') return item.targetType || 'limit';
                    if (key === 'tanggal_dibuat') return item.date || new Date().toISOString().split('T')[0];
                    if (key === 'tipe') return item.type || '';
                    if (key === 'jumlah') return item.amount || 0;
                    if (key === 'keterangan') return item.description || '';
                    if (key === 'tanggal') return item.date || new Date().toISOString().split('T')[0];
                    if (key === 'kategori') return item.category || '';
                    if (key === 'wishlist_id') return item.wishlistId || '';
                    if (key === 'catatan') return item.note || '';
                    if (key === 'status') {
                        if (item.type === 'income') return 'Pemasukan';
                        if (item.type === 'expense') return 'Pengeluaran';
                        if (item.amount > 0) return 'Nabung';
                        if (item.amount < 0) return 'Tarik';
                        return '';
                    }
                    return item[key] || '';
                });
            });
            
            return [headers, ...rows];
        };

        // Format data dengan benar
        const profileData = formatWithHeader([profile], ['ID', 'Nama', 'Email', 'Avatar', 'Bio']);
        const wishlistData = formatWithHeader(wishlists, ['ID', 'Nama Target', 'Target Amount', 'Target Type', 'Tanggal Dibuat']);
        const transactionData = formatWithHeader(transactions, ['ID', 'Tipe', 'Jumlah', 'Keterangan', 'Tanggal', 'Kategori', 'Wishlist ID']);
        const savingData = formatWithHeader(savings, ['ID', 'Wishlist ID', 'Nama Target', 'Jumlah', 'Catatan', 'Tanggal', 'Status']);
        const noteData = formatWithHeader(notes, ['ID', 'Konten', 'Tanggal']);

        console.log('📤 Data setelah diformat:');
        console.log('Wishlists rows:', wishlistData.length);
        console.log('Transactions rows:', transactionData.length);
        console.log('Savings rows:', savingData.length);

        const payload = {
            action: "syncAll",
            timestamp: new Date().toISOString(),
            profile: profileData,
            wishlists: wishlistData,
            transactions: transactionData,
            savings: savingData,
            notes: noteData,
            metrics: [
                ['Metrik', 'Nilai'],
                ['Total Saldo', balance],
                ['Total Pemasukan', income],
                ['Total Pengeluaran', expense],
                ['Jumlah Wishlist', wishlists.length],
                ['Jumlah Transaksi', transactions.length],
                ['Terakhir Update', new Date().toLocaleString('id-ID')]
            ]
        };

        console.log('📤 Payload yang dikirim:', JSON.stringify(payload, null, 2));

        const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyMF33HAA6HGqH9K6Z7QyMBpKrALPQEh0QA6tB0lAiR-zJNhEXucAxoEtnIF_cRFS19Qg/exec";
        
        const response = await fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        showToast('✅ Sinkronisasi berhasil!');
        localStorage.setItem('lastSync', new Date().toISOString());
        
    } catch (error) {
        console.error('❌ Sync error:', error);
        showToast('❌ Gagal sync: ' + error.message);
    }
}

// 6.1 EXPORT DATA
async function exportData() {
    try {
        const profile = await getProfile();
        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();
        const savings = await getMySavings();
        const notes = await getNotes();

        const data = {
            version: '3.0.0',
            exportedAt: new Date().toISOString(),
            profile,
            wishlists,
            transactions,
            savings,
            notes
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tabunganku_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('✅ Data berhasil diekspor!');
    } catch (error) {
        console.error('❌ exportData error:', error);
        showToast('Error: ' + error.message);
    }
}

// 6.2 IMPORT DATA
async function importData(event) {
    try {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async function(e) {
            try {
                const data = JSON.parse(e.target.result);
                
                if (!data.profile || !data.transactions) {
                    showToast('❌ Format file tidak valid!');
                    return;
                }

                if (!confirm(t('confirm_reset'))) return;

                await updateProfile(data.profile);
                await clearUserData();

                for (const item of data.wishlists || []) {
                    await addItem('wishlists', item);
                }
                for (const item of data.transactions || []) {
                    await addItem('transactions', item);
                }
                for (const item of data.savings || []) {
                    await addItem('savings', item);
                }
                for (const item of data.notes || []) {
                    await addItem('notes', item);
                }

                showToast('✅ Data berhasil diimpor!');
                refreshCurrentView();
                
            } catch (error) {
                console.error('❌ Import error:', error);
                showToast('❌ Gagal mengimpor data: ' + error.message);
            }
        };
        reader.readAsText(file);
        event.target.value = '';
    } catch (error) {
        console.error('❌ importData error:', error);
        showToast('Error: ' + error.message);
    }
}

// ================================================================
// 7. DASHBOARD RENDER
// ================================================================

async function renderDashboard() {
    try {
        console.log('Rendering dashboard...');

        const profile = await getProfile();
        const wishlists = await getMyWishlists();
        const transactions = await getMyTransactions();
        const { balance, income, expense } = await getBalance();
        const savings = await getMySavings();

        const subtotalEl = document.getElementById('subtotalDisplay');
        const incomeEl = document.getElementById('incomeDisplay');
        const expenseEl = document.getElementById('expenseDisplay');
        const usernameEl = document.getElementById('usernameDisplay');

        if (subtotalEl) subtotalEl.textContent = formatRp(balance);
        if (incomeEl) incomeEl.textContent = formatRp(income);
        if (expenseEl) expenseEl.textContent = formatRp(expense);
        if (usernameEl) usernameEl.textContent = profile.name || 'Pengguna';

        const nameDisplay = document.getElementById('navbarNameDisplay');
        if (nameDisplay) {
            nameDisplay.textContent = `${profile.avatar || '👤'} ${profile.name || 'Pengguna'}`;
        }

        renderChart(transactions);
        renderWishlistActivity(wishlists, savings);
        renderTransactionTable(transactions);

        console.log('Dashboard selesai');

    } catch (error) {
        console.error('Dashboard error:', error);
        showToast('Error: ' + error.message);
    }
}

// 7.1 RENDER CHART
function renderChart(transactions) {
    const container = document.getElementById('incomeChart');
    if (!container) {
        console.warn('Chart container not found');
        return;
    }

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();

    const data = months.map((_, i) => {
        const inc = transactions
            .filter(t => new Date(t.date).getMonth() === i && new Date(t.date).getFullYear() === currentYear && t.type === 'income')
            .reduce((sum, t) => sum + Number(t.amount), 0);
        const exp = transactions
            .filter(t => new Date(t.date).getMonth() === i && new Date(t.date).getFullYear() === currentYear && t.type === 'expense')
            .reduce((sum, t) => sum + Number(t.amount), 0);
        return { income: inc, expense: exp };
    });

    const hasData = data.some(d => d.income > 0 || d.expense > 0);

    if (!hasData) {
        container.innerHTML = `
            <div class="empty-state text-center py-4">
                <i class="bi bi-bar-chart"></i>
                <p data-i18n="no_data">Belum ada data transaksi</p>
                <button class="btn btn-sm btn-primary" onclick="showTransactionModal()"><span data-i18n="add_transaction">Tambah Transaksi</span></button>
            </div>
        `;
        applyTranslations();
        return;
    }

    const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expense)), 1);
    const step = Math.ceil(maxVal / 5 / 1000) * 1000;
    const maxDisplay = step * 5 || 5000;

    container.innerHTML = `
        <div class="chart-y-axis-left">
            ${Array.from({ length: 6 }, (_, i) => {
                const val = maxDisplay - (i * step);
                return `<span class="y-label">${formatRp(val)}</span>`;
            }).join('')}
        </div>
        <div class="chart-bars-wrapper-horizontal">
            ${data.map((d, i) => {
                const incPct = Math.max((d.income / maxDisplay) * 100, 2);
                const expPct = Math.max((d.expense / maxDisplay) * 100, 2);
                return `
                    <div class="chart-column-horizontal">
                        <div class="chart-bars-group-horizontal">
                            <span class="bar-income-horizontal" style="height: ${incPct}%;">
                                ${d.income > 0 ? formatRp(d.income) : ''}
                            </span>
                            <span class="bar-expense-horizontal" style="height: ${expPct}%;">
                                ${d.expense > 0 ? formatRp(d.expense) : ''}
                            </span>
                        </div>
                        <small>${months[i]}</small>
                    </div>
                `;
            }).join('')}
        </div>
        <div class="chart-y-axis-right">
            ${Array.from({ length: 6 }, (_, i) => {
                const val = maxDisplay - (i * step);
                return `<span class="y-label">${formatRp(val)}</span>`;
            }).join('')}
        </div>
    `;

    const lastIndex = data.findLastIndex(d => d.income > 0 || d.expense > 0);
    if (lastIndex > 5) {
        const wrapper = container.querySelector('.chart-bars-wrapper-horizontal');
        if (wrapper) {
            wrapper.scrollLeft = (lastIndex - 5) * 60;
        }
    }
}

// 7.2 RENDER WISHLIST ACTIVITY
function renderWishlistActivity(wishlists, savings) {
    const container = document.getElementById('wishlistActivityList');
    if (!container) return;

    if (!wishlists || wishlists.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:30px 20px;color:var(--text-muted);">
                <i class="bi bi-bullseye" style="font-size:2.5rem;opacity:0.3;"></i>
                <p style="margin-top:12px;font-size:0.9rem;" data-i18n="no_wishlist">Belum ada target tabungan</p>
                <button class="btn btn-sm btn-primary" onclick="showWishlistModal()" style="margin-top:8px;">
                    <i class="bi bi-plus-lg"></i> <span data-i18n="create_wishlist">Buat Target</span>
                </button>
            </div>
        `;
        applyTranslations();
        return;
    }

    const topWishes = wishlists.slice(0, 3).map(w => {
        const saved = savings.filter(s => s.wishlistId === w.id && s.amount > 0)
            .reduce((a, b) => a + Number(b.amount), 0);
        const pct = w.targetType === 'limit' && w.targetAmount > 0
            ? Math.min(100, (saved / w.targetAmount) * 100)
            : (w.targetType === 'nolimit' && saved > 0 ? 100 : 0);
        return { ...w, saved, pct };
    });

    container.innerHTML = topWishes.map(w => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="bi bi-star-fill" style="color: var(--primary);font-size:14px;"></i>
            </div>
            <div class="activity-content">
                <div class="activity-text">
                    <strong>${w.name}</strong>
                    <span class="badge ${w.targetType === 'limit' ? 'bg-primary' : 'bg-secondary'}" style="font-size:9px;padding:2px 8px;border-radius:10px;">
                        ${w.targetType === 'limit' ? 'Limit' : 'No-Limit'}
                    </span>
                </div>
                <div class="activity-meta">
                    ${w.targetType === 'limit' ? `
                        <div class="progress-track">
                            <div class="progress-fill" style="width:${w.pct}%;"></div>
                        </div>
                        <span>${formatRp(w.saved)} / ${formatRp(w.targetAmount)}</span>
                    ` : `
                        <span>Total: ${formatRp(w.saved)}</span>
                    `}
                </div>
            </div>
            <button class="btn btn-sm btn-outline-primary" onclick='showSavingModal(${JSON.stringify(w)})' style="font-size:10px;padding:2px 10px;border-radius:6px;">
                <span data-i18n="saving">Nabung</span>
            </button>
        </div>
    `).join('');
    applyTranslations();
}

// 7.3 RENDER TRANSACTION TABLE
function renderTransactionTable(transactions) {
    const tbody = document.getElementById('transactionTableBody');
    if (!tbody) return;

    const recent = transactions.slice(0, 5);
    if (recent.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-3" data-i18n="no_transactions">Belum ada transaksi</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = recent.map(t => `
        <tr>
            <td>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span style="width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${t.type === 'income' ? '#d1fae5' : '#fee2e2'};">
                        <i class="bi ${t.type === 'income' ? 'bi-arrow-down' : 'bi-arrow-up'}" style="color:${t.type === 'income' ? '#059669' : '#dc2626'};font-size:12px;"></i>
                    </span>
                    <span style="font-size:13px;font-weight:500;">${escapeHtml(t.description)}</span>
                </div>
            </td>
            <td>
                <span class="badge ${t.type === 'income' ? 'bg-success' : 'bg-danger'}" style="font-size:10px;padding:4px 10px;border-radius:10px;">
                    ${t.type === 'income' ? t('income') : t('expense')}
                </span>
            </td>
            <td style="font-size:12px;color:var(--text-muted);">${t.date}</td>
            <td><span class="badge bg-info" style="font-size:10px;padding:4px 10px;border-radius:10px;" data-i18n="completed">Selesai</span></td>
            <td class="text-end ${t.type === 'income' ? 'text-success' : 'text-danger'}" style="font-weight:600;font-size:14px;">
                ${t.type === 'income' ? '+' : '-'} ${formatRp(t.amount)}
            </td>
        </tr>
    `).join('');
    applyTranslations();
}

// ================================================================
// 8. EXPOSE FUNCTIONS
// ================================================================

window.renderDashboard = renderDashboard;
window.renderChart = renderChart;
window.renderWishlistActivity = renderWishlistActivity;
window.renderTransactionTable = renderTransactionTable;
window.renderTransactionsFull = renderTransactionsFull;
window.renderTransactionTableOnly = renderTransactionTableOnly;
window.updateTransactionSummary = updateTransactionSummary;
window.renderTransactionList = renderTransactionList;
window.filterTransactions = filterTransactions;
window.searchTransactions = searchTransactions;
window.refreshTransactionTable = refreshTransactionTable;
window.showTransactionDetail = showTransactionDetail;
window.showTransactionModal = showTransactionModal;
window.saveTransaction = saveTransaction;
window.editTransaction = editTransaction;
window.deleteTransaction = deleteTransaction;
window.changePage = changePage;
window.setWishlistView = setWishlistView;
window.renderWishlistFull = renderWishlistFull;
window.renderProfile = renderProfile;
window.renderProfileDirect = renderProfileDirect;
window.selectAvatarInline = selectAvatarInline;
window.saveProfileInline = saveProfileInline;
window.showEditProfileModal = showEditProfileModal;
window.saveProfileFromModal = saveProfileFromModal;
window.renderNotesPage = renderNotesPage;
window.showAddNoteModal = showAddNoteModal;
window.saveNote = saveNote;
window.editNote = editNote;
window.deleteNote = deleteNote;
window.renderSettingsPage = renderSettingsPage;
window.syncToSheets = syncToSheets;
window.exportData = exportData;
window.importData = importData;