/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 9: REAL-TIME READING PROGRESS SYNC ENGINE
 * Tracks student reading activity, calculates percentages, queues offline updates,
 * and flushes synced progress to Express/MongoDB when internet is restored.
 */

class ReadingProgressSyncEngine {
    constructor() {
        this.isOnline = navigator.onLine;
        this.queueKey = 'rural_lib_progress_sync_queue';
        this.syncDebounceTimer = null;

        this._initListeners();
    }

    _initListeners() {
        window.addEventListener('online', () => this.handleNetworkStatusChange(true));
        window.addEventListener('offline', () => this.handleNetworkStatusChange(false));
    }

    handleNetworkStatusChange(onlineState) {
        this.isOnline = onlineState;
        console.log(`[ProgressSyncEngine] Network status changed: ${onlineState ? 'ONLINE' : 'OFFLINE'}`);

        if (this.isOnline) {
            this.flushQueuedProgress();
        }

        window.dispatchEvent(new CustomEvent('progressNetworkChange', { detail: { online: this.isOnline } }));
    }

    /**
     * Auto-Track Reading Progress (Fired on page turn or chapter navigation)
     */
    async trackProgress(studentId, studentName, bookId, bookTitle, currentPage, totalPages, bookmarkNote = null) {
        const page = Math.max(1, parseInt(currentPage, 10));
        const total = Math.max(1, parseInt(totalPages, 10));
        const percentage = Math.min(100, Math.round((page / total) * 100));

        const progressPayload = {
            studentId: studentId || 'STUDENT_001',
            studentName: studentName || 'Rohan Kumar',
            bookId,
            bookTitle,
            currentPage: page,
            totalPages: total,
            readingPercentage: percentage,
            newBookmarkNote: bookmarkNote,
            timestamp: new Date().toISOString()
        };

        if (this.isOnline) {
            // Send Real-time Background API Update
            return await this._sendApiProgressUpdate(progressPayload);
        } else {
            // Queue locally for offline auto-sync when network returns
            this._queueOfflineUpdate(progressPayload);
            return {
                success: true,
                queued: true,
                message: 'Progress saved locally. Will auto-sync when internet is restored.',
                progress: progressPayload
            };
        }
    }

    async _sendApiProgressUpdate(payload) {
        try {
            if (window.story8ProgressApi) {
                const res = await window.story8ProgressApi.updateProgress(payload);
                window.dispatchEvent(new CustomEvent('progressSyncSuccess', { detail: res }));
                return res;
            }
            throw new Error("Progress API client unavailable.");
        } catch (err) {
            console.warn("[ProgressSyncEngine] Online sync failed. Queueing offline:", err.message);
            this._queueOfflineUpdate(payload);
            return {
                success: true,
                queued: true,
                message: 'Online sync fallback. Queued locally for background retry.',
                progress: payload
            };
        }
    }

    _queueOfflineUpdate(payload) {
        const queue = this.getQueuedUpdates();
        // Overwrite or append payload for student/book
        let idx = queue.findIndex(q => q.studentId === payload.studentId && q.bookId === payload.bookId);
        if (idx !== -1) {
            queue[idx] = payload;
        } else {
            queue.push(payload);
        }

        localStorage.setItem(this.queueKey, JSON.stringify(queue));
        window.dispatchEvent(new CustomEvent('progressQueueUpdated', { detail: { queueLength: queue.length } }));
    }

    getQueuedUpdates() {
        return JSON.parse(localStorage.getItem(this.queueKey) || '[]');
    }

    /**
     * Flush and synchronize all queued offline progress records to MongoDB
     */
    async flushQueuedProgress() {
        const queue = this.getQueuedUpdates();
        if (queue.length === 0) return { count: 0 };

        console.log(`[ProgressSyncEngine] Auto-flushing ${queue.length} queued offline progress records...`);
        let syncedCount = 0;
        const remainingQueue = [];

        for (const item of queue) {
            try {
                if (window.story8ProgressApi) {
                    await window.story8ProgressApi.updateProgress(item);
                    syncedCount++;
                } else {
                    remainingQueue.push(item);
                }
            } catch (err) {
                console.error("Error flushing item:", err);
                remainingQueue.push(item);
            }
        }

        localStorage.setItem(this.queueKey, JSON.stringify(remainingQueue));
        window.dispatchEvent(new CustomEvent('progressQueueFlushed', { detail: { syncedCount, remainingCount: remainingQueue.length } }));

        return { syncedCount, remainingCount: remainingQueue.length };
    }
}

window.progressSyncEngine = new ReadingProgressSyncEngine();
