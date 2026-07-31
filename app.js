/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 1: EDIT & DELETE BOOK CATALOG
 * Full Interactive Application Engine
 */

// Initial Seed Data for Rural School Library Catalog
const INITIAL_BOOKS = [
    {
        id: "60c72b2f9b1d8b22dc8f4101",
        _id: "60c72b2f9b1d8b22dc8f4101",
        title: "The Wonders of Our Solar System",
        author: "Dr. Sarah Jenkins",
        category: "Science",
        language: "English",
        grade: "All Classes",
        format: "Digital PDF / E-Book",
        description: "An engaging journey through the eight planets, the sun, and the mysteries of outer space, designed for young learners.",
        content: "Our Solar System consists of a central star called the Sun, and all the objects that travel around it. These objects include eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.",
        coverUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 19,
        readCount: 31,
        available: true,
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "60c72b2f9b1d8b22dc8f4102",
        _id: "60c72b2f9b1d8b22dc8f4102",
        title: "पंचतंत्र की कहानियाँ (Panchatantra Stories)",
        author: "Vishnu Sharma",
        category: "Literature",
        language: "Hindi",
        grade: "Class 1-5",
        format: "Digital PDF / E-Book",
        description: "Classic moral stories from India featuring animal characters, translated and simplified for students.",
        content: "एक वन में भासुरक नाम का एक सिंह रहता था। वह प्रतिदिन बहुत से वन्य पशुओं का वध करता था...",
        coverUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 46,
        readCount: 60,
        available: true,
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "60c72b2f9b1d8b22dc8f4103",
        _id: "60c72b2f9b1d8b22dc8f4103",
        title: "Fun with Mathematics and Logic",
        author: "Prof. Rajesh Kumar",
        category: "Mathematics",
        language: "English",
        grade: "Class 6-8",
        format: "Digital PDF / E-Book",
        description: "Learn numbers, basic algebra, and logical puzzles through fun stories and step-by-step challenges.",
        content: "Mathematics is not just about memorizing formulas; it is a way of thinking! Let's explore a simple puzzle...",
        coverUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 10,
        readCount: 15,
        available: true,
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "60c72b2f9b1d8b22dc8f4104",
        _id: "60c72b2f9b1d8b22dc8f4104",
        title: "The Life of Plants and Trees",
        author: "Dr. Anita Roy",
        category: "Science",
        language: "English",
        grade: "Class 5-8",
        format: "Digital PDF / E-Book",
        description: "Understand how plants breathe, make food using photosynthesis, and help keep our planet green.",
        content: "Plants are amazing living organisms. Unlike animals, they make their own food through a process called photosynthesis...",
        coverUrl: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 32,
        readCount: 42,
        available: false,
        totalCopies: 5,
        availableCopies: 0,
        status: "Borrowed",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "60c72b2f9b1d8b22dc8f4105",
        _id: "60c72b2f9b1d8b22dc8f4105",
        title: "The Story of India's Freedom Struggle",
        author: "S. K. Bose",
        category: "History",
        language: "English",
        grade: "Class 8-12",
        format: "Digital PDF / E-Book",
        description: "A historic overview of the key events and personalities that led to India's independence in 1947.",
        content: "India's struggle for independence was a long and inspiring movement...",
        coverUrl: "https://images.unsplash.com/photo-1599849594747-d88d2f537f0d?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1599849594747-d88d2f537f0d?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 19,
        readCount: 30,
        available: true,
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "6a5d9140ae5e07deb2e01385",
        _id: "6a5d9140ae5e07deb2e01385",
        title: "The Water Cycle",
        author: "Ishu Singh",
        category: "Science",
        language: "English",
        grade: "Grade 5",
        format: "Digital PDF / E-Book",
        description: "Learn how water moves through nature.",
        content: "Water is always moving around the Earth. The Sun heats water in rivers...",
        coverUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600",
        coverImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600",
        borrowedCount: 12,
        readCount: 18,
        available: true,
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        allowedGrades: ["Grade 5"],
        allowedGroups: ["Science Club"],
        lastUpdated: new Date().toISOString()
    },
    {
        id: "6a5d925cae5e07deb2e01386",
        _id: "6a5d925cae5e07deb2e01386",
        title: "Exploring the Himalayas",
        author: "Lucky Singh",
        category: "History",
        language: "English",
        grade: "Class 6-10",
        format: "Digital PDF / E-Book",
        description: "Learn about the Himalayas, the highest mountain range in the world.",
        content: "The Himalayas are the highest mountain range on Earth...",
        coverUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600",
        coverImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600",
        borrowedCount: 0,
        readCount: 5,
        available: false,
        totalCopies: 5,
        availableCopies: 0,
        status: "Borrowed",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "6a64d92c164848da4985fb11",
        _id: "6a64d92c164848da4985fb11",
        title: "GyanGanga Rural School Digital Library",
        author: "Ishu Singh",
        category: "Science",
        language: "English",
        grade: "All Classes",
        format: "PDF Document",
        description: "A digital learning resource about water conservation for rural school students.",
        content: "[Digital Resource: GyanGanga Rural School Digital Library]...",
        coverUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 1,
        readCount: 4,
        available: true,
        fileId: "1784994092342-GyanGanga_Rural_School_Digital_Library.pdf",
        fileName: "GyanGanga Rural School Digital Library.pdf",
        fileType: ".pdf",
        fileSize: 56131,
        fileUrl: "/api/books/file/1784994092342-GyanGanga_Rural_School_Digital_Library.pdf",
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        lastUpdated: new Date().toISOString()
    },
    {
        id: "6a64e7a3164848da4985fb12",
        _id: "6a64e7a3164848da4985fb12",
        title: "Healthy Eating",
        author: "Ritik Kumar",
        category: "General",
        language: "English",
        grade: "All Classes",
        format: "PDF Document",
        description: "A simple guide about healthy eating for students.",
        content: "[Digital Resource: Healthy Eating]...",
        coverUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80",
        borrowedCount: 5,
        readCount: 3,
        available: true,
        fileId: "1784997795298-Healthy_Eating.pdf",
        fileName: "Healthy Eating.pdf",
        fileType: ".pdf",
        fileSize: 54389,
        fileUrl: "/api/books/file/1784997795298-Healthy_Eating.pdf",
        totalCopies: 5,
        availableCopies: 5,
        status: "Available",
        lastUpdated: new Date().toISOString()
    }
];

