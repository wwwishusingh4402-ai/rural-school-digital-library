/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 6: OFFLINE BOOK LIST ENGINE
 */

let story6State = {
    cachedBooks: [],
    searchQuery: '',
    selectedCategory: 'ALL',
    sortBy: 'title-asc',
    currentView: 'grid'
};

const story6Elements = {};

document.addEventListener('DOMContentLoaded', () => {
    cacheStory6Elements();
    setupStory6EventListeners();
    refreshOfflineList();
});

function cacheStory6Elements() {
    story6Elements.offlineBooksGrid = document.getElementById('offlineBooksGrid');
    story6Elements.offlineBooksTableContainer = document.getElementById('offlineBooksTableContainer');
    story6Elements.offlineBooksTableBody = document.getElementById('offlineBooksTableBody');
    story6Elements.offlineEmptyState = document.getElementById('offlineEmptyState');

    // Gauges & Stats
    story6Elements.storageUsedMbText = document.getElementById('storageUsedMbText');
    story6Elements.storagePercentText = document.getElementById('storagePercentText');
    story6Elements.storageGaugeFill = document.getElementById('storageGaugeFill');
    story6Elements.offlineTotalTitles = document.getElementById('offlineTotalTitles');
    story6Elements.offlineStorageMb = document.getElementById('offlineStorageMb');
    story6Elements.offlineReadingProgress = document.getElementById('offlineReadingProgress');

    // Inputs & Filters
    story6Elements.offlineSearchInput = document.getElementById('offlineSearchInput');
    story6Elements.offlineClearSearchBtn = document.getElementById('offlineClearSearchBtn');
    story6Elements.offlineCategoryFilter = document.getElementById('offlineCategoryFilter');
    story6Elements.offlineSortBy = document.getElementById('offlineSortBy');

    // Toggles
    story6Elements.offlineGridViewBtn = document.getElementById('offlineGridViewBtn');
    story6Elements.offlineTableViewBtn = document.getElementById('offlineTableViewBtn');
}

function refreshOfflineList() {
    // Fetch ONLY cached offline books from OfflineCacheEngine
    const cachedList = window.offlineCacheEngine.getCachedBooks();
    story6State.cachedBooks = cachedList;

    // Update Storage Meter
    const totalMb = window.offlineCacheEngine.getTotalCacheSizeMb();
    const quotaMb = 500;
    const percent = Math.min(100, Math.round((totalMb / quotaMb) * 100));

    story6Elements.storageUsedMbText.textContent = `${totalMb} MB`;
    story6Elements.storagePercentText.textContent = `${percent}%`;
    story6Elements.storageGaugeFill.style.width = `${percent}%`;

    story6Elements.offlineTotalTitles.textContent = cachedList.length;
    story6Elements.offlineStorageMb.textContent = `${totalMb} MB`;

    populateCategoryFilter(cachedList);
    renderOfflineCatalog();
}

function populateCategoryFilter(cachedList) {
    const categoriesSet = new Set(cachedList.map(b => b.category || 'General'));
    const options = ['<option value="ALL">All Offline Categories</option>'];
    categoriesSet.forEach(cat => {
        options.push(`<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`);
    });
    story6Elements.offlineCategoryFilter.innerHTML = options.join('');
    story6Elements.offlineCategoryFilter.value = story6State.selectedCategory;
}

function setupStory6EventListeners() {
    // Search
    story6Elements.offlineSearchInput.addEventListener('input', (e) => {
        story6State.searchQuery = e.target.value.trim().toLowerCase();
        story6Elements.offlineClearSearchBtn.hidden = !story6State.searchQuery;
        renderOfflineCatalog();
    });

    story6Elements.offlineClearSearchBtn.addEventListener('click', () => {
        story6State.searchQuery = '';
        story6Elements.offlineSearchInput.value = '';
        story6Elements.offlineClearSearchBtn.hidden = true;
        renderOfflineCatalog();
    });

    // Filters & Sort
    story6Elements.offlineCategoryFilter.addEventListener('change', (e) => {
        story6State.selectedCategory = e.target.value;
        renderOfflineCatalog();
    });

    story6Elements.offlineSortBy.addEventListener('change', (e) => {
        story6State.sortBy = e.target.value;
        renderOfflineCatalog();
    });

    // View Toggles
    story6Elements.offlineGridViewBtn.addEventListener('click', () => setOfflineView('grid'));
    story6Elements.offlineTableViewBtn.addEventListener('click', () => setOfflineView('table'));

    // Download sample books if empty
    document.getElementById('downloadMoreBooksBtn').addEventListener('click', downloadSampleOfflineBooks);
    document.getElementById('downloadInitialBooksBtn').addEventListener('click', downloadSampleOfflineBooks);

    // Clear Offline Storage
    document.getElementById('clearOfflineListBtn').addEventListener('click', () => {
        if (confirm("Are you sure you want to clear all offline books from local device storage?")) {
            localStorage.removeItem('rural_lib_offline_books');
            refreshOfflineList();
            showToast("Local offline storage cleared.", 'info');
        }
    });

    // Theme Toggle
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('rural_lib_theme', next);
        });
    }
}

function setOfflineView(view) {
    story6State.currentView = view;
    story6Elements.offlineGridViewBtn.classList.toggle('active', view === 'grid');
    story6Elements.offlineTableViewBtn.classList.toggle('active', view === 'table');
    story6Elements.offlineBooksGrid.hidden = view !== 'grid';
    story6Elements.offlineBooksTableContainer.hidden = view !== 'table';
}

