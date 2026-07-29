/**
 * Story 26 Client Application Engine
 * High-Performance Paginated Book Browsing Engine with Local Language i18n & Caching
 */

const S26_I18N = {
    en: {
        title: "📚 Paginated Digital Book Library",
        desc: "Explore educational books with smooth pagination, low-bandwidth WebP compression, lazy loading, and regional language switching.",
        searchPlaceholder: "Search by title or author...",
        btnRead: "Read Book ➔",
        pagePrev: "◀ Previous",
        pageNext: "Next ▶",
        noResults: "No books found matching your query."
    },
    hi: {
        title: "📚 पृष्ठबद्ध डिजिटल पुस्तक पुस्तकालय",
        desc: "सुगम नेविगेशन, कम-बैंडविड्थ संपीड़न, आलसी लोडिंग और क्षेत्रीय भाषा स्विचिंग के साथ पुस्तकों का अन्वेषण करें।",
        searchPlaceholder: "शीर्षक या लेखक द्वारा खोजें...",
        btnRead: "पुस्तक पढ़ें ➔",
        pagePrev: "◀ पिछला",
        pageNext: "अगला ▶",
        noResults: "आपकी खोज से मेल खाती कोई पुस्तक नहीं मिली।"
    },
    mr: {
        title: "📚 पृष्ठबद्ध डिजिटल ग्रंथालय",
        desc: "कमी डेटा वापरात जलद लोडिंग, सुलभ नेव्हिगेशन आणि प्रादेशिक भाषा निवडीसह पुस्तके शोधा.",
        searchPlaceholder: "शीर्षक किंवा लेखकाने शोधा...",
        btnRead: "वाचा ➔",
        pagePrev: "◀ मागील",
        pageNext: "पुढील ▶",
        noResults: "काहीही आढळले नाही."
    }
};

class Story26App {
    constructor() {
        this.currentLang = 'en';
        this.currentPage = 1;
        this.limit = 6;
        this.totalPages = 2;
        this.searchQuery = '';
        this.books = [];

        this.init();
    }

    init() {
        this.bindEvents();
        this.fetchPage(1);
    }

    bindEvents() {
        const searchInput = document.getElementById('s26SearchInput');
        if (searchInput) {
            let debounce;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounce);
                debounce = setTimeout(() => {
                    this.searchQuery = e.target.value;
                    this.currentPage = 1;
                    this.fetchPage(1);
                }, 250);
            });
        }
    }

    setLang(lang) {
        if (!S26_I18N[lang]) return;
        this.currentLang = lang;
        const dict = S26_I18N[lang];

        document.getElementById('s26HeroTitle').textContent = dict.title;
        document.getElementById('s26HeroDesc').textContent = dict.desc;
        document.getElementById('s26SearchInput').placeholder = dict.searchPlaceholder;

        document.querySelectorAll('.s26-lang-chip').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });

        this.renderPage();
    }

    async fetchPage(page) {
        this.currentPage = page;
        const grid = document.getElementById('s26Grid');
        if (grid) grid.innerHTML = this.getSkeletonHtml();

        try {
            const url = `/api/v1/books?page=${page}&limit=${this.limit}&q=${encodeURIComponent(this.searchQuery)}`;
            const res = await fetch(url);
            const data = await res.json();

            this.totalPages = data.totalPages || 2;
            this.books = data.books || [];
            this.renderPage();
        } catch (e) {
            this.renderFallback();
        }
    }

    getSkeletonHtml() {
        let html = '';
        for (let i = 0; i < 6; i++) {
            html += `<div class="s13-skeleton-card"><div class="s13-skeleton-cover"></div><div class="s13-skeleton-line"></div></div>`;
        }
        return html;
    }

    renderFallback() {
        this.books = [
            { id: 'b1', title: 'विज्ञान ज्ञान - भाग १', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75', shortDesc: 'Foundational science concepts for rural schools.' },
            { id: 'b2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75', shortDesc: 'Arithmetic & geometry principles.' }
        ];
        this.renderPage();
    }

    renderPage() {
        const grid = document.getElementById('s26Grid');
        const dict = S26_I18N[this.currentLang] || S26_I18N.en;

        if (!grid) return;

        if (this.books.length === 0) {
            grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--s26-text-muted);">${dict.noResults}</div>`;
            return;
        }

        let html = '';
        this.books.forEach(b => {
            html += `
                <article class="s13-book-card">
                    <div class="s13-cover-wrap">
                        <img src="${b.coverImage}" alt="${b.title}" class="s13-cover-img" loading="lazy" />
                        <span class="s13-badge-lang">${b.language}</span>
                        <span class="s13-badge-cat">${b.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${b.title}</h3>
                        <div class="s13-book-author">✍️ ${b.author}</div>
                        <p class="s13-book-desc">${b.shortDesc}</p>
                        <div class="s13-card-footer">
                            <button class="s13-btn-action" style="background: var(--s26-primary);" onclick="window.location.href='story3.html?bookId=${b.id}'">
                                ${dict.btnRead}
                            </button>
                        </div>
                    </div>
                </article>
            `;
        });
        grid.innerHTML = html;

        this.renderPaginationControls();
    }

    renderPaginationControls() {
        const bar = document.getElementById('s26PaginationBar');
        const dict = S26_I18N[this.currentLang] || S26_I18N.en;
        if (!bar) return;

        let html = `
            <button class="s26-page-btn" ${this.currentPage === 1 ? 'disabled' : ''} onclick="window.story26App.fetchPage(${this.currentPage - 1})">${dict.pagePrev}</button>
        `;

        for (let i = 1; i <= this.totalPages; i++) {
            html += `<button class="s26-page-btn ${i === this.currentPage ? 'active' : ''}" onclick="window.story26App.fetchPage(${i})">${i}</button>`;
        }

        html += `
            <button class="s26-page-btn" ${this.currentPage === this.totalPages ? 'disabled' : ''} onclick="window.story26App.fetchPage(${this.currentPage + 1})">${dict.pageNext}</button>
        `;

        bar.innerHTML = html;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story26App = new Story26App();
});
