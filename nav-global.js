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

    const unifiedTabNavHtml = `
        <nav class="platform-grouped-nav" style="display: flex; flex-wrap: wrap; gap: 4px; align-items: center;">
            <a href="/app?tab=browse" class="nav-group-btn">
                <span>📚 Browse Digital Books</span>
            </a>
            <a href="/app?tab=cache" class="nav-group-btn">
                <span>💾 Offline & Cache</span>
            </a>
            <a href="/app?tab=progress" class="nav-group-btn">
                <span>📈 Student Progress</span>
            </a>
            <a href="/app?tab=dashboard" class="nav-group-btn">
                <span>📊 Teacher Dashboard</span>
            </a>
            <a href="/app?tab=manage" class="nav-group-btn">
                <span>✏️ Manage Collection</span>
            </a>
            <a href="dashboard.html" class="nav-group-btn ${isActive('dashboard.html') ? 'active' : ''}">
                <span>🏠 General Library Dashboard</span>
            </a>
            <a href="student-dashboard.html" class="nav-group-btn ${isActive('student-dashboard.html') ? 'active' : ''}">
                <span>👨‍🎓 Student Learning Portal</span>
            </a>
            <a href="teacher-dashboard.html" class="nav-group-btn ${isActive('teacher-dashboard.html') ? 'active' : ''}">
                <span>👨‍🏫 Educator & Teacher Console</span>
            </a>
            <a href="admin-dashboard.html" class="nav-group-btn ${isActive('admin-dashboard.html') ? 'active' : ''}">
                <span>⚙️ Enterprise Admin Console</span>
            </a>
            <a href="profile.html" class="nav-group-btn ${isActive('profile.html') ? 'active' : ''}">
                <span>👤 User Profile & Security</span>
            </a>
            <a href="login.html" class="nav-group-btn ${isActive('login.html') ? 'active' : ''}">
                <span>🔑 Authentication/Login</span>
            </a>
        </nav>
    `;

    if (existingNavTabs) {
        existingNavTabs.outerHTML = unifiedTabNavHtml;
    } else {
        const brandGroup = header.querySelector('.brand-group');
        if (brandGroup) {
            brandGroup.insertAdjacentHTML('afterend', unifiedTabNavHtml);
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
