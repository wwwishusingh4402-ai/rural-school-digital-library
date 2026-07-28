/**
 * Story 24 Client Application Engine
 * Student Book Request & Peer Upvoting Controller
 */

class Story24App {
    constructor() {
        this.requests = [];
        this.upvotedIds = [];
        this.init();
    }

    init() {
        this.loadUpvotedIds();
        this.bindEvents();
        this.fetchRequests();
    }

    bindEvents() {
        const btnOpenModal = document.getElementById('s24BtnRequestModal');
        const form = document.getElementById('s24RequestForm');

        if (btnOpenModal) btnOpenModal.addEventListener('click', () => this.openModal());
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitRequest();
            });
        }
    }

    loadUpvotedIds() {
        const saved = localStorage.getItem('s24_upvoted_ids');
        if (saved) {
            try { this.upvotedIds = JSON.parse(saved); } catch (e) { this.upvotedIds = []; }
        }
    }

    async fetchRequests() {
        try {
            const res = await fetch('/api/v1/requests');
            const data = await res.json();
            this.requests = data.requests || [];
            this.renderRequests();
        } catch (err) {
            console.warn('[Story 24] Requests offline fallback.', err);
            this.loadFallbackRequests();
        }
    }

    loadFallbackRequests() {
        this.requests = [
            { id: 'req_1', title: 'अंतरिक्ष विज्ञान और कृत्रिम उपग्रह', author: 'ISRO Educational Wing', category: 'Science', requestedBy: 'Amit Kumar', studentGrade: 'Class 8', reason: 'We want to learn about Chandrayaan for our science project.', upvotes: 18, status: 'Approved' },
            { id: 'req_2', title: 'Advanced Vedic Mathematics', author: 'Swami Bharati Krishna Tirtha', category: 'Mathematics', requestedBy: 'Priya Sharma', studentGrade: 'Class 9', reason: 'Fast mental math calculations for talent search exams.', upvotes: 12, status: 'Procuring' }
        ];
        this.renderRequests();
    }

    renderRequests() {
        const container = document.getElementById('s24RequestsGrid');
        if (!container) return;

        if (this.requests.length === 0) {
            container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--s24-text-muted);">No book requests submitted yet. Be the first to request a book!</div>';
            return;
        }

        let html = '';
        this.requests.forEach(r => {
            const isUpvoted = this.upvotedIds.includes(r.id);
            const statusClass = `s24-status-${(r.status || 'pending').toLowerCase()}`;

            html += `
                <div class="s19-card">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
                        <span class="s24-status-pill ${statusClass}">${r.status}</span>
                        <span class="s20-tag-chip">${r.category}</span>
                    </div>

                    <h3 style="font-size: 1.1rem; font-weight: 700; color: var(--s24-text-main); margin-bottom: 0.25rem;">${r.title}</h3>
                    <div style="font-size: 0.85rem; color: var(--s24-text-muted); margin-bottom: 0.75rem;">Author: ${r.author}</div>

                    <p style="font-size: 0.9rem; color: var(--s24-text-main); line-height: 1.5; margin-bottom: 1rem;">
                        "${r.reason}"
                    </p>

                    <div style="font-size: 0.8rem; color: var(--s24-text-muted); margin-bottom: 1rem;">
                        Requested by: <strong>${r.requestedBy}</strong> (${r.studentGrade})
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--s24-border); padding-top: 0.75rem;">
                        <button class="s24-upvote-btn ${isUpvoted ? 'upvoted' : ''}" onclick="window.story24App.upvoteRequest('${r.id}')">
                            👍 Upvote (${r.upvotes})
                        </button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    async upvoteRequest(id) {
        if (this.upvotedIds.includes(id)) return;

        this.upvotedIds.push(id);
        localStorage.setItem('s24_upvoted_ids', JSON.stringify(this.upvotedIds));

        const req = this.requests.find(r => r.id === id);
        if (req) req.upvotes += 1;

        try {
            await fetch('/api/v1/requests/upvote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId: id })
            });
        } catch (e) {}

        this.renderRequests();
    }

    openModal() {
        const backdrop = document.getElementById('s24ModalBackdrop');
        if (backdrop) backdrop.classList.add('active');
    }

    closeModal() {
        const backdrop = document.getElementById('s24ModalBackdrop');
        if (backdrop) backdrop.classList.remove('active');
    }

    async submitRequest() {
        const title = document.getElementById('s24ReqTitle').value.trim();
        const author = document.getElementById('s24ReqAuthor').value.trim();
        const category = document.getElementById('s24ReqCategory').value;
        const requestedBy = document.getElementById('s24ReqName').value.trim();
        const studentGrade = document.getElementById('s24ReqGrade').value;
        const reason = document.getElementById('s24ReqReason').value.trim();

        try {
            const res = await fetch('/api/v1/requests/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, author, category, requestedBy, studentGrade, reason })
            });

            const data = await res.json();
            if (data.success) {
                this.requests.unshift(data.request);
                this.renderRequests();
                this.closeModal();
                alert(`Book request for "${title}" submitted!`);
            }
        } catch (e) {
            const newReq = { id: 'req_' + Date.now(), title, author, category, requestedBy, studentGrade, reason, upvotes: 1, status: 'Pending' };
            this.requests.unshift(newReq);
            this.renderRequests();
            this.closeModal();
            alert(`Request submitted locally!`);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story24App = new Story24App();
});
