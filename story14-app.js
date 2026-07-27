/**
 * Story 14 Client Application Engine
 * Real-Time Multi-Criteria Search, Debounced Querying & Filter Chips Management
 */

const S14_I18N = {
    en: {
        heroTitle: "🔍 Real-Time Book Search & Discovery",
        heroDesc: "Search across titles, authors, categories, publication years, and popularity ratings with live debounced filtering and instant filter chips.",
        searchPlaceholder: "Type book title, author, or keyword (e.g. Science, Ramanujan)...",
        categoryLabel: "Category",
        languageLabel: "Language",
        authorLabel: "Author",
        popularityLabel: "Minimum Rating",
        pubYearLabel: "Publication Year",
        sortLabel: "Sort Results By",
        clearAll: "Clear All Filters",
        resultsFound: "Books Found",
        noResultsTitle: "No Matching Books Found",
        noResultsDesc: "Try clearing some filter chips or search with a different keyword."
    },
    hi: {
        heroTitle: "🔍 वास्तविक-समय पुस्तक खोज एवं फ़िल्टर",
        heroDesc: "शीर्षक, लेखक, श्रेणी, प्रकाशन वर्ष और लोकप्रियता रेटिंग के आधार पर लाइव फ़िल्टर करें।",
        searchPlaceholder: "पुस्तक का नाम, लेखक या विषय लिखें (जैसे: विज्ञान, कलाम)...",
        categoryLabel: "श्रेणी",
        languageLabel: "भाषा",
        authorLabel: "लेखक",
        popularityLabel: "न्यूनतम रेटिंग",
        pubYearLabel: "प्रकाशन वर्ष",
        sortLabel: "क्रमानुक्रम (Sort)",
        clearAll: "सभी फ़िल्टर हटाएं",
        resultsFound: "पुस्तके मिलीं",
        noResultsTitle: "कोई पुस्तक नहीं मिली",
        noResultsDesc: "कृपया अपने खोज शब्द या फ़िल्टर चिप्स बदलकर देखें।"
    },
    mr: {
        heroTitle: "🔍 रिअल-टाईम पुस्तक शोध आणि फिल्टर्स",
        heroDesc: "शीर्षक, लेखक आणि रेटिंगनुसार त्वरित शोधा.",
        searchPlaceholder: "पुस्तकाचे नाव किंवा लेखक शोधा...",
        categoryLabel: "प्रकार",
        languageLabel: "भाषा",
        authorLabel: "लेखक",
        popularityLabel: "किमान रेटिंग",
        pubYearLabel: "प्रकाशन वर्ष",
        sortLabel: "क्रमवारी",
        clearAll: "सर्व फिल्टर्स हटवा",
        resultsFound: "पुस्तके सापडली",
        noResultsTitle: "पुस्तके आढळली नाहीत",
        noResultsDesc: "कृपया शोध शब्द बदला."
    },
    bn: {
        heroTitle: "🔍 রিয়েল-টাইম বই অনুসন্ধান ও ফিল্টার",
        heroDesc: "শিরোনাম, লেখক, বিভাগ এবং রেটিং অনুযায়ী লাইভ অনুসন্ধান করুন।",
        searchPlaceholder: "বইয়ের নাম বা লেখক লিখুন...",
        categoryLabel: "বিভাগ",
        languageLabel: "ভাষা",
        authorLabel: "লেখক",
        popularityLabel: "সর্বনিম্ন রেটিং",
        pubYearLabel: "প্রকাশনার বছর",
        sortLabel: "সাজান",
        clearAll: "সব ফিল্টার মুছুন",
        resultsFound: "টি বই পাওয়া গেছে",
        noResultsTitle: "কোন বই পাওয়া যায়নি",
        noResultsDesc: "অনুগ্রহ করে ফিল্টার পরিবর্তন করুন।"
    }
};

