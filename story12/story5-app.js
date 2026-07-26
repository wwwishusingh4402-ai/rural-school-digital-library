/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 5: NLP API WORKBENCH ENGINE
 */

const SAMPLE_TEXTS = {
    solar: "Solar water purification uses heat energy from natural sunlight to evaporate pure water, separating clean water vapor from dirty pond water, mud, salt, and bacteria.",
    math: "Vedic math multiplication shortcut for 2-digit numbers: To multiply 34 by 11, separate 3 and 4 apart, add them (3+4=7), and place 7 in the middle to get 374.",
    panchatantra: "The story of the Monkey and Crocodile demonstrates that presence of mind and intelligence can overcome dangerous situations and false friends."
};

let story5State = {
    lastResponse: null
};

const story5Elements = {};

document.addEventListener('DOMContentLoaded', async () => {
    cacheStory5Elements();
    setupStory5EventListeners();
    await checkExpressServerHealth();
});

function cacheStory5Elements() {
    story5Elements.serverHealthBadge = document.getElementById('serverHealthBadge');
    story5Elements.serverHealthText = document.getElementById('serverHealthText');
    story5Elements.statEndpointStatus = document.getElementById('statEndpointStatus');
    story5Elements.statModel = document.getElementById('statModel');
    story5Elements.statLatency = document.getElementById('statLatency');

    // Workbench Inputs
    story5Elements.nlpApiForm = document.getElementById('nlpApiForm');
    story5Elements.highlightedText = document.getElementById('highlightedText');
    story5Elements.nlpTargetLang = document.getElementById('nlpTargetLang');
    story5Elements.nlpGrade = document.getElementById('nlpGrade');
    story5Elements.executeApiBtn = document.getElementById('executeApiBtn');

    // Response Inspector
    story5Elements.httpStatusBadge = document.getElementById('httpStatusBadge');
    story5Elements.resSpeed = document.getElementById('resSpeed');
    story5Elements.resModel = document.getElementById('resModel');
    story5Elements.resConfidence = document.getElementById('resConfidence');
    story5Elements.resExpTitle = document.getElementById('resExpTitle');
    story5Elements.resExpBody = document.getElementById('resExpBody');
    story5Elements.resLocalText = document.getElementById('resLocalText');
    story5Elements.resConceptsList = document.getElementById('resConceptsList');
    story5Elements.jsonCodeViewer = document.getElementById('jsonCodeViewer');
}

async function checkExpressServerHealth() {
    const health = await window.story5NlpApi.checkApiHealth();

    if (health.online) {
        story5Elements.serverHealthBadge.className = 'status-indicator online';
        story5Elements.serverHealthText.textContent = `Express API: Port 5000 Online`;
        showToast('🚀 Story 5 Node.js/Express NLP Server Connected!', 'success');
    } else {
        story5Elements.serverHealthBadge.className = 'status-indicator low';
        story5Elements.serverHealthText.textContent = `API: Client Fallback`;
        showToast('Express server offline; using client-side Hugging Face fallback.', 'info');
    }
}

function setupStory5EventListeners() {
    document.getElementById('checkHealthBtn').addEventListener('click', checkExpressServerHealth);

    // Execute NLP API Form Submit
    story5Elements.nlpApiForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = story5Elements.highlightedText.value.trim();
        const lang = story5Elements.nlpTargetLang.value;
        const grade = story5Elements.nlpGrade.value;

        if (!text) {
            showToast('Please enter or select a highlighted text snippet!', 'danger');
            return;
        }

        try {
            setApiLoading(true);
            const startTime = Date.now();
            const responseData = await window.story5NlpApi.requestNlpExplanation(text, lang, grade);
            const duration = Date.now() - startTime;

            story5State.lastResponse = responseData;
            displayApiResponse(responseData, duration);
            setApiLoading(false);
            showToast(`API Call Successful! Responded in ${responseData.processingTimeMs || duration} ms`, 'success');
        } catch (err) {
            setApiLoading(false);
            showToast(`API Error: ${err.message}`, 'danger');
        }
    });

    // Copy JSON Payload
    document.getElementById('copyJsonBtn').addEventListener('click', () => {
        if (!story5State.lastResponse) return;
        navigator.clipboard.writeText(JSON.stringify(story5State.lastResponse, null, 2));
        showToast('Copied API JSON response to clipboard!', 'info');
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

function loadSampleText(key) {
    if (SAMPLE_TEXTS[key]) {
        story5Elements.highlightedText.value = SAMPLE_TEXTS[key];
        story5Elements.highlightedText.focus();
    }
}

function setApiLoading(isLoading) {
    if (isLoading) {
        story5Elements.executeApiBtn.disabled = true;
        story5Elements.executeApiBtn.innerHTML = `<span>⏳ Calling Express Endpoint (POST /api/v1/nlp/explain)...</span>`;
    } else {
        story5Elements.executeApiBtn.disabled = false;
        story5Elements.executeApiBtn.innerHTML = `<span>🚀 Call Express API (POST /api/v1/nlp/explain)</span>`;
    }
}

function displayApiResponse(data, clientDurationMs) {
    const speed = data.processingTimeMs || clientDurationMs;

    story5Elements.httpStatusBadge.textContent = 'HTTP 200 OK';
    story5Elements.resSpeed.textContent = `${speed} ms`;
    story5Elements.resModel.textContent = data.modelUsed || 'google/flan-t5-base';
    story5Elements.resConfidence.textContent = `${Math.round((data.confidenceScore || 0.95) * 100)}%`;

    story5Elements.statLatency.textContent = `${speed} ms`;
    story5Elements.statModel.textContent = (data.modelUsed || 'flan-t5-base').split('/')[1] || 'flan-t5-base';

    story5Elements.resExpTitle.textContent = `Hugging Face Explanation (${data.readingLevel})`;
    story5Elements.resExpBody.textContent = data.explanation;
    story5Elements.resLocalText.textContent = data.localLanguageTranslation || 'No translation available.';

    // Concepts tags
    if (data.keyConcepts) {
        story5Elements.resConceptsList.innerHTML = data.keyConcepts.map(c => `
            <span class="meta-tag" style="background-color:var(--primary-50); color:var(--primary-600);">🏷️ ${escapeHtml(c)}</span>
        `).join('');
    }

    // Display formatted JSON code block
    story5Elements.jsonCodeViewer.innerHTML = `<code>${escapeHtml(JSON.stringify(data, null, 2))}</code>`;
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
