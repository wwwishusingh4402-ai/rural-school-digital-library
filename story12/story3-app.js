/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 3: OFFLINE READER APP ENGINE
 */

let readerState = {
    allBooks: [],
    filterMode: 'all', // 'all' or 'cached'
    currentBook: null,
    currentBookContent: null,
    currentChapterIndex: 0,
    currentPageIndex: 0,
    fontSize: 18,
    readerTheme: 'light'
};

const readerElements = {};

document.addEventListener('DOMContentLoaded', () => {
    cacheReaderElements();
    setupReaderEventListeners();
    refreshOfflineDashboard();
});

function cacheReaderElements() {
    readerElements.readerBooksGrid = document.getElementById('readerBooksGrid');
    readerElements.statCachedBooks = document.getElementById('statCachedBooks');
    readerElements.statStorageUsed = document.getElementById('statStorageUsed');
    readerElements.statSyncStatus = document.getElementById('statSyncStatus');
    readerElements.cachedOnlyCount = document.getElementById('cachedOnlyCount');
    readerElements.offlineNoticeBanner = document.getElementById('offlineNoticeBanner');

    // Controls
    readerElements.networkToggleBtn = document.getElementById('networkToggleBtn');
    readerElements.networkDot = document.getElementById('networkDot');
    readerElements.networkStateText = document.getElementById('networkStateText');
    readerElements.tabAllBooksBtn = document.getElementById('tabAllBooksBtn');
    readerElements.tabCachedOnlyBtn = document.getElementById('tabCachedOnlyBtn');

    // Reader Modal Elements
    readerElements.readerModalBackdrop = document.getElementById('readerModalBackdrop');
    readerElements.readerTitle = document.getElementById('readerTitle');
    readerElements.readerChapterSub = document.getElementById('readerChapterSub');
    readerElements.readerCanvas = document.getElementById('readerCanvas');
    readerElements.pageContentArea = document.getElementById('pageContentArea');
    readerElements.missingFileCard = document.getElementById('missingFileCard');
    readerElements.errorTitle = document.getElementById('errorTitle');
    readerElements.errorMessage = document.getElementById('errorMessage');
    readerElements.retryDownloadBtn = document.getElementById('retryDownloadBtn');

    // TOC
    readerElements.tocDrawer = document.getElementById('tocDrawer');
    readerElements.tocList = document.getElementById('tocList');

    // Reader Nav
    readerElements.prevPageBtn = document.getElementById('prevPageBtn');
    readerElements.nextPageBtn = document.getElementById('nextPageBtn');
    readerElements.currentPageNum = document.getElementById('currentPageNum');
    readerElements.totalPagesNum = document.getElementById('totalPagesNum');
    readerElements.readingPercentText = document.getElementById('readingPercentText');
    readerElements.pageSlider = document.getElementById('pageSlider');
    readerElements.fontSizeVal = document.getElementById('fontSizeVal');
    readerElements.readerStatusText = document.getElementById('readerStatusText');
}

function refreshOfflineDashboard() {
    const savedBooks = JSON.parse(localStorage.getItem('rural_lib_books') || '[]');
    readerState.allBooks = savedBooks;

    const cachedList = window.offlineCacheEngine.getCachedBooks();
    const storageMb = window.offlineCacheEngine.getTotalCacheSizeMb();

    readerElements.statCachedBooks.textContent = cachedList.length;
    readerElements.statStorageUsed.textContent = `${storageMb} MB`;
    readerElements.cachedOnlyCount.textContent = cachedList.length;

    renderReaderBooksGrid();
    updateNetworkStatusUI();
}

function updateNetworkStatusUI() {
    const isOnline = window.offlineCacheEngine.isOnline();

    if (isOnline) {
        readerElements.networkDot.style.backgroundColor = '#10b981';
        readerElements.networkStateText.textContent = 'Online Mode';
        readerElements.offlineNoticeBanner.style.display = 'none';
        if (readerElements.readerStatusText) readerElements.readerStatusText.textContent = 'Online Live Sync';
    } else {
        readerElements.networkDot.style.backgroundColor = '#f59e0b';
        readerElements.networkStateText.textContent = 'Offline Mode';
        readerElements.offlineNoticeBanner.style.display = 'flex';
        if (readerElements.readerStatusText) readerElements.readerStatusText.textContent = 'Offline Cache Mode';
    }
}

