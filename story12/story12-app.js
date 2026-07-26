/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 12: ENHANCED BOOK ORGANIZATION ENGINE
 */

let story12State = {
    books: [],
    selectedBookIds: new Set(),
    activeTag: 'ALL',
    searchTerm: '',
    categoryFilter: 'ALL',
    languageFilter: 'ALL',
    sortOption: 'title_asc'
};

const story12Elements = {};

document.addEventListener('DOMContentLoaded', async () => {
    cacheStory12Elements();
    setupStory12EventListeners();
    await loadCatalogBooks();
});

function cacheStory12Elements() {
    story12Elements.statTotalBooks = document.getElementById('statTotalBooks');
    story12Elements.statActiveCategories = document.getElementById('statActiveCategories');
    story12Elements.statTagChips = document.getElementById('statTagChips');
    story12Elements.statSelectedCount = document.getElementById('statSelectedCount');

    story12Elements.selectAllCheckbox = document.getElementById('selectAllCheckbox');
    story12Elements.headerCheckbox = document.getElementById('headerCheckbox');
    story12Elements.bulkCountLabel = document.getElementById('bulkCountLabel');
    story12Elements.bulkCategorySelect = document.getElementById('bulkCategorySelect');
    story12Elements.bulkTagInput = document.getElementById('bulkTagInput');
    story12Elements.btnApplyBulkTags = document.getElementById('btnApplyBulkTags');
    story12Elements.btnBulkExportCsv = document.getElementById('btnBulkExportCsv');
    story12Elements.btnBulkExportJson = document.getElementById('btnBulkExportJson');
    story12Elements.btnBulkDelete = document.getElementById('btnBulkDelete');

    story12Elements.searchCatalogInput = document.getElementById('searchCatalogInput');
    story12Elements.filterCategory = document.getElementById('filterCategory');
    story12Elements.filterLanguage = document.getElementById('filterLanguage');
    story12Elements.sortCatalog = document.getElementById('sortCatalog');

    story12Elements.orgBooksTableBody = document.getElementById('orgBooksTableBody');
}

