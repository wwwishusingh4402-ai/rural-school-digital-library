/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 7: BOOK BROWSING & PAGINATION ENGINE
 */

const UI_TRANSLATIONS = {
    en: {
        heading: "Digital Book Browsing Screen",
        sub: "Browse, search, filter, and discover library resources with pagination, local language support, and low-bandwidth caching optimization.",
        subtitle: "Rural School Resource Management System",
        storyBadge: "Story 7: Book List Browsing Screen",
        langText: "🌐 English UI",
        totalBooks: "Catalog Titles",
        availableLoan: "Available for Loan",
        totalPages: "Total Pages",
        networkStrategy: "Network Strategy",
        prev: "Previous",
        next: "Next"
    },
    hi: {
        heading: "डिजिटल पुस्तक खोज एवं वाचन स्क्रीन",
        sub: "पेजिनेशन, स्थानीय भाषा समर्थन और कम-बैंडविड्थ कैशिंग के साथ डिजिटल पुस्तकों को आसानी से खोजें और पढ़ें।",
        subtitle: "ग्रामीण विद्यालय डिजिटल पुस्तकालय प्रणाली",
        storyBadge: "स्टोरी 7: पुस्तक ब्राउज़िंग स्क्रीन",
        langText: "🌐 हिंदी इंटरफ़ेस (Hindi)",
        totalBooks: "कुल पुस्तकें",
        availableLoan: "ऋण हेतु उपलब्ध",
        totalPages: "कुल पृष्ठ",
        networkStrategy: "नेटवर्क रणनीति",
        prev: "पिछला",
        next: "अगला"
    }
};

let story7State = {
    allBooks: [],
    currentPage: 1,
    itemsPerPage: 12,
    searchQuery: '',
    selectedCategory: 'ALL',
    selectedLanguage: 'ALL',
    selectedGrade: 'ALL',
    sortBy: 'title-asc',
    currentView: 'grid',
    uiLang: 'en',
    previewBook: null
};

const story7Elements = {};

document.addEventListener('DOMContentLoaded', async () => {
    cacheStory7Elements();
    setupStory7EventListeners();
    await loadCatalogData();
});

function cacheStory7Elements() {
    story7Elements.browseBooksGrid = document.getElementById('browseBooksGrid');
    story7Elements.browseBooksTableContainer = document.getElementById('browseBooksTableContainer');
    story7Elements.browseBooksTableBody = document.getElementById('browseBooksTableBody');
    story7Elements.browseEmptyState = document.getElementById('browseEmptyState');
    story7Elements.browseSkeletonGrid = document.getElementById('browseSkeletonGrid');

    // Counters & Stats
    story7Elements.browseStatTotal = document.getElementById('browseStatTotal');
    story7Elements.browseStatAvailable = document.getElementById('browseStatAvailable');
    story7Elements.browseStatPages = document.getElementById('browseStatPages');
    story7Elements.browseResultsRange = document.getElementById('browseResultsRange');

    // Inputs & Filters
    story7Elements.browseSearchInput = document.getElementById('browseSearchInput');
    story7Elements.browseClearSearchBtn = document.getElementById('browseClearSearchBtn');
    story7Elements.browseCategoryFilter = document.getElementById('browseCategoryFilter');
    story7Elements.browseLanguageFilter = document.getElementById('browseLanguageFilter');
    story7Elements.browseGradeFilter = document.getElementById('browseGradeFilter');
    story7Elements.browseSortBy = document.getElementById('browseSortBy');
    story7Elements.browsePerPage = document.getElementById('browsePerPage');
    story7Elements.browseActiveFiltersContainer = document.getElementById('browseActiveFiltersContainer');

    // Toggles
    story7Elements.browseGridViewBtn = document.getElementById('browseGridViewBtn');
    story7Elements.browseTableViewBtn = document.getElementById('browseTableViewBtn');
    story7Elements.uiLangToggleBtn = document.getElementById('uiLangToggleBtn');
    story7Elements.uiLangText = document.getElementById('uiLangText');

    // Pagination
    story7Elements.prevPageBtn = document.getElementById('prevPageBtn');
    story7Elements.nextPageBtn = document.getElementById('nextPageBtn');
    story7Elements.pageNumbersGroup = document.getElementById('pageNumbersGroup');

    // Detail Drawer
    story7Elements.previewDrawerBackdrop = document.getElementById('previewDrawerBackdrop');
    story7Elements.detailTitle = document.getElementById('detailTitle');
    story7Elements.detailAuthor = document.getElementById('detailAuthor');
    story7Elements.detailCover = document.getElementById('detailCover');
    story7Elements.detailCategory = document.getElementById('detailCategory');
    story7Elements.detailLanguage = document.getElementById('detailLanguage');
    story7Elements.detailGrade = document.getElementById('detailGrade');
    story7Elements.detailIsbn = document.getElementById('detailIsbn');
    story7Elements.detailStock = document.getElementById('detailStock');
    story7Elements.detailFormat = document.getElementById('detailFormat');
    story7Elements.detailDesc = document.getElementById('detailDesc');
}