function setupReaderEventListeners() {
    // Listen to network state events
    window.addEventListener('networkstatechange', (e) => {
        updateNetworkStatusUI();
        if (e.detail.isOnline) {
            showToast('🌐 Internet Restored: Online sync active!', 'success');
        } else {
            showToast('📡 Network Disconnected: Reading from offline cache.', 'info');
        }
    });

    window.addEventListener('readingsynced', (e) => {
        showToast(`☁️ Cloud Sync: Updated reading progress for ${e.detail.syncedCount} offline sessions!`, 'success');
    });

    // Network Simulator Toggle
    readerElements.networkToggleBtn.addEventListener('click', () => {
        const currentState = window.offlineCacheEngine.isOnline();
        window.offlineCacheEngine.setSimulatedNetwork(!currentState);
    });

    document.getElementById('reconnectSimBtn').addEventListener('click', () => {
        window.offlineCacheEngine.setSimulatedNetwork(true);
    });

    // Shelf Tab Filtering
    readerElements.tabAllBooksBtn.addEventListener('click', () => {
        readerState.filterMode = 'all';
        readerElements.tabAllBooksBtn.classList.add('active');
        readerElements.tabCachedOnlyBtn.classList.remove('active');
        renderReaderBooksGrid();
    });

    readerElements.tabCachedOnlyBtn.addEventListener('click', () => {
        readerState.filterMode = 'cached';
        readerElements.tabCachedOnlyBtn.classList.add('active');
        readerElements.tabAllBooksBtn.classList.remove('active');
        renderReaderBooksGrid();
    });

    // Clear Offline Cache
    document.getElementById('clearAllCacheBtn').addEventListener('click', () => {
        if (confirm("Are you sure you want to clear all offline cached books from local storage?")) {
            localStorage.removeItem('rural_lib_offline_books');
            localStorage.removeItem('rural_lib_reading_progress');
            refreshOfflineDashboard();
            showToast("Offline cache cleared.", 'info');
        }
    });

    document.getElementById('openReaderDemoBtn').addEventListener('click', () => {
        openEbookReader('book-101');
    });

    // E-Book Reader Controls
    document.getElementById('closeReaderBtn').addEventListener('click', closeEbookReader);
    readerElements.prevPageBtn.addEventListener('click', goToPreviousPage);
    readerElements.nextPageBtn.addEventListener('click', goToNextPage);

    readerElements.pageSlider.addEventListener('input', (e) => {
        const targetPage = parseInt(e.target.value, 10);
        jumpToPageNumber(targetPage);
    });

    // Font Sizing
    document.getElementById('fontSmallerBtn').addEventListener('click', () => changeReaderFontSize(-2));
    document.getElementById('fontLargerBtn').addEventListener('click', () => changeReaderFontSize(2));

    // Reader Theme Switcher
    const themeChips = document.querySelectorAll('.theme-chip');
    themeChips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            const theme = e.target.getAttribute('data-reader-theme');
            setReaderTheme(theme);
        });
    });

    // TOC Drawer
    document.getElementById('toggleTocBtn').addEventListener('click', () => readerElements.tocDrawer.classList.toggle('active'));
    document.getElementById('closeTocBtn').addEventListener('click', () => readerElements.tocDrawer.classList.remove('active'));

    // Keyboard Arrow Navigation
    document.addEventListener('keydown', (e) => {
        if (!readerElements.readerModalBackdrop.classList.contains('active')) return;
        if (e.key === 'ArrowLeft') goToPreviousPage();
        if (e.key === 'ArrowRight') goToNextPage();
        if (e.key === 'Escape') closeEbookReader();
    });

    // Theme Toggle
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('rural_lib_theme', next);
        });
    }
}