// Application State
let appState = {
    books: [],
    trash: [],
    auditLogs: [],
    currentView: 'grid', // 'grid' or 'table'
    searchQuery: '',
    categoryFilter: 'ALL',
    languageFilter: 'ALL',
    statusFilter: 'ALL',
    sortBy: 'title-asc',
    deletingBookId: null,
    editingBookId: null
};

// DOM Elements Cache
const elements = {};

// Initialize App on DOM Loaded
document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    loadStateFromStorage();
    setupEventListeners();
    renderCatalog();
    renderAuditLog();
    updateHeaderStats();
    setupLivePreview();
});

// Cache DOM Elements
function cacheElements() {
    elements.booksGrid = document.getElementById('booksGrid');
    elements.booksTableContainer = document.getElementById('booksTableContainer');
    elements.booksTableBody = document.getElementById('booksTableBody');
    elements.emptyState = document.getElementById('emptyState');
    
    // Inputs & Filters
    elements.searchInput = document.getElementById('searchInput');
    elements.clearSearchBtn = document.getElementById('clearSearchBtn');
    elements.categoryFilter = document.getElementById('categoryFilter');
    elements.languageFilter = document.getElementById('languageFilter');
    elements.statusFilter = document.getElementById('statusFilter');
    elements.sortBy = document.getElementById('sortBy');
    elements.visibleCount = document.getElementById('visibleCount');
    elements.totalCount = document.getElementById('totalCount');
    elements.activeFiltersContainer = document.getElementById('activeFiltersContainer');
    
    // View Toggles
    elements.gridViewBtn = document.getElementById('gridViewBtn');
    elements.tableViewBtn = document.getElementById('tableViewBtn');
    
    // Stats
    elements.statTotal = document.getElementById('statTotal');
    elements.statAvailable = document.getElementById('statAvailable');
    elements.statBorrowed = document.getElementById('statBorrowed');
    elements.statEdits = document.getElementById('statEdits');
    elements.trashCount = document.getElementById('trashCount');
    
    // Modals & Forms
    elements.editModalBackdrop = document.getElementById('editModalBackdrop');
    elements.editBookForm = document.getElementById('editBookForm');
    elements.modalTitle = document.getElementById('modalTitle');
    elements.modalSubtitle = document.getElementById('modalSubtitle');
    elements.modalBadge = document.getElementById('modalBadge');
    elements.editBookId = document.getElementById('editBookId');
    elements.editTitle = document.getElementById('editTitle');
    elements.editAuthor = document.getElementById('editAuthor');
    elements.editIsbn = document.getElementById('editIsbn');
    elements.editCategory = document.getElementById('editCategory');
    elements.editLanguage = document.getElementById('editLanguage');
    elements.editGrade = document.getElementById('editGrade');
    elements.editFormat = document.getElementById('editFormat');
    elements.editTotalCopies = document.getElementById('editTotalCopies');
    elements.editAvailableCopies = document.getElementById('editAvailableCopies');
    elements.editCoverUrl = document.getElementById('editCoverUrl');
    elements.editDescription = document.getElementById('editDescription');
    elements.editTags = document.getElementById('editTags');
    elements.editStatus = document.getElementById('editStatus');
    
    // Live Preview elements
    elements.previewImage = document.getElementById('previewImage');
    elements.previewTitle = document.getElementById('previewTitle');
    elements.previewAuthor = document.getElementById('previewAuthor');
    elements.previewCategory = document.getElementById('previewCategory');
    elements.previewGrade = document.getElementById('previewGrade');
    elements.previewLangBadge = document.getElementById('previewLangBadge');
    elements.previewFormatBadge = document.getElementById('previewFormatBadge');
    elements.previewStockText = document.getElementById('previewStockText');
    elements.previewStockBar = document.getElementById('previewStockBar');
    
    // Delete Modal elements
    elements.deleteModalBackdrop = document.getElementById('deleteModalBackdrop');
    elements.deleteBookTitle = document.getElementById('deleteBookTitle');
    elements.deleteBookAuthor = document.getElementById('deleteBookAuthor');
    elements.deleteBookIsbn = document.getElementById('deleteBookIsbn');
    elements.deleteBookCover = document.getElementById('deleteBookCover');
    elements.confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    elements.confirmDeleteText = document.getElementById('confirmDeleteText');
    elements.deleteConfirmInput = document.getElementById('deleteConfirmInput');
    elements.hardDeleteConfirmGroup = document.getElementById('hardDeleteConfirmGroup');
    
    // Trash Drawer elements
    elements.trashDrawerBackdrop = document.getElementById('trashDrawerBackdrop');
    elements.trashItemsList = document.getElementById('trashItemsList');
    
    // Logs & Toast
    elements.logTimeline = document.getElementById('logTimeline');
    elements.toastContainer = document.getElementById('toastContainer');
    elements.themeToggle = document.getElementById('themeToggle');
}

