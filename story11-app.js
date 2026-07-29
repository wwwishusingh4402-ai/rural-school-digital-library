/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 11: ENHANCED NLP API ENGINE
 */

let story11State = {
    totalInvocations: 0,
    lastResponse: null
};

const story11Elements = {};

document.addEventListener('DOMContentLoaded', () => {
    cacheStory11Elements();
    setupStory11EventListeners();
    fetchCacheStats();
});

function cacheStory11Elements() {
    story11Elements.statNlpInvocations = document.getElementById('statNlpInvocations');
    story11Elements.statCachedItems = document.getElementById('statCachedItems');
    story11Elements.statAvgLatency = document.getElementById('statAvgLatency');
    story11Elements.statRateLimit = document.getElementById('statRateLimit');

    story11Elements.enhancedNlpForm = document.getElementById('enhancedNlpForm');
    story11Elements.nlpInputText = document.getElementById('nlpInputText');
    story11Elements.nlpTargetLanguage = document.getElementById('nlpTargetLanguage');
    story11Elements.nlpModelSelect = document.getElementById('nlpModelSelect');
    story11Elements.btnGenerateNlpV2 = document.getElementById('btnGenerateNlpV2');

    story11Elements.cacheStatusChip = document.getElementById('cacheStatusChip');
    story11Elements.rateLimitMeterText = document.getElementById('rateLimitMeterText');
    story11Elements.rateLimitMeterFill = document.getElementById('rateLimitMeterFill');
    story11Elements.nlpV2JsonViewer = document.getElementById('nlpV2JsonViewer');
}

function setupStory11EventListeners() {
    // Sample Preset Buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const text = e.target.getAttribute('data-text');
            if (text) {
                story11Elements.nlpInputText.value = text;
                showToast('Sample textbook snippet loaded!', 'info');
            }
        });
    });

    // Form Submit
    story11Elements.enhancedNlpForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const text = story11Elements.nlpInputText.value.trim();
        if (!text) {
            showToast('Please enter or select a textbook text snippet.', 'danger');
            return;
        }

        const payload = {
            text,
            targetLanguage: story11Elements.nlpTargetLanguage.value,
            gradeLevel: 'Primary (Class 1-5)',
            modelName: story11Elements.nlpModelSelect.value
        };

        try {
            story11Elements.btnGenerateNlpV2.disabled = true;
            story11Elements.btnGenerateNlpV2.innerHTML = `<span>⏳ Processing Hugging Face Model...</span>`;

            const startTime = Date.now();
            const res = await fetch('http://localhost:5000/api/v1/nlp/explain-v2', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }).then(r => r.json());

            const duration = Date.now() - startTime;
            story11State.lastResponse = res;
            story11State.totalInvocations++;

            story11Elements.btnGenerateNlpV2.disabled = false;
            story11Elements.btnGenerateNlpV2.innerHTML = `<span>⚡ Generate Enhanced AI Explanation (POST /explain-v2)</span>`;

            story11Elements.statNlpInvocations.textContent = story11State.totalInvocations;

            // Cache Hit vs Fresh Inference Badge
            if (res.cacheHit) {
                story11Elements.cacheStatusChip.className = 'cache-hit-chip';
                story11Elements.cacheStatusChip.textContent = `⚡ CACHE HIT (${res.processingTimeMs || duration} ms)`;
                story11Elements.statAvgLatency.textContent = `${res.processingTimeMs || duration} ms (Cache)`;
                showToast('Instant Response! Served from In-Memory Cache Accelerator.', 'success');
            } else {
                story11Elements.cacheStatusChip.className = 'cache-miss-chip';
                story11Elements.cacheStatusChip.textContent = `🌐 FRESH INFERENCE (${res.processingTimeMs || duration} ms)`;
                story11Elements.statAvgLatency.textContent = `${res.processingTimeMs || duration} ms (HF)`;
                showToast('Hugging Face model inference complete & saved to cache!', 'info');
            }

            // Rate Limit Meter
            const rem = res.rateLimitRemaining !== undefined ? res.rateLimitRemaining : 59;
            const pct = Math.round((rem / 60) * 100);
            story11Elements.rateLimitMeterText.textContent = `${rem} / 60 Remaining`;
            story11Elements.rateLimitMeterFill.style.width = `${pct}%`;
            story11Elements.statRateLimit.textContent = `${rem} / 60`;

            story11Elements.nlpV2JsonViewer.innerHTML = `<code>${escapeHtml(JSON.stringify(res, null, 2))}</code>`;
            fetchCacheStats();

        } catch (err) {
            story11Elements.btnGenerateNlpV2.disabled = false;
            story11Elements.btnGenerateNlpV2.innerHTML = `<span>⚡ Generate Enhanced AI Explanation (POST /explain-v2)</span>`;
            showToast(`API Error: ${err.message}`, 'danger');
        }
    });

    document.getElementById('copyNlpV2JsonBtn').addEventListener('click', () => {
        if (!story11State.lastResponse) return;
        navigator.clipboard.writeText(JSON.stringify(story11State.lastResponse, null, 2));
        showToast('Copied NLP response payload to clipboard!', 'info');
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

async function fetchCacheStats() {
    try {
        const res = await fetch('http://localhost:5000/api/v1/nlp/cache-stats').then(r => r.json());
        if (res.success && res.totalCachedItems !== undefined) {
            story11Elements.statCachedItems.textContent = `${res.totalCachedItems} Items`;
        }
    } catch (err) {
        console.warn("Could not fetch cache stats:", err.message);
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
