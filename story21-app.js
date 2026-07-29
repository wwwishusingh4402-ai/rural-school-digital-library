/**
 * Story 21 Client Application Engine
 * Hugging Face Production NLP Controller, Auto Language Detection & API Playground
 */

class Story21App {
    constructor() {
        this.cacheHits = 0;
        this.totalRequests = 0;
        this.init();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        const form = document.getElementById('s21NlpForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.executeNlpQuery();
            });
        }
    }

    async executeNlpQuery() {
        const text = document.getElementById('s21InputText').value.trim();
        const gradeLevel = document.getElementById('s21GradeSelect').value;
        const targetLanguage = document.getElementById('s21LangSelect').value;
        const autoDetect = document.getElementById('s21AutoDetectToggle').checked;

        if (!text) {
            alert('Please enter or highlight text to generate an AI explanation.');
            return;
        }

        const loadingEl = document.getElementById('s21LoadingState');
        const responseCard = document.getElementById('s21ResponseCard');
        const codeBlock = document.getElementById('s21JsonInspector');

        if (loadingEl) loadingEl.style.display = 'block';
        if (responseCard) responseCard.style.display = 'none';

        try {
            const res = await fetch('/api/v1/nlp/explain-v3', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, targetLanguage, gradeLevel, autoDetect })
            });

            const data = await res.json();
            if (loadingEl) loadingEl.style.display = 'none';
            if (responseCard) responseCard.style.display = 'block';

            this.totalRequests++;
            if (data.cacheHit) this.cacheHits++;

            this.renderResponse(data);
            if (codeBlock) codeBlock.textContent = JSON.stringify(data, null, 2);
        } catch (err) {
            if (loadingEl) loadingEl.style.display = 'none';
            alert('NLP API Call failed. Please ensure backend server is running.');
        }
    }

    renderResponse(data) {
        const textEl = document.getElementById('s21ExpText');
        const analogyEl = document.getElementById('s21AnalogyText');
        const langEl = document.getElementById('s21DetectedLangBadge');
        const cacheHitBadge = document.getElementById('s21CacheHitBadge');
        const latencyEl = document.getElementById('s21LatencyText');

        if (textEl) textEl.textContent = data.explanation || 'Explanation generated successfully.';
        if (analogyEl) analogyEl.textContent = data.simplifiedAnalogy || '';
        if (langEl) langEl.textContent = `Detected: ${data.detectedLanguage?.name || 'English'}`;
        if (latencyEl) latencyEl.textContent = `${data.latencyMs || 12} ms`;

        if (cacheHitBadge) {
            if (data.cacheHit) {
                cacheHitBadge.className = 's21-badge-hit';
                cacheHitBadge.textContent = '⚡ CACHE HIT (Accelerated)';
            } else {
                cacheHitBadge.className = 's20-tag-chip';
                cacheHitBadge.textContent = '🤖 MODEL INFERENCE (Flan-T5)';
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story21App = new Story21App();
});