// Load App State from LocalStorage
function loadStateFromStorage() {
    const savedBooks = localStorage.getItem('rural_lib_books');
    const savedTrash = localStorage.getItem('rural_lib_trash');
    const savedLogs = localStorage.getItem('rural_lib_logs');
    const savedTheme = localStorage.getItem('rural_lib_theme') || 'light';

    appState.books = savedBooks ? JSON.parse(savedBooks) : [...INITIAL_BOOKS];
    appState.trash = savedTrash ? JSON.parse(savedTrash) : [];
    appState.auditLogs = savedLogs ? JSON.parse(savedLogs) : [
        { id: 1, action: 'edit', text: 'Anita Sharma updated stock count for Panchatantra Stories', time: '2 hours ago' },
        { id: 2, action: 'add', text: 'System catalog initialized with 6 core rural resources', time: '1 day ago' }
    ];

    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Save App State to LocalStorage
function saveStateToStorage() {
    localStorage.setItem('rural_lib_books', JSON.stringify(appState.books));
    localStorage.setItem('rural_lib_trash', JSON.stringify(appState.trash));
    localStorage.setItem('rural_lib_logs', JSON.stringify(appState.auditLogs));
}

// Event Listeners Setup
function setupEventListeners() {
    // Search & Filter Listeners
    elements.searchInput.addEventListener('input', (e) => {
        appState.searchQuery = e.target.value.trim().toLowerCase();
        elements.clearSearchBtn.hidden = !appState.searchQuery;
        renderCatalog();
    });

    elements.clearSearchBtn.addEventListener('click', () => {
        elements.searchInput.value = '';
        appState.searchQuery = '';
        elements.clearSearchBtn.hidden = true;
        renderCatalog();
    });

    elements.categoryFilter.addEventListener('change', (e) => {
        appState.categoryFilter = e.target.value;
        renderCatalog();
    });

    elements.languageFilter.addEventListener('change', (e) => {
        appState.languageFilter = e.target.value;
        renderCatalog();
    });

    elements.statusFilter.addEventListener('change', (e) => {
        appState.statusFilter = e.target.value;
        renderCatalog();
    });

    elements.sortBy.addEventListener('change', (e) => {
        appState.sortBy = e.target.value;
        renderCatalog();
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', resetAllFilters);

    // View Switching
    elements.gridViewBtn.addEventListener('click', () => setView('grid'));
    elements.tableViewBtn.addEventListener('click', () => setView('table'));

    // Modal Control Listeners
    document.getElementById('openAddModalBtn').addEventListener('click', openAddModal);
    document.getElementById('closeEditModalBtn').addEventListener('click', closeEditModal);
    document.getElementById('cancelEditBtn').addEventListener('click', closeEditModal);
    elements.editBookForm.addEventListener('submit', handleFormSubmit);

    // Delete Modal Listeners
    document.getElementById('closeDeleteModalBtn').addEventListener('click', closeDeleteModal);
    document.getElementById('cancelDeleteBtn').addEventListener('click', closeDeleteModal);
    elements.confirmDeleteBtn.addEventListener('click', executeDelete);
    document.getElementById('deleteFromEditBtn').addEventListener('click', () => {
        const bookId = elements.editBookId.value;
        closeEditModal();
        openDeleteModal(bookId);
    });

    // Radio deletion mode toggle
    const radioOptions = document.querySelectorAll('input[name="deleteMode"]');
    radioOptions.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isHard = e.target.value === 'hard';
            document.getElementById('softDeleteOption').classList.toggle('selected', !isHard);
            document.getElementById('hardDeleteOption').classList.toggle('selected', isHard);
            elements.hardDeleteConfirmGroup.style.display = isHard ? 'block' : 'none';
            elements.confirmDeleteText.textContent = isHard ? 'Purge Permanently' : 'Move to Recycle Bin';
        });
    });

    // Trash Drawer Listeners
    document.getElementById('toggleTrashBtn').addEventListener('click', openTrashDrawer);
    document.getElementById('closeTrashDrawerBtn').addEventListener('click', closeTrashDrawer);
    document.getElementById('closeTrashBtn').addEventListener('click', closeTrashDrawer);
    document.getElementById('emptyTrashBtn').addEventListener('click', emptyTrashPermanently);

    // Preset Cover Image button
    document.getElementById('presetCoverBtn').addEventListener('click', cyclePresetCovers);

    // Clear Audit Log
    document.getElementById('clearLogBtn').addEventListener('click', () => {
        appState.auditLogs = [];
        saveStateToStorage();
        renderAuditLog();
        showToast('Audit trail cleared.', 'info');
    });

    // Theme Toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
}

