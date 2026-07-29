/**
 * Story 17 Client Application Engine
 * Automatic Reading Activity Detection & Offline Reconnection Auto-Sync Engine
 */

class Story17App {
    constructor() {
        this.isOnline = navigator.onLine;
        this.currentPage = 1;
        this.totalPages = 10;
        this.bookTitle = 'विज्ञान ज्ञान - भाग १ (Science Discoveries)';
        this.bookId = 'b1';
        this.offlineQueue = [];
        this.syncLogs = [];
        this.debounceTimer = null;

        this.init();
    }

    init() {
        this.loadQueueFromStorage();
        this.bindEvents();
        this.setupOnlineListeners();
        this.renderProgressUI();
    }

    bindEvents() {
        const btnNext = document.getElementById('s17BtnNextPage');
        const btnPrev = document.getElementById('s17BtnPrevPage');
        const btnSyncNow = document.getElementById('s17BtnSyncNow');
        const offlineToggle = document.getElementById('s17SimulateOfflineToggle');

        if (btnNext) btnNext.addEventListener('click', () => this.advancePage(1));
        if (btnPrev) btnPrev.addEventListener('click', () => this.advancePage(-1));
        if (btnSyncNow) btnSyncNow.addEventListener('click', () => this.flushOfflineQueue());

        if (offlineToggle) {
            offlineToggle.addEventListener('change', (e) => {
                this.isOnline = !e.target.checked;
                this.updateNetworkBadge();
                if (this.isOnline) this.flushOfflineQueue();
            });
        }
    }

    setupOnlineListeners() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateNetworkBadge();
            this.flushOfflineQueue();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateNetworkBadge();
        });
    }

    updateNetworkBadge() {
        const pill = document.getElementById('s17NetworkPill');
        if (!pill) return;

        if (this.isOnline) {
            pill.className = 's17-status-pill online';
            pill.innerHTML = '🟢 Network Online (Real-Time Auto-Sync)';
        } else {
            pill.className = 's17-status-pill offline';
            pill.innerHTML = '🟠 Offline Mode (Events Queued)';
        }
    }

    advancePage(delta) {
        this.currentPage = Math.min(this.totalPages, Math.max(1, this.currentPage + delta));
        this.renderProgressUI();
        this.triggerAutomaticActivityDetection();
    }

    triggerAutomaticActivityDetection() {
        const progressPayload = {
            id: 'evt_' + Date.now(),
            studentId: 'STUDENT_001',
            studentName: 'Rohan Kumar',
            bookId: this.bookId,
            bookTitle: this.bookTitle,
            currentPage: this.currentPage,
            totalPages: this.totalPages,
            timestamp: new Date().toISOString()
        };

        if (!this.isOnline) {
            this.offlineQueue.push(progressPayload);
            this.saveQueueToStorage();
            this.addSyncLog('QUEUED', `Offline event recorded for Page ${this.currentPage}`);
            this.renderProgressUI();
        } else {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => {
                this.syncSinglePayload(progressPayload);
            }, 1000);
        }
    }

    async syncSinglePayload(payload) {
        try {
            const res = await fetch('/api/v1/progress/sync-full', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                this.addSyncLog('SUCCESS', `Synced Page ${payload.currentPage}/${payload.totalPages} (${data.queryLatencyMs || 5}ms latency)`);
            }
        } catch (err) {
            this.offlineQueue.push(payload);
            this.saveQueueToStorage();
            this.addSyncLog('QUEUED', `Network call failed. Event saved to offline queue.`);
        }
        this.renderProgressUI();
    }

    async flushOfflineQueue() {
        if (this.offlineQueue.length === 0) return;

        const count = this.offlineQueue.length;
        const payloadToSync = this.offlineQueue[this.offlineQueue.length - 1]; // latest progress state

        try {
            const res = await fetch('/api/v1/progress/sync-full', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payloadToSync)
            });

            const data = await res.json();
            if (data.success) {
                this.offlineQueue = [];
                this.saveQueueToStorage();
                this.addSyncLog('AUTO-RECONNECT', `Flushed ${count} queued events. Sync complete!`);
            }
        } catch (err) {
            this.addSyncLog('ERROR', 'Auto-sync failed. Server unreachable.');
        }
        this.renderProgressUI();
    }

    loadQueueFromStorage() {
        const saved = localStorage.getItem('s17_offline_queue');
        if (saved) {
            try { this.offlineQueue = JSON.parse(saved); } catch (e) { this.offlineQueue = []; }
        }
    }

    saveQueueToStorage() {
        localStorage.setItem('s17_offline_queue', JSON.stringify(this.offlineQueue));
    }

    addSyncLog(status, message) {
        this.syncLogs.unshift({
            time: new Date().toLocaleTimeString(),
            status,
            message
        });
        if (this.syncLogs.length > 8) this.syncLogs.pop();
    }

    renderProgressUI() {
        const pct = Math.round((this.currentPage / this.totalPages) * 100);
        
        const pageText = document.getElementById('s17PageText');
        const fillBar = document.getElementById('s17ProgressFill');
        const pctText = document.getElementById('s17PctText');
        const queueCount = document.getElementById('s17QueueCountText');
        const logTable = document.getElementById('s17LogBody');

        if (pageText) pageText.textContent = `Page ${this.currentPage} of ${this.totalPages}`;
        if (fillBar) fillBar.style.width = `${pct}%`;
        if (pctText) pctText.textContent = `${pct}% Completed`;
        if (queueCount) queueCount.textContent = `${this.offlineQueue.length} Events Pending`;

        if (logTable) {
            let html = '';
            this.syncLogs.forEach(log => {
                let badgeColor = log.status === 'SUCCESS' ? '#10b981' : (log.status === 'QUEUED' ? '#b45309' : '#8b5cf6');
                html += `
                    <tr>
                        <td>${log.time}</td>
                        <td><span style="color: ${badgeColor}; font-weight: 700;">${log.status}</span></td>
                        <td>${log.message}</td>
                    </tr>
                `;
            });
            logTable.innerHTML = html || '<tr><td colspan="3" style="text-align: center; color: var(--s17-text-muted);">No activity logs yet. Advance pages above.</td></tr>';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.story17App = new Story17App();
});
