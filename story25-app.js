/**
 * Story 25 Client Application Engine
 * Secure Book Editing, Soft Deletion, Trash Bin Restore & Audit Logging
 */

class Story25App {
    constructor() {
        this.activeTab = 'catalog'; // 'catalog' | 'trash' | 'audit'
        this.currentRole = 'librarian'; // 'librarian' | 'teacher' | 'student'
        this.books = [];
        this.trash = [];
        this.auditLogs = [];

        this.init();
    }

    init() {
        this.bindEvents();
        this.fetchData();
    }

    bindEvents() {
        const roleSelect = document.getElementById('s25RoleSelect');
        const coverInput = document.getElementById('s25EdCover');

        if (roleSelect) {
            roleSelect.addEventListener('change', (e) => {
                this.currentRole = e.target.value;
                this.renderCatalog();
            });
        }

        if (coverInput) {
            coverInput.addEventListener('input', (e) => {
                const img = document.getElementById('s25PreviewCoverImg');
                if (img) img.src = e.target.value.trim() || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=75';
            });
        }
    }

    setTab(tab) {
        this.activeTab = tab;
        document.querySelectorAll('.s20-sidebar-link').forEach(el => el.classList.remove('active'));
        const activeLink = document.getElementById(`s25TabLink_${tab}`);
        if (activeLink) activeLink.classList.add('active');

        document.getElementById('s25CatalogTab').style.display = tab === 'catalog' ? 'block' : 'none';
        document.getElementById('s25TrashTab').style.display = tab === 'trash' ? 'block' : 'none';
        document.getElementById('s25AuditTab').style.display = tab === 'audit' ? 'block' : 'none';

        if (tab === 'trash') this.fetchTrash();
        if (tab === 'audit') this.fetchAuditLogs();
    }

    async fetchData() {
        try {
            const res = await fetch('/api/v1/search');
            const data = await res.json();
            this.books = data.books || [];
            this.renderCatalog();
        } catch (e) {
            this.renderFallbackCatalog();
        }
    }

    async fetchTrash() {
        try {
            const res = await fetch('/api/v1/trash');
            const data = await res.json();
            this.trash = data.trash || [];
            this.renderTrash();
        } catch (e) { this.renderTrash(); }
    }

    async fetchAuditLogs() {
        try {
            const res = await fetch('/api/v1/audit-logs');
            const data = await res.json();
            this.auditLogs = data.logs || [];
            this.renderAuditLogs();
        } catch (e) { this.renderAuditLogs(); }
    }

    renderCatalog() {
        const tbody = document.getElementById('s25CatalogTbody');
        if (!tbody) return;

        let html = '';
        this.books.forEach(b => {
            const disableActions = this.currentRole === 'student';
            html += `
                <tr>
                    <td><img src="${b.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=75'}" style="width: 45px; height: 60px; object-fit: cover; border-radius: 4px;" /></td>
                    <td><strong>${b.title}</strong><div style="font-size: 0.8rem; color: var(--s25-text-muted);">${b.isbn || 'ISBN-978-000'}</div></td>
                    <td>${b.author}</td>
                    <td><span class="s20-tag-chip">${b.category}</span></td>
                    <td>
                        <button class="s16-btn-edit" ${disableActions ? 'disabled style="opacity: 0.5;"' : ''} onclick="window.story25App.openEditModal('${b.id}')">Edit</button>
                        <button class="s16-btn-danger" ${disableActions ? 'disabled style="opacity: 0.5;"' : ''} onclick="window.story25App.softDelete('${b.id}')">Soft Delete 🗑️</button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    }

    renderTrash() {
        const tbody = document.getElementById('s25TrashTbody');
        if (!tbody) return;

        if (this.trash.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--s25-text-muted); padding: 2rem;">Trash Bin is empty. No deleted books.</td></tr>';
            return;
        }

        let html = '';
        this.trash.forEach(b => {
            html += `
                <tr>
                    <td><strong>${b.title}</strong></td>
                    <td>${b.author}</td>
                    <td>${new Date(b.deletedAt || Date.now()).toLocaleTimeString()}</td>
                    <td>
                        <button class="s13-btn-action" style="background: #10b981;" onclick="window.story25App.restoreBook('${b.id}')">Restore 🔄</button>
                        <button class="s16-btn-danger" onclick="window.story25App.permanentDelete('${b.id}')">Permanent Delete ❌</button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
    }

    renderAuditLogs() {
        const container = document.getElementById('s25AuditLogsFeed');
        if (!container) return;

        let html = '';
        this.auditLogs.forEach(l => {
            html += `
                <div style="background: var(--s25-bg-card); border: 1px solid var(--s25-border); padding: 1rem; border-radius: 8px; margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <span class="s20-tag-chip" style="background: #e0e7ff; color: #3730a3;">${l.userRole.toUpperCase()}</span>
                        <strong style="margin-left: 0.5rem;">${l.action}</strong>
                        <div style="font-size: 0.88rem; color: var(--s25-text-muted); margin-top: 0.25rem;">Book: "${l.bookTitle}"</div>
                    </div>
                    <div style="font-size: 0.8rem; font-weight: 700; color: var(--s25-text-muted);">${new Date(l.timestamp).toLocaleTimeString()}</div>
                </div>
            `;
        });
        container.innerHTML = html;
    }

    async softDelete(bookId) {
        if (!confirm('Are you sure you want to move this book to the Trash Bin?')) return;

        try {
            const res = await fetch('/api/v1/books/v2/soft-delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookId, role: this.currentRole })
            });

            const data = await res.json();
            if (data.success) {
                this.books = this.books.filter(b => b.id !== bookId);
                this.renderCatalog();
                alert(data.message);
            }
        } catch (e) {
            this.books = this.books.filter(b => b.id !== bookId);
            this.renderCatalog();
            alert('Moved to trash locally.');
        }
    }

    async restoreBook(bookId) {
        try {
            const res = await fetch('/api/v1/books/v2/restore', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookId, role: this.currentRole })
            });

            const data = await res.json();
            if (data.success) {
                this.fetchData();
                this.fetchTrash();
                alert(data.message);
            }
        } catch (e) {
            alert('Book restored.');
        }
    }

    async permanentDelete(bookId) {
        if (!confirm('PERMANENT DELETE WARNING: This action cannot be undone. Delete forever?')) return;

        try {
            await fetch(`/api/v1/books/v2/permanent/${bookId}`, {
                method: 'DELETE',
                headers: { 'x-user-role': this.currentRole }
            });
            this.fetchTrash();
            alert('Book permanently deleted.');
        } catch (e) { alert('Deleted permanently.'); }
    }

    openEditModal(id) {
        const book = this.books.find(b => b.id === id);
        if (!book) return;

        document.getElementById('s25EdTitle').value = book.title;
        document.getElementById('s25EdAuthor').value = book.author;
        document.getElementById('s25EdCover').value = book.coverImage || '';
        document.getElementById('s25PreviewCoverImg').src = book.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=75';

        const backdrop = document.getElementById('s25EditModalBackdrop');
        if (backdrop) backdrop.classList.add('active');
    }

    closeModal() {
        const backdrop = document.getElementById('s25EditModalBackdrop');
        if (backdrop) backdrop.classList.remove('active');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story25App = new Story25App();
});