// Toggle View (Grid vs Table)
function setView(view) {
    appState.currentView = view;
    elements.gridViewBtn.classList.toggle('active', view === 'grid');
    elements.tableViewBtn.classList.toggle('active', view === 'table');
    
    elements.booksGrid.hidden = view !== 'grid';
    elements.booksTableContainer.hidden = view !== 'table';
}

// Reset All Search & Filter Options
function resetAllFilters() {
    appState.searchQuery = '';
    appState.categoryFilter = 'ALL';
    appState.languageFilter = 'ALL';
    appState.statusFilter = 'ALL';
    appState.sortBy = 'title-asc';

    elements.searchInput.value = '';
    elements.clearSearchBtn.hidden = true;
    elements.categoryFilter.value = 'ALL';
    elements.languageFilter.value = 'ALL';
    elements.statusFilter.value = 'ALL';
    elements.sortBy.value = 'title-asc';

    renderCatalog();
}

// Filter and Sort Books Data
function getFilteredBooks() {
    let result = appState.books.filter(book => {
        // Search query check
        if (appState.searchQuery) {
            const q = appState.searchQuery;
            const matchTitle = book.title.toLowerCase().includes(q);
            const matchAuthor = book.author.toLowerCase().includes(q);
            const matchIsbn = book.isbn.toLowerCase().includes(q);
            const matchCat = book.category.toLowerCase().includes(q);
            const matchTags = book.tags ? book.tags.some(t => t.toLowerCase().includes(q)) : false;
            if (!matchTitle && !matchAuthor && !matchIsbn && !matchCat && !matchTags) return false;
        }

        // Category Filter
        if (appState.categoryFilter !== 'ALL' && book.category !== appState.categoryFilter) return false;

        // Language Filter
        if (appState.languageFilter !== 'ALL' && book.language !== appState.languageFilter) return false;

        // Status Filter
        if (appState.statusFilter !== 'ALL') {
            if (appState.statusFilter === 'Low Stock' && book.availableCopies > 3) return false;
            if (appState.statusFilter === 'Out of Stock' && book.availableCopies > 0) return false;
            if (appState.statusFilter === 'Available' && book.availableCopies === 0) return false;
        }

        return true;
    });

    // Sorting
    result.sort((a, b) => {
        switch (appState.sortBy) {
            case 'title-asc':
                return a.title.localeCompare(b.title);
            case 'title-desc':
                return b.title.localeCompare(a.title);
            case 'updated-desc':
                return new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0);
            case 'copies-desc':
                return b.availableCopies - a.availableCopies;
            default:
                return 0;
        }
    });

    return result;
}

// Main Render Function for Catalog
function renderCatalog() {
    const books = getFilteredBooks();

    elements.visibleCount.textContent = books.length;
    elements.totalCount.textContent = appState.books.length;
    elements.trashCount.textContent = appState.trash.length;

    // Show / Hide Empty State
    if (books.length === 0) {
        elements.booksGrid.innerHTML = '';
        elements.booksTableBody.innerHTML = '';
        elements.emptyState.hidden = false;
    } else {
        elements.emptyState.hidden = true;
        renderGridView(books);
        renderTableView(books);
    }

    renderActiveFilterChips();
}