function renderReaderBooksGrid() {
    const cachedBooksMap = {};
    window.offlineCacheEngine.getCachedBooks().forEach(b => {
        cachedBooksMap[b.id] = b;
    });

    let displayBooks = readerState.allBooks;
    if (readerState.filterMode === 'cached') {
        displayBooks = displayBooks.filter(b => cachedBooksMap[b.id]);
    }

    if (displayBooks.length === 0) {
        readerElements.readerBooksGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="empty-icon">📖</div>
                <h3>No Books Found for Reader</h3>
                <p>Download books to read them offline in rural learning centers.</p>
            </div>
        `;
        return;
    }

    readerElements.readerBooksGrid.innerHTML = displayBooks.map(book => {
        const isCached = !!cachedBooksMap[book.id];
        const progress = window.offlineCacheEngine.getReadingProgress(book.id);

        return `
            <div class="book-card" data-id="${book.id}">
                <div class="card-cover-wrap">
                    <img src="${book.coverUrl}" alt="${escapeHtml(book.title)}" onerror="this.src='https://via.placeholder.com/200x280/1a365d/ffffff?text=Cover'">
                    <span class="badge ${isCached ? 'status-available' : 'status-low'}" style="position:absolute; top:10px; right:10px;">
                        ${isCached ? '💾 Cached Offline' : '☁️ Cloud File'}
                    </span>
                </div>

                <div class="card-body">
                    <div class="card-category">${escapeHtml(book.category)}</div>
                    <h3 class="card-title">${escapeHtml(book.title)}</h3>
                    <div class="card-author">by ${escapeHtml(book.author)}</div>

                    <div style="font-size:0.78rem; color:var(--text-muted); margin-top: auto;">
                        Reading Progress: <strong>${progress.percentage || 0}%</strong> (Page ${progress.pageNumber || 1})
                    </div>
                </div>

                <div class="card-actions">
                    <button class="btn btn-sm ${isCached ? 'btn-primary' : 'btn-outline'}" onclick="openEbookReader('${book.id}')">
                        <span>${isCached ? '📖 Read Book' : '🔍 Open Preview'}</span>
                    </button>

                    ${!isCached ? `
                        <button class="btn btn-sm btn-outline" onclick="downloadBookForOffline('${book.id}')" title="Download for offline reading">
                            <span>📥 Download</span>
                        </button>
                    ` : `
                        <button class="btn btn-sm btn-danger-soft" onclick="removeBookCache('${book.id}')" title="Remove local cache">
                            <span>Clear Cache</span>
                        </button>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

async function downloadBookForOffline(bookId) {
    const book = readerState.allBooks.find(b => b.id === bookId);
    if (!book) return;

    try {
        showToast(`Downloading "${book.title}" for offline reading...`, 'info');
        await window.offlineCacheEngine.downloadBookForOffline(book);
        showToast(`"${book.title}" saved locally! Available offline anytime.`, 'success');
        refreshOfflineDashboard();
    } catch (err) {
        showToast(`Download failed: ${err.message}`, 'danger');
    }
}

function removeBookCache(bookId) {
    window.offlineCacheEngine.removeBookCache(bookId);
    refreshOfflineDashboard();
    showToast("Cleared book cache from local storage.", 'info');
}

/* ==========================================================================
   OFFLINE E-BOOK READER CORE MECHANICS
   ========================================================================== */
function openEbookReader(bookId) {
    const book = readerState.allBooks.find(b => b.id === bookId) || { id: bookId, title: "Panchatantra Stories" };
    readerState.currentBook = book;
    readerElements.readerTitle.textContent = book.title;

    try {
        // Fetch cached content (Will throw handled error if missing or corrupted)
        const content = window.offlineCacheEngine.getBookContent(bookId);
        readerState.currentBookContent = content;

        // Load saved reading progress position
        const progress = window.offlineCacheEngine.getReadingProgress(bookId);
        readerState.currentChapterIndex = 0;
        readerState.currentPageIndex = Math.max(0, (progress.pageNumber || 1) - 1);

        readerElements.missingFileCard.style.display = 'none';
        readerElements.pageContentArea.style.display = 'block';

        renderChapterToc();
        renderCurrentPage();
    } catch (err) {
        // Missing or Corrupted File Handling
        readerElements.pageContentArea.style.display = 'none';
        readerElements.missingFileCard.style.display = 'block';

        if (err.message.startsWith("OFFLINE_MISSING_FILE")) {
            readerElements.errorTitle.textContent = "📡 Offline: Book Not Downloaded";
            readerElements.errorMessage.textContent = "This book has not been cached on this device yet. You are currently offline. Connect to the internet to download it.";
            readerElements.retryDownloadBtn.style.display = 'none';
        } else {
            readerElements.errorTitle.textContent = "⚠️ File Missing or Corrupted";
            readerElements.errorMessage.textContent = err.message;
            readerElements.retryDownloadBtn.style.display = 'inline-flex';
            readerElements.retryDownloadBtn.onclick = () => {
                downloadBookForOffline(bookId).then(() => openEbookReader(bookId));
            };
        }
    }

    readerElements.readerModalBackdrop.classList.add('active');
}

function closeEbookReader() {
    readerElements.readerModalBackdrop.classList.remove('active');
    readerElements.tocDrawer.classList.remove('active');
    refreshOfflineDashboard();
}

function renderChapterToc() {
    if (!readerState.currentBookContent || !readerState.currentBookContent.chapters) return;
    const chapters = readerState.currentBookContent.chapters;

    readerElements.tocList.innerHTML = chapters.map((ch, idx) => `
        <div class="toc-item ${idx === readerState.currentChapterIndex ? 'active' : ''}" onclick="jumpToChapter(${idx})">
            ${escapeHtml(ch.title)}
        </div>
    `).join('');
}

function jumpToChapter(chIndex) {
    readerState.currentChapterIndex = chIndex;
    readerState.currentPageIndex = 0;
    renderChapterToc();
    renderCurrentPage();
    readerElements.tocDrawer.classList.remove('active');
}

function getAllFlatPages() {
    if (!readerState.currentBookContent) return [];
    const allPages = [];
    readerState.currentBookContent.chapters.forEach(ch => {
        ch.pages.forEach(p => {
            allPages.push({ ...p, chapterTitle: ch.title });
        });
    });
    return allPages;
}

function renderCurrentPage() {
    const flatPages = getAllFlatPages();
    if (flatPages.length === 0) return;

    const pageIndex = Math.min(readerState.currentPageIndex, flatPages.length - 1);
    readerState.currentPageIndex = Math.max(0, pageIndex);

    const currentPage = flatPages[readerState.currentPageIndex];
    readerElements.readerChapterSub.textContent = currentPage.chapterTitle || 'Chapter Reading';

    // Render HTML Text Content
    readerElements.pageContentArea.innerHTML = currentPage.text;

    // Update Slider & Page Counters
    const totalPages = flatPages.length;
    const pageNum = readerState.currentPageIndex + 1;

    readerElements.currentPageNum.textContent = pageNum;
    readerElements.totalPagesNum.textContent = totalPages;
    readerElements.pageSlider.max = totalPages;
    readerElements.pageSlider.value = pageNum;

    const percent = Math.round((pageNum / totalPages) * 100);
    readerElements.readingPercentText.textContent = `${percent}%`;

    // Disable/Enable Nav Buttons
    readerElements.prevPageBtn.disabled = pageNum === 1;
    readerElements.nextPageBtn.disabled = pageNum === totalPages;

    // Save progress to offline cache
    window.offlineCacheEngine.saveReadingProgress(
        readerState.currentBook.id,
        pageNum,
        totalPages,
        currentPage.chapterTitle
    );
}

function goToNextPage() {
    const flatPages = getAllFlatPages();
    if (readerState.currentPageIndex < flatPages.length - 1) {
        readerState.currentPageIndex++;
        renderCurrentPage();
    }
}

function goToPreviousPage() {
    if (readerState.currentPageIndex > 0) {
        readerState.currentPageIndex--;
        renderCurrentPage();
    }
}

function jumpToPageNumber(pageNum) {
    readerState.currentPageIndex = pageNum - 1;
    renderCurrentPage();
}

function changeReaderFontSize(delta) {
    readerState.fontSize = Math.min(32, Math.max(14, readerState.fontSize + delta));
    readerElements.pageContentArea.style.fontSize = `${readerState.fontSize}px`;
    readerElements.fontSizeVal.textContent = `${readerState.fontSize}px`;
}

function setReaderTheme(theme) {
    readerState.readerTheme = theme;
    readerElements.readerCanvas.setAttribute('data-reader-theme', theme);

    document.querySelectorAll('.theme-chip').forEach(chip => {
        chip.classList.toggle('active', chip.getAttribute('data-reader-theme') === theme);
    });
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">${type === 'success' ? '✓' : 'ℹ️'}</div>
        <div class="toast-content">
            <div class="toast-title">${type.toUpperCase()}</div>
            <div class="toast-message">${escapeHtml(message)}</div>
        </div>
    `;

    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, match => {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return map[match];
    });
}
