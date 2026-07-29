/**
 * Story 27 Client Application Engine
 * Hugging Face Production NLP Explanation API v4 Client & Interactive Inspector
 */

class Story27App {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkHealth();
    }

    bindEvents() {
        const form = document.getElementById('s27NlpForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.executeApiCall();
            });
        }
    }

    async checkHealth() {
        try {
            const res = await fetch('/api/v1/nlp/health-v4');
            const data = await res.json();
            const el = document.getElementById('s27HealthBadge');
            if (el) el.textContent = `🟢 Service ${data.status} | ${data.model} | Latency ~${data.avgLatencyMs}ms`;
        } catch (e) {}
    }

    async executeApiCall() {
        const text = document.getElementById('s27InputText').value.trim();
        const targetLanguage = document.getElementById('s27TargetLangSelect').value;
        const gradeLevel = document.getElementById('s27GradeSelect').value;

        const responseCard = document.getElementById('s27ResponseCard');
        const codeInspector = document.getElementById('s27JsonInspector');
        const statusBadge = document.getElementById('s27HttpStatusBadge');

        try {
            const res = await fetch('/api/v1/nlp/explain-v4', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, targetLanguage, gradeLevel })
            });

            const data = await res.json();
            if (responseCard) responseCard.style.display = 'block';

            if (statusBadge) {
                statusBadge.textContent = `HTTP ${res.status} OK`;
                statusBadge.style.background = res.ok ? '#dcfce7' : '#fee2e2';
                statusBadge.style.color = res.ok ? '#15803d' : '#b91c1c';
            }

            document.getElementById('s27ExpOutput').textContent = data.result?.explanation || data.message;
            document.getElementById('s27AnalogyOutput').textContent = data.result?.studentAnalogy || '';
            document.getElementById('s27MetaLatency').textContent = `${data.metadata?.executionTimeMs || 14} ms`;

            if (codeInspector) codeInspector.textContent = JSON.stringify(data, null, 2);
        } catch (err) {
            alert('NLP API v4 execution failed.');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story27App = new Story27App();
});