// Render Books Grid View
function renderGridView(books) {
    elements.booksGrid.innerHTML = books.map(book => {
        const stockPercent = Math.min(100, Math.round((book.availableCopies / (book.totalCopies || 1)) * 100));
        let stockClass = 'stock-high';
        let statusBadgeClass = 'status-available';
        
        if (book.availableCopies === 0) {
            stockClass = 'stock-out';
            statusBadgeClass = 'status-out';
        } else if (book.availableCopies <= 3) {
            stockClass = 'stock-low';
            statusBadgeClass = 'status-low';
        }

        return `
            <div class="book-card" data-id="${book.id}">
                <div class="card-cover-wrap">
                    <img src="${book.coverUrl}" alt="${escapeHtml(book.title)}" onerror="this.src='https://via.placeholder.com/200x280/1a365d/ffffff?text=Book+Cover'">
                    <span class="badge format-badge">${escapeHtml(book.format || 'Book')}</span>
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
                            <span class="stock-label">Catalog Stock</span>
                            <span class="stock-count">${book.availableCopies} of ${book.totalCopies} Available</span>
                        </div>
                        <div class="progress-track">
                            <div class="progress-fill ${stockClass}" style="width: ${stockPercent}%;"></div>
                        </div>
                    </div>
                </div>

                <div class="card-actions">
                    <button class="btn btn-sm btn-outline edit-btn" onclick="openEditModal('${book.id}')" title="Edit book details">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        <span>Edit</span>
                    </button>

                    <button class="btn btn-sm btn-danger-soft delete-btn" onclick="openDeleteModal('${book.id}')" title="Delete book resource">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        <span>Delete</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Render Books Table View
function renderTableView(books) {
    elements.booksTableBody.innerHTML = books.map(book => {
        let statusBadge = `<span class="status-badge status-available">Available (${book.availableCopies})</span>`;
        if (book.availableCopies === 0) {
            statusBadge = `<span class="status-badge status-out">Out of Stock</span>`;
        } else if (book.availableCopies <= 3) {
            statusBadge = `<span class="status-badge status-low">Low (${book.availableCopies})</span>`;
        }

        return `
            <tr>
                <td>
                    <div class="table-book-info">
                        <img class="table-thumb" src="${book.coverUrl}" alt="Cover" onerror="this.src='https://via.placeholder.com/40x52/1a365d/ffffff?text=Book'">
                        <div>
                            <div class="table-title">${escapeHtml(book.title)}</div>
                            <div class="table-author">by ${escapeHtml(book.author)}</div>
                        </div>
                    </div>
                </td>
                <td style="font-family: monospace; font-size: 0.85rem;">${escapeHtml(book.isbn)}</td>
                <td>${escapeHtml(book.category)}</td>
                <td><span class="badge lang-badge" style="position:static;">${escapeHtml(book.language)}</span></td>
                <td><span class="meta-tag">${escapeHtml(book.grade)}</span></td>
                <td>${statusBadge}</td>
                <td>${escapeHtml(book.format || 'Physical Book')}</td>
                <td class="text-right">
                    <div style="display:inline-flex; gap: 6px;">
                        <button class="btn btn-sm btn-outline" onclick="openEditModal('${book.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger-soft" onclick="openDeleteModal('${book.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Render Active Filters Pills
function renderActiveFilterChips() {
    const chips = [];

    if (appState.searchQuery) {
        chips.push({ label: `Search: "${appState.searchQuery}"`, key: 'search' });
    }
    if (appState.categoryFilter !== 'ALL') {
        chips.push({ label: `Category: ${appState.categoryFilter}`, key: 'category' });
    }
    if (appState.languageFilter !== 'ALL') {
        chips.push({ label: `Language: ${appState.languageFilter}`, key: 'language' });
    }
    if (appState.statusFilter !== 'ALL') {
        chips.push({ label: `Status: ${appState.statusFilter}`, key: 'status' });
    }

    elements.activeFiltersContainer.innerHTML = chips.map(chip => `
        <span class="filter-chip">
            ${escapeHtml(chip.label)}
            <button onclick="removeFilter('${chip.key}')">&times;</button>
        </span>
    `).join('');
}

function removeFilter(key) {
    if (key === 'search') {
        appState.searchQuery = '';
        elements.searchInput.value = '';
        elements.clearSearchBtn.hidden = true;
    } else if (key === 'category') {
        appState.categoryFilter = 'ALL';
        elements.categoryFilter.value = 'ALL';
    } else if (key === 'language') {
        appState.languageFilter = 'ALL';
        elements.languageFilter.value = 'ALL';
    } else if (key === 'status') {
        appState.statusFilter = 'ALL';
        elements.statusFilter.value = 'ALL';
    }
    renderCatalog();
}

// Update Top Metric Cards
function updateHeaderStats() {
    const total = appState.books.length;
    const available = appState.books.reduce((acc, b) => acc + (b.availableCopies > 0 ? b.availableCopies : 0), 0);
    const borrowed = appState.books.reduce((acc, b) => acc + (b.totalCopies - b.availableCopies), 0);
    const editCount = appState.auditLogs.filter(l => l.action === 'edit').length;

    elements.statTotal.textContent = total;
    elements.statAvailable.textContent = available;
    elements.statBorrowed.textContent = borrowed;
    elements.statEdits.textContent = editCount;
}

// Setup Live Preview in Edit Form
function setupLivePreview() {
    const inputs = [
        elements.editTitle,
        elements.editAuthor,
        elements.editIsbn,
        elements.editCategory,
        elements.editLanguage,
        elements.editGrade,
        elements.editFormat,
        elements.editTotalCopies,
        elements.editAvailableCopies,
        elements.editCoverUrl,
        elements.editDescription,
        elements.editTags
    ];

    inputs.forEach(input => {
        if (input) {
            input.addEventListener('input', updateLivePreviewFromForm);
            input.addEventListener('change', updateLivePreviewFromForm);
        }
    });
}

function updateLivePreviewFromForm() {
    const title = elements.editTitle ? elements.editTitle.value.trim() || 'Resource Title Preview' : 'Resource Title Preview';
    const author = elements.editAuthor ? elements.editAuthor.value.trim() || 'Author Name' : 'Author Name';
    const category = elements.editCategory ? elements.editCategory.value || 'General' : 'General';
    const language = elements.editLanguage ? elements.editLanguage.value || 'Hindi' : 'Hindi';
    const grade = elements.editGrade ? elements.editGrade.value || 'Primary (Class 1-5)' : 'Primary (Class 1-5)';
    const format = elements.editFormat ? elements.editFormat.value || 'Physical Book' : 'Physical Book';
    const total = elements.editTotalCopies ? (parseInt(elements.editTotalCopies.value, 10) || 5) : 5;
    const available = elements.editAvailableCopies ? (parseInt(elements.editAvailableCopies.value, 10) ?? total) : 5;
    const cover = elements.editCoverUrl ? (elements.editCoverUrl.value.trim() || 'assets/images/science.jpg') : 'assets/images/science.jpg';
    const desc = elements.editDescription ? (elements.editDescription.value.trim() || 'Synopsis & learning objectives preview will appear here...') : 'Synopsis preview...';

    if (elements.previewTitle) elements.previewTitle.textContent = title;
    if (elements.previewAuthor) elements.previewAuthor.textContent = `by ${author}`;
    if (elements.previewCategory) elements.previewCategory.textContent = category;
    if (elements.previewLangBadge) elements.previewLangBadge.textContent = language;
    if (elements.previewGrade) elements.previewGrade.textContent = grade;
    if (elements.previewFormatBadge) elements.previewFormatBadge.textContent = format;
    if (elements.previewImage) elements.previewImage.src = cover;
    
    const previewDescEl = document.getElementById('previewDesc');
    if (previewDescEl) previewDescEl.textContent = desc;

    const stockPercent = Math.min(100, Math.round((available / Math.max(1, total)) * 100));
    if (elements.previewStockText) elements.previewStockText.textContent = `${available} of ${total} Available`;
    if (elements.previewStockBar) {
        elements.previewStockBar.style.width = `${stockPercent}%`;
        if (available === 0) {
            elements.previewStockBar.className = 'progress-fill stock-out';
        } else if (available <= 3) {
            elements.previewStockBar.className = 'progress-fill stock-low';
        } else {
            elements.previewStockBar.className = 'progress-fill stock-high';
        }
    }
}

// Cycle sample cover images for convenience
const PRESET_COVERS = [
    'assets/images/science.jpg',
    'assets/images/panchatantra.jpg',
    'assets/images/math.jpg'
];
let coverIndex = 0;
function cyclePresetCovers() {
    coverIndex = (coverIndex + 1) % PRESET_COVERS.length;
    elements.editCoverUrl.value = PRESET_COVERS[coverIndex];
    updateLivePreviewFromForm();
}

/* ==========================================================================
   STORY 1 CORE FEATURE: EDIT RESOURCE DETAILS
   ========================================================================== */
function openEditModal(bookId) {
    const book = appState.books.find(b => b.id === bookId);
    if (!book) return;

    appState.editingBookId = bookId;
    elements.modalBadge.textContent = "EDIT RESOURCE";
    elements.modalTitle.textContent = "Edit Book Details";
    elements.modalSubtitle.textContent = `Resource Reference: ${book.isbn}`;

    // Populate Form Fields
    elements.editBookId.value = book.id;
    elements.editTitle.value = book.title;
    elements.editAuthor.value = book.author;
    elements.editIsbn.value = book.isbn;
    elements.editCategory.value = book.category;
    elements.editLanguage.value = book.language;
    elements.editGrade.value = book.grade;
    elements.editFormat.value = book.format || 'Physical Book';
    elements.editTotalCopies.value = book.totalCopies;
    elements.editAvailableCopies.value = book.availableCopies;
    elements.editCoverUrl.value = book.coverUrl;
    elements.editDescription.value = book.description || '';
    elements.editTags.value = book.tags ? book.tags.join(', ') : '';
    elements.editStatus.value = book.status || 'Available';

    updateLivePreviewFromForm();
    elements.editModalBackdrop.classList.add('active');
}

function openAddModal() {
    appState.editingBookId = null;
    elements.modalBadge.textContent = "NEW ENTRY";
    elements.modalTitle.textContent = "Add New Library Resource";
    elements.modalSubtitle.textContent = "Register a new physical or digital learning resource";

    // Reset Form
    elements.editBookForm.reset();
    elements.editBookId.value = '';
    elements.editCoverUrl.value = 'assets/images/science.jpg';
    elements.editTotalCopies.value = 5;
    elements.editAvailableCopies.value = 5;

    updateLivePreviewFromForm();
    elements.editModalBackdrop.classList.add('active');
}

function closeEditModal() {
    elements.editModalBackdrop.classList.remove('active');
    appState.editingBookId = null;
}

// Handle Form Submission (Edit / Add)
async function handleFormSubmit(event) {
    event.preventDefault();

    const bookId = elements.editBookId.value;
    const title = elements.editTitle.value.trim();
    const author = elements.editAuthor.value.trim();
    const isbn = elements.editIsbn.value.trim() || `978-81-${Math.floor(100000 + Math.random() * 900000)}`;
    const category = elements.editCategory.value;
    const language = elements.editLanguage.value;
    const grade = elements.editGrade.value;
    const format = elements.editFormat.value;
    const totalCopies = parseInt(elements.editTotalCopies.value, 10) || 5;
    const availableCopies = parseInt(elements.editAvailableCopies.value, 10);
    const coverUrl = elements.editCoverUrl.value.trim() || 'assets/images/science.jpg';
    const description = elements.editDescription.value.trim();
    const tags = elements.editTags.value.split(',').map(t => t.trim()).filter(Boolean);
    const status = elements.editStatus.value || 'Available';

    // Real-time Validation Check
    if (availableCopies > totalCopies) {
        showToast('Available copies cannot exceed total stock count!', 'danger');
        elements.editAvailableCopies.focus();
        return;
    }

    let savedBookObj = null;

    if (bookId) {
        // Update Existing Book
        const index = appState.books.findIndex(b => b.id === bookId);
        if (index !== -1) {
            const oldBook = appState.books[index];
            const updatedBook = {
                ...oldBook,
                title, author, isbn, category, language, grade, level: grade, format,
                totalCopies, availableCopies, coverUrl, coverImage: coverUrl,
                description, shortDesc: description, tags, status,
                lastUpdated: new Date().toISOString()
            };

            appState.books[index] = updatedBook;
            savedBookObj = updatedBook;
            logActivity('edit', `Anita Sharma edited book metadata: "${title}" (Copies: ${availableCopies}/${totalCopies})`);
            showToast(`Resource "${title}" updated successfully!`, 'success');
        }
    } else {
        // Add New Book
        const newBookId = `book-${Date.now().toString().slice(-6)}`;
        const newBook = {
            id: newBookId,
            title, author, isbn, category, language, grade, level: grade, format,
            totalCopies, availableCopies: isNaN(availableCopies) ? totalCopies : availableCopies,
            coverUrl, coverImage: coverUrl,
            description, shortDesc: description, tags, status,
            pubYear: new Date().getFullYear(), pageCount: 120, popularity: 4.8,
            lastUpdated: new Date().toISOString(),
            isDeleted: false
        };

        appState.books.unshift(newBook);
        savedBookObj = newBook;
        logActivity('add', `Added new resource to library catalog: "${title}"`);
        showToast(`New resource "${title}" added to catalog!`, 'success');
    }

    // Persist locally first
    saveStateToStorage();
    renderCatalog();
    updateHeaderStats();
    closeEditModal();

    // Async push to backend Express/MongoDB server
    if (savedBookObj) {
        try {
            await fetch('/api/v1/books/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(savedBookObj)
            });
        } catch (err) {
            console.warn('[Backend Sync Warning]', err.message);
        }
    }
}

/* ==========================================================================
   STORY 1 CORE FEATURE: SAFE DELETE BOOK RESOURCE
   ========================================================================== */
function openDeleteModal(bookId) {
    const book = appState.books.find(b => b.id === bookId);
    if (!book) return;

    appState.deletingBookId = bookId;
    elements.deleteBookTitle.textContent = book.title;
    elements.deleteBookAuthor.textContent = `by ${book.author}`;
    elements.deleteBookIsbn.textContent = `ISBN: ${book.isbn}`;
    elements.deleteBookCover.src = book.coverUrl;

    // Reset radio & inputs
    document.querySelector('input[name="deleteMode"][value="soft"]').checked = true;
    document.getElementById('softDeleteOption').classList.add('selected');
    document.getElementById('hardDeleteOption').classList.remove('selected');
    elements.hardDeleteConfirmGroup.style.display = 'none';
    elements.deleteConfirmInput.value = '';
    elements.confirmDeleteText.textContent = 'Move to Recycle Bin';

    elements.deleteModalBackdrop.classList.add('active');
}

function closeDeleteModal() {
    elements.deleteModalBackdrop.classList.remove('active');
    appState.deletingBookId = null;
}

function executeDelete() {
    const bookId = appState.deletingBookId;
    if (!bookId) return;

    const index = appState.books.findIndex(b => b.id === bookId);
    if (index === -1) return;

    const book = appState.books[index];
    const deleteMode = document.querySelector('input[name="deleteMode"]:checked').value;
    const reason = document.getElementById('deleteReason').value;

    if (deleteMode === 'hard') {
        const confirmText = elements.deleteConfirmInput.value.trim();
        if (confirmText !== 'DELETE') {
            showToast('Please type "DELETE" to confirm permanent purge!', 'danger');
            elements.deleteConfirmInput.focus();
            return;
        }

        // Permanent Purge
        appState.books.splice(index, 1);
        logActivity('delete', `Permanently purged book: "${book.title}" [Reason: ${reason}]`);
        showToast(`Resource "${book.title}" permanently erased from library database.`, 'danger');
    } else {
        // Soft Delete (Move to Recycle Bin with Undo option)
        const deletedBook = { ...book, deletedAt: new Date().toISOString(), deleteReason: reason };
        appState.books.splice(index, 1);
        appState.trash.unshift(deletedBook);

        logActivity('delete', `Moved "${book.title}" to Recycle Bin [Reason: ${reason}]`);

        showToastWithUndo(`"${book.title}" moved to Recycle Bin.`, () => {
            restoreBookFromTrash(book.id);
        });
    }

    saveStateToStorage();
    renderCatalog();
    updateHeaderStats();
    closeDeleteModal();
}

// Restore Soft-Deleted Book
function restoreBookFromTrash(bookId) {
    const trashIndex = appState.trash.findIndex(b => b.id === bookId);
    if (trashIndex === -1) return;

    const book = appState.trash.splice(trashIndex, 1)[0];
    delete book.deletedAt;
    delete book.deleteReason;

    appState.books.unshift(book);
    logActivity('restore', `Restored resource "${book.title}" back to catalog`);
    saveStateToStorage();
    renderCatalog();
    updateHeaderStats();
    renderTrashItems();
    showToast(`"${book.title}" successfully restored to active catalog!`, 'success');
}

/* ==========================================================================
   RECYCLE BIN / TRASH DRAWER MANAGEMENT
   ========================================================================== */
function openTrashDrawer() {
    renderTrashItems();
    elements.trashDrawerBackdrop.classList.add('active');
}

function closeTrashDrawer() {
    elements.trashDrawerBackdrop.classList.remove('active');
}

function renderTrashItems() {
    if (appState.trash.length === 0) {
        elements.trashItemsList.innerHTML = `
            <div class="empty-state" style="border:none; padding: 40px 10px;">
                <div class="empty-icon">♻️</div>
                <h3>Recycle Bin is Empty</h3>
                <p>Deleted books will stay here for 30 days before automatic purge.</p>
            </div>
        `;
        return;
    }

    elements.trashItemsList.innerHTML = appState.trash.map(item => `
        <div class="trash-item-card">
            <div class="trash-item-info">
                <h4>${escapeHtml(item.title)}</h4>
                <p>ISBN: ${escapeHtml(item.isbn)} | Reason: ${escapeHtml(item.deleteReason || 'General')}</p>
            </div>
            <button class="btn btn-sm btn-outline" onclick="restoreBookFromTrash('${item.id}')">
                ♻️ Restore
            </button>
        </div>
    `).join('');
}

function emptyTrashPermanently() {
    if (appState.trash.length === 0) return;

    if (confirm("Are you sure you want to permanently erase ALL items in the Recycle Bin? This action cannot be undone.")) {
        const count = appState.trash.length;
        appState.trash = [];
        logActivity('delete', `Emptied Recycle Bin (${count} items permanently erased)`);
        saveStateToStorage();
        renderCatalog();
        updateHeaderStats();
        renderTrashItems();
        showToast(`Recycle Bin emptied (${count} items erased).`, 'info');
    }
}

/* ==========================================================================
   AUDIT LOG & NOTIFICATIONS ENGINE
   ========================================================================== */
function logActivity(action, text) {
    const newLog = {
        id: Date.now(),
        action,
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    appState.auditLogs.unshift(newLog);
    if (appState.auditLogs.length > 20) appState.auditLogs.pop();
    renderAuditLog();
}

function renderAuditLog() {
    if (!elements.logTimeline) return;
    
    if (appState.auditLogs.length === 0) {
        elements.logTimeline.innerHTML = `<div style="color:var(--text-muted); font-size:0.85rem; padding: 8px;">No audit records found.</div>`;
        return;
    }

    elements.logTimeline.innerHTML = appState.auditLogs.map(log => `
        <div class="log-item">
            <span class="log-badge log-${log.action}">${log.action}</span>
            <span class="log-text">${escapeHtml(log.text)}</span>
            <span class="log-time">${log.time}</span>
        </div>
    `).join('');
}

// Toast Notifications System
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    if (type === 'danger') icon = '⚠️';

    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-content">
            <div class="toast-title">${type.toUpperCase()}</div>
            <div class="toast-message">${escapeHtml(message)}</div>
        </div>
    `;

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 4500);
}

function showToastWithUndo(message, undoCallback) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-danger';

    toast.innerHTML = `
        <div class="toast-icon">🗑️</div>
        <div class="toast-content">
            <div class="toast-title">RESOURCE DELETED</div>
            <div class="toast-message">${escapeHtml(message)}</div>
            <button class="toast-undo-btn">↩️ UNDO DELETION</button>
        </div>
    `;

    const undoBtn = toast.querySelector('.toast-undo-btn');
    undoBtn.addEventListener('click', () => {
        undoCallback();
        toast.remove();
    });

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => toast.remove(), 300);
        }
    }, 6500);
}

// Dark/Light Theme Switch
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('rural_lib_theme', newTheme);
    showToast(`Switched to ${newTheme} theme mode`, 'info');
}

// Helper: Escape HTML string to prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, match => {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return map[match];
    });
}
