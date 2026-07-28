/**
 * RURAL SCHOOL DIGITAL LIBRARY - AUTHENTICATION APPLICATION LOGIC
 * Handles Role Selection, Login, Registration, Validation, and Session Management
 */

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const studentRoleCard = document.getElementById('roleStudentCard');
    const teacherRoleCard = document.getElementById('roleTeacherCard');
    const selectedRoleBadge = document.getElementById('selectedRoleBadge');

    const tabLoginBtn = document.getElementById('tabLoginBtn');
    const tabRegisterBtn = document.getElementById('tabRegisterBtn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    const loginEmailInput = document.getElementById('loginEmail');
    const loginPasswordInput = document.getElementById('loginPassword');
    const rememberMeCheckbox = document.getElementById('rememberMe');
    const toggleLoginPasswordBtn = document.getElementById('toggleLoginPasswordBtn');

    const regNameInput = document.getElementById('regName');
    const regEmailInput = document.getElementById('regEmail');
    const regPasswordInput = document.getElementById('regPassword');
    const regConfirmPasswordInput = document.getElementById('regConfirmPassword');
    const toggleRegPasswordBtn = document.getElementById('toggleRegPasswordBtn');

    const demoStudentBtn = document.getElementById('demoStudentBtn');
    const demoTeacherBtn = document.getElementById('demoTeacherBtn');
    const authToastContainer = document.getElementById('authToastContainer');

    let currentRole = 'student'; // default role

    // Initialize Role Selection UI
    function setRole(role) {
        currentRole = role;
        if (role === 'teacher') {
            teacherRoleCard.classList.add('selected');
            studentRoleCard.classList.remove('selected');
            selectedRoleBadge.textContent = 'ROLE: TEACHER / LIBRARIAN';
            selectedRoleBadge.className = 'role-indicator-chip teacher-chip';
        } else {
            studentRoleCard.classList.add('selected');
            teacherRoleCard.classList.remove('selected');
            selectedRoleBadge.textContent = 'ROLE: STUDENT';
            selectedRoleBadge.className = 'role-indicator-chip student-chip';
        }
    }

    if (studentRoleCard && teacherRoleCard) {
        studentRoleCard.addEventListener('click', () => setRole('student'));
        teacherRoleCard.addEventListener('click', () => setRole('teacher'));
    }

    // Tab Switching (Login / Register)
    if (tabLoginBtn && tabRegisterBtn) {
        tabLoginBtn.addEventListener('click', () => {
            tabLoginBtn.classList.add('active');
            tabRegisterBtn.classList.remove('active');
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        });

        tabRegisterBtn.addEventListener('click', () => {
            tabRegisterBtn.classList.add('active');
            tabLoginBtn.classList.remove('active');
            registerForm.style.display = 'block';
            loginForm.style.display = 'none';
        });
    }

    // Password Visibility Toggles
    if (toggleLoginPasswordBtn) {
        toggleLoginPasswordBtn.addEventListener('click', () => {
            const isPassword = loginPasswordInput.type === 'password';
            loginPasswordInput.type = isPassword ? 'text' : 'password';
            toggleLoginPasswordBtn.innerHTML = isPassword 
                ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
                : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        });
    }

    if (toggleRegPasswordBtn) {
        toggleRegPasswordBtn.addEventListener('click', () => {
            const isPassword = regPasswordInput.type === 'password';
            regPasswordInput.type = isPassword ? 'text' : 'password';
            regConfirmPasswordInput.type = isPassword ? 'text' : 'password';
            toggleRegPasswordBtn.innerHTML = isPassword
                ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
                : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        });
    }

    // Toast Notification Helper
    function showAuthToast(msg, type = 'info') {
        if (!authToastContainer) return;
        const toast = document.createElement('div');
        toast.className = `auth-toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <span>${msg}</span>
            </div>
        `;
        authToastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // Save User Session & Redirect
    function saveSessionAndRedirect(user, token, remember) {
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem('rural_lib_user', JSON.stringify(user));
        storage.setItem('rural_lib_token', token);

        showAuthToast(`Authenticating... Redirecting to ${user.role.toUpperCase()} Dashboard`, 'success');

        setTimeout(() => {
            const destination = user.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
            window.location.href = destination;
        }, 800);
    }

    // Handle Login Form Submission
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = loginEmailInput.value.trim();
            const password = loginPasswordInput.value.trim();
            const remember = rememberMeCheckbox ? rememberMeCheckbox.checked : true;

            if (!email || !password) {
                showAuthToast('Please enter both Email and Password.', 'danger');
                return;
            }

            try {
                const res = await fetch('/api/v1/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, role: currentRole })
                });

                const data = await res.json();

                if (!res.ok || !data.success) {
                    showAuthToast(data.message || 'Login failed. Please check credentials.', 'danger');
                    return;
                }

                saveSessionAndRedirect(data.user, data.token, remember);
            } catch (err) {
                console.warn('[Auth Login Warning]', err);
                // Client-side demo fallback if server offline
                let demoUser = null;
                if (currentRole === 'teacher') {
                    demoUser = {
                        id: 'usr-teacher-001',
                        name: 'Anita Sharma',
                        email: email,
                        role: 'teacher',
                        schoolName: 'Government Rural Secondary School',
                        gradeLevel: 'Librarian & Senior Educator',
                        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
                        lastLogin: new Date().toISOString()
                    };
                } else {
                    demoUser = {
                        id: 'usr-student-001',
                        name: 'Aarav Kumar',
                        email: email,
                        role: 'student',
                        schoolName: 'Government Rural Secondary School',
                        gradeLevel: 'Class 8-B',
                        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
                        lastLogin: new Date().toISOString()
                    };
                }

                saveSessionAndRedirect(demoUser, 'demo_token_' + Date.now(), remember);
            }
        });
    }

    // Handle Register Form Submission
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = regNameInput.value.trim();
            const email = regEmailInput.value.trim();
            const password = regPasswordInput.value;
            const confirmPassword = regConfirmPasswordInput.value;

            if (!name || !email || !password) {
                showAuthToast('All required fields must be filled.', 'danger');
                return;
            }

            if (password !== confirmPassword) {
                showAuthToast('Passwords do not match! Please check your entry.', 'danger');
                regConfirmPasswordInput.focus();
                return;
            }

            if (password.length < 6) {
                showAuthToast('Password must be at least 6 characters long.', 'danger');
                return;
            }

            try {
                const res = await fetch('/api/v1/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name,
                        email,
                        password,
                        role: currentRole,
                        schoolName: 'Government Rural Secondary School',
                        gradeLevel: currentRole === 'teacher' ? 'Senior Educator' : 'Class 8-A'
                    })
                });

                const data = await res.json();

                if (!res.ok || !data.success) {
                    showAuthToast(data.message || 'Registration failed.', 'danger');
                    return;
                }

                saveSessionAndRedirect(data.user, data.token, true);
            } catch (err) {
                console.warn('[Auth Register Warning]', err);
                const newUser = {
                    id: 'usr-' + Date.now().toString().slice(-6),
                    name,
                    email,
                    role: currentRole,
                    schoolName: 'Government Rural Secondary School',
                    gradeLevel: currentRole === 'teacher' ? 'Senior Educator' : 'Class 8-A',
                    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
                    lastLogin: new Date().toISOString()
                };
                saveSessionAndRedirect(newUser, 'demo_token_' + Date.now(), true);
            }
        });
    }

    // Quick Demo Logins
    if (demoStudentBtn) {
        demoStudentBtn.addEventListener('click', () => {
            setRole('student');
            loginEmailInput.value = 'student@school.edu.in';
            loginPasswordInput.value = 'student123';
            showAuthToast('Selected Student Demo Credentials', 'info');
        });
    }

    if (demoTeacherBtn) {
        demoTeacherBtn.addEventListener('click', () => {
            setRole('teacher');
            loginEmailInput.value = 'teacher@school.edu.in';
            loginPasswordInput.value = 'teacher123';
            showAuthToast('Selected Teacher Demo Credentials', 'info');
        });
    }
});
