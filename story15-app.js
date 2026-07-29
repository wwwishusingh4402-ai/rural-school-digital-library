/**
 * Story 15 Client Application Engine
 * Offline Distraction-Free Reader, Font Size Adjustment, Theme Controller & Corrupted File Recovery
 */

const S15_SAMPLE_BOOKS = {
    'b1': {
        title: 'विज्ञान ज्ञान - भाग १ (Science Discoveries)',
        author: 'डाॅ. ए.पी.जे. अब्दुल कलाम',
        totalPages: 5,
        pages: [
            { pageNum: 1, title: 'अध्याय १: सौरमंडल और ग्रह (Solar System)', text: 'सौरमंडल सूर्य और उसकी परिक्रमा करने वाले खगोलीय पिंडों का समूह है। इसमें आठ मुख्य ग्रह, उनके उपग्रह और कई छोटे पिंड शामिल हैं। सूर्य सौरमंडल का केंद्र है जो विशाल ऊर्जा उत्पन्न करता है।' },
            { pageNum: 2, title: 'अध्याय २: प्रकाश का परावर्तन (Reflections)', text: 'जब प्रकाश की किरण किसी चिकनी सतह पर पड़ती है, तो वह टकराकर वापस लौटती है। इस घटना को प्रकाश का परावर्तन कहते हैं। हमारे जीवन में समतल दर्पण इसी सिद्धांत पर काम करते हैं।' },
            { pageNum: 3, title: 'अध्याय ३: जल चक्र और वर्षा (Water Cycle)', text: 'सूर्य की गर्मी से नदियों और समुद्र का पानी भाप बनकर उड़ता है। यह भाप ऊपर जाकर ठंडी होती है और बादलों का रूप लेती है, जो बाद में वर्षा के रूप में धरातल पर लौटती है।' },
            { pageNum: 4, title: 'अध्याय ४: पौधे और प्रकाश संश्लेषण (Photosynthesis)', text: 'हरे पौधे सूर्य के प्रकाश, जल और कार्बन डाइऑक्साइड की उपस्थिति में अपना भोजन स्वयं बनाते हैं। इस प्रक्रिया में ऑक्सीजन गैस बाहर निकलती है जो जीवन के लिए अनिवार्य है।' },
            { pageNum: 5, title: 'अध्याय ५: ऊर्जा के नवीकरणीय स्रोत (Renewable Energy)', text: 'सौर ऊर्जा, पवन ऊर्जा और जल ऊर्जा कभी समाप्त न होने वाले ऊर्जा स्रोत हैं। ग्रामीण क्षेत्रों में सौर लैंप और बायोगैस संयंत्र पर्यावरण अनुकूल विकल्प प्रदान करते हैं।' }
        ]
    },
    'b2': {
        title: 'Basic Mathematics & Logic',
        author: 'Srinivasa Ramanujan Inst.',
        totalPages: 4,
        pages: [
            { pageNum: 1, title: 'Chapter 1: Number Systems & Fractions', text: 'Natural numbers start from 1, while whole numbers include 0. Fractions represent equal parts of a whole value. Understanding numerators and denominators helps in daily computations.' },
            { pageNum: 2, title: 'Chapter 2: Fundamentals of Algebra', text: 'Algebra uses symbols and letters to represent numbers in formulas. Variables like x and y allow us to solve unknown equations step by step.' },
            { pageNum: 3, title: 'Chapter 3: Geometry & Perimeter Calculation', text: 'Geometry studies shapes, sizes, and dimensions. The perimeter of a rectangle is calculated as 2 × (Length + Width).' },
            { pageNum: 4, title: 'Chapter 4: Data Interpretation & Charts', text: 'Bar graphs and pie charts visually present complex information. Interpreting tables enables students to analyze agricultural yields and weather patterns.' }
        ]
    }
};

class Story15App {
    constructor() {
        this.currentBookId = 'b1';
        this.currentPage = 1;
        this.fontSize = 17; // default px
        this.readerTheme = 'light';
        this.isCorruptedState = false;

        this.init();
    }

    init() {
        this.loadPreferences();
        this.bindEvents();
        this.loadBook(this.currentBookId);
        this.setupKeyboardNav();
    }

