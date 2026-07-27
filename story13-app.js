/**
 * Story 13 Client Application Engine
 * Multilingual Digital Library Catalog with Lazy Loading, Skeleton Screens, Cache & Low Bandwidth Optimization
 */

const S13_I18N = {
    en: {
        title: "Digital Library Catalog",
        subtitle: "Browse and discover digital books optimized for low-bandwidth rural school environments.",
        searchPlaceholder: "Search books by title, author, or keyword...",
        allCategories: "All Categories",
        allLanguages: "All Languages",
        lowBandwidthLabel: "⚡ Low-Bandwidth Mode",
        readNow: "Read Book",
        page: "Page",
        of: "of",
        showing: "Showing",
        results: "books",
        emptyTitle: "No books found",
        emptyDesc: "Try adjusting your search query or filter selections.",
        offlineNotice: "You are currently offline. Displaying cached digital catalog.",
        roleStudent: "Student View",
        roleTeacher: "Teacher View",
        roleAdmin: "Admin View"
    },
    hi: {
        title: "डिजिटल पुस्तकालय सूची",
        subtitle: "कम बैंडविड्थ वाले ग्रामीण स्कूलों के लिए डिजिटल पुस्तकों की खोज करें।",
        searchPlaceholder: "शीर्षक, लेखक या विषय से पुस्तकें खोजें...",
        allCategories: "सभी श्रेणियां",
        allLanguages: "सभी भाषाएं",
        lowBandwidthLabel: "⚡ लो-बैंडविड्थ मोड",
        readNow: "पुस्तक पढ़ें",
        page: "पृष्ठ",
        of: "का",
        showing: "दर्शाया जा रहा है",
        results: "पुस्तके",
        emptyTitle: "कोई पुस्तक नहीं मिली",
        emptyDesc: "कृपया अपनी खोज या फ़िल्टर बदलकर पुनः प्रयास करें।",
        offlineNotice: "आप ऑफ़लाइन हैं। कैश की गई डिजिटल सूची दिखाई जा रही है।",
        roleStudent: "छात्र मोड",
        roleTeacher: "शिक्षक मोड",
        roleAdmin: "एडमिन मोड"
    },
    mr: {
        title: "डिजिटल ग्रंथालय यादी",
        subtitle: "ग्रामीण शाळांसाठी डिजिटल पुस्तके शोधा व वाचा.",
        searchPlaceholder: "शीर्षक किंवा लेखकाने शोधा...",
        allCategories: "सर्व प्रकार",
        allLanguages: "सर्व भाषा",
        lowBandwidthLabel: "⚡ लो-बैंडविड्थ मोड",
        readNow: "वाचा",
        page: "पान",
        of: "पैकी",
        showing: "दाखवत आहे",
        results: "पुस्तके",
        emptyTitle: "कोणतेही पुस्तक आढळले नाही",
        emptyDesc: "कृपया शोध निकष बदला.",
        offlineNotice: "तुम्ही ऑफलाइन आहात. कॅश केलेली यादी दाखवली जात आहे.",
        roleStudent: "विद्यार्थी",
        roleTeacher: "शिक्षक",
        roleAdmin: "अॅडमिन"
    },
    bn: {
        title: "ডিজিটাল লাইব্রেরি ক্যাটালগ",
        subtitle: "গ্রামীণ স্কুলের জন্য ডিজিটাল বই খুঁজুন এবং পড়ুন।",
        searchPlaceholder: "বইয়ের নাম বা লেখক দিয়ে খুঁজুন...",
        allCategories: "সব বিভাগ",
        allLanguages: "সব ভাষা",
        lowBandwidthLabel: "⚡ লো-ব্যান্ডউইথ মোড",
        readNow: "বই পড়ুন",
        page: "পৃষ্ঠা",
        of: "এর",
        showing: "দেখানো হচ্ছে",
        results: "টি বই",
        emptyTitle: "কোন বই পাওয়া যায়নি",
        emptyDesc: "অনুগ্রহ করে আপনার অনুসন্ধান ফিল্টার পরিবর্তন করুন।",
        offlineNotice: "আপনি অফলাইনে আছেন। ক্যাশে রাখা ক্যাটালগ দেখানো হচ্ছে।",
        roleStudent: "ছাত্র মোড",
        roleTeacher: "শিক্ষক মোড",
        roleAdmin: "অ্যাডমিন মোড"
    }
};