function getFilteredOfflineBooks() {
    let result = story6State.cachedBooks.filter(book => {
        if (story6State.searchQuery) {
            const q = story6State.searchQuery;
            const matchTitle = book.title.toLowerCase().includes(q);
            const matchAuthor = book.author.toLowerCase().includes(q);
            const matchCat = (book.category || '').toLowerCase().includes(q);
            if (!matchTitle && !matchAuthor && !matchCat) return false;
        }

        if (story6State.selectedCategory !== 'ALL' && book.category !== story6State.selectedCategory) return false;

        return true;
    });

    result.sort((a, b) => {
        switch (story6State.sortBy) {
            case 'title-asc': return a.title.localeCompare(b.title);
            case 'size-desc': return (b.sizeKb || 0) - (a.sizeKb || 0);
            case 'date-desc': return new Date(b.cachedAt || 0) - new Date(a.cachedAt || 0);
            default: return 0;
        }
    });

    return result;
}

function renderOfflineCatalog() {
    const books = getFilteredOfflineBooks();

    if (books.length === 0) {
        story6Elements.offlineBooksGrid.innerHTML = '';
        story6Elements.offlineBooksTableBody.innerHTML = '';
        story6Elements.offlineEmptyState.hidden = false;
    } else {
        story6Elements.offlineEmptyState.hidden = true;
        renderOfflineGridView(books);
        renderOfflineTableView(books);
    }
}

function renderOfflineGridView(books) {
    story6Elements.offlineBooksGrid.innerHTML = books.map(book => {
        const sizeMb = ((book.sizeKb || 1400) / 1024).toFixed(2);
        const progress = window.offlineCacheEngine.getReadingProgress(book.id);

        return `
            <div class="book-card" data-id="${book.id}">
                <div class="card-cover-wrap">
                    <img src="${book.coverUrl || 'assets/images/science.jpg'}" alt="${escapeHtml(book.title)}" onerror="this.src='https://via.placeholder.com/200x280/1a365d/ffffff?text=Offline+Cover'">
                    <span class="offline-ready-badge" style="position:absolute; top:10px; right:10px; z-index:5;">
                        💾 Offline Ready
                    </span>
                </div>

                <div class="card-body">
                    <div class="card-category">${escapeHtml(book.category || 'Science & Nature')}</div>
                    <h3 class="card-title">${escapeHtml(book.title)}</h3>
                    <div class="card-author">by ${escapeHtml(book.author)}</div>

                    <div style="display:flex; align-items:center; justify-content:space-between; margin-top: auto; padding-top: 10px; border-top:1px dashed var(--border-color);">
                        <span class="file-size-chip">📦 ${sizeMb} MB</span>
                        <span style="font-size:0.75rem; color:var(--text-muted);">Page ${progress.pageNumber || 1} (${progress.percentage || 0}%)</span>
                    </div>
                </div>

                <div class="card-actions">
                    <button class="btn btn-sm btn-primary" onclick="openEbookReader('${book.id}')">
                        <span>📖 Read Offline</span>
                    </button>
                    <button class="btn btn-sm btn-danger-soft" onclick="handleRemoveOfflineCache('${book.id}')">
                        <span>Remove Cache</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderOfflineTableView(books) {
    story6Elements.offlineBooksTableBody.innerHTML = books.map(book => {
        const sizeMb = ((book.sizeKb || 1400) / 1024).toFixed(2);
        const cachedDate = book.cachedAt ? new Date(book.cachedAt).toLocaleDateString() : 'Today';

        return `
            <tr>
                <td>
                    <div class="table-book-info">
                        <img class="table-thumb" src="${book.coverUrl || 'assets/images/science.jpg'}" alt="Cover" onerror="this.src='https://via.placeholder.com/40x52/1a365d/ffffff?text=Book'">
                        <div>
                            <div class="table-title">${escapeHtml(book.title)}</div>
                            <div class="table-author">by ${escapeHtml(book.author)}</div>
                        </div>
                    </div>
                </td>
                <td>${escapeHtml(book.category || 'General')}</td>
                <td><span class="badge lang-badge" style="position:static;">Hindi / Eng</span></td>
                <td><span class="offline-ready-badge">💾 Offline Ready</span></td>
                <td><span class="file-size-chip">${sizeMb} MB</span></td>
                <td style="font-size:0.82rem; color:var(--text-muted);">${cachedDate}</td>
                <td class="text-right">
                    <div style="display:inline-flex; gap:6px;">
                        <button class="btn btn-sm btn-primary" onclick="openEbookReader('${book.id}')">Read Offline</button>
                        <button class="btn btn-sm btn-danger-soft" onclick="handleRemoveOfflineCache('${book.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function handleRemoveOfflineCache(bookId) {
    window.offlineCacheEngine.removeBookCache(bookId);
    refreshOfflineList();
    showToast("Offline book cache removed.", 'info');
}

async function downloadSampleOfflineBooks() {
    const savedBooks = JSON.parse(localStorage.getItem('rural_lib_books') || '[]');
    showToast("Downloading sample offline books for local device cache...", 'info');

    for (const book of savedBooks.slice(0, 3)) {
        await window.offlineCacheEngine.downloadBookForOffline(book);
    }

    refreshOfflineList();
    showToast("Offline books cached successfully! Ready to read without internet.", 'success');
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">${type === 'success' ? '✓' : 'ℹ️'}</div>
        <div class="toast-content">
            <div class="toast-title">${type.toUpperCase()}</div>
            <div class="toast-message">${escapeHtml(message)}</div>
        </div>
    `;

    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, match => {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return map[match];
    });
}
