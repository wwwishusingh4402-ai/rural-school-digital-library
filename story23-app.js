/**
 * Story 23 Client Application Engine
 * Material Search & Sidebar Filtering Engine with Match Text Highlighting
 */

class Story23App {
    constructor() {
        this.query = '';
        this.category = 'all';
        this.language = 'all';
        this.author = 'all';
        this.minRating = 0;
        this.pubYear = 'all';
        this.minDownloads = 0;
        this.books = [];

        this.init();
    }

    init() {
        this.bindEvents();
        this.executeSearch();
    }

    bindEvents() {
        const searchInput = document.getElementById('s23SearchInput');
        if (searchInput) {
            let debounce;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounce);
                debounce = setTimeout(() => {
                    this.query = e.target.value;
                    this.executeSearch();
                }, 200);
            });
        }

        const selects = ['s23SidebarCategory', 's23SidebarLanguage', 's23SidebarRating', 's23SidebarYear', 's23SidebarDownloads'];
        selects.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', () => {
                    this.updateStateFromSidebar();
                    this.executeSearch();
                });
            }
        });
    }

    updateStateFromSidebar() {
        this.category = document.getElementById('s23SidebarCategory')?.value || 'all';
        this.language = document.getElementById('s23SidebarLanguage')?.value || 'all';
        this.minRating = parseFloat(document.getElementById('s23SidebarRating')?.value || 0);
        this.pubYear = document.getElementById('s23SidebarYear')?.value || 'all';
        this.minDownloads = parseInt(document.getElementById('s23SidebarDownloads')?.value || 0, 10);
    }

    renderChips() {
        const chipsContainer = document.getElementById('s23ChipsBar');
        if (!chipsContainer) return;

        let html = '';
        let count = 0;

        if (this.query.trim()) {
            count++;
            html += `<span class="s14-chip">🔍 "${this.query}" <span class="s14-chip-remove" onclick="window.story23App.resetSearch()">✕</span></span>`;
        }
        if (this.category !== 'all') {
            count++;
            html += `<span class="s14-chip">📚 ${this.category} <span class="s14-chip-remove" onclick="window.story23App.resetFilter('category')">✕</span></span>`;
        }
        if (this.language !== 'all') {
            count++;
            html += `<span class="s14-chip">🌐 ${this.language.toUpperCase()} <span class="s14-chip-remove" onclick="window.story23App.resetFilter('language')">✕</span></span>`;
        }
        if (this.minRating > 0) {
            count++;
            html += `<span class="s14-chip">⭐ ≥${this.minRating} <span class="s14-chip-remove" onclick="window.story23App.resetFilter('minRating')">✕</span></span>`;
        }

        if (count > 0) {
            html += `<button class="s14-clear-all-btn" onclick="window.story23App.resetAll()">Reset All Filters</button>`;
        }

        chipsContainer.innerHTML = html;
    }

    resetSearch() {
        const input = document.getElementById('s23SearchInput');
        if (input) input.value = '';
        this.query = '';
        this.executeSearch();
    }

    resetFilter(key) {
        if (key === 'category') {
            this.category = 'all';
            document.getElementById('s23SidebarCategory').value = 'all';
        } else if (key === 'language') {
            this.language = 'all';
            document.getElementById('s23SidebarLanguage').value = 'all';
        } else if (key === 'minRating') {
            this.minRating = 0;
            document.getElementById('s23SidebarRating').value = '0';
        }
        this.executeSearch();
    }

    resetAll() {
        const input = document.getElementById('s23SearchInput');
        if (input) input.value = '';
        this.query = '';
        this.category = 'all';
        this.language = 'all';
        this.minRating = 0;
        this.pubYear = 'all';
        this.minDownloads = 0;

        ['s23SidebarCategory', 's23SidebarLanguage', 's23SidebarRating', 's23SidebarYear', 's23SidebarDownloads'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = el.options[0].value;
        });

        this.executeSearch();
    }

    async executeSearch() {
        this.renderChips();
        const grid = document.getElementById('s23ResultsGrid');
        if (!grid) return;

        let yearFrom = 2000, yearTo = 2026;
        if (this.pubYear !== 'all') {
            const [f, t] = this.pubYear.split('-');
            yearFrom = parseInt(f, 10);
            yearTo = parseInt(t, 10);
        }

        const url = `/api/v1/search?q=${encodeURIComponent(this.query)}&category=${encodeURIComponent(this.category)}&language=${encodeURIComponent(this.language)}&minRating=${this.minRating}&yearFrom=${yearFrom}&yearTo=${yearTo}`;

        try {
            const res = await fetch(url);
            const data = await res.json();
            let books = data.books || [];

            if (this.minDownloads > 0) {
                books = books.filter(b => (b.downloads || 1200) >= this.minDownloads);
            }

            this.renderResults(books);
        } catch (err) {
            console.warn('[Story 23] Search offline fallback.', err);
            this.renderFallbackResults();
        }
    }

    renderFallbackResults() {
        const sample = [
            { id: 'b1', title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', shortDesc: 'Explore foundational science concepts for rural school students in simple Hindi.' },
            { id: 'b2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', shortDesc: 'Interactive arithmetic, fractions, geometry principles, and problem solving.' }
        ];
        this.renderResults(sample);
    }

    highlightMatches(text) {
        if (!this.query.trim()) return text;
        const regex = new RegExp(`(${this.query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark class="s23-highlight">$1</mark>');
    }

    renderResults(books) {
        const grid = document.getElementById('s23ResultsGrid');
        if (!grid) return;

        if (books.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: var(--s23-bg-card); border-radius: 12px; border: 1px dashed var(--s23-border);">
                    <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--s23-text-main); margin-bottom: 0.5rem;">No Matching Results</h3>
                    <p style="color: var(--s23-text-muted); font-size: 0.95rem;">Try resetting your sidebar filters or searching another keyword.</p>
                </div>
            `;
            return;
        }

        let html = '';
        books.forEach(b => {
            html += `
                <article class="s13-book-card">
                    <div class="s13-cover-wrap">
                        <img src="${b.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=75'}" alt="${b.title}" class="s13-cover-img" />
                        <span class="s13-badge-lang">${b.language}</span>
                        <span class="s13-badge-cat">${b.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${this.highlightMatches(b.title)}</h3>
                        <div class="s13-book-author">✍️ ${this.highlightMatches(b.author)}</div>
                        <p class="s13-book-desc">${this.highlightMatches(b.shortDesc)}</p>
                        <div class="s13-card-footer">
                            <span class="s14-star-rating">⭐ ${b.popularity || 4.8}</span>
                            <button class="s13-btn-action" style="background: var(--s23-primary);" onclick="window.location.href='story3.html?bookId=${b.id}'">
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
    window.story23App = new Story23App();
});