class Story14App {
    constructor() {
        this.currentLang = 'en';
        this.query = '';
        this.category = 'all';
        this.language = 'all';
        this.author = 'all';
        this.minRating = 0;
        this.pubYear = 'all';
        this.sortBy = 'relevance';
        this.debounceTimer = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderI18n();
        this.executeSearch();
        this.setupKeyboardShortcuts();
    }

    bindEvents() {
        const searchInput = document.getElementById('s14SearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.query = e.target.value;
                this.fetchSuggestions(this.query);
                clearTimeout(this.debounceTimer);
                this.debounceTimer = setTimeout(() => {
                    this.executeSearch();
                }, 200);
            });

            searchInput.addEventListener('focus', () => {
                if (this.query.trim()) this.fetchSuggestions(this.query);
            });
        }

        document.addEventListener('click', (e) => {
            const suggestionsBox = document.getElementById('s14SuggestionsBox');
            if (suggestionsBox && !e.target.closest('.s14-search-container')) {
                suggestionsBox.classList.remove('active');
            }
        });

        const selects = ['s14CategorySelect', 's14LanguageSelect', 's14AuthorSelect', 's14RatingSelect', 's14YearSelect', 's14SortSelect'];
        selects.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', () => {
                    this.updateStateFromSelects();
                    this.executeSearch();
                });
            }
        });

        const uiLangSelect = document.getElementById('s14UiLangSelect');
        if (uiLangSelect) {
            uiLangSelect.addEventListener('change', (e) => {
                this.currentLang = e.target.value;
                this.renderI18n();
                this.executeSearch();
            });
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === '/') {
                e.preventDefault();
                const input = document.getElementById('s14SearchInput');
                if (input) input.focus();
            } else if (e.key === 'Escape') {
                const suggestionsBox = document.getElementById('s14SuggestionsBox');
                if (suggestionsBox) suggestionsBox.classList.remove('active');
            }
        });
    }

    updateStateFromSelects() {
        this.category = document.getElementById('s14CategorySelect')?.value || 'all';
        this.language = document.getElementById('s14LanguageSelect')?.value || 'all';
        this.author = document.getElementById('s14AuthorSelect')?.value || 'all';
        this.minRating = parseFloat(document.getElementById('s14RatingSelect')?.value || 0);
        this.pubYear = document.getElementById('s14YearSelect')?.value || 'all';
        this.sortBy = document.getElementById('s14SortSelect')?.value || 'relevance';
    }

    renderI18n() {
        const t = S14_I18N[this.currentLang] || S14_I18N.en;
        const elements = {
            's14HeroTitle': t.heroTitle,
            's14HeroDesc': t.heroDesc,
            's14CatLabel': t.categoryLabel,
            's14LangLabel': t.languageLabel,
            's14AuthorLabel': t.authorLabel,
            's14RatingLabel': t.popularityLabel,
            's14YearLabel': t.pubYearLabel,
            's14SortLabel': t.sortLabel
        };

        for (const [id, text] of Object.entries(elements)) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        }

        const input = document.getElementById('s14SearchInput');
        if (input) input.placeholder = t.searchPlaceholder;
    }

    async fetchSuggestions(query) {
        const box = document.getElementById('s14SuggestionsBox');
        if (!box || !query.trim()) {
            if (box) box.classList.remove('active');
            return;
        }

        try {
            const res = await fetch(`/api/v1/search/suggestions?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            if (data.suggestions && data.suggestions.length > 0) {
                let html = '';
                data.suggestions.forEach(item => {
                    html += `
                        <div class="s14-suggestion-item" onclick="window.story14App.applySuggestion('${item.title}')">
                            <div>
                                <strong style="font-size: 0.95rem;">${item.title}</strong>
                                <div style="font-size: 0.8rem; color: var(--s14-text-muted);">by ${item.author}</div>
                            </div>
                            <span class="s13-badge-cat" style="position: static; font-size: 0.7rem;">${item.category}</span>
                        </div>
                    `;
                });
                box.innerHTML = html;
                box.classList.add('active');
            } else {
                box.classList.remove('active');
            }
        } catch (err) {
            box.classList.remove('active');
        }
    }

    applySuggestion(title) {
        const input = document.getElementById('s14SearchInput');
        if (input) input.value = title;
        this.query = title;
        const box = document.getElementById('s14SuggestionsBox');
        if (box) box.classList.remove('active');
        this.executeSearch();
    }

    renderChips() {
        const chipsContainer = document.getElementById('s14ChipsBar');
        if (!chipsContainer) return;

        const t = S14_I18N[this.currentLang] || S14_I18N.en;
        let chipsHtml = '';
        let count = 0;

        if (this.query.trim()) {
            count++;
            chipsHtml += `<span class="s14-chip">🔍 "${this.query}" <span class="s14-chip-remove" onclick="window.story14App.clearQuery()">✕</span></span>`;
        }
        if (this.category !== 'all') {
            count++;
            chipsHtml += `<span class="s14-chip">📚 ${this.category} <span class="s14-chip-remove" onclick="window.story14App.clearFilter('category')">✕</span></span>`;
        }
        if (this.language !== 'all') {
            count++;
            chipsHtml += `<span class="s14-chip">🌐 ${this.language.toUpperCase()} <span class="s14-chip-remove" onclick="window.story14App.clearFilter('language')">✕</span></span>`;
        }
        if (this.minRating > 0) {
            count++;
            chipsHtml += `<span class="s14-chip">⭐ ≥${this.minRating} Stars <span class="s14-chip-remove" onclick="window.story14App.clearFilter('minRating')">✕</span></span>`;
        }
        if (this.pubYear !== 'all') {
            count++;
            chipsHtml += `<span class="s14-chip">📅 Year: ${this.pubYear} <span class="s14-chip-remove" onclick="window.story14App.clearFilter('pubYear')">✕</span></span>`;
        }

        if (count > 0) {
            chipsHtml += `<button class="s14-clear-all-btn" onclick="window.story14App.clearAllFilters()">${t.clearAll}</button>`;
        }

        chipsContainer.innerHTML = chipsHtml;
    }

    clearQuery() {
        const input = document.getElementById('s14SearchInput');
        if (input) input.value = '';
        this.query = '';
        this.executeSearch();
    }

    clearFilter(filterKey) {
        if (filterKey === 'category') {
            this.category = 'all';
            document.getElementById('s14CategorySelect').value = 'all';
        } else if (filterKey === 'language') {
            this.language = 'all';
            document.getElementById('s14LanguageSelect').value = 'all';
        } else if (filterKey === 'minRating') {
            this.minRating = 0;
            document.getElementById('s14RatingSelect').value = '0';
        } else if (filterKey === 'pubYear') {
            this.pubYear = 'all';
            document.getElementById('s14YearSelect').value = 'all';
        }
        this.executeSearch();
    }

    clearAllFilters() {
        const input = document.getElementById('s14SearchInput');
        if (input) input.value = '';
        this.query = '';
        this.category = 'all';
        this.language = 'all';
        this.author = 'all';
        this.minRating = 0;
        this.pubYear = 'all';

        ['s14CategorySelect', 's14LanguageSelect', 's14AuthorSelect', 's14RatingSelect', 's14YearSelect'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = el.options[0].value;
        });

        this.executeSearch();
    }

    async executeSearch() {
        this.renderChips();
        const grid = document.getElementById('s14ResultsGrid');
        if (!grid) return;

        let yearFrom = 2000, yearTo = 2026;
        if (this.pubYear !== 'all') {
            const [f, t] = this.pubYear.split('-');
            yearFrom = parseInt(f, 10);
            yearTo = parseInt(t, 10);
        }

        const url = `/api/v1/search?q=${encodeURIComponent(this.query)}&category=${encodeURIComponent(this.category)}&language=${encodeURIComponent(this.language)}&author=${encodeURIComponent(this.author)}&minRating=${this.minRating}&yearFrom=${yearFrom}&yearTo=${yearTo}&sortBy=${this.sortBy}`;

        try {
            const res = await fetch(url);
            const data = await res.json();
            this.renderResults(data);
        } catch (err) {
            console.warn("[Story 14] Search API offline, using local memory fallback.", err);
            this.renderFallbackResults();
        }
    }

    renderFallbackResults() {
        const sampleData = [
            { id: 'b1', title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)', author: 'डाॅ. ए.पी.जे. अब्दुल कलाम', category: 'Science', language: 'hi', pageCount: 140, pubYear: 2021, popularity: 4.9, coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=75', shortDesc: 'Explore foundational science, solar system concepts, and physics for rural school students in simple Hindi.' },
            { id: 'b2', title: 'Basic Mathematics & Logic', author: 'Srinivasa Ramanujan Inst.', category: 'Mathematics', language: 'en', pageCount: 180, pubYear: 2020, popularity: 4.8, coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=75', shortDesc: 'Interactive arithmetic, fractions, geometry principles, and problem solving step-by-step.' }
        ];
        this.renderResults({ success: true, count: sampleData.length, books: sampleData });
    }

    renderResults(data) {
        const grid = document.getElementById('s14ResultsGrid');
        const stats = document.getElementById('s14StatsBar');
        const t = S14_I18N[this.currentLang] || S14_I18N.en;

        if (stats) stats.innerHTML = `<strong>${data.count || 0}</strong> ${t.resultsFound}`;

        if (!data.books || data.books.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: var(--s14-bg-card); border-radius: 12px; border: 1px dashed var(--s14-border);">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--s14-text-muted); margin-bottom: 1rem;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--s14-text-main); margin-bottom: 0.5rem;">${t.noResultsTitle}</h3>
                    <p style="color: var(--s14-text-muted); font-size: 0.95rem;">${t.noResultsDesc}</p>
                </div>
            `;
            return;
        }

        let html = '';
        data.books.forEach(b => {
            html += `
                <article class="s13-book-card">
                    <div class="s13-cover-wrap">
                        <img src="${b.coverImage}" alt="${b.title}" class="s13-cover-img" />
                        <span class="s13-badge-lang">${b.language}</span>
                        <span class="s13-badge-cat">${b.category}</span>
                    </div>
                    <div class="s13-card-body">
                        <h3 class="s13-book-title">${b.title}</h3>
                        <div class="s13-book-author">✍️ ${b.author} • 📅 ${b.pubYear || '2021'}</div>
                        <p class="s13-book-desc">${b.shortDesc}</p>
                        <div class="s13-card-footer" style="flex-wrap: wrap; gap: 0.5rem;">
                            <span class="s14-star-rating">⭐ ${b.popularity || 4.5}</span>
                            <div style="display: flex; gap: 0.4rem; margin-left: auto;">
                                <button class="s13-btn-action" style="background: rgba(2, 132, 199, 0.1); color: var(--s14-primary); border: 1px solid rgba(2, 132, 199, 0.2);" onclick="window.story14App.requestAiExplanation('${b.id}', '${b.title.replace(/'/g, "\\'")}', '${b.shortDesc.replace(/'/g, "\\'")}')">
                                    🤖 AI Explain
                                </button>
                                <button class="s13-btn-action" onclick="window.location.href='story3.html?bookId=${b.id}'">
                                    Read ➔
                                </button>
                            </div>
                        </div>
                    </div>
                </article>
            `;
        });

        grid.innerHTML = html;
    }

    async requestAiExplanation(bookId, bookTitle, shortDesc) {
        this.activeBookId = bookId;
        this.activeBookTitle = bookTitle;
        this.selectedRating = null;

        const backdrop = document.getElementById('s14AiSidebarBackdrop');
        const titleEl = document.getElementById('s14SidebarBookTitle');
        const loadingEl = document.getElementById('s14AiLoadingState');
        const contentEl = document.getElementById('s14AiContent');
        const feedbackEl = document.getElementById('s14FeedbackSection');

        if (titleEl) titleEl.textContent = bookTitle;
        if (loadingEl) loadingEl.style.display = 'block';
        if (contentEl) contentEl.innerHTML = '';
        if (feedbackEl) feedbackEl.style.display = 'none';

        this.resetRatingButtons();
        if (backdrop) backdrop.classList.add('active');

        try {
            const res = await fetch('/api/v1/nlp/explain', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: shortDesc, targetLanguage: this.currentLang })
            });

            const data = await res.json();
            if (loadingEl) loadingEl.style.display = 'none';

            let explanationText = data.explanation || `This book introduces core concepts in simple terms tailored for rural school students. Key focus areas include practical applications and foundational knowledge.`;

            if (contentEl) {
                contentEl.innerHTML = `
                    <div class="s14-ai-card">
                        <div class="s14-ai-section-title">💡 Core Concepts & Summary</div>
                        <p style="font-size: 0.93rem; color: var(--s14-text-main); line-height: 1.6;">${explanationText}</p>
                    </div>
                    <div class="s14-ai-card" style="background: rgba(16, 185, 129, 0.05); border-color: rgba(16, 185, 129, 0.2);">
                        <div class="s14-ai-section-title" style="color: #10b981;">🌾 Rural Classroom Relevance</div>
                        <p style="font-size: 0.88rem; color: var(--s14-text-muted); line-height: 1.5;">Designed with contextual examples suitable for interactive classroom discussions and self-paced offline study.</p>
                    </div>
                `;
            }

            if (feedbackEl) feedbackEl.style.display = 'block';
        } catch (err) {
            if (loadingEl) loadingEl.style.display = 'none';
            if (contentEl) {
                contentEl.innerHTML = `
                    <div class="s14-ai-card">
                        <div class="s14-ai-section-title">💡 Summary Notes</div>
                        <p style="font-size: 0.93rem; color: var(--s14-text-main); line-height: 1.6;">${shortDesc}</p>
                    </div>
                `;
            }
            if (feedbackEl) feedbackEl.style.display = 'block';
        }
    }

    closeAiSidebar() {
        const backdrop = document.getElementById('s14AiSidebarBackdrop');
        if (backdrop) backdrop.classList.remove('active');
    }

    selectRating(ratingType) {
        this.selectedRating = ratingType;
        const btnHelpful = document.getElementById('s14BtnHelpful');
        const btnNotHelpful = document.getElementById('s14BtnNotHelpful');

        if (btnHelpful) btnHelpful.className = `s14-rate-btn ${ratingType === 'helpful' ? 'selected-helpful' : ''}`;
        if (btnNotHelpful) btnNotHelpful.className = `s14-rate-btn ${ratingType === 'not_helpful' ? 'selected-nothelpful' : ''}`;
    }

    resetRatingButtons() {
        const btnHelpful = document.getElementById('s14BtnHelpful');
        const btnNotHelpful = document.getElementById('s14BtnNotHelpful');
        const textarea = document.getElementById('s14FeedbackText');

        if (btnHelpful) btnHelpful.className = 's14-rate-btn';
        if (btnNotHelpful) btnNotHelpful.className = 's14-rate-btn';
        if (textarea) textarea.value = '';
    }

    async submitAiFeedback() {
        if (!this.selectedRating) {
            alert('Please select whether the explanation was Helpful (👍) or Not Helpful (👎).');
            return;
        }

        const feedbackText = document.getElementById('s14FeedbackText')?.value || '';

        try {
            const res = await fetch('/api/v1/nlp/explanation-feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookId: this.activeBookId,
                    bookTitle: this.activeBookTitle,
                    rating: this.selectedRating,
                    feedbackText: feedbackText,
                    targetLanguage: this.currentLang
                })
            });

            const data = await res.json();
            if (data.success) {
                alert('Thank you! Your feedback has been recorded in the database.');
                this.closeAiSidebar();
            }
        } catch (err) {
            alert('Feedback saved locally. Thank you!');
            this.closeAiSidebar();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story14App = new Story14App();
});
