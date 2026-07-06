// db.js
// ================================================================
// DATABASE CONFIG
// ================================================================
const DB_NAME = 'TabunganFullDB';
const DB_VERSION = 29;
let db = null;

// ================================================================
// DATABASE OPERATIONS
// ================================================================
function openDB() {
    return new Promise((resolve) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onerror = () => resolve(null);
        req.onsuccess = () => {
            db = req.result;
            resolve(db);
        };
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
                store.add({ id: 'main', name: 'Pengguna', email: 'user@tabunganku.com', avatar: '👤', bio: '' });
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
// DATA GETTERS
// ================================================================
async function getProfile() {
    const p = await getAll('profile');
    return p[0] || { id: 'main', name: 'Pengguna', email: 'user@tabunganku.com', avatar: '👤', bio: '' };
}

async function updateProfile(profile) {
    await updateItem('profile', profile);
}

async function getMyWishlists() {
    return await getAll('wishlists');
}

async function getMyTransactions() {
    const all = await getAll('transactions');
    return all.sort((a, b) => new Date(b.date) - new Date(a.date));
}

async function getMySavings() {
    return await getAll('savings');
}

async function getNotes() {
    return await getAll('notes');
}

async function getTableTargets() {
    return await getAll('table_targets');
}

async function getBalance() {
    const trans = await getMyTransactions();
    let inc = 0, exp = 0;
    trans.forEach(t => {
        if (t.type === 'income') inc += Number(t.amount);
        else exp += Number(t.amount);
    });
    return { balance: inc - exp, income: inc, expense: exp };
}

async function clearUserData() {
    const stores = ['transactions', 'wishlists', 'savings', 'notes', 'table_targets'];
    for (const store of stores) {
        const items = await getAll(store);
        for (const item of items) {
            await deleteItem(store, item.id);
        }
    }
    const profile = await getProfile();
    if (profile) {
        profile.name = 'Pengguna';
        profile.email = 'user@tabunganku.com';
        profile.avatar = '👤';
        profile.bio = '';
        await updateProfile(profile);
    }
}

// ================================================================
// EXPOSE KE WINDOW
// ================================================================
window.getProfile = getProfile;
window.updateProfile = updateProfile;
window.getMyWishlists = getMyWishlists;
window.getMyTransactions = getMyTransactions;
window.getMySavings = getMySavings;
window.getNotes = getNotes;
window.getTableTargets = getTableTargets;
window.getBalance = getBalance;
window.clearUserData = clearUserData;
window.addItem = addItem;
window.updateItem = updateItem;
window.deleteItem = deleteItem;
window.getAll = getAll;
window.openDB = openDB;