async function loadCatalogData() {
    showSkeleton(true);

    // Cache-first strategy for low bandwidth
    const savedBooks = JSON.parse(localStorage.getItem('rural_lib_books') || '[]');
    await new Promise(res => setTimeout(res, 250)); // Simulating fast cached fetch

    story7State.allBooks = savedBooks;
    showSkeleton(false);

    populateCategoryFilter(savedBooks);
    renderBrowsingCatalog();
    updateStatsBar();
}

function showSkeleton(isLoading) {
    if (!story7Elements.browseSkeletonGrid) return;
    story7Elements.browseSkeletonGrid.style.display = isLoading ? 'grid' : 'none';
    story7Elements.browseBooksGrid.style.display = isLoading ? 'none' : (story7State.currentView === 'grid' ? 'grid' : 'none');
}

function populateCategoryFilter(books) {
    const categoriesSet = new Set(books.map(b => b.category || 'General'));
    const options = ['<option value="ALL">All Categories</option>'];
    categoriesSet.forEach(cat => {
        options.push(`<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`);
    });
    story7Elements.browseCategoryFilter.innerHTML = options.join('');
    story7Elements.browseCategoryFilter.value = story7State.selectedCategory;
}

function setupStory7EventListeners() {
    // Search
    story7Elements.browseSearchInput.addEventListener('input', (e) => {
        story7State.searchQuery = e.target.value.trim().toLowerCase();
        story7Elements.browseClearSearchBtn.hidden = !story7State.searchQuery;
        story7State.currentPage = 1;
        renderBrowsingCatalog();
    });

    story7Elements.browseClearSearchBtn.addEventListener('click', () => {
        story7State.searchQuery = '';
        story7Elements.browseSearchInput.value = '';
        story7Elements.browseClearSearchBtn.hidden = true;
        story7State.currentPage = 1;
        renderBrowsingCatalog();
    });

    // Filters
    story7Elements.browseCategoryFilter.addEventListener('change', (e) => {
        story7State.selectedCategory = e.target.value;
        story7State.currentPage = 1;
        renderBrowsingCatalog();
    });

    story7Elements.browseLanguageFilter.addEventListener('change', (e) => {
        story7State.selectedLanguage = e.target.value;
        story7State.currentPage = 1;
        renderBrowsingCatalog();
    });

    story7Elements.browseGradeFilter.addEventListener('change', (e) => {
        story7State.selectedGrade = e.target.value;
        story7State.currentPage = 1;
        renderBrowsingCatalog();
    });

    story7Elements.browseSortBy.addEventListener('change', (e) => {
        story7State.sortBy = e.target.value;
        renderBrowsingCatalog();
    });

    story7Elements.browsePerPage.addEventListener('change', (e) => {
        story7State.itemsPerPage = parseInt(e.target.value, 10);
        story7State.currentPage = 1;
        renderBrowsingCatalog();
    });

    document.getElementById('browseResetFiltersBtn').addEventListener('click', () => {
        story7State.searchQuery = '';
        story7State.selectedCategory = 'ALL';
        story7State.selectedLanguage = 'ALL';
        story7State.selectedGrade = 'ALL';
        story7State.sortBy = 'title-asc';
        story7State.currentPage = 1;

        story7Elements.browseSearchInput.value = '';
        story7Elements.browseCategoryFilter.value = 'ALL';
        story7Elements.browseLanguageFilter.value = 'ALL';
        story7Elements.browseGradeFilter.value = 'ALL';
        story7Elements.browseSortBy.value = 'title-asc';

        renderBrowsingCatalog();
    });

    // View Switching
    story7Elements.browseGridViewBtn.addEventListener('click', () => setBrowseView('grid'));
    story7Elements.browseTableViewBtn.addEventListener('click', () => setBrowseView('table'));

    // Pagination Nav Buttons
    story7Elements.prevPageBtn.addEventListener('click', () => {
        if (story7State.currentPage > 1) {
            story7State.currentPage--;
            renderBrowsingCatalog();
            window.scrollTo({ top: 200, behavior: 'smooth' });
        }
    });

    story7Elements.nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(getFilteredBooks().length / story7State.itemsPerPage) || 1;
        if (story7State.currentPage < totalPages) {
            story7State.currentPage++;
            renderBrowsingCatalog();
            window.scrollTo({ top: 200, behavior: 'smooth' });
        }
    });

    // UI Language Switcher (Hindi <-> English)
    story7Elements.uiLangToggleBtn.addEventListener('click', toggleUiLanguage);

    // Detail Drawer Controls
    document.getElementById('closeDetailDrawerBtn').addEventListener('click', closeDetailDrawer);
    document.getElementById('closeDetailBtn').addEventListener('click', closeDetailDrawer);
    document.getElementById('readDetailBtn').addEventListener('click', () => {
        if (story7State.previewBook) {
            closeDetailDrawer();
            openEbookReader(story7State.previewBook.id);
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

function setBrowseView(view) {
    story7State.currentView = view;
    story7Elements.browseGridViewBtn.classList.toggle('active', view === 'grid');
    story7Elements.browseTableViewBtn.classList.toggle('active', view === 'table');
    story7Elements.browseBooksGrid.style.display = view === 'grid' ? 'grid' : 'none';
    story7Elements.browseBooksTableContainer.hidden = view !== 'table';
}

function toggleUiLanguage() {
    story7State.uiLang = story7State.uiLang === 'en' ? 'hi' : 'en';
    const t = UI_TRANSLATIONS[story7State.uiLang];

    story7Elements.uiLangText.textContent = t.langText;
    document.getElementById('browseHeading').textContent = t.heading;
    document.getElementById('browseSub').textContent = t.sub;
    document.getElementById('navSubtitle').textContent = t.subtitle;
    document.getElementById('story7Badge').textContent = t.storyBadge;

    document.getElementById('lblTotalBooks').textContent = t.totalBooks;
    document.getElementById('lblAvailableLoan').textContent = t.availableLoan;
    document.getElementById('lblTotalPages').textContent = t.totalPages;
    document.getElementById('lblNetworkStrategy').textContent = t.networkStrategy;

    document.getElementById('lblPrev').textContent = t.prev;
    document.getElementById('lblNext').textContent = t.next;

    showToast(`Interface language switched to ${story7State.uiLang === 'hi' ? 'Hindi (हिंदी)' : 'English'}`, 'info');
}

function getFilteredBooks() {
    let result = story7State.allBooks.filter(book => {
        if (story7State.searchQuery) {
            const q = story7State.searchQuery;
            const matchTitle = book.title.toLowerCase().includes(q);
            const matchAuthor = book.author.toLowerCase().includes(q);
            const matchIsbn = book.isbn.toLowerCase().includes(q);
            const matchCat = (book.category || '').toLowerCase().includes(q);
            const matchTags = book.tags ? book.tags.some(t => t.toLowerCase().includes(q)) : false;
            if (!matchTitle && !matchAuthor && !matchIsbn && !matchCat && !matchTags) return false;
        }

        if (story7State.selectedCategory !== 'ALL' && book.category !== story7State.selectedCategory) return false;
        if (story7State.selectedLanguage !== 'ALL' && book.language !== story7State.selectedLanguage) return false;
        if (story7State.selectedGrade !== 'ALL' && book.grade !== story7State.selectedGrade) return false;

        return true;
    });

    result.sort((a, b) => {
        switch (story7State.sortBy) {
            case 'title-asc': return a.title.localeCompare(b.title);
            case 'title-desc': return b.title.localeCompare(a.title);
            case 'updated-desc': return new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0);
            case 'copies-desc': return b.availableCopies - a.availableCopies;
            default: return 0;
        }
    });

    return result;
}

function renderBrowsingCatalog() {
    const filtered = getFilteredBooks();
    const totalItems = filtered.length;
    const perPage = story7State.itemsPerPage;
    const totalPages = Math.ceil(totalItems / perPage) || 1;

    story7State.currentPage = Math.min(story7State.currentPage, totalPages);

    const startIndex = (story7State.currentPage - 1) * perPage;
    const endIndex = Math.min(startIndex + perPage, totalItems);
    const paginatedBooks = filtered.slice(startIndex, endIndex);

    story7Elements.browseResultsRange.innerHTML = totalItems === 0 ?
        `Displaying <strong>0</strong> books` :
        `Displaying <strong>${startIndex + 1}–${endIndex}</strong> of <strong>${totalItems}</strong> catalog books`;

    if (totalItems === 0) {
        story7Elements.browseBooksGrid.innerHTML = '';
        story7Elements.browseBooksTableBody.innerHTML = '';
        story7Elements.browseEmptyState.hidden = false;
    } else {
        story7Elements.browseEmptyState.hidden = true;
        renderGridView(paginatedBooks);
        renderTableView(paginatedBooks);
    }

    renderPaginationBar(totalPages);
    renderActiveFilterChips();
}

function renderGridView(books) {
    story7Elements.browseBooksGrid.innerHTML = books.map(book => {
        const isAvailable = book.availableCopies > 0;
        return `
            <div class="book-card" data-id="${book.id}">
                <div class="card-cover-wrap">
                    <img src="${book.coverUrl}" alt="${escapeHtml(book.title)}" loading="lazy" onerror="this.src='https://via.placeholder.com/200x280/1a365d/ffffff?text=Cover'">
                    <span class="badge format-badge">${escapeHtml(book.format || 'Physical Book')}</span>
                    <span class="badge lang-badge">${escapeHtml(book.language)}</span>
                </div>

                <div class="card-body">
                    <div class="card-category">${escapeHtml(book.category)}</div>
                    <h3 class="card-title" title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</h3>
                    <div class="card-author">by ${escapeHtml(book.author)}</div>

                    <div class="card-meta">
                        <span class="meta-tag">${escapeHtml(book.grade)}</span>
                        <span class="meta-tag" style="font-family:monospace;">${escapeHtml(book.isbn)}</span>
                    </div>

                    <div class="stock-bar-wrap">
                        <div class="stock-info">
                            <span class="stock-label">Library Stock</span>
                            <span class="stock-count">${book.availableCopies} Available</span>
                        </div>
                    </div>
                </div>

                <div class="card-actions">
                    <button class="btn btn-sm btn-outline" onclick="openBookDetailDrawer('${book.id}')">
                        <span>🔍 Overview</span>
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="openEbookReader('${book.id}')">
                        <span>📖 Read Book</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderTableView(books) {
    story7Elements.browseBooksTableBody.innerHTML = books.map(book => {
        return `
            <tr>
                <td>
                    <div class="table-book-info">
                        <img class="table-thumb" src="${book.coverUrl}" alt="Cover" loading="lazy" onerror="this.src='https://via.placeholder.com/40x52/1a365d/ffffff?text=Book'">
                        <div>
                            <div class="table-title">${escapeHtml(book.title)}</div>
                            <div class="table-author">by ${escapeHtml(book.author)}</div>
                        </div>
                    </div>
                </td>
                <td style="font-family:monospace; font-size:0.85rem;">${escapeHtml(book.isbn)}</td>
                <td>${escapeHtml(book.category)}</td>
                <td><span class="badge lang-badge" style="position:static;">${escapeHtml(book.language)}</span></td>
                <td><span class="meta-tag">${escapeHtml(book.grade)}</span></td>
                <td><span class="status-badge ${book.availableCopies > 0 ? 'status-available' : 'status-out'}">${book.availableCopies} Available</span></td>
                <td class="text-right">
                    <div style="display:inline-flex; gap:6px;">
                        <button class="btn btn-sm btn-outline" onclick="openBookDetailDrawer('${book.id}')">Overview</button>
                        <button class="btn btn-sm btn-primary" onclick="openEbookReader('${book.id}')">Read</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function renderPaginationBar(totalPages) {
    story7Elements.browseStatPages.textContent = totalPages;
    story7Elements.prevPageBtn.disabled = story7State.currentPage === 1;
    story7Elements.nextPageBtn.disabled = story7State.currentPage === totalPages;

    const btns = [];
    for (let i = 1; i <= totalPages; i++) {
        btns.push(`
            <button class="page-num-btn ${i === story7State.currentPage ? 'active' : ''}" onclick="goToPage(${i})">
                ${i}
            </button>
        `);
    }
    story7Elements.pageNumbersGroup.innerHTML = btns.join('');
}

function goToPage(pageNumber) {
    story7State.currentPage = pageNumber;
    renderBrowsingCatalog();
    window.scrollTo({ top: 200, behavior: 'smooth' });
}

function renderActiveFilterChips() {
    const chips = [];
    if (story7State.searchQuery) chips.push({ label: `Search: "${story7State.searchQuery}"`, key: 'search' });
    if (story7State.selectedCategory !== 'ALL') chips.push({ label: `Category: ${story7State.selectedCategory}`, key: 'category' });
    if (story7State.selectedLanguage !== 'ALL') chips.push({ label: `Language: ${story7State.selectedLanguage}`, key: 'language' });
    if (story7State.selectedGrade !== 'ALL') chips.push({ label: `Grade: ${story7State.selectedGrade}`, key: 'grade' });

    story7Elements.browseActiveFiltersContainer.innerHTML = chips.map(c => `
        <span class="filter-chip">
            ${escapeHtml(c.label)}
            <button onclick="removeBrowseFilter('${c.key}')">&times;</button>
        </span>
    `).join('');
}

function removeBrowseFilter(key) {
    if (key === 'search') {
        story7State.searchQuery = '';
        story7Elements.browseSearchInput.value = '';
        story7Elements.browseClearSearchBtn.hidden = true;
    } else if (key === 'category') {
        story7State.selectedCategory = 'ALL';
        story7Elements.browseCategoryFilter.value = 'ALL';
    } else if (key === 'language') {
        story7State.selectedLanguage = 'ALL';
        story7Elements.browseLanguageFilter.value = 'ALL';
    } else if (key === 'grade') {
        story7State.selectedGrade = 'ALL';
        story7Elements.browseGradeFilter.value = 'ALL';
    }
    story7State.currentPage = 1;
    renderBrowsingCatalog();
}

function openBookDetailDrawer(bookId) {
    const book = story7State.allBooks.find(b => b.id === bookId);
    if (!book) return;

    story7State.previewBook = book;
    story7Elements.detailTitle.textContent = book.title;
    story7Elements.detailAuthor.textContent = `by ${book.author}`;
    story7Elements.detailCover.src = book.coverUrl;
    story7Elements.detailCategory.textContent = book.category;
    story7Elements.detailLanguage.textContent = book.language;
    story7Elements.detailGrade.textContent = book.grade;
    story7Elements.detailIsbn.textContent = book.isbn;
    story7Elements.detailStock.textContent = `${book.availableCopies} of ${book.totalCopies} Available`;
    story7Elements.detailFormat.textContent = book.format || 'Physical Book';
    story7Elements.detailDesc.textContent = book.description || 'Full educational resource overview for rural learners.';

    story7Elements.previewDrawerBackdrop.classList.add('active');
}

function closeDetailDrawer() {
    story7Elements.previewDrawerBackdrop.classList.remove('active');
}

function updateStatsBar() {
    const total = story7State.allBooks.length;
    const available = story7State.allBooks.reduce((acc, b) => acc + (b.availableCopies > 0 ? b.availableCopies : 0), 0);

    story7Elements.browseStatTotal.textContent = total;
    story7Elements.browseStatAvailable.textContent = available;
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
