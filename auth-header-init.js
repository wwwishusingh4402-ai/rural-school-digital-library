/**
 * RURAL SCHOOL DIGITAL LIBRARY - HEADER PROFILE INJECTOR
 * Dynamically mounts the user profile pill and dropdown menu into the top navigation bar across all pages
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = window.RuralLibAuth ? window.RuralLibAuth.getUser() : null;
    const navContainer = document.querySelector('.nav-container');

    if (!navContainer || document.getElementById('userProfilePill')) return;

    const navActions = navContainer.querySelector('.nav-actions') || navContainer;

    const userObj = user || {
        name: 'Guest User',
        role: 'student',
        email: 'guest@school.edu.in',
        schoolName: 'Government Rural School',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    };

    const profileGroup = document.createElement('div');
    profileGroup.className = 'nav-user-profile-group';
    profileGroup.innerHTML = `
        <div class="user-profile-pill" id="userProfilePill">
            <img id="headerUserAvatar" src="${userObj.avatarUrl}" alt="Avatar" class="user-avatar-img">
            <div class="user-info-text">
                <span class="user-name-text" id="headerUserName">${userObj.name}</span>
                <span class="user-role-tag ${userObj.role === 'teacher' ? 'teacher-tag' : 'student-tag'}" id="headerUserRole">${userObj.role.toUpperCase()}</span>
            </div>
            <svg class="dropdown-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </div>

        <div class="profile-dropdown-menu" id="profileDropdownMenu">
            <div class="dropdown-header">
                <strong>${userObj.name}</strong>
                <span>${userObj.email}</span>
            </div>
            <div class="dropdown-divider"></div>
            <a href="${userObj.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html'}" class="dropdown-item">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                <span>${userObj.role === 'teacher' ? 'Teacher Dashboard' : 'Student Dashboard'}</span>
            </a>
            <a href="/app" class="dropdown-item">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
                <span>React App Console</span>
            </a>
            <a href="profile.html" class="dropdown-item">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                <span>My Profile</span>
            </a>
            <a href="profile.html?tab=settings" class="dropdown-item">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                <span>Settings</span>
            </a>
            <a href="javascript:void(0)" class="dropdown-item" onclick="alert('Help: Rural School Digital Library v4.0')">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                <span>Help & Support</span>
            </a>
            <div class="dropdown-divider"></div>
            <a href="javascript:void(0)" class="dropdown-item logout-item" onclick="window.RuralLibAuth ? window.RuralLibAuth.logout() : (localStorage.clear(), location.href='login.html')">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                <span>Logout</span>
            </a>
        </div>
    `;

    navContainer.appendChild(profileGroup);

    const pill = profileGroup.querySelector('#userProfilePill');
    const menu = profileGroup.querySelector('#profileDropdownMenu');
    pill.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.toggle('active');
    });
    document.addEventListener('click', () => menu.classList.remove('active'));
});
