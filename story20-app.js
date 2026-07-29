/**
 * Story 20 Client Application Engine
 * Enterprise Book Organization Dashboard & Admin Management Controller
 */

class Story20App {
    constructor() {
        this.viewMode = 'table'; // 'table' | 'grid'
        this.books = [];
        this.tags = [];
        this.stats = { totalBooks: 12, categoriesCount: 9, languagesCount: 6, activeUsers: 1240, offlineDownloads: 3850 };
        this.searchQuery = '';
        this.selectedCategory = 'all';

        this.init();
    }

    init() {
        this.bindEvents();
        this.fetchDashboardData();
    }

    bindEvents() {
        const btnViewTable = document.getElementById('s20BtnViewTable');
        const btnViewGrid = document.getElementById('s20BtnViewGrid');
        const btnUploadModal = document.getElementById('s20BtnUploadModal');
        const btnTagModal = document.getElementById('s20BtnTagModal');
        const uploadForm = document.getElementById('s20UploadForm');
        const searchInput = document.getElementById('s20SearchInput');
        const categorySelect = document.getElementById('s20CategorySelect');

        if (btnViewTable) btnViewTable.addEventListener('click', () => this.setViewMode('table'));
        if (btnViewGrid) btnViewGrid.addEventListener('click', () => this.setViewMode('grid'));
        if (btnUploadModal) btnUploadModal.addEventListener('click', () => this.openUploadModal());
        if (btnTagModal) btnTagModal.addEventListener('click', () => this.openTagModal());

        if (uploadForm) {
            uploadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitUploadForm();
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.renderContent();
            });
        }

        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.selectedCategory = e.target.value;
                this.renderContent();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModals();
        });
    }

    setViewMode(mode) {
        this.viewMode = mode;
        const btnTable = document.getElementById('s20BtnViewTable');
        const btnGrid = document.getElementById('s20BtnViewGrid');

        if (btnTable) btnTable.classList.toggle('active', mode === 'table');
        if (btnGrid) btnGrid.classList.toggle('active', mode === 'grid');

        this.renderContent();
    }

    async fetchDashboardData() {
        try {
            const resStats = await fetch('/api/v1/dashboard/stats');
            const dataStats = await resStats.json();

            if (dataStats.stats) this.stats = dataStats.stats;
            if (dataStats.tags) this.tags = dataStats.tags;

            const resBooks = await fetch('/api/v1/search');
            const dataBooks = await resBooks.json();
            this.books = dataBooks.books || [];

            this.renderStats();
            this.renderContent();
        } catch (err) {
            console.warn('[Story 20] Backend offline, loading sample admin dataset.', err);
            this.loadFallbackData();
        }
    }

    loadFallbackData() {
        this.books = [
            { id: 'b1', isbn: '978-81-7000-001-1', title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', pageCount: 140, coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75', shortDesc: 'Foundational science concepts for rural schools.' },
            { id: 'b2', isbn: '978-81-7000-002-2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', pageCount: 180, coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75', shortDesc: 'Interactive arithmetic & problem solving.' }
        ];
        this.renderStats();
        this.renderContent();
    }

    renderStats() {
        const valBooks = document.getElementById('s20ValBooks');
        const valCat = document.getElementById('s20ValCategories');
        const valLang = document.getElementById('s20ValLanguages');
        const valUsers = document.getElementById('s20ValUsers');
        const valDl = document.getElementById('s20ValDownloads');

        if (valBooks) valBooks.textContent = this.books.length || this.stats.totalBooks;
        if (valCat) valCat.textContent = this.stats.categoriesCount || 9;
        if (valLang) valLang.textContent = this.stats.languagesCount || 6;
        if (valUsers) valUsers.textContent = (this.stats.activeUsers || 1240).toLocaleString();
        if (valDl) valDl.textContent = (this.stats.offlineDownloads || 3850).toLocaleString();
    }

    renderContent() {
        let filtered = [...this.books];

        if (this.selectedCategory !== 'all') {
            filtered = filtered.filter(b => b.category.toLowerCase() === this.selectedCategory.toLowerCase());
        }

        if (this.searchQuery.trim()) {
            const q = this.searchQuery.trim().toLowerCase();
            filtered = filtered.filter(b =>
                b.title.toLowerCase().includes(q) ||
                b.author.toLowerCase().includes(q) ||
                (b.isbn && b.isbn.toLowerCase().includes(q)) ||
                b.category.toLowerCase().includes(q)
            );
        }

        const tableContainer = document.getElementById('s20TableView');
        const gridContainer = document.getElementById('s20GridView');

        if (this.viewMode === 'table') {
            if (tableContainer) tableContainer.style.display = 'block';
            if (gridContainer) gridContainer.style.display = 'none';
            this.renderTable(filtered);
        } else {
            if (tableContainer) tableContainer.style.display = 'none';
            if (gridContainer) gridContainer.style.display = 'grid';
            this.renderGrid(filtered);
        }
    }

    renderTable(books) {
        const tbody = document.getElementById('s20TableBody');
        if (!tbody) return;

        if (books.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--s20-text-muted); padding: 2rem;">No matching catalog books found.</td></tr>';
            return;
        }

        let html = '';
        books.forEach(b => {
            html += `
                <tr>
                    <td><img src="${b.coverImage}" alt="${b.title}" style="width: 40px; height: 50px; object-fit: cover; border-radius: 4px;" /></td>
                    <td><strong>${b.title}</strong><div style="font-size: 0.8rem; color: var(--s20-text-muted);">${b.isbn || 'ISBN-000-00'}</div></td>
                    <td>${b.author}</td>
                    <td><span class="s20-tag-chip">${b.category}</span></td>
                    <td><span class="s13-badge-lang" style="position: static;">${b.language}</span></td>
                    <td>
                        <button class="s16-btn-edit" onclick="window.story16App?.openEditModal('${b.id}')">Edit</button>
                        <button class="s16-btn-danger" onclick="window.story16App?.openDeleteModal('${b.id}', '${b.title.replace(/'/g, "\\'")}')">Delete</button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    }

    renderGrid(books) {
        const grid = document.getElementById('s20GridView');
        if (!grid) return;

        let html = '';
        books.forEach(b => {
            html += `
                <article class="s13-book-card">
                    <div class="s13-cover-wrap">
                        <img src="${b.coverImage}" alt="${b.title}" class="s13-cover-img" />
                        <span class="s13-badge-lang">${b.language}</span>
                        <span class="s13-badge-cat">${b.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${b.title}</h3>
                        <div class="s13-book-author">✍️ ${b.author}</div>
                        <p class="s13-book-desc">${b.shortDesc}</p>
                    </div>
                </article>
            `;
        });
        grid.innerHTML = html;
    }

    openUploadModal() {
        const backdrop = document.getElementById('s20UploadModalBackdrop');
        if (backdrop) backdrop.classList.add('active');
    }

    openTagModal() {
        this.renderTags();
        const backdrop = document.getElementById('s20TagModalBackdrop');
        if (backdrop) backdrop.classList.add('active');
    }

    closeModals() {
        const uploadBackdrop = document.getElementById('s20UploadModalBackdrop');
        const tagBackdrop = document.getElementById('s20TagModalBackdrop');
        if (uploadBackdrop) uploadBackdrop.classList.remove('active');
        if (tagBackdrop) tagBackdrop.classList.remove('active');
    }

    async submitUploadForm() {
        const title = document.getElementById('s20UpTitle').value.trim();
        const author = document.getElementById('s20UpAuthor').value.trim();
        const isbn = document.getElementById('s20UpIsbn').value.trim();
        const category = document.getElementById('s20UpCategory').value;
        const language = document.getElementById('s20UpLanguage').value;
        const pageCount = document.getElementById('s20UpPageCount').value;
        const shortDesc = document.getElementById('s20UpDesc').value.trim();
        const coverImage = document.getElementById('s20UpCover').value.trim();

        try {
            const res = await fetch('/api/v1/books/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, author, isbn, category, language, pageCount, shortDesc, coverImage })
            });

            const data = await res.json();
            if (data.success) {
                this.books.unshift(data.book);
                this.renderStats();
                this.renderContent();
                this.closeModals();
                alert(`Book "${title}" uploaded and added to catalog!`);
            } else {
                alert(data.message || 'Error uploading book.');
            }
        } catch (err) {
            const newBook = { id: 'b_' + Date.now(), title, author, isbn, category, language, pageCount, shortDesc, coverImage };
            this.books.unshift(newBook);
            this.renderStats();
            this.renderContent();
            this.closeModals();
            alert(`Book uploaded locally!`);
        }
    }

    renderTags() {
        const list = document.getElementById('s20TagsList');
        if (!list) return;

        let html = '';
        this.tags.forEach(t => {
            html += `<span class="s20-tag-chip">${t} <span style="cursor: pointer; font-weight: 800;" onclick="window.story20App.deleteTag('${t}')">✕</span></span>`;
        });
        list.innerHTML = html;
    }

    async addTag() {
        const input = document.getElementById('s20NewTagInput');
        const tagName = input ? input.value.trim() : '';
        if (!tagName) return;

        try {
            const res = await fetch('/api/v1/categories/manage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'add', tagName })
            });
            const data = await res.json();
            if (data.tags) this.tags = data.tags;
        } catch (e) {
            if (!this.tags.includes(tagName)) this.tags.push(tagName);
        }

        if (input) input.value = '';
        this.renderTags();
    }

    async deleteTag(tagName) {
        try {
            const res = await fetch('/api/v1/categories/manage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', tagName })
            });
            const data = await res.json();
            if (data.tags) this.tags = data.tags;
        } catch (e) {
            this.tags = this.tags.filter(t => t !== tagName);
        }
        this.renderTags();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story20App = new Story20App();
});
