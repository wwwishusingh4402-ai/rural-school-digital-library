/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 9: PROGRESS UPDATE MECHANISM ENGINE
 */

const BOOK_PAGES = {
    book_001: [
        "Solar water distillation uses pure sunlight energy to evaporate clean water from dirty village pond water...",
        "Page 2: Liquid water absorbs solar thermal energy and evaporates into steam, leaving mud and salt at the bottom.",
        "Page 3: Pure steam rises and touches the cold inclined glass sheet, condensing into clean water drops.",
        "Page 4: Condensed pure water drops slide down into the collection groove without requiring any electricity.",
        "Page 5: Summary: Villages can construct solar stills using local plastic, glass, and stones for clean drinking water."
    ],
    book_002: [
        "Page 1: Vedic math provides ancient Indian mental calculation shortcuts for lightning fast multiplication.",
        "Page 2: Shortcut for 11: Separate the digits apart, add them together, and place the sum in the middle.",
        "Page 3: Example: Multiply 45 by 11. Separate 4 and 5. Add (4+5=9). Answer: 495!",
        "Page 4: Vertically and Crosswise method (Urdhva Tiryagbhyam) for multiplying two 2-digit numbers.",
        "Page 5: Practice exercises for mental digit addition and subtraction without paper and pen."
    ]
};

let story9State = {
    activeBookId: 'book_001',
    activeBookTitle: 'Solar Water Purifier for Villages',
    currentPage: 1,
    totalPages: 5,
    simulatedOnline: true,
    totalSyncCount: 0,
    lastPayload: null
};

const story9Elements = {};

document.addEventListener('DOMContentLoaded', () => {
    cacheStory9Elements();
    setupStory9EventListeners();
    updateCanvasDisplay();
    renderQueueTable();
});

function cacheStory9Elements() {
    story9Elements.syncStatusBadge = document.getElementById('syncStatusBadge');
    story9Elements.syncStatusText = document.getElementById('syncStatusText');
    story9Elements.statSyncStatus = document.getElementById('statSyncStatus');
    story9Elements.statQueueCount = document.getElementById('statQueueCount');
    story9Elements.statSyncCount = document.getElementById('statSyncCount');
    story9Elements.toggleNetworkSimulatorBtn = document.getElementById('toggleNetworkSimulatorBtn');

    // Canvas
    story9Elements.trackBookSelect = document.getElementById('trackBookSelect');
    story9Elements.canvasBookTitle = document.getElementById('canvasBookTitle');
    story9Elements.canvasPageBadge = document.getElementById('canvasPageBadge');
    story9Elements.canvasTextContent = document.getElementById('canvasTextContent');
    story9Elements.canvasProgressFill = document.getElementById('canvasProgressFill');
    story9Elements.canvasPctText = document.getElementById('canvasPctText');
    story9Elements.lastSyncTimeText = document.getElementById('lastSyncTimeText');
    story9Elements.btnPagePrev = document.getElementById('btnPagePrev');
    story9Elements.btnPageNext = document.getElementById('btnPageNext');

    // Inspector & Queue
    story9Elements.syncPayloadBadge = document.getElementById('syncPayloadBadge');
    story9Elements.syncJsonViewer = document.getElementById('syncJsonViewer');
    story9Elements.syncQueueTableBody = document.getElementById('syncQueueTableBody');
}

