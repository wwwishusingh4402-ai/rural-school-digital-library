/**
 * RURAL SCHOOL DIGITAL LIBRARY - STUDENT LOANS, BOOK BORROWING & NOTIFICATIONS ENGINE
 * Manages active loans, book returns, reading history, saved wishlist, and notifications in localStorage.
 */

window.RuralLibStudentLoans = (function () {
    const LOANS_KEY = 'rural_lib_student_loans';
    const HISTORY_KEY = 'rural_lib_reading_history';
    const SAVED_KEY = 'rural_lib_saved_books';
    const NOTIFS_KEY = 'rural_lib_notifications';

    // Initial Seed Data if empty
    function initDefaults() {
        if (!localStorage.getItem(LOANS_KEY)) {
            const defaultLoans = [
                {
                    id: 'book-001',
                    title: 'Class 8 Science & Environmental Studies',
                    author: 'Dr. A.P. Sharma',
                    category: 'Science & Nature',
                    coverUrl: 'assets/images/science.jpg',
                    borrowedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                    dueDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000).toISOString(),
                    progressPercent: 75
                }
            ];
            localStorage.setItem(LOANS_KEY, JSON.stringify(defaultLoans));
        }

        if (!localStorage.getItem(HISTORY_KEY)) {
            const defaultHistory = [
                {
                    id: 'hist-001',
                    title: 'Panchatantra Moral Stories & Folk Tales',
                    author: 'Pandit Vishnu Sharma',
                    completedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                    durationHours: 3.5
                },
                {
                    id: 'hist-002',
                    title: 'Basic Mathematics & Algebra Guide',
                    author: 'NCERT Rural Series',
                    completedDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
                    durationHours: 6.0
                }
            ];
            localStorage.setItem(HISTORY_KEY, JSON.stringify(defaultHistory));
        }

        if (!localStorage.getItem(SAVED_KEY)) {
            const defaultSaved = ['book-001', 'book-002', 'book-003'];
            localStorage.setItem(SAVED_KEY, JSON.stringify(defaultSaved));
        }

        if (!localStorage.getItem(NOTIFS_KEY)) {
            const defaultNotifs = [
                {
                    id: 'notif-001',
                    title: 'Book Request Approved!',
                    message: 'Your request for "Vedic Mathematics Shortcuts" was approved by Educator Anita Sharma.',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                    read: false,
                    type: 'success'
                },
                {
                    id: 'notif-002',
                    title: 'Loan Return Reminder',
                    message: '"Class 8 Science" is due in 11 days. Enjoy your reading!',
                    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                    read: true,
                    type: 'info'
                }
            ];
            localStorage.setItem(NOTIFS_KEY, JSON.stringify(defaultNotifs));
        }
    }

    initDefaults();

    return {
        getLoans: function () {
            try { return JSON.parse(localStorage.getItem(LOANS_KEY) || '[]'); }
            catch (e) { return []; }
        },
        getHistory: function () {
            try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
            catch (e) { return []; }
        },
        getSaved: function () {
            try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); }
            catch (e) { return []; }
        },
        getNotifications: function () {
            try { return JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]'); }
            catch (e) { return []; }
        },
        borrowBook: function (bookObj) {
            const loans = this.getLoans();
            if (loans.some(l => l.id === bookObj.id)) {
                return { success: false, message: 'You have already borrowed this book!' };
            }

            const newLoan = {
                id: bookObj.id || 'book-' + Date.now(),
                title: bookObj.title,
                author: bookObj.author,
                category: bookObj.category || 'General',
                coverUrl: bookObj.coverUrl || bookObj.coverImage || 'assets/images/science.jpg',
                borrowedDate: new Date().toISOString(),
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                progressPercent: 0
            };

            loans.unshift(newLoan);
            localStorage.setItem(LOANS_KEY, JSON.stringify(loans));

            // Add notification
            this.addNotification({
                title: 'Book Borrowed Successfully',
                message: `You borrowed "${bookObj.title}". Due back in 14 days.`,
                type: 'success'
            });

            return { success: true, message: `Successfully borrowed "${bookObj.title}"! Added to your active loans.` };
        },
        returnBook: function (bookId) {
            let loans = this.getLoans();
            const loanIndex = loans.findIndex(l => l.id === bookId);
            if (loanIndex === -1) {
                return { success: false, message: 'Loan record not found.' };
            }

            const returnedLoan = loans[loanIndex];
            loans.splice(loanIndex, 1);
            localStorage.setItem(LOANS_KEY, JSON.stringify(loans));

            // Add to Reading History
            const history = this.getHistory();
            history.unshift({
                id: 'hist-' + Date.now(),
                title: returnedLoan.title,
                author: returnedLoan.author,
                completedDate: new Date().toISOString(),
                durationHours: Math.max(1, Math.round((Math.random() * 5 + 2) * 10) / 10)
            });
            localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

            // Add notification
            this.addNotification({
                title: 'Book Returned',
                message: `You returned "${returnedLoan.title}". Added to your reading history.`,
                type: 'info'
            });

            return { success: true, message: `Successfully returned "${returnedLoan.title}"!` };
        },
        toggleSaveBook: function (bookId) {
            let saved = this.getSaved();
            const index = saved.indexOf(bookId);
            let isSaved = false;

            if (index > -1) {
                saved.splice(index, 1);
                isSaved = false;
            } else {
                saved.push(bookId);
                isSaved = true;
            }

            localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
            return isSaved;
        },
        addNotification: function (notifObj) {
            const notifs = this.getNotifications();
            const newNotif = {
                id: 'notif-' + Date.now(),
                title: notifObj.title,
                message: notifObj.message,
                timestamp: new Date().toISOString(),
                read: false,
                type: notifObj.type || 'info'
            };
            notifs.unshift(newNotif);
            localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifs));
        },
        markAllNotificationsRead: function () {
            const notifs = this.getNotifications().map(n => ({ ...n, read: true }));
            localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifs));
        }
    };
})();