function setupStory12EventListeners() {
    // Tag Chip Cloud
    document.querySelectorAll('.tag-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            document.querySelectorAll('.tag-chip').forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');
            story12State.activeTag = e.target.getAttribute('data-tag');
            renderBooksTable();
        });
    });

    // Select All
    story12Elements.selectAllCheckbox.addEventListener('change', (e) => toggleSelectAll(e.target.checked));
    story12Elements.headerCheckbox.addEventListener('change', (e) => toggleSelectAll(e.target.checked));

    // Bulk Category Assignment
    story12Elements.bulkCategorySelect.addEventListener('change', (e) => {
        const cat = e.target.value;
        if (!cat || story12State.selectedBookIds.size === 0) return;
        story12State.selectedBookIds.forEach(id => {
            const b = story12State.books.find(bk => bk.id === id);
            if (b) b.category = cat;
        });
        showToast(`Assigned category "${cat}" to ${story12State.selectedBookIds.size} books.`, 'success');
        e.target.value = '';
        renderBooksTable();
    });

    // Bulk Tag Attachment
    story12Elements.btnApplyBulkTags.addEventListener('click', () => {
        const tag = story12Elements.bulkTagInput.value.trim();
        if (!tag || story12State.selectedBookIds.size === 0) {
            showToast('Select books and enter a tag name first.', 'danger');
            return;
        }
        const formattedTag = tag.startsWith('#') ? tag : `#${tag}`;
        story12State.selectedBookIds.forEach(id => {
            const b = story12State.books.find(bk => bk.id === id);
            if (b) {
                if (!b.tags) b.tags = [];
                if (!b.tags.includes(formattedTag)) b.tags.push(formattedTag);
            }
        });
        showToast(`Attached tag ${formattedTag} to ${story12State.selectedBookIds.size} books!`, 'success');
        story12Elements.bulkTagInput.value = '';
        renderBooksTable();
    });

    // Bulk CSV Export
    story12Elements.btnBulkExportCsv.addEventListener('click', () => exportSelectedData('csv'));
    story12Elements.btnBulkExportJson.addEventListener('click', () => exportSelectedData('json'));
    document.getElementById('exportAllCsvBtn').addEventListener('click', () => exportAllDataCsv());

    // Bulk Delete
    story12Elements.btnBulkDelete.addEventListener('click', () => {
        if (story12State.selectedBookIds.size === 0) {
            showToast('No books selected for deletion.', 'info');
            return;
        }
        if (!confirm(`Delete ${story12State.selectedBookIds.size} selected books from catalog?`)) return;

        story12State.books = story12State.books.filter(b => !story12State.selectedBookIds.has(b.id));
        showToast(`Deleted ${story12State.selectedBookIds.size} books from catalog.`, 'info');
        story12State.selectedBookIds.clear();
        updateSelectedCounter();
        renderBooksTable();
    });

    // Search & Filters
    story12Elements.searchCatalogInput.addEventListener('input', (e) => {
        story12State.searchTerm = e.target.value.toLowerCase().trim();
        renderBooksTable();
    });

    story12Elements.filterCategory.addEventListener('change', (e) => {
        story12State.categoryFilter = e.target.value;
        renderBooksTable();
    });

    story12Elements.filterLanguage.addEventListener('change', (e) => {
        story12State.languageFilter = e.target.value;
        renderBooksTable();
    });

    story12Elements.sortCatalog.addEventListener('change', (e) => {
        story12State.sortOption = e.target.value;
        renderBooksTable();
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

async function loadCatalogBooks() {
    const defaultBooks = [
        { id: 'book_001', title: 'Solar Water Purifier for Villages', author: 'Dr. A. P. Sharma', category: 'Science & Environment', language: 'English', tags: ['#STEM', '#SolarEnergy'], offlineReady: true },
        { id: 'book_002', title: 'Vedic Mathematics & Shortcuts', author: 'Prof. R. N. Shastri', category: 'Mathematics', language: 'Hindi', tags: ['#VedicMath', '#PrimarySchool'], offlineReady: true },
        { id: 'book_003', title: 'Panchatantra Animal Stories', author: 'Vishnu Sharma', category: 'Storybooks & Folklore', language: 'Hindi', tags: ['#Panchatantra', '#HindiLit'], offlineReady: true },
        { id: 'book_004', title: 'Basic Soil & Crop Science', author: 'Kisan Vigyan Kendra', category: 'General Science', language: 'Bilingual', tags: ['#STEM'], offlineReady: false },
        { id: 'book_005', title: 'Interactive Science Experiments', author: 'Meera Deshmukh', category: 'Science & Environment', language: 'English', tags: ['#STEM', '#PrimarySchool'], offlineReady: true },
        { id: 'book_006', title: 'Gram Panchayat Civics Guide', author: 'State Edu Board', category: 'General Science', language: 'Hindi', tags: ['#HindiLit'], offlineReady: false }
    ];

    story12State.books = defaultBooks;
    updateStatsMetrics();
    renderBooksTable();
}

function updateStatsMetrics() {
    story12Elements.statTotalBooks.textContent = `${story12State.books.length} Books`;
    const categories = new Set(story12State.books.map(b => b.category)).size;
    story12Elements.statActiveCategories.textContent = `${categories} Active`;
}

function toggleSelectAll(checked) {
    const visibleBooks = getFilteredBooks();
    if (checked) {
        visibleBooks.forEach(b => story12State.selectedBookIds.add(b.id));
    } else {
        story12State.selectedBookIds.clear();
    }
    updateSelectedCounter();
    renderBooksTable();
}

function updateSelectedCounter() {
    const count = story12State.selectedBookIds.size;
    story12Elements.statSelectedCount.textContent = `${count} Selected`;
    story12Elements.bulkCountLabel.textContent = count;
    story12Elements.selectAllCheckbox.checked = count > 0 && count === story12State.books.length;
    story12Elements.headerCheckbox.checked = count > 0 && count === story12State.books.length;
}

function getFilteredBooks() {
    return story12State.books.filter(b => {
        const matchesTag = story12State.activeTag === 'ALL' || (b.tags && b.tags.includes(`#${story12State.activeTag}`));
        const matchesCategory = story12State.categoryFilter === 'ALL' || b.category === story12State.categoryFilter;
        const matchesLang = story12State.languageFilter === 'ALL' || b.language === story12State.languageFilter;
        const matchesSearch = !story12State.searchTerm ||
            b.title.toLowerCase().includes(story12State.searchTerm) ||
            b.author.toLowerCase().includes(story12State.searchTerm) ||
            b.category.toLowerCase().includes(story12State.searchTerm);

        return matchesTag && matchesCategory && matchesLang && matchesSearch;
    }).sort((a, b) => {
        if (story12State.sortOption === 'title_asc') return a.title.localeCompare(b.title);
        if (story12State.sortOption === 'title_desc') return b.title.localeCompare(a.title);
        if (story12State.sortOption === 'author_asc') return a.author.localeCompare(b.author);
        return 0;
    });
}

function renderBooksTable() {
    const books = getFilteredBooks();

    if (books.length === 0) {
        story12Elements.orgBooksTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center" style="padding: 20px; color: var(--text-muted);">
                    No books match the selected filter criteria.
                </td>
            </tr>
        `;
        return;
    }

    story12Elements.orgBooksTableBody.innerHTML = books.map(b => {
        const isChecked = story12State.selectedBookIds.has(b.id);
        const tagsHtml = (b.tags || []).map(t => `<span class="badge lang-badge" style="margin-right:2px;">${escapeHtml(t)}</span>`).join('');

        return `
            <tr class="${isChecked ? 'selected-row' : ''}">
                <td>
                    <input type="checkbox" class="row-checkbox" data-id="${b.id}" ${isChecked ? 'checked' : ''}>
                </td>
                <td>
                    <div>
                        <strong>${escapeHtml(b.title)}</strong>
                        <div style="font-size:0.78rem; color:var(--text-muted);">by ${escapeHtml(b.author)}</div>
                    </div>
                </td>
                <td><span class="badge category-badge" style="position:static;">${escapeHtml(b.category)}</span></td>
                <td>${escapeHtml(b.language)}</td>
                <td>${tagsHtml || '<span style="color:var(--text-muted); font-size:0.75rem;">None</span>'}</td>
                <td>
                    <span class="badge ${b.offlineReady ? 'format-badge' : 'lang-badge'}" style="position:static;">
                        ${b.offlineReady ? '💾 Offline Ready' : '🌐 Online Only'}
                    </span>
                </td>
                <td class="text-right">
                    <button class="btn btn-sm btn-outline" onclick="addSingleTag('${b.id}')">+ Tag</button>
                    <button class="btn btn-sm btn-danger-soft" onclick="deleteSingleBook('${b.id}')">Delete</button>
                </td>
            </tr>
        `;
    }).join('');

    // Attach Row Checkbox Events
    document.querySelectorAll('.row-checkbox').forEach(cb => {
        cb.addEventListener('change', (e) => {
            const id = e.target.getAttribute('data-id');
            if (e.target.checked) story12State.selectedBookIds.add(id);
            else story12State.selectedBookIds.delete(id);
            updateSelectedCounter();
        });
    });
}

function addSingleTag(id) {
    const b = story12State.books.find(bk => bk.id === id);
    if (!b) return;
    const tag = prompt(`Enter new tag for "${b.title}":`, '#STEM');
    if (tag && tag.trim()) {
        const formatted = tag.trim().startsWith('#') ? tag.trim() : `#${tag.trim()}`;
        if (!b.tags) b.tags = [];
        if (!b.tags.includes(formatted)) b.tags.push(formatted);
        showToast(`Added tag ${formatted} to "${b.title}"`, 'success');
        renderBooksTable();
    }
}

function deleteSingleBook(id) {
    const b = story12State.books.find(bk => bk.id === id);
    if (!b) return;
    if (confirm(`Are you sure you want to delete "${b.title}"?`)) {
        story12State.books = story12State.books.filter(bk => bk.id !== id);
        story12State.selectedBookIds.delete(id);
        updateSelectedCounter();
        updateStatsMetrics();
        renderBooksTable();
        showToast(`Deleted "${b.title}" from catalog.`, 'info');
    }
}

function exportSelectedData(format) {
    const selected = story12State.books.filter(b => story12State.selectedBookIds.has(b.id));
    if (selected.length === 0) {
        showToast('Please select books to export first.', 'info');
        return;
    }

    if (format === 'json') {
        const str = JSON.stringify(selected, null, 2);
        downloadFile(str, 'selected_books.json', 'application/json');
    } else {
        const headers = ['ID', 'Title', 'Author', 'Category', 'Language', 'Tags'];
        const rows = selected.map(b => [b.id, `"${b.title}"`, `"${b.author}"`, `"${b.category}"`, b.language, `"${(b.tags||[]).join(';')}"`]);
        const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
        downloadFile(csvContent, 'selected_books.csv', 'text/csv');
    }
    showToast(`Exported ${selected.length} books as ${format.toUpperCase()}!`, 'success');
}

function exportAllDataCsv() {
    const headers = ['ID', 'Title', 'Author', 'Category', 'Language', 'Tags'];
    const rows = story12State.books.map(b => [b.id, `"${b.title}"`, `"${b.author}"`, `"${b.category}"`, b.language, `"${(b.tags||[]).join(';')}"`]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    downloadFile(csvContent, 'full_catalog.csv', 'text/csv');
    showToast(`Exported full catalog (${story12State.books.length} books) as CSV!`, 'success');
}

function downloadFile(content, fileName, mimeType) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mimeType }));
    a.download = fileName;
    a.click();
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
