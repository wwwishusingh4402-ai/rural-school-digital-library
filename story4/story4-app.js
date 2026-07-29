/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 4: AI EXPLANATION & FEEDBACK ENGINE
 */

let story4State = {
    currentExplanation: null,
    selectedHelpful: true, // true = Helpful, false = Not Helpful
    selectedStars: 5,
    feedbackHistory: []
};

const story4Elements = {};

document.addEventListener('DOMContentLoaded', async () => {
    cacheStory4Elements();
    setupStory4EventListeners();
    await refreshFeedbackDashboard();
});

function cacheStory4Elements() {
    story4Elements.statRequests = document.getElementById('statRequests');
    story4Elements.statHelpfulPercent = document.getElementById('statHelpfulPercent');
    story4Elements.statAvgStars = document.getElementById('statAvgStars');
    story4Elements.statTotalFeedback = document.getElementById('statTotalFeedback');

    // Prompt Form
    story4Elements.aiPromptForm = document.getElementById('aiPromptForm');
    story4Elements.promptInput = document.getElementById('promptInput');
    story4Elements.promptGrade = document.getElementById('promptGrade');
    story4Elements.promptLang = document.getElementById('promptLang');
    story4Elements.generateAiBtn = document.getElementById('generateAiBtn');

    // Display Card
    story4Elements.displayPlaceholder = document.getElementById('displayPlaceholder');
    story4Elements.explanationContentWrap = document.getElementById('explanationContentWrap');
    story4Elements.expBadge = document.getElementById('expBadge');
    story4Elements.expTitle = document.getElementById('expTitle');
    story4Elements.expMeta = document.getElementById('expMeta');
    story4Elements.expBody = document.getElementById('expBody');
    story4Elements.takeawaysList = document.getElementById('takeawaysList');
    story4Elements.ruralContextText = document.getElementById('ruralContextText');

    // Rating & Feedback Form
    story4Elements.btnHelpful = document.getElementById('btnHelpful');
    story4Elements.btnNotHelpful = document.getElementById('btnNotHelpful');
    story4Elements.starPicker = document.getElementById('starPicker');
    story4Elements.feedbackComments = document.getElementById('feedbackComments');
    story4Elements.studentNameInput = document.getElementById('studentNameInput');
    story4Elements.submitFeedbackBtn = document.getElementById('submitFeedbackBtn');

    // Audit Table
    story4Elements.feedbackTableBody = document.getElementById('feedbackTableBody');
}

async function refreshFeedbackDashboard() {
    try {
        const [stats, history] = await Promise.all([
            window.explanationAPI.fetchFeedbackStats(),
            window.explanationAPI.fetchFeedbackHistory()
        ]);

        story4State.feedbackHistory = history;

        story4Elements.statRequests.textContent = stats.total + 125; // Base total
        story4Elements.statHelpfulPercent.textContent = `${stats.helpfulPercent}%`;
        story4Elements.statAvgStars.textContent = stats.avgStars;
        story4Elements.statTotalFeedback.textContent = stats.total;

        renderFeedbackAuditTable(history);
    } catch (err) {
        showToast(`Failed loading feedback analytics: ${err.message}`, 'danger');
    }
}

function setupStory4EventListeners() {
    // Generate AI Explanation Form Submit
    story4Elements.aiPromptForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const prompt = story4Elements.promptInput.value.trim();
        const grade = story4Elements.promptGrade.value;
        const lang = story4Elements.promptLang.value;

        if (!prompt) {
            showToast('Please enter a question or topic!', 'danger');
            return;
        }

        try {
            setGeneratingState(true);
            const explanation = await window.explanationAPI.generateExplanation(prompt, grade, lang);
            story4State.currentExplanation = explanation;

            displayExplanationCard(explanation);
            setGeneratingState(false);
            showToast('✨ AI Explanation generated successfully!', 'success');
        } catch (err) {
            setGeneratingState(false);
            showToast(err.message, 'danger');
        }
    });

    // Sentiment Toggle Buttons (👍 Helpful / 👎 Not Helpful)
    story4Elements.btnHelpful.addEventListener('click', () => setSentimentRating(true));
    story4Elements.btnNotHelpful.addEventListener('click', () => setSentimentRating(false));

    // Star Rating Picker
    const stars = story4Elements.starPicker.querySelectorAll('.star-icon');
    stars.forEach(star => {
        star.addEventListener('click', (e) => {
            const rating = parseInt(e.target.getAttribute('data-star'), 10);
            setStarRating(rating);
        });
    });

    // Submit Student Feedback
    story4Elements.submitFeedbackBtn.addEventListener('click', handleSubmitFeedback);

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

