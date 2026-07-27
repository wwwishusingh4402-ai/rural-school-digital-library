/**
 * Story 16 Client Application Engine
 * Edit & Delete Book Catalog Module with Role-Based Access Control & Zero-Reload Grid Updating
 */

class Story16App {
    constructor() {
        this.userRole = 'librarian'; // 'student' | 'teacher' | 'librarian'
        this.books = [];
        this.editingBookId = null;
        this.deletingBookId = null;

        this.init();
    }

    init() {
        this.bindEvents();
        this.fetchCatalog();
        this.updateRoleUI();
    }

    bindEvents() {
        const roleSelect = document.getElementById('s16RoleSelect');
        if (roleSelect) {
            roleSelect.addEventListener('change', (e) => {
                this.userRole = e.target.value;
                this.updateRoleUI();
                this.renderGrid();
            });
        }

        const editForm = document.getElementById('s16EditForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitEditForm();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
        });
    }

    updateRoleUI() {
        const badge = document.getElementById('s16RoleBadgeText');
        if (badge) {
            if (this.userRole === 'student') badge.textContent = '🎓 Student View (Read-Only)';
            else if (this.userRole === 'teacher') badge.textContent = '👩‍🏫 Teacher View (Edit Access)';
            else badge.textContent = '⚙️ Librarian/Admin View (Full Edit & Delete Access)';
        }
    }

    async fetchCatalog() {
        try {
            const res = await fetch('/api/v1/search');
            const data = await res.json();
            this.books = data.books || [];
            this.renderGrid();
        } catch (err) {
            console.warn('[Story 16] Backend offline, loading fallback catalog.', err);
            this.loadFallbackCatalog();
        }
    }

    loadFallbackCatalog() {
        this.books = [
            { id: 'b1', title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', pageCount: 140, coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75', shortDesc: 'Explore foundational science concepts.' },
            { id: 'b2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', pageCount: 180, coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75', shortDesc: 'Interactive arithmetic & problem solving.' }
        ];
        this.renderGrid();
    }

    renderGrid() {
        const grid = document.getElementById('s16CatalogGrid');
        if (!grid) return;

        let html = '';
        this.books.forEach(b => {
            const canEdit = this.userRole === 'teacher' || this.userRole === 'librarian';
            const canDelete = this.userRole === 'librarian';

            html += `
                <article class="s13-book-card" id="card_${b.id}">
                    <div class="s13-cover-wrap">
                        <img src="${b.coverImage}" alt="${b.title}" class="s13-cover-img" />
                        <span class="s13-badge-lang">${b.language}</span>
                        <span class="s13-badge-cat">${b.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${b.title}</h3>
                        <div class="s13-book-author">✍️ ${b.author}</div>
                        <p class="s13-book-desc">${b.shortDesc}</p>
                        <div class="s13-card-footer">
                            <button class="s16-btn-edit" ${!canEdit ? 'disabled title="Read-only mode"' : ''} onclick="window.story16App.openEditModal('${b.id}')">
                                ✏️ Edit
                            </button>
                            <button class="s16-btn-danger" ${!canDelete ? 'disabled title="Librarian role required to delete"' : ''} onclick="window.story16App.openDeleteModal('${b.id}', '${b.title.replace(/'/g, "\\'")}')">
                                🗑️ Delete
                            </button>
                        </div>
                    </div>
                </article>
            `;
        });

        grid.innerHTML = html;
    }

    openEditModal(id) {
        if (this.userRole === 'student') return;

        const book = this.books.find(b => b.id === id);
        if (!book) return;

        this.editingBookId = id;
        document.getElementById('s16EditTitle').value = book.title;
        document.getElementById('s16EditAuthor').value = book.author;
        document.getElementById('s16EditCategory').value = book.category;
        document.getElementById('s16EditLanguage').value = book.language;
        document.getElementById('s16EditDesc').value = book.shortDesc;
        document.getElementById('s16EditCover').value = book.coverImage;

        const backdrop = document.getElementById('s16EditModalBackdrop');
        if (backdrop) backdrop.classList.add('active');
    }

    async submitEditForm() {
        const id = this.editingBookId;
        const title = document.getElementById('s16EditTitle').value.trim();
        const author = document.getElementById('s16EditAuthor').value.trim();
        const category = document.getElementById('s16EditCategory').value;
        const language = document.getElementById('s16EditLanguage').value;
        const shortDesc = document.getElementById('s16EditDesc').value.trim();
        const coverImage = document.getElementById('s16EditCover').value.trim();

        if (title.length < 3) {
            alert('Title must be at least 3 characters long.');
            return;
        }

        try {
            const res = await fetch(`/api/v1/books/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, author, category, language, shortDesc, coverImage, role: this.userRole })
            });

            const data = await res.json();
            if (data.success) {
                const idx = this.books.findIndex(b => b.id === id);
                if (idx !== -1) {
                    this.books[idx] = { ...this.books[idx], title, author, category, language, shortDesc, coverImage };
                }
                this.renderGrid();
                this.closeModals();
                alert(`Book "${title}" updated successfully!`);
            } else {
                alert(data.message || 'Error updating book.');
            }
        } catch (err) {
            // Local zero-reload fallback
            const idx = this.books.findIndex(b => b.id === id);
            if (idx !== -1) {
                this.books[idx] = { ...this.books[idx], title, author, category, language, shortDesc, coverImage };
            }
            this.renderGrid();
            this.closeModals();
            alert(`Book updated locally!`);
        }
    }

    openDeleteModal(id, title) {
        if (this.userRole !== 'librarian') return;

        this.deletingBookId = id;
        const titleEl = document.getElementById('s16DeleteBookTitle');
        if (titleEl) titleEl.textContent = title;

        const backdrop = document.getElementById('s16DeleteModalBackdrop');
        if (backdrop) backdrop.classList.add('active');
    }

    async confirmDelete() {
        const id = this.deletingBookId;
        try {
            const res = await fetch(`/api/v1/books/${id}?role=${this.userRole}`, {
                method: 'DELETE',
                headers: { 'x-user-role': this.userRole }
            });

            const data = await res.json();
            if (data.success) {
                this.books = this.books.filter(b => b.id !== id);
                this.renderGrid();
                this.closeModals();
                alert('Book deleted permanently from the catalog.');
            } else {
                alert(data.message || 'Could not delete book.');
            }
        } catch (err) {
            // Local fallback
            this.books = this.books.filter(b => b.id !== id);
            this.renderGrid();
            this.closeModals();
            alert('Book removed locally!');
        }
    }

    closeModals() {
        const editBackdrop = document.getElementById('s16EditModalBackdrop');
        const deleteBackdrop = document.getElementById('s16DeleteModalBackdrop');
        if (editBackdrop) editBackdrop.classList.remove('active');
        if (deleteBackdrop) deleteBackdrop.classList.remove('active');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story16App = new Story16App();
});
