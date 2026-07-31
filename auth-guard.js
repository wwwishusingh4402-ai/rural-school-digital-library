/**
 * RURAL SCHOOL DIGITAL LIBRARY - ROUTE SECURITY GUARD
 * Protects application pages and redirects unauthenticated users to login.html
 */

(function () {
    const currentPath = window.location.pathname;
    const publicPages = ['index.html', 'about.html', 'help.html', 'contact.html', 'privacy.html', 'terms.html', 'login.html'];
    const isPublicPage = publicPages.some(page => currentPath.endsWith(page) || currentPath.endsWith('/' + page) || currentPath === '/' || currentPath.endsWith('/index'));

    let sessionRaw = localStorage.getItem('rural_lib_user') || sessionStorage.getItem('rural_lib_user');
    let currentUser = null;

    if (sessionRaw) {
        try {
            currentUser = JSON.parse(sessionRaw);
        } catch (e) {
            currentUser = null;
        }
    }

    if (!currentUser && !isPublicPage) {
        // Redirect unauthenticated user to login.html
        console.warn('[AuthGuard] Unauthenticated access attempt. Redirecting to login.html...');
        window.location.href = 'login.html';
        return;
    }

    if (currentUser && currentPath.endsWith('login.html')) {
        // If already logged in and visiting login page, redirect to appropriate dashboard
        const redirectUrl = currentUser.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
        window.location.href = redirectUrl;
        return;
    }

    // STRICT RBAC ROUTE GUARD FOR STUDENTS
    const teacherOnlyPages = ['admin-dashboard.html', 'teacher-dashboard.html', 'story20.html', 'story25.html', 'story16.html'];
    const isTeacherOnlyPage = teacherOnlyPages.some(page => currentPath.endsWith(page) || currentPath.endsWith('/' + page));

    if (currentUser && currentUser.role === 'student' && isTeacherOnlyPage) {
        console.warn('[AuthGuard] Access Denied: Student attempting to access Teacher-only page:', currentPath);
        alert('🔒 Access Restricted: Teacher or Librarian permissions required to access catalog administration.');
        window.location.href = 'student-dashboard.html';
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
