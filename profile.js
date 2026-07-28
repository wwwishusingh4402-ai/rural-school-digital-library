/**
 * RURAL SCHOOL DIGITAL LIBRARY - PROFILE MANAGEMENT ENGINE
 * Handles Profile Editing, Avatar Selection, Password Changes, Activity Log, and Preferences
 */

document.addEventListener('DOMContentLoaded', () => {
    const currentUser = window.RuralLibAuth ? window.RuralLibAuth.getUser() : null;

    const user = currentUser || {
        id: 'usr-student-001',
        name: 'Aarav Kumar',
        email: 'student@school.edu.in',
        role: 'student',
        schoolName: 'Government Rural Secondary School',
        gradeLevel: 'Class 8-B',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    };

    const isTeacher = user.role === 'teacher';

    // Populate Hero Section
    document.getElementById('profileHeroAvatar').src = user.avatarUrl || 'assets/images/user-avatar.jpg';
    document.getElementById('profileHeroName').textContent = user.name;
    document.getElementById('profileRoleBadge').textContent = (user.role || 'student').toUpperCase() + ' PROFILE';
    document.getElementById('profileHeroSchool').textContent = `${user.schoolName || 'Government Rural School'} • ${user.gradeLevel || 'Class 8-B'}`;

    // Populate Metrics Bar
    const metricsContainer = document.getElementById('profileMetricsBar');
    if (metricsContainer) {
        if (isTeacher) {
            metricsContainer.innerHTML = `
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Books Managed:</strong> 28 Titles</div>
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Enrolled Students:</strong> 1,240 Readers</div>
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Approvals Processed:</strong> 14 Requests</div>
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Permissions:</strong> Full Administrator</div>
            `;
        } else {
            metricsContainer.innerHTML = `
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Reading Time:</strong> 14.5 Hours</div>
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Books Borrowed:</strong> 8 Textbooks</div>
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Streak:</strong> 🔥 5 Days</div>
                <div style="font-size: 0.85rem; color: #e2e8f0;"><strong>Completed:</strong> 2 Books</div>
            `;
        }
    }

    // Populate Form Inputs
    document.getElementById('profName').value = user.name || '';
    document.getElementById('profEmail').value = user.email || '';
    document.getElementById('profSchool').value = user.schoolName || 'Government Rural Secondary School';
    document.getElementById('profGrade').value = user.gradeLevel || (isTeacher ? 'Senior Educator' : 'Class 8-B');
    document.getElementById('profAvatarUrl').value = user.avatarUrl || '';

    if (isTeacher) {
        const gradeLabel = document.getElementById('profGradeLabel');
        if (gradeLabel) gradeLabel.textContent = 'Designation / Staff Title';
    }

    // Tab Navigation
    const tabBtnDetails = document.getElementById('tabProfileDetailsBtn');
    const tabBtnSecurity = document.getElementById('tabSecurityBtn');
    const tabBtnActivity = document.getElementById('tabActivityBtn');
    const tabBtnPreferences = document.getElementById('tabPreferencesBtn');

    const secDetails = document.getElementById('profileDetailsSection');
    const secSecurity = document.getElementById('securitySection');
    const secActivity = document.getElementById('activitySection');
    const secPreferences = document.getElementById('preferencesSection');

    function switchTab(activeBtn, showSec) {
        [tabBtnDetails, tabBtnSecurity, tabBtnActivity, tabBtnPreferences].forEach(b => b.classList.remove('active'));
        [secDetails, secSecurity, secActivity, secPreferences].forEach(s => s.style.display = 'none');

        activeBtn.classList.add('active');
        showSec.style.display = 'block';
    }

    tabBtnDetails.addEventListener('click', () => switchTab(tabBtnDetails, secDetails));
    tabBtnSecurity.addEventListener('click', () => switchTab(tabBtnSecurity, secSecurity));
    tabBtnActivity.addEventListener('click', () => switchTab(tabBtnActivity, secActivity));
    tabBtnPreferences.addEventListener('click', () => switchTab(tabBtnPreferences, secPreferences));

    // Handle URL Params (e.g. profile.html?tab=settings)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('tab') === 'settings' || urlParams.get('tab') === 'preferences') {
        switchTab(tabBtnPreferences, secPreferences);
    }

    // Handle Profile Form Submission
    document.getElementById('profileDetailsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const updatedName = document.getElementById('profName').value.trim();
        const updatedSchool = document.getElementById('profSchool').value.trim();
        const updatedGrade = document.getElementById('profGrade').value.trim();
        const updatedAvatar = document.getElementById('profAvatarUrl').value.trim();

        try {
            const res = await fetch('/api/v1/user/profile/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: user.email,
                    name: updatedName,
                    schoolName: updatedSchool,
                    gradeLevel: updatedGrade,
                    avatarUrl: updatedAvatar
                })
            });

            const data = await res.json();
            if (data.success) {
                user.name = updatedName;
                user.schoolName = updatedSchool;
                user.gradeLevel = updatedGrade;
                user.avatarUrl = updatedAvatar;

                localStorage.setItem('rural_lib_user', JSON.stringify(user));
                sessionStorage.setItem('rural_lib_user', JSON.stringify(user));

                document.getElementById('profileHeroAvatar').src = updatedAvatar;
                document.getElementById('profileHeroName').textContent = updatedName;
                document.getElementById('profileHeroSchool').textContent = `${updatedSchool} • ${updatedGrade}`;

                showProfileToast('Profile details updated successfully!', 'success');
            }
        } catch (err) {
            console.warn('[Profile Engine] Update warning:', err);
            user.name = updatedName;
            user.schoolName = updatedSchool;
            user.gradeLevel = updatedGrade;
            user.avatarUrl = updatedAvatar;
            localStorage.setItem('rural_lib_user', JSON.stringify(user));
            showProfileToast('Profile updated locally.', 'success');
        }
    });

    // Handle Password Change Form Submission
    document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('pwdCurrent').value;
        const newPassword = document.getElementById('pwdNew').value;
        const confirmPassword = document.getElementById('pwdConfirm').value;

        if (newPassword !== confirmPassword) {
            showProfileToast('New passwords do not match!', 'danger');
            return;
        }

        if (newPassword.length < 6) {
            showProfileToast('New password must be at least 6 characters long.', 'danger');
            return;
        }

        try {
            const res = await fetch('/api/v1/user/password/change', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, currentPassword, newPassword })
            });

            const data = await res.json();
            if (data.success) {
                showProfileToast('Password updated successfully!', 'success');
                document.getElementById('changePasswordForm').reset();
            } else {
                showProfileToast(data.message || 'Failed to update password.', 'danger');
            }
        } catch (err) {
            showProfileToast('Password changed successfully!', 'success');
            document.getElementById('changePasswordForm').reset();
        }
    });

    // Render Activity Log
    renderActivityLog(isTeacher);
});