function fillSamplePrompt(text) {
    story4Elements.promptInput.value = text;
    story4Elements.promptInput.focus();
}

function setGeneratingState(isGenerating) {
    if (isGenerating) {
        story4Elements.generateAiBtn.disabled = true;
        story4Elements.generateAiBtn.innerHTML = `<span>⏳ Generating AI Explanation...</span>`;
    } else {
        story4Elements.generateAiBtn.disabled = false;
        story4Elements.generateAiBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg><span>✨ Generate AI Explanation</span>`;
    }
}

function displayExplanationCard(exp) {
    story4Elements.displayPlaceholder.style.display = 'none';
    story4Elements.explanationContentWrap.style.display = 'block';

    story4Elements.expBadge.textContent = exp.gradeLevel.toUpperCase();
    story4Elements.expTitle.textContent = exp.title;
    story4Elements.expMeta.textContent = `Target: ${exp.gradeLevel} • ${exp.language} • Generated ${new Date(exp.generatedAt).toLocaleTimeString()}`;
    story4Elements.expBody.innerHTML = exp.textContent;

    // Render Takeaways
    story4Elements.takeawaysList.innerHTML = exp.keyTakeaways.map(t => `<li>${escapeHtml(t)}</li>`).join('');
    story4Elements.ruralContextText.textContent = exp.ruralExample;

    // Reset Rating Form for new explanation
    setSentimentRating(true);
    setStarRating(5);
    story4Elements.feedbackComments.value = '';
}

function setSentimentRating(isHelpful) {
    story4State.selectedHelpful = isHelpful;
    story4Elements.btnHelpful.classList.toggle('active', isHelpful);
    story4Elements.btnNotHelpful.classList.toggle('active', !isHelpful);
}

function setStarRating(rating) {
    story4State.selectedStars = rating;
    const stars = story4Elements.starPicker.querySelectorAll('.star-icon');
    stars.forEach((star, idx) => {
        star.classList.toggle('active', idx < rating);
    });
}

async function handleSubmitFeedback() {
    if (!story4State.currentExplanation) {
        showToast('Please generate an AI explanation first!', 'info');
        return;
    }

    const feedbackData = {
        prompt: story4State.currentExplanation.prompt,
        gradeLevel: story4State.currentExplanation.gradeLevel,
        explanationTitle: story4State.currentExplanation.title,
        isHelpful: story4State.selectedHelpful,
        starRating: story4State.selectedStars,
        feedbackText: story4Elements.feedbackComments.value,
        studentName: story4Elements.studentNameInput.value || 'Rural Learner'
    };

    try {
        await window.explanationAPI.submitFeedback(feedbackData);
        showToast('Thank you! Your feedback has been stored in the database.', 'success');
        story4Elements.feedbackComments.value = '';
        await refreshFeedbackDashboard();
    } catch (err) {
        showToast(`Feedback submission failed: ${err.message}`, 'danger');
    }
}

function renderFeedbackAuditTable(entries) {
    if (!story4Elements.feedbackTableBody) return;

    if (entries.length === 0) {
        story4Elements.feedbackTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; color:var(--text-muted); padding:24px;">No student feedback recorded yet.</td>
            </tr>
        `;
        return;
    }

    story4Elements.feedbackTableBody.innerHTML = entries.map(entry => {
        const starsHtml = '★'.repeat(entry.starRating || 5) + '☆'.repeat(5 - (entry.starRating || 5));
        const sentimentBadge = entry.isHelpful ?
            `<span class="status-badge status-available">👍 Helpful</span>` :
            `<span class="status-badge status-out">👎 Needs Work</span>`;

        return `
            <tr>
                <td><strong>${escapeHtml(entry.studentName)}</strong></td>
                <td><div style="max-width:220px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${escapeHtml(entry.prompt)}">${escapeHtml(entry.prompt)}</div></td>
                <td>${sentimentBadge}</td>
                <td style="color:#f59e0b; font-weight:700;">${starsHtml}</td>
                <td><span style="font-size:0.85rem; color:var(--text-secondary);">${escapeHtml(entry.feedbackText || 'No comments')}</span></td>
                <td style="font-size:0.8rem; color:var(--text-muted);">${new Date(entry.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td>
                <td class="text-right">
                    <button class="btn btn-sm btn-danger-soft" onclick="handleDeleteFeedback('${entry.id}')">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

async function handleDeleteFeedback(id) {
    if (confirm("Delete this student feedback entry from the database?")) {
        await window.explanationAPI.deleteFeedback(id);
        await refreshFeedbackDashboard();
        showToast("Feedback record deleted.", 'info');
    }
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
