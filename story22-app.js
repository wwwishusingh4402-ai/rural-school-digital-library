/**
 * Story 22 Client Application Engine
 * Infinite Scrolling Book Browsing, Bookmark Manager, Lazy Image Loading & Skeleton Loader
 */

class Story22App {
    constructor() {
        this.currentPage = 1;
        this.limit = 6;
        this.totalPages = 2;
        this.isLoading = false;
        this.mode = 'infinite'; // 'infinite' | 'pagination'
        this.bookmarks = [];
        this.books = [];
        this.searchQuery = '';
        this.selectedCategory = 'all';
        this.isLowBandwidth = false;

        this.init();
    }

    init() {
        this.loadBookmarks();
        this.bindEvents();
        this.fetchBooks(true);
        this.setupInfiniteScroll();
    }

    bindEvents() {
        const searchInput = document.getElementById('s22SearchInput');
        const categorySelect = document.getElementById('s22CategorySelect');
        const modeSelect = document.getElementById('s22ModeSelect');
        const lowDataToggle = document.getElementById('s22LowDataToggle');

        if (searchInput) {
            let debounce;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounce);
                debounce = setTimeout(() => {
                    this.searchQuery = e.target.value;
                    this.currentPage = 1;
                    this.fetchBooks(true);
                }, 300);
            });
        }

        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.selectedCategory = e.target.value;
                this.currentPage = 1;
                this.fetchBooks(true);
            });
        }

        if (modeSelect) {
            modeSelect.addEventListener('change', (e) => {
                this.mode = e.target.value;
                this.currentPage = 1;
                this.fetchBooks(true);
            });
        }

        if (lowDataToggle) {
            lowDataToggle.addEventListener('change', (e) => {
                this.isLowBandwidth = e.target.checked;
                this.currentPage = 1;
                this.fetchBooks(true);
            });
        }
    }

    loadBookmarks() {
        const saved = localStorage.getItem('s22_bookmarks');
        if (saved) {
            try { this.bookmarks = JSON.parse(saved); } catch (e) { this.bookmarks = []; }
        }
    }

    toggleBookmark(bookId) {
        const idx = this.bookmarks.indexOf(bookId);
        if (idx === -1) {
            this.bookmarks.push(bookId);
        } else {
            this.bookmarks.splice(idx, 1);
        }
        localStorage.setItem('s22_bookmarks', JSON.stringify(this.bookmarks));
        this.updateBookmarkButtons();
    }

    updateBookmarkButtons() {
        const buttons = document.querySelectorAll('.s22-bookmark-btn');
        buttons.forEach(btn => {
            const id = btn.dataset.id;
            const isBookmarked = this.bookmarks.includes(id);
            btn.classList.toggle('bookmarked', isBookmarked);
            btn.textContent = isBookmarked ? '🔖 Bookmarked' : '🔖 Bookmark';
        });
    }

    setupInfiniteScroll() {
        const sentinel = document.getElementById('s22ScrollSentinel');
        if (!sentinel) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && this.mode === 'infinite' && !this.isLoading && this.currentPage < this.totalPages) {
                this.currentPage++;
                this.fetchBooks(false);
            }
        }, { threshold: 0.1 });

        observer.observe(sentinel);
    }

    async fetchBooks(replace = true) {
        if (this.isLoading) return;
        this.isLoading = true;

        const grid = document.getElementById('s22BooksGrid');
        if (replace && grid) {
            grid.innerHTML = this.getSkeletonHtml();
        }

        try {
            const url = `/api/v1/books?page=${this.currentPage}&limit=${this.limit}&category=${encodeURIComponent(this.selectedCategory)}&q=${encodeURIComponent(this.searchQuery)}&lowData=${this.isLowBandwidth}`;
            const res = await fetch(url);
            const data = await res.json();

            this.totalPages = data.totalPages || 2;
            if (replace) {
                this.books = data.books || [];
            } else {
                this.books = [...this.books, ...(data.books || [])];
            }

            this.renderBooks(replace);
        } catch (err) {
            console.warn('[Story 22] Offline mode fallback.', err);
            this.renderFallbackBooks();
        } finally {
            this.isLoading = false;
        }
    }

    getSkeletonHtml() {
        let html = '';
        for (let i = 0; i < 6; i++) {
            html += `
                <div class="s13-skeleton-card">
                    <div class="s13-skeleton-cover"></div>
                    <div class="s13-skeleton-line"></div>
                    <div class="s13-skeleton-line short"></div>
                </div>
            `;
        }
        return html;
    }

    renderFallbackBooks() {
        const sample = [
            { id: 'b1', title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', pageCount: 140, popularity: 4.9, downloads: 1240, coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75', shortDesc: 'Foundational science concepts.' },
            { id: 'b2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', pageCount: 180, popularity: 4.8, downloads: 980, coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75', shortDesc: 'Arithmetic & geometry.' }
        ];
        this.books = sample;
        this.renderBooks(true);
    }

    renderBooks(replace) {
        const grid = document.getElementById('s22BooksGrid');
        if (!grid) return;

        let html = '';
        this.books.forEach(b => {
            const isBookmarked = this.bookmarks.includes(b.id);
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
                        <div class="s22-card-footer-meta">
                            <span>⭐ ${b.popularity || 4.8}</span>
                            <span>📥 ${(b.downloads || 1200).toLocaleString()} DLs</span>
                        </div>
                        <p class="s13-book-desc">${b.shortDesc}</p>
                        <div class="s13-card-footer">
                            <button class="s22-bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" data-id="${b.id}" onclick="window.story22App.toggleBookmark('${b.id}')">
                                ${isBookmarked ? '🔖 Bookmarked' : '🔖 Bookmark'}
                            </button>
                            <button class="s13-btn-action" onclick="window.location.href='story3.html?bookId=${b.id}'">
                                Read Now ➔
                            </button>
                        </div>
                    </div>
                </article>
            `;
        });

        grid.innerHTML = html;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story22App = new Story22App();
});
