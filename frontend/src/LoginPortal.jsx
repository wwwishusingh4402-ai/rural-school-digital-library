import React, { useState } from 'react';

export default function LoginPortal({ language = 'en', onLoginSuccess }) {
  const [activeRole, setActiveRole] = useState('student');
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('student@school.edu.in');
  const [password, setPassword] = useState('student123');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState(null);

  const txt = {
    en: {
      title: 'Authentication & Portal Login',
      subtitle: 'Sign in to your student or educator account, access reading analytics, and unlock role-based features.',
      roleStudent: 'Student Portal',
      roleStudentDesc: 'Access books, AI tutor, reading streak & requests',
      roleTeacher: 'Teacher / Librarian',
      roleTeacherDesc: 'Manage catalog, permissions, student progress & approvals',
      tabLogin: 'Sign In',
      tabRegister: 'Create Account',
      emailLabel: 'Email Address *',
      passLabel: 'Password *',
      nameLabel: 'Full Name *',
      btnSubmitLogin: '🔑 Sign In to Portal',
      btnSubmitRegister: '✨ Create Account & Sign In',
      quickDemoTitle: '⚡ Quick Demo Login Presets:',
      demoStudent: '🎓 Demo Student Login',
      demoTeacher: '👨‍🏫 Demo Teacher Login'
    },
    hi: {
      title: 'प्रमाणीकरण एवं पोर्टल लॉगिन',
      subtitle: 'अपने छात्र या शिक्षक खाते में साइन इन करें और अपनी भूमिका के अनुसार सुविधाओं तक पहुंचें।',
      roleStudent: 'छात्र पोर्टल',
      roleStudentDesc: 'पुस्तकें, AI ट्यूटर, पठन रिकॉर्ड एवं अनुरोध देखें',
      roleTeacher: 'शिक्षक / लाइब्रेरियन',
      roleTeacherDesc: 'संग्रह प्रबंधन, अनुमतियां, छात्र प्रगति एवं स्वीकृतियां',
      tabLogin: 'साइन इन करें',
      tabRegister: 'खाता बनाएं',
      emailLabel: 'ईमेल पता *',
      passLabel: 'पासवर्ड *',
      nameLabel: 'पूरा नाम *',
      btnSubmitLogin: '🔑 पोर्टल में साइन इन करें',
      btnSubmitRegister: '✨ खाता बनाएं और साइन इन करें',
      quickDemoTitle: '⚡ त्वरित डेमो लॉगिन विकल्‍प:',
      demoStudent: '🎓 डेमो छात्र लॉगिन',
      demoTeacher: '👨‍🏫 डेमो शिक्षक लॉगिन'
    }
  }[language] || txt.en;

  const handleDemoLogin = (role) => {
    setActiveRole(role);
    const demoUser = role === 'teacher' ? {
      name: 'Dr. Ramesh Sharma',
      email: 'teacher@school.edu.in',
      role: 'teacher',
      schoolName: 'Government Rural Higher Secondary School'
    } : {
      name: 'Aarav Kumar',
      email: 'student@school.edu.in',
      role: 'student',
      schoolName: 'Government Rural Primary School'
    };

    localStorage.setItem('rural_lib_user', JSON.stringify(demoUser));
    localStorage.setItem('rural_lib_token', 'demo_token_' + Date.now());
    setMsg({ type: 'success', text: `✅ Successfully authenticated as ${demoUser.name} (${demoUser.role.toUpperCase()})` });

    if (onLoginSuccess) {
      onLoginSuccess(demoUser);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const userObj = {
      name: name || (activeRole === 'teacher' ? 'Teacher User' : 'Student Reader'),
      email: email,
      role: activeRole,
      schoolName: 'Rural Digital School'
    };

    localStorage.setItem('rural_lib_user', JSON.stringify(userObj));
    localStorage.setItem('rural_lib_token', 'token_' + Date.now());
    setMsg({ type: 'success', text: `✅ Successfully signed in as ${userObj.name} (${activeRole.toUpperCase()})` });

    if (onLoginSuccess) {
      onLoginSuccess(userObj);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
        color: '#fff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
      }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 8px 0', color: '#60a5fa' }}>
          🔑 {txt.title}
        </h2>
        <p style={{ margin: 0, color: '#93c5fd', fontSize: '0.95rem' }}>
          {txt.subtitle}
        </p>
      </div>

      {msg && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '10px',
          marginBottom: '20px',
          fontWeight: '600',
          background: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: msg.type === 'success' ? '#15803d' : '#b91c1c',
          border: `1px solid ${msg.type === 'success' ? '#86efac' : '#fca5a5'}`
        }}>
          {msg.text}
        </div>
      )}

      {/* Role Selection Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div
          onClick={() => setActiveRole('student')}
          style={{
            padding: '20px',
            borderRadius: '14px',
            cursor: 'pointer',
            border: activeRole === 'student' ? '2px solid #2563eb' : '1px solid #e2e8f0',
            background: activeRole === 'student' ? '#eff6ff' : '#ffffff',
            boxShadow: activeRole === 'student' ? '0 4px 14px rgba(37,99,235,0.15)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🎓</div>
          <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#1e293b' }}>{txt.roleStudent}</h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>{txt.roleStudentDesc}</p>
        </div>

        <div
          onClick={() => setActiveRole('teacher')}
          style={{
            padding: '20px',
            borderRadius: '14px',
            cursor: 'pointer',
            border: activeRole === 'teacher' ? '2px solid #7c3aed' : '1px solid #e2e8f0',
            background: activeRole === 'teacher' ? '#faf5ff' : '#ffffff',
            boxShadow: activeRole === 'teacher' ? '0 4px 14px rgba(124,58,237,0.15)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👨‍🏫</div>
          <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#1e293b' }}>{txt.roleTeacher}</h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>{txt.roleTeacherDesc}</p>
        </div>
      </div>

      {/* Quick Demo Presets */}
      <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #e2e8f0' }}>
        <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#475569', display: 'block', marginBottom: '10px' }}>
          {txt.quickDemoTitle}
        </span>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => handleDemoLogin('student')}
            style={{
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {txt.demoStudent}
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin('teacher')}
            style={{
              background: '#7c3aed',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {txt.demoTeacher}
          </button>
        </div>
      </div>

      {/* Main Login Form Container */}
      <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '20px' }}>
          <button
            type="button"
            onClick={() => setAuthMode('login')}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: authMode === 'login' ? '3px solid #2563eb' : '3px solid transparent',
              padding: '8px 16px',
              fontWeight: '700',
              color: authMode === 'login' ? '#2563eb' : '#64748b',
              cursor: 'pointer'
            }}
          >
            {txt.tabLogin}
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('register')}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: authMode === 'register' ? '3px solid #2563eb' : '3px solid transparent',
              padding: '8px 16px',
              fontWeight: '700',
              color: authMode === 'register' ? '#2563eb' : '#64748b',
              cursor: 'pointer'
            }}
          >
            {txt.tabRegister}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {authMode === 'register' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
              {txt.emailLabel}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="name@school.edu.in"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
              {txt.passLabel}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
            />
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              background: activeRole === 'teacher' ? '#7c3aed' : '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '12px',
              borderRadius: '10px',
              fontWeight: '700',
              fontSize: '0.95rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37,99,235,0.25)'
            }}
          >
            {authMode === 'login' ? txt.btnSubmitLogin : txt.btnSubmitRegister}
          </button>
        </form>
      </div>
    </div>
  );
}