function setupStory9EventListeners() {
    // Book Select Change
    story9Elements.trackBookSelect.addEventListener('change', (e) => {
        const opt = e.target.selectedOptions[0];
        story9State.activeBookId = e.target.value;
        story9State.activeBookTitle = opt.getAttribute('data-title');
        story9State.totalPages = parseInt(opt.getAttribute('data-total'), 10) || 5;
        story9State.currentPage = 1;
        updateCanvasDisplay();
        autoTrackReadingProgress();
    });

    // Page Navigation
    story9Elements.btnPagePrev.addEventListener('click', () => {
        if (story9State.currentPage > 1) {
            story9State.currentPage--;
            updateCanvasDisplay();
            autoTrackReadingProgress();
        }
    });

    story9Elements.btnPageNext.addEventListener('click', () => {
        if (story9State.currentPage < story9State.totalPages) {
            story9State.currentPage++;
            updateCanvasDisplay();
            autoTrackReadingProgress();
        }
    });

    // Toggle Network Simulator (Online vs Offline queueing)
    story9Elements.toggleNetworkSimulatorBtn.addEventListener('click', () => {
        story9State.simulatedOnline = !story9State.simulatedOnline;
        window.progressSyncEngine.handleNetworkStatusChange(story9State.simulatedOnline);

        if (story9State.simulatedOnline) {
            story9Elements.toggleNetworkSimulatorBtn.innerHTML = `<span>🌐 Network Mode: ONLINE</span>`;
            story9Elements.syncStatusBadge.className = 'status-indicator online';
            story9Elements.syncStatusText.textContent = `Cloud Sync: Active`;
            story9Elements.statSyncStatus.textContent = `ONLINE`;
            showToast('Network restored! Auto-flushing queued offline progress...', 'success');
        } else {
            story9Elements.toggleNetworkSimulatorBtn.innerHTML = `<span>📴 Network Mode: OFFLINE</span>`;
            story9Elements.syncStatusBadge.className = 'status-indicator low';
            story9Elements.syncStatusText.textContent = `Offline: Queueing Updates`;
            story9Elements.statSyncStatus.textContent = `OFFLINE`;
            showToast('Network offline. Reading updates will queue locally.', 'info');
        }
    });

    // Flush Queue Button
    document.getElementById('flushQueueBtn').addEventListener('click', async () => {
        const res = await window.progressSyncEngine.flushQueuedProgress();
        renderQueueTable();
        showToast(`Flushed ${res.syncedCount || 0} offline progress updates to MongoDB!`, 'success');
    });

    document.getElementById('copySyncJsonBtn').addEventListener('click', () => {
        if (!story9State.lastPayload) return;
        navigator.clipboard.writeText(JSON.stringify(story9State.lastPayload, null, 2));
        showToast('Copied progress payload to clipboard!', 'info');
    });

    // Custom Event Listeners from SyncEngine
    window.addEventListener('progressQueueUpdated', () => renderQueueTable());
    window.addEventListener('progressQueueFlushed', () => renderQueueTable());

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

function updateCanvasDisplay() {
    const page = story9State.currentPage;
    const total = story9State.totalPages;
    const pct = Math.min(100, Math.round((page / total) * 100));

    story9Elements.canvasBookTitle.textContent = story9State.activeBookTitle;
    story9Elements.canvasPageBadge.textContent = `Page ${page} of ${total}`;
    story9Elements.canvasProgressFill.style.width = `${pct}%`;
    story9Elements.canvasPctText.textContent = `${pct}% Complete`;

    story9Elements.btnPagePrev.disabled = page === 1;
    story9Elements.btnPageNext.disabled = page === total;

    const pagesArr = BOOK_PAGES[story9State.activeBookId] || BOOK_PAGES.book_001;
    const textSnippet = pagesArr[page - 1] || `Reading content snippet for Page ${page} of ${story9State.activeBookTitle}...`;
    story9Elements.canvasTextContent.innerHTML = `<p>${escapeHtml(textSnippet)}</p>`;
}

/**
 * AUTO-TRACK READING PROGRESS (Fires on Page Turn)
 */
async function autoTrackReadingProgress() {
    const res = await window.progressSyncEngine.trackProgress(
        'STUDENT_001',
        'Rohan Kumar',
        story9State.activeBookId,
        story9State.activeBookTitle,
        story9State.currentPage,
        story9State.totalPages
    );

    story9State.lastPayload = res;
    story9State.totalSyncCount++;
    story9Elements.statSyncCount.textContent = story9State.totalSyncCount;
    story9Elements.lastSyncTimeText.textContent = `Last synced: ${new Date().toLocaleTimeString()}`;

    if (res.queued) {
        story9Elements.syncPayloadBadge.textContent = 'Queued Offline (200 Pending)';
        story9Elements.syncPayloadBadge.style.borderColor = 'var(--accent-amber)';
        story9Elements.syncPayloadBadge.style.color = 'var(--accent-amber)';
    } else {
        story9Elements.syncPayloadBadge.textContent = 'Auto-Synced (200 OK)';
        story9Elements.syncPayloadBadge.style.borderColor = 'var(--accent-teal)';
        story9Elements.syncPayloadBadge.style.color = 'var(--accent-teal)';
    }

    story9Elements.syncJsonViewer.innerHTML = `<code>${escapeHtml(JSON.stringify(res, null, 2))}</code>`;
    renderQueueTable();
}

function renderQueueTable() {
    const queue = window.progressSyncEngine.getQueuedUpdates();
    story9Elements.statQueueCount.textContent = `${queue.length} Pending`;

    if (queue.length === 0) {
        story9Elements.syncQueueTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center" style="padding: 20px; color: var(--text-muted);">
                    No offline progress updates pending. Cloud sync is active!
                </td>
            </tr>
        `;
        return;
    }

    story9Elements.syncQueueTableBody.innerHTML = queue.map(q => `
        <tr>
            <td><strong>${escapeHtml(q.bookTitle)}</strong></td>
            <td>${escapeHtml(q.studentId)}</td>
            <td><span style="font-family:monospace;">Page ${q.currentPage} of ${q.totalPages}</span></td>
            <td><strong>${q.readingPercentage}%</strong></td>
            <td><span class="offline-ready-badge" style="background-color:#fffbe0; color:#b45309; border-color:#fde68a;">⚡ Queued Offline</span></td>
            <td style="font-size:0.8rem; color:var(--text-muted);">${new Date(q.timestamp).toLocaleTimeString()}</td>
            <td class="text-right">
                <button class="btn btn-sm btn-primary" onclick="flushSingleQueueItem()">Sync Now</button>
            </td>
        </tr>
    `).join('');
}

async function flushSingleQueueItem() {
    await window.progressSyncEngine.flushQueuedProgress();
    renderQueueTable();
    showToast('Queued progress item synced to cloud!', 'success');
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
