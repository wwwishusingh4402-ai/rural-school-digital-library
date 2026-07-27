/**
 * Story 18 Client Application Engine
 * Offline Cached Book List Display & Storage Management Engine
 */

const S18_OFFLINE_CACHE_INITIAL = [
    {
        id: 'b1',
        title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)',
        author: 'डाॅ. ए.पी.जे. अब्दुल कलाम',
        category: 'Science',
        language: 'hi',
        fileSizeMb: 4.2,
        downloadedAt: '2026-07-25',
        pageCount: 140,
        coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75',
        shortDesc: 'Explore foundational science, solar system concepts, and physics for rural school students in simple Hindi.'
    },
    {
        id: 'b2',
        title: 'Basic Mathematics & Logic',
        author: 'Srinivasa Ramanujan Inst.',
        category: 'Mathematics',
        language: 'en',
        fileSizeMb: 6.8,
        downloadedAt: '2026-07-26',
        pageCount: 180,
        coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75',
        shortDesc: 'Interactive arithmetic, fractions, geometry principles, and problem solving step-by-step.'
    },
    {
        id: 'b4',
        title: 'आनंदकथा: पंचतंत्र की कहानियां',
        author: 'विष्णु शर्मा',
        category: 'Literature',
        language: 'hi',
        fileSizeMb: 3.5,
        downloadedAt: '2026-07-27',
        pageCount: 95,
        coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=75',
        shortDesc: 'Timeless Panchatantra moral fables retold in simple language with colorful illustrations.'
    }
];

class Story18App {
    constructor() {
        this.offlineBooks = [];
        this.searchQuery = '';
        this.selectedCategory = 'all';
        this.sortBy = 'date';
        this.totalCapacityMb = 100; // Simulated offline storage quota

        this.init();
    }

    init() {
        this.loadOfflineStorage();
        this.bindEvents();
        this.renderCatalog();
    }

    bindEvents() {
        const searchInput = document.getElementById('s18SearchInput');
        const categorySelect = document.getElementById('s18CategorySelect');
        const sortSelect = document.getElementById('s18SortSelect');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.renderCatalog();
            });
        }

        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.selectedCategory = e.target.value;
                this.renderCatalog();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortBy = e.target.value;
                this.renderCatalog();
            });
        }
    }

    loadOfflineStorage() {
        const saved = localStorage.getItem('s18_offline_books');
        if (saved) {
            try {
                this.offlineBooks = JSON.parse(saved);
            } catch (e) {
                this.offlineBooks = S18_OFFLINE_CACHE_INITIAL;
            }
        } else {
            this.offlineBooks = S18_OFFLINE_CACHE_INITIAL;
            this.saveOfflineStorage();
        }
    }

    saveOfflineStorage() {
        localStorage.setItem('s18_offline_books', JSON.stringify(this.offlineBooks));
    }

    renderCatalog() {
        let filtered = [...this.offlineBooks];

        if (this.selectedCategory !== 'all') {
            filtered = filtered.filter(b => b.category.toLowerCase() === this.selectedCategory.toLowerCase());
        }

        if (this.searchQuery.trim()) {
            const q = this.searchQuery.trim().toLowerCase();
            filtered = filtered.filter(b =>
                b.title.toLowerCase().includes(q) ||
                b.author.toLowerCase().includes(q) ||
                b.shortDesc.toLowerCase().includes(q)
            );
        }

        if (this.sortBy === 'size') {
            filtered.sort((a, b) => b.fileSizeMb - a.fileSizeMb);
        } else if (this.sortBy === 'title') {
            filtered.sort((a, b) => a.title.localeCompare(b.title));
        } else {
            filtered.sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt));
        }

        this.renderStorageMeter();
        this.renderGrid(filtered);
    }

    renderStorageMeter() {
        const usedMb = this.offlineBooks.reduce((sum, b) => sum + (b.fileSizeMb || 0), 0).toFixed(1);
        const pct = Math.min(100, Math.round((usedMb / this.totalCapacityMb) * 100));

        const countText = document.getElementById('s18OfflineCountText');
        const usedText = document.getElementById('s18UsedStorageText');
        const fillBar = document.getElementById('s18MeterFill');

        if (countText) countText.textContent = `${this.offlineBooks.length} Offline Books Available`;
        if (usedText) usedText.textContent = `${usedMb} MB used of ${this.totalCapacityMb} MB quota`;
        if (fillBar) fillBar.style.width = `${pct}%`;
    }

    renderGrid(books) {
        const grid = document.getElementById('s18OfflineGrid');
        if (!grid) return;

        if (books.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: var(--s18-bg-card); border-radius: 12px; border: 1px dashed var(--s18-border);">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--s18-text-muted); margin-bottom: 1rem;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--s18-text-main); margin-bottom: 0.5rem;">No Offline Books Found</h3>
                    <p style="color: var(--s18-text-muted); font-size: 0.95rem; margin-bottom: 1.25rem;">Download books while online to access them without internet.</p>
                    <button class="s13-btn-action" style="background: var(--s18-primary);" onclick="window.story18App.restoreSampleCache()">
                        🔄 Load Sample Offline Books
                    </button>
                </div>
            `;
            return;
        }

        let html = '';
        books.forEach(b => {
            html += `
                <article class="s13-book-card">
                    <div class="s13-cover-wrap">
                        <img src="${b.coverImage}" alt="${b.title}" class="s13-cover-img" />
                        <span class="s18-badge-offline-download" style="position: absolute; top: 10px; right: 10px;">⚡ Offline Ready</span>
                        <span class="s13-badge-cat">${b.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${b.title}</h3>
                        <div class="s13-book-author">✍️ ${b.author} • 💾 ${b.fileSizeMb} MB</div>
                        <p class="s13-book-desc">${b.shortDesc}</p>
                        <div class="s13-card-footer">
                            <span style="font-size: 0.8rem; color: var(--s18-text-muted);">Downloaded: ${b.downloadedAt}</span>
                            <button class="s13-btn-action" style="background: var(--s18-primary);" onclick="window.location.href='story15.html?bookId=${b.id}'">
                                Read Offline ➔
                            </button>
                        </div>
                    </div>
                </article>
            `;
        });

        grid.innerHTML = html;
    }

    restoreSampleCache() {
        this.offlineBooks = S18_OFFLINE_CACHE_INITIAL;
        this.saveOfflineStorage();
        this.renderCatalog();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story18App = new Story18App();
});
