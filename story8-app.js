/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 8: PROGRESS ENGINE
 */

let story8State = {
    progressRecords: [],
    lastResponse: null
};

const story8Elements = {};

document.addEventListener('DOMContentLoaded', async () => {
    cacheStory8Elements();
    setupStory8EventListeners();
    await fetchAndRenderProgress();
});

function cacheStory8Elements() {
    story8Elements.mongooseStatusBadge = document.getElementById('mongooseStatusBadge');
    story8Elements.mongooseStatusText = document.getElementById('mongooseStatusText');
    story8Elements.storageEngineBadge = document.getElementById('storageEngineBadge');

    // Stats
    story8Elements.statTrackedStudents = document.getElementById('statTrackedStudents');
    story8Elements.statActiveSessions = document.getElementById('statActiveSessions');
    story8Elements.statCompletedBooks = document.getElementById('statCompletedBooks');
    story8Elements.statAvgPercentage = document.getElementById('statAvgPercentage');

    // Workbench Form & Viewer
    story8Elements.progressSimulatorForm = document.getElementById('progressSimulatorForm');
    story8Elements.simStudentId = document.getElementById('simStudentId');
    story8Elements.simStudentName = document.getElementById('simStudentName');
    story8Elements.simBookId = document.getElementById('simBookId');
    story8Elements.simCurrentPage = document.getElementById('simCurrentPage');
    story8Elements.simTotalPages = document.getElementById('simTotalPages');
    story8Elements.simBookmarkNote = document.getElementById('simBookmarkNote');
    story8Elements.updateProgressBtn = document.getElementById('updateProgressBtn');
    story8Elements.progressJsonViewer = document.getElementById('progressJsonViewer');
    story8Elements.progressTableBody = document.getElementById('progressTableBody');
}

function setupStory8EventListeners() {
    document.getElementById('refreshProgressBtn').addEventListener('click', fetchAndRenderProgress);

    // Book dropdown change -> set total pages automatically
    story8Elements.simBookId.addEventListener('change', (e) => {
        const opt = e.target.selectedOptions[0];
        if (opt) {
            const total = opt.getAttribute('data-total') || 10;
            story8Elements.simTotalPages.value = total;
            story8Elements.simCurrentPage.max = total;
        }
    });

    // Form Submit -> Call Mongoose POST /api/v1/progress/update
    story8Elements.progressSimulatorForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const opt = story8Elements.simBookId.selectedOptions[0];
        const payload = {
            studentId: story8Elements.simStudentId.value.trim() || 'STUDENT_001',
            studentName: story8Elements.simStudentName.value.trim() || 'Rohan Kumar',
            bookId: story8Elements.simBookId.value,
            bookTitle: opt ? opt.getAttribute('data-title') : 'Book Title',
            currentPage: parseInt(story8Elements.simCurrentPage.value, 10),
            totalPages: parseInt(story8Elements.simTotalPages.value, 10),
            newBookmarkNote: story8Elements.simBookmarkNote.value.trim() || null
        };

        try {
            story8Elements.updateProgressBtn.disabled = true;
            story8Elements.updateProgressBtn.innerHTML = `<span>⏳ Saving to Mongoose...</span>`;

            const res = await window.story8ProgressApi.updateProgress(payload);
            story8State.lastResponse = res;

            story8Elements.updateProgressBtn.disabled = false;
            story8Elements.updateProgressBtn.innerHTML = `<span>🚀 Save Progress (POST /api/v1/progress/update)</span>`;

            displayMongooseJson(res);
            await fetchAndRenderProgress();

            showToast(`Progress auto-saved for ${payload.studentName}! (${res.progress.readingPercentage}% read)`, 'success');
        } catch (err) {
            story8Elements.updateProgressBtn.disabled = false;
            story8Elements.updateProgressBtn.innerHTML = `<span>🚀 Save Progress (POST /api/v1/progress/update)</span>`;
            showToast(`Error updating progress: ${err.message}`, 'danger');
        }
    });

    document.getElementById('copyProgressJsonBtn').addEventListener('click', () => {
        if (!story8State.lastResponse) return;
        navigator.clipboard.writeText(JSON.stringify(story8State.lastResponse, null, 2));
        showToast('Copied Mongoose document to clipboard!', 'info');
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

async function fetchAndRenderProgress() {
    const data = await window.story8ProgressApi.getAllProgress();
    story8State.progressRecords = data.records || [];

    const engine = data.storageEngine || 'MongoDB (Mongoose)';
    story8Elements.storageEngineBadge.textContent = engine;
    story8Elements.mongooseStatusText.textContent = `Mongoose: ${engine}`;

    updateStatsBar(story8State.progressRecords);
    renderProgressTable(story8State.progressRecords);
}

function updateStatsBar(records) {
    const uniqueStudents = new Set(records.map(r => r.studentId)).size;
    const completed = records.filter(r => r.completed || r.readingPercentage >= 100).length;

    let totalPct = 0;
    records.forEach(r => totalPct += (r.readingPercentage || 0));
    const avgPct = records.length > 0 ? Math.round(totalPct / records.length) : 0;

    story8Elements.statTrackedStudents.textContent = uniqueStudents;
    story8Elements.statActiveSessions.textContent = records.length;
    story8Elements.statCompletedBooks.textContent = completed;
    story8Elements.statAvgPercentage.textContent = `${avgPct}%`;
}

function renderProgressTable(records) {
    if (records.length === 0) {
        story8Elements.progressTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center" style="padding: 24px; color: var(--text-muted);">
                    No reading progress records tracked yet. Use the simulator above or open books in the reader!
                </td>
            </tr>
        `;
        return;
    }

    story8Elements.progressTableBody.innerHTML = records.map(r => {
        const pct = r.readingPercentage || Math.round((r.currentPage / r.totalPages) * 100);
        const isDone = r.completed || pct >= 100;
        const bookmarkCount = r.bookmarks ? r.bookmarks.length : 0;
        const lastRead = r.lastActivityTimestamp ? new Date(r.lastActivityTimestamp).toLocaleTimeString() : 'Just now';

        return `
            <tr>
                <td><strong>${escapeHtml(r.studentName || r.studentId)}</strong></td>
                <td>${escapeHtml(r.bookTitle)}</td>
                <td><span style="font-family:monospace; font-weight:700;">Page ${r.currentPage} of ${r.totalPages}</span></td>
                <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <div class="progress-bar-wrap" style="width:80px;">
                            <div class="progress-bar-fill ${isDone ? 'complete' : ''}" style="width:${pct}%;"></div>
                        </div>
                        <span style="font-size:0.8rem; font-weight:700;">${pct}%</span>
                    </div>
                </td>
                <td>
                    <span class="badge ${isDone ? 'format-badge' : 'lang-badge'}" style="position:static;">
                        ${isDone ? '✓ Completed' : '📖 In Progress'}
                    </span>
                </td>
                <td>
                    <span class="bookmark-count-chip">🔖 ${bookmarkCount} Note${bookmarkCount !== 1 ? 's' : ''}</span>
                </td>
                <td style="font-size:0.8rem; color:var(--text-muted);">${lastRead}</td>
                <td class="text-right">
                    <button class="btn btn-sm btn-primary" onclick="resumeStudentReading('${r.bookId}', ${r.currentPage})">
                        Resume Reading
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function displayMongooseJson(data) {
    story8Elements.progressJsonViewer.innerHTML = `<code>${escapeHtml(JSON.stringify(data, null, 2))}</code>`;
}

function resumeStudentReading(bookId, pageNumber) {
    showToast(`Resuming student session at Page ${pageNumber}...`, 'info');
    openEbookReader(bookId);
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