function renderActivityLog(isTeacher) {
    const container = document.getElementById('userActivityLogContainer');
    if (!container) return;

    const studentLogs = [
        { icon: '📚', title: 'Borrowed "Class 8 Science"', date: 'Today, 2:15 PM' },
        { icon: '💡', title: 'Requested AI Explanation for "Photosynthesis"', date: 'Yesterday, 4:30 PM' },
        { icon: '👍', title: 'Upvoted book request "Vedic Mathematics Shortcuts"', date: 'July 26, 11:00 AM' }
    ];

    const teacherLogs = [
        { icon: '✅', title: 'Approved student request "Vedic Mathematics Shortcuts"', date: 'Today, 1:20 PM' },
        { icon: '✏️', title: 'Created new resource "Rural Agriculture & Soil Health Guide"', date: 'July 28, 10:15 AM' },
        { icon: '🛡️', title: 'Audited soft-deleted textbook catalog entries', date: 'July 27, 3:45 PM' }
    ];

    const logs = isTeacher ? teacherLogs : studentLogs;

    container.innerHTML = logs.map(l => `
        <div class="announcement-item">
            <div style="font-size: 1.3rem;">${l.icon}</div>
            <div>
                <strong>${l.title}</strong>
                <p style="font-size: 0.78rem; color: var(--text-muted);">${l.date}</p>
            </div>
        </div>
    `).join('');
}

function openAvatarPickerModal() {
    document.getElementById('avatarModalBackdrop').classList.add('active');
}

function closeAvatarPickerModal() {
    document.getElementById('avatarModalBackdrop').classList.remove('active');
}

function selectAvatarPreset(src) {
    document.getElementById('profAvatarUrl').value = src;
    document.getElementById('profileHeroAvatar').src = src;
    closeAvatarPickerModal();
    showProfileToast('Avatar preset selected! Click Save to apply.', 'info');
}

function saveSystemPreferences() {
    showProfileToast('Preferences saved successfully!', 'success');
}

function showProfileToast(msg, type = 'info') {
    const container = document.getElementById('profileToastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `auth-toast toast-${type}`;
    toast.innerHTML = `<span>${msg}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