    bindEvents() {
        const fontInc = document.getElementById('s15FontIncrease');
        const fontDec = document.getElementById('s15FontDecrease');
        const themeSelect = document.getElementById('s15ThemeSelect');
        const bookSelect = document.getElementById('s15BookSelect');

        if (fontInc) fontInc.addEventListener('click', () => this.changeFontSize(2));
        if (fontDec) fontDec.addEventListener('click', () => this.changeFontSize(-2));

        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.setTheme(e.target.value);
            });
        }

        if (bookSelect) {
            bookSelect.addEventListener('change', (e) => {
                if (e.target.value === 'corrupted') {
                    this.triggerCorruptedState();
                } else {
                    this.isCorruptedState = false;
                    this.loadBook(e.target.value);
                }
            });
        }
    }

    setupKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'PageDown') {
                this.nextPage();
            } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
                this.prevPage();
            }
        });
    }

    loadPreferences() {
        const savedFont = localStorage.getItem('s15_font_size');
        const savedTheme = localStorage.getItem('s15_reader_theme');

        if (savedFont) this.fontSize = parseInt(savedFont, 10);
        if (savedTheme) this.readerTheme = savedTheme;

        this.applyFontSize();
        this.setTheme(this.readerTheme);

        const themeSelect = document.getElementById('s15ThemeSelect');
        if (themeSelect) themeSelect.value = this.readerTheme;
    }

    changeFontSize(delta) {
        this.fontSize = Math.min(26, Math.max(13, this.fontSize + delta));
        localStorage.setItem('s15_font_size', this.fontSize);
        this.applyFontSize();
    }

    applyFontSize() {
        document.documentElement.style.setProperty('--s15-font-size', `${this.fontSize}px`);
        const label = document.getElementById('s15FontSizeLabel');
        if (label) label.textContent = `${this.fontSize}px`;
    }

    setTheme(theme) {
        this.readerTheme = theme;
        localStorage.setItem('s15_reader_theme', theme);
        const wrapper = document.getElementById('s15ReaderWrapper');
        if (wrapper) wrapper.setAttribute('data-reader-theme', theme);
    }

    loadBook(bookId) {
        this.currentBookId = bookId;
        const bookData = S15_SAMPLE_BOOKS[bookId] || S15_SAMPLE_BOOKS['b1'];

        // Restore saved reading progress from LocalStorage
        const savedProgress = localStorage.getItem(`s15_progress_${bookId}`);
        this.currentPage = savedProgress ? parseInt(savedProgress, 10) : 1;

        const titleEl = document.getElementById('s15BookTitleHeader');
        if (titleEl) titleEl.textContent = bookData.title;

        this.renderPage();
    }

    renderPage() {
        const errorView = document.getElementById('s15ErrorView');
        const readerFrame = document.getElementById('s15ReaderFrame');
        const navBar = document.getElementById('s15NavBar');

        if (this.isCorruptedState) {
            if (errorView) errorView.style.display = 'block';
            if (readerFrame) readerFrame.style.display = 'none';
            if (navBar) navBar.style.display = 'none';
            return;
        }

        if (errorView) errorView.style.display = 'none';
        if (readerFrame) readerFrame.style.display = 'block';
        if (navBar) navBar.style.display = 'flex';

        const bookData = S15_SAMPLE_BOOKS[this.currentBookId] || S15_SAMPLE_BOOKS['b1'];
        const pageData = bookData.pages[this.currentPage - 1] || bookData.pages[0];

        const contentEl = document.getElementById('s15PageContent');
        if (contentEl) {
            contentEl.innerHTML = `
                <h3>${pageData.title}</h3>
                <p>${pageData.text}</p>
            `;
        }

        // Save page progress locally
        localStorage.setItem(`s15_progress_${this.currentBookId}`, this.currentPage);
        this.syncProgressToBackend(this.currentBookId, bookData.title, this.currentPage, bookData.totalPages);

        this.updateNavigationUI(bookData.totalPages);
    }

    updateNavigationUI(totalPages) {
        const prevBtn = document.getElementById('s15PrevBtn');
        const nextBtn = document.getElementById('s15NextBtn');
        const statusEl = document.getElementById('s15PageStatus');
        const fillEl = document.getElementById('s15ProgressFill');

        if (prevBtn) prevBtn.disabled = this.currentPage <= 1;
        if (nextBtn) nextBtn.disabled = this.currentPage >= totalPages;

        if (statusEl) statusEl.textContent = `Page ${this.currentPage} of ${totalPages}`;

        const percentage = Math.round((this.currentPage / totalPages) * 100);
        if (fillEl) fillEl.style.width = `${percentage}%`;
    }

    nextPage() {
        const bookData = S15_SAMPLE_BOOKS[this.currentBookId];
        if (bookData && this.currentPage < bookData.totalPages) {
            this.currentPage++;
            this.renderPage();
        }
    }

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderPage();
        }
    }

    triggerCorruptedState() {
        this.isCorruptedState = true;
        this.renderPage();
    }

    repairAndRecover() {
        this.isCorruptedState = false;
        const bookSelect = document.getElementById('s15BookSelect');
        if (bookSelect) bookSelect.value = 'b1';
        this.loadBook('b1');
        alert('File structure repaired! Book content restored successfully.');
    }

    async syncProgressToBackend(bookId, bookTitle, currentPage, totalPages) {
        try {
            await fetch('/api/v1/progress/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: 'STUDENT_001',
                    studentName: 'Rohan Kumar',
                    bookId,
                    bookTitle,
                    currentPage,
                    totalPages
                })
            });
        } catch (err) {
            console.log('[Offline Mode] Network offline. Reading progress cached in LocalStorage.');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story15App = new Story15App();
});
