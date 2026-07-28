/**
 * RURAL SCHOOL DIGITAL LIBRARY - ROUTE SECURITY GUARD
 * Protects application pages and redirects unauthenticated users to login.html
 */

(function () {
    const currentPath = window.location.pathname;
    const isLoginPage = currentPath.endsWith('login.html') || currentPath.endsWith('/login');

    let sessionRaw = localStorage.getItem('rural_lib_user') || sessionStorage.getItem('rural_lib_user');
    let currentUser = null;

    if (sessionRaw) {
        try {
            currentUser = JSON.parse(sessionRaw);
        } catch (e) {
            currentUser = null;
        }
    }

    if (!currentUser && !isLoginPage) {
        // Redirect unauthenticated user to login.html
        console.warn('[AuthGuard] Unauthenticated access attempt. Redirecting to login.html...');
        window.location.href = 'login.html';
        return;
    }

    if (currentUser && isLoginPage) {
        // If already logged in and visiting login page, redirect to appropriate dashboard
        const redirectUrl = currentUser.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
        window.location.href = redirectUrl;
        return;
    }

    // Expose global session accessor
    window.RuralLibAuth = {
        getUser: function () {
            return currentUser;
        },
        isStudent: function () {
            return currentUser && currentUser.role === 'student';
        },
        isTeacher: function () {
            return currentUser && currentUser.role === 'teacher';
        },
        logout: function () {
            localStorage.removeItem('rural_lib_user');
            localStorage.removeItem('rural_lib_token');
            sessionStorage.removeItem('rural_lib_user');
            sessionStorage.removeItem('rural_lib_token');
            window.location.href = 'login.html';
        }
    };
})();
