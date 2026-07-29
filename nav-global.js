/**
 * RURAL SCHOOL DIGITAL LIBRARY - GLOBAL UNIFIED NAVIGATION SYSTEM
 * Groups all application pages under clean, professional dropdown menus:
 * - Home Dashboard
 * - Library Catalog (Dropdown)
 * - AI Tools (Dropdown)
 * - Offline & Sync (Dropdown)
 * - Administration (Dropdown for Teachers/Admins)
 * - Profile & User Menu (Top-Right)
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = window.RuralLibAuth ? window.RuralLibAuth.getUser() : null;
    const isTeacher = user && user.role === 'teacher';

    const header = document.querySelector('header.top-nav');
    if (!header) return;

    // Prevent duplicate navigation insertion if static HTML already contains .platform-grouped-nav
    if (header.querySelector('.platform-grouped-nav')) {
        // Still highlight active page item inside existing navigation
        const currentPath = window.location.pathname;
        header.querySelectorAll('.nav-dropdown-item, .nav-group-btn').forEach(el => {
            const href = el.getAttribute('href');
            if (href && (currentPath.endsWith(href) || currentPath.endsWith('/' + href))) {
                el.classList.add('active');
                const parentWrap = el.closest('.nav-dropdown-wrap');
                if (parentWrap) {
                    const btn = parentWrap.querySelector('.nav-group-btn');
                    if (btn) btn.classList.add('active');
                }
            }
        });
        
        // Attach dropdown toggles
        const dropdownWraps = header.querySelectorAll('.nav-dropdown-wrap');
        dropdownWraps.forEach(wrap => {
            const btn = wrap.querySelector('.nav-group-btn');
            if (btn && !btn.hasAttribute('data-has-listener')) {
                btn.setAttribute('data-has-listener', 'true');
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdownWraps.forEach(w => {
                        if (w !== wrap) w.classList.remove('open');
                    });
                    wrap.classList.toggle('open');
                });
            }
        });

        document.addEventListener('click', () => {
            dropdownWraps.forEach(w => w.classList.remove('open'));
        });

        return;
    }

    const currentPath = window.location.pathname;

    function isActive(page) {
        return currentPath.endsWith(page) || currentPath.endsWith('/' + page);
    }

    const navContainer = header.querySelector('.nav-container') || header;

    // Existing nav tabs element replacement
    const existingNavTabs = header.querySelector('.module-nav-tabs');

    const studentNavHtml = `
        <nav class="platform-grouped-nav">
            <a href="student-dashboard.html" class="nav-group-btn ${isActive('student-dashboard.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                <span>Student Portal</span>
            </a>
            <a href="story14.html" class="nav-group-btn ${isActive('story14.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <span>Book Search</span>
            </a>
            <a href="story15.html" class="nav-group-btn ${isActive('story15.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span>My Loans & Reader</span>
            </a>
            <a href="story28.html" class="nav-group-btn ${isActive('story28.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span>AI Explanations</span>
            </a>
            <a href="story24.html" class="nav-group-btn ${isActive('story24.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="17" y1="11" x2="23" y2="11"></line></svg>
                <span>My Book Requests</span>
            </a>
        </nav>
    `;

    const teacherNavHtml = `
        <nav class="platform-grouped-nav">
            <a href="teacher-dashboard.html" class="nav-group-btn ${isActive('teacher-dashboard.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                <span>Teacher Console</span>
            </a>
            <a href="index.html" class="nav-group-btn ${isActive('index.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                <span>Book Management</span>
            </a>
            <a href="story24.html" class="nav-group-btn ${isActive('story24.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
                <span>Request Approvals</span>
            </a>
            <a href="admin-dashboard.html" class="nav-group-btn ${isActive('admin-dashboard.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                <span>Admin Console</span>
            </a>
            <a href="story20.html" class="nav-group-btn ${isActive('story20.html') ? 'active' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                <span>Reports & Analytics</span>
            </a>
        </nav>
    `;

    const groupedNavHtml = isTeacher ? teacherNavHtml : studentNavHtml;

    if (existingNavTabs) {
        existingNavTabs.outerHTML = groupedNavHtml;
    } else {
        const brandGroup = header.querySelector('.brand-group');
        if (brandGroup) {
            brandGroup.insertAdjacentHTML('afterend', groupedNavHtml);
        }
    }

    // Attach Dropdown Toggle listeners for mobile / click
    const dropdownWraps = header.querySelectorAll('.nav-dropdown-wrap');
    dropdownWraps.forEach(wrap => {
        const btn = wrap.querySelector('.nav-group-btn');
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownWraps.forEach(w => {
                if (w !== wrap) w.classList.remove('open');
            });
            wrap.classList.toggle('open');
        });
    });

    document.addEventListener('click', () => {
        dropdownWraps.forEach(w => w.classList.remove('open'));
    });
});