class Story13App {
    constructor() {
        this.currentPage = 1;
        this.limit = 6;
        this.currentLang = 'en';
        this.selectedCategory = 'all';
        this.selectedLanguage = 'all';
        this.searchQuery = '';
        this.isLowBandwidth = false;
        this.userRole = 'student';
        this.cachedData = new Map();
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderI18n();
        this.fetchBooks();
        this.initLazyLoadingObserver();
    }

    bindEvents() {
        const searchInput = document.getElementById('s13SearchInput');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.searchQuery = e.target.value;
                    this.currentPage = 1;
                    this.fetchBooks();
                }, 300);
            });
        }

        const categorySelect = document.getElementById('s13CategorySelect');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.selectedCategory = e.target.value;
                this.currentPage = 1;
                this.fetchBooks();
            });
        }

        const languageSelect = document.getElementById('s13LanguageSelect');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                this.selectedLanguage = e.target.value;
                this.currentPage = 1;
                this.fetchBooks();
            });
        }

        const uiLangSelect = document.getElementById('s13UiLangSelect');
        if (uiLangSelect) {
            uiLangSelect.addEventListener('change', (e) => {
                this.currentLang = e.target.value;
                this.renderI18n();
                this.fetchBooks();
            });
        }

        const lowBandwidthToggle = document.getElementById('s13LowBandwidthToggle');
        if (lowBandwidthToggle) {
            lowBandwidthToggle.addEventListener('change', (e) => {
                this.isLowBandwidth = e.target.checked;
                this.showToast(this.isLowBandwidth ? "Low-Bandwidth Mode Enabled (Compressed Assets)" : "Standard Mode Active");
                this.fetchBooks();
            });
        }

        const roleSelect = document.getElementById('s13RoleSelect');
        if (roleSelect) {
            roleSelect.addEventListener('change', (e) => {
                this.userRole = e.target.value;
                this.showToast(`Switched to ${e.target.options[e.target.selectedIndex].text}`);
                this.fetchBooks();
            });
        }
    }

    renderI18n() {
        const t = S13_I18N[this.currentLang] || S13_I18N.en;
        const elements = {
            's13Title': t.title,
            's13Subtitle': t.subtitle,
            's13LowBandwidthText': t.lowBandwidthLabel
        };

        for (const [id, text] of Object.entries(elements)) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        }

        const searchInput = document.getElementById('s13SearchInput');
        if (searchInput) searchInput.placeholder = t.searchPlaceholder;
    }

    renderSkeletons() {
        const grid = document.getElementById('s13BooksGrid');
        if (!grid) return;
        
        let skeletonHtml = '';
        for (let i = 0; i < this.limit; i++) {
            skeletonHtml += `
                <div class="s13-skeleton-card">
                    <div class="s13-skeleton-cover"></div>
                    <div class="s13-skeleton-line"></div>
                    <div class="s13-skeleton-line short"></div>
                    <div class="s13-skeleton-line"></div>
                </div>
            `;
        }
        grid.innerHTML = skeletonHtml;
    }

    async fetchBooks() {
        this.renderSkeletons();

        const cacheKey = `${this.currentPage}_${this.limit}_${this.selectedCategory}_${this.selectedLanguage}_${this.searchQuery}_${this.isLowBandwidth}`;
        
        try {
            const url = `/api/v1/books?page=${this.currentPage}&limit=${this.limit}&category=${encodeURIComponent(this.selectedCategory)}&language=${encodeURIComponent(this.selectedLanguage)}&q=${encodeURIComponent(this.searchQuery)}&lowData=${this.isLowBandwidth}`;
            
            const response = await fetch(url);
            if (!response.ok) throw new Error('API fetch failed');
            
            const data = await response.json();
            this.cachedData.set(cacheKey, data);
            this.renderBooks(data);
        } catch (err) {
            console.warn("[Story 13] Backend unavailable or offline. Using local cached fallback.", err);
            
            if (this.cachedData.has(cacheKey)) {
                this.renderBooks(this.cachedData.get(cacheKey));
                this.showToast(S13_I18N[this.currentLang].offlineNotice);
            } else {
                this.renderFallbackBooks();
            }
        }
    }

    renderFallbackBooks() {
        const sampleFallback = [
            { id: 'fb1', title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', pageCount: 140, level: 'Class 5-8', coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75', shortDesc: 'Explore foundational science, solar system concepts, and physics.' },
            { id: 'fb2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', pageCount: 180, level: 'Class 6-10', coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75', shortDesc: 'Interactive arithmetic, fractions, geometry principles, and problem solving.' }
        ];

        this.renderBooks({
            success: true,
            page: 1,
            limit: 6,
            totalCount: 2,
            totalPages: 1,
            books: sampleFallback
        });
    }

    renderBooks(data) {
        const grid = document.getElementById('s13BooksGrid');
        if (!grid) return;

        const t = S13_I18N[this.currentLang] || S13_I18N.en;

        if (!data.books || data.books.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: var(--s13-bg-card); border-radius: 12px; border: 1px dashed var(--s13-border);">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--s13-text-muted); margin-bottom: 1rem;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--s13-text-main); margin-bottom: 0.5rem;">${t.emptyTitle}</h3>
                    <p style="color: var(--s13-text-muted); font-size: 0.95rem;">${t.emptyDesc}</p>
                </div>
            `;
            this.renderPagination(1, 1, 0);
            return;
        }

        let cardsHtml = '';
        data.books.forEach(book => {
            cardsHtml += `
                <article class="s13-book-card" aria-label="${book.title}">
                    <div class="s13-cover-wrap">
                        <img data-src="${book.coverImage}" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='220'></svg>" alt="${book.title}" class="s13-cover-img lazy-loading" />
                        <span class="s13-badge-lang">${book.language}</span>
                        <span class="s13-badge-cat">${book.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${book.title}</h3>
                        <div class="s13-book-author">✍️ ${book.author} • ${book.level || 'General'}</div>
                        <p class="s13-book-desc">${book.shortDesc}</p>
                        <div class="s13-card-footer">
                            <span style="font-size: 0.8rem; color: var(--s13-text-muted);">📖 ${book.pageCount} Pages</span>
                            <button class="s13-btn-action" onclick="window.story13App.openBookReader('${book.id}')">
                                ${t.readNow} ➔
                            </button>
                        </div>
                    </div>
                </article>
            `;
        });

        grid.innerHTML = cardsHtml;
        this.observeLazyImages();
        this.renderPagination(data.page, data.totalPages, data.totalCount);
    }

    initLazyLoadingObserver() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy-loading');
                        observer.unobserve(img);
                    }
                });
            });
        }
    }

    observeLazyImages() {
        const lazyImages = document.querySelectorAll('.s13-cover-img.lazy-loading');
        lazyImages.forEach(img => {
            if (this.imageObserver) {
                this.imageObserver.observe(img);
            } else {
                img.src = img.dataset.src;
                img.classList.remove('lazy-loading');
            }
        });
    }

    renderPagination(currentPage, totalPages, totalCount) {
        const paginationContainer = document.getElementById('s13PaginationBar');
        if (!paginationContainer) return;

        const t = S13_I18N[this.currentLang] || S13_I18N.en;

        let pageBtnsHtml = '';
        for (let i = 1; i <= totalPages; i++) {
            pageBtnsHtml += `
                <button class="s13-page-btn ${i === currentPage ? 'active' : ''}" onclick="window.story13App.goToPage(${i})">${i}</button>
            `;
        }

        paginationContainer.innerHTML = `
            <div style="font-size: 0.9rem; color: var(--s13-text-muted);">
                ${t.showing} <strong>${totalCount}</strong> ${t.results} • ${t.page} ${currentPage} ${t.of} ${totalPages}
            </div>
            <div class="s13-page-numbers">
                <button class="s13-page-btn" ${currentPage <= 1 ? 'disabled' : ''} onclick="window.story13App.goToPage(${currentPage - 1})">❮</button>
                ${pageBtnsHtml}
                <button class="s13-page-btn" ${currentPage >= totalPages ? 'disabled' : ''} onclick="window.story13App.goToPage(${currentPage + 1})">❯</button>
            </div>
        `;
    }

    goToPage(pageNumber) {
        this.currentPage = pageNumber;
        this.fetchBooks();
        window.scrollTo({ top: 300, behavior: 'smooth' });
    }

    openBookReader(bookId) {
        this.showToast(`Opening Reader Module for Book #${bookId}...`);
        setTimeout(() => {
            window.location.href = `story3.html?bookId=${bookId}`;
        }, 600);
    }

    showToast(message) {
        let container = document.getElementById('s13ToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 's13ToastContainer';
            container.className = 's13-toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = 's13-toast';
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story13App = new Story13App();
});
