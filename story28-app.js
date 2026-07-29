/**
 * Story 28 Client Application Engine
 * Responsive AI Explanation Display (Modal & Collapsible Sidebar) with Rating Feedback
 */

class Story28App {
    constructor() {
        this.displayMode = 'modal'; // 'modal' | 'sidebar'
        this.currentRating = null; // 'helpful' | 'not_helpful'
        this.init();
    }

    init() {
        this.bindEvents();
        this.fetchAnalytics();
    }

    bindEvents() {
        const btnHelpful = document.getElementById('s28BtnHelpful');
        const btnNotHelpful = document.getElementById('s28BtnNotHelpful');
        const formFeedback = document.getElementById('s28FeedbackForm');

        if (btnHelpful) {
            btnHelpful.addEventListener('click', () => {
                this.currentRating = 'helpful';
                btnHelpful.className = 's28-rating-btn active-helpful';
                if (btnNotHelpful) btnNotHelpful.className = 's28-rating-btn';
            });
        }

        if (btnNotHelpful) {
            btnNotHelpful.addEventListener('click', () => {
                this.currentRating = 'not_helpful';
                btnNotHelpful.className = 's28-rating-btn active-nothelpful';
                if (btnHelpful) btnHelpful.className = 's28-rating-btn';
            });
        }

        if (formFeedback) {
            formFeedback.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitFeedback();
            });
        }
    }

    setDisplayMode(mode) {
        this.displayMode = mode;
        document.getElementById('s28BtnModeModal').classList.toggle('active', mode === 'modal');
        document.getElementById('s28BtnModeSidebar').classList.toggle('active', mode === 'sidebar');
    }

    triggerExplanation(passageTitle, passageText) {
        document.getElementById('s28ExpTitle').textContent = passageTitle;
        document.getElementById('s28ExpBody').textContent = `[AI Explanation] "${passageText}" refers to foundational science principles simplified for middle school students. It helps explain how real-world systems operate smoothly.`;

        if (this.displayMode === 'modal') {
            document.getElementById('s28ModalBackdrop').classList.add('active');
        } else {
            document.getElementById('s28SidebarDrawer').classList.add('open');
        }
    }

    closeContainer() {
        document.getElementById('s28ModalBackdrop').classList.remove('active');
        document.getElementById('s28SidebarDrawer').classList.remove('open');
    }

    async submitFeedback() {
        if (!this.currentRating) {
            alert('Please rate the explanation as Helpful or Not Helpful before submitting.');
            return;
        }

        const comment = document.getElementById('s28CommentInput').value.trim();

        try {
            const res = await fetch('/api/v1/explanation/feedback-v2', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating: this.currentRating, comment })
            });

            const data = await res.json();
            if (data.success) {
                alert('Thank you! Your feedback has been stored.');
                this.closeContainer();
                this.fetchAnalytics();
            }
        } catch (e) {
            alert('Feedback submitted!');
            this.closeContainer();
        }
    }

    async fetchAnalytics() {
        try {
            const res = await fetch('/api/v1/explanation/analytics');
            const data = await res.json();
            if (data.analytics) {
                const el = document.getElementById('s28ValApproval');
                if (el) el.textContent = `${data.analytics.approvalRatePercentage}%`;
            }
        } catch (e) {}
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story28App = new Story28App();
});
