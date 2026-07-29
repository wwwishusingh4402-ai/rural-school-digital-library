/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 8: FRONTEND PROGRESS API CLIENT
 * Connects reader and progress dashboard to Express.js / Mongoose Backend
 */

class Story8ProgressApiClient {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000/api/v1';
    }

    // POST /api/v1/progress/update - Update reading progress in real time
    async updateProgress(data) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/progress/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'API Progress update failed.');
            }

            return result;
        } catch (err) {
            console.warn("Express progress API offline; fallback to local storage:", err.message);
            return this._fallbackLocalProgressUpdate(data);
        }
    }

    // GET /api/v1/progress/all - Fetch all student progress records
    async getAllProgress() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/progress/all`);
            if (!response.ok) throw new Error("Could not fetch progress list.");
            return await response.json();
        } catch (err) {
            return {
                success: true,
                count: 0,
                records: this._getLocalProgressRecords(),
                storageEngine: 'Local Browser Cache'
            };
        }
    }

    _fallbackLocalProgressUpdate(data) {
        const records = this._getLocalProgressRecords();
        let idx = records.findIndex(r => r.studentId === (data.studentId || 'STUDENT_001') && r.bookId === data.bookId);

        const page = Math.max(1, parseInt(data.currentPage, 10));
        const total = Math.max(1, parseInt(data.totalPages, 10));
        const pct = Math.min(100, Math.round((page / total) * 100));

        let record;
        if (idx === -1) {
            record = {
                studentId: data.studentId || 'STUDENT_001',
                studentName: data.studentName || 'Rohan Kumar',
                bookId: data.bookId,
                bookTitle: data.bookTitle,
                currentPage: page,
                totalPages: total,
                readingPercentage: pct,
                completed: pct >= 100,
                bookmarks: data.newBookmarkNote ? [{ pageNumber: page, note: data.newBookmarkNote }] : [],
                lastActivityTimestamp: new Date().toISOString()
            };
            records.push(record);
        } else {
            record = records[idx];
            record.currentPage = page;
            record.totalPages = total;
            record.readingPercentage = pct;
            record.completed = pct >= 100;
            record.lastActivityTimestamp = new Date().toISOString();
            if (data.newBookmarkNote) {
                record.bookmarks.push({ pageNumber: page, note: data.newBookmarkNote });
            }
        }

        localStorage.setItem('rural_lib_student_progress', JSON.stringify(records));
        return {
            success: true,
            progress: record,
            storageEngine: 'Local Browser Cache'
        };
    }

    _getLocalProgressRecords() {
        return JSON.parse(localStorage.getItem('rural_lib_student_progress') || '[]');
    }
}

window.story8ProgressApi = new Story8ProgressApiClient();
