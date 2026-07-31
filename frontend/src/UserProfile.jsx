import React, { useState } from 'react';

export default function UserProfile({ language = 'en', userRole = 'student' }) {
  const [profile, setProfile] = useState({
    name: 'Aarav Kumar',
    email: 'student@school.edu.in',
    role: userRole,
    schoolName: 'Government Rural Public School, Saran',
    gradeLevel: 'Class 8-A',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const txt = {
    en: {
      title: 'User Profile & Security Settings',
      subtitle: 'Manage your student or educator credentials, update school profile details, and configure security settings.',
      profileSection: 'Personal & School Credentials',
      nameLabel: 'Full Name *',
      emailLabel: 'Email Address',
      roleLabel: 'Role & Permissions',
      schoolLabel: 'School Name',
      gradeLabel: 'Grade Level / Class',
      avatarLabel: 'Choose Profile Avatar',
      saveProfileBtn: '💾 Save Profile Changes',
      securitySection: 'Password & System Security',
      currPassLabel: 'Current Password *',
      newPassLabel: 'New Password *',
      confirmPassLabel: 'Confirm New Password *',
      changePassBtn: '🔒 Update Password',
      rbacStatusTitle: 'Active Role-Based Access Control (RBAC) Status',
      rbacStatusDesc: 'Your session is authenticated. Access rights are dynamically enforced based on your assigned role.'
    },
    hi: {
      title: 'उपयोगकर्ता प्रोफाइल एवं सुरक्षा',
      subtitle: 'अपनी साख प्रबंधित करें, स्कूल प्रोफ़ाइल अपडेट करें और सुरक्षा कॉन्फ़िगर करें।',
      profileSection: 'व्यक्तिगत एवं विद्यालय विवरण',
      nameLabel: 'पूरा नाम *',
      emailLabel: 'ईमेल पता',
      roleLabel: 'भूमिका एवं अनुमतियां',
      schoolLabel: 'विद्यालय का नाम',
      gradeLabel: 'कक्षा / ग्रेड स्तर',
      avatarLabel: 'प्रोफाइल अवतार चुनें',
      saveProfileBtn: '💾 बदलाव सहेजें',
      securitySection: 'पासवर्ड एवं सुरक्षा',
      currPassLabel: 'वर्तमान पासवर्ड *',
      newPassLabel: 'नया पासवर्ड *',
      confirmPassLabel: 'नए पासवर्ड की पुष्टि करें *',
      changePassBtn: '🔒 पासवर्ड अपडेट करें',
      rbacStatusTitle: 'सक्रिय भूमिका आधारित पहुंच नियंत्रण (RBAC)',
      rbacStatusDesc: 'आपका सत्र प्रमाणित है। अनुमतियां आपकी भूमिका के आधार पर लागू की जाती हैं।'
    }
  }[language] || txt.en;

  const avatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
  ];

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/user/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        setStatusMsg('✅ Profile updated successfully!');
        setTimeout(() => setStatusMsg(''), 3000);
      } else {
        setErrorMsg('Failed to update profile.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error while updating profile.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setErrorMsg('New passwords do not match!');
      return;
    }
    try {
      const res = await fetch('/api/v1/user/password/change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: profile.email,
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg('✅ Password updated successfully!');
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setStatusMsg(''), 3000);
      } else {
        setErrorMsg(data.message || 'Password update failed.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error during password update.');
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Profile Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: '#fff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <img
            src={profile.avatarUrl}
            alt="User Avatar"
            style={{ width: '80px', height: '80px', borderRadius: '50%', border: '4px solid #38bdf8', objectFit: 'cover' }}
          />
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 4px 0', color: '#38bdf8' }}>
              👤 {profile.name}
            </h2>
            <p style={{ margin: '0 0 8px 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              {profile.email} • {profile.schoolName}
            </p>
            <span style={{
              background: userRole === 'teacher' ? '#7c3aed' : (userRole === 'admin' ? '#dc2626' : '#0284c7'),
              color: '#fff',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: '700',
              textTransform: 'uppercase'
            }}>
              {userRole} Mode
            </span>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div style={{ background: '#dcfce7', color: '#15803d', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontWeight: '600' }}>
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontWeight: '600' }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '24px' }}>
        {/* Profile Update Form */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#1e293b' }}>
            📝 {txt.profileSection}
          </h3>

          <form onSubmit={handleProfileSave}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.nameLabel}
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.schoolLabel}
              </label>
              <input
                type="text"
                value={profile.schoolName}
                onChange={e => setProfile({ ...profile, schoolName: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.gradeLabel}
              </label>
              <input
                type="text"
                value={profile.gradeLevel}
                onChange={e => setProfile({ ...profile, gradeLevel: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.avatarLabel}
              </label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {avatars.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Avatar ${idx}`}
                    onClick={() => setProfile({ ...profile, avatarUrl: img })}
                    style={{
                      width: '48px', height: '48px', borderRadius: '50%', cursor: 'pointer',
                      border: profile.avatarUrl === img ? '3px solid #0284c7' : '2px solid transparent'
                    }}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              style={{ width: '100%', background: '#0284c7', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
            >
              {txt.saveProfileBtn}
            </button>
          </form>
        </div>

        {/* Security / Password Form */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#1e293b' }}>
            🔑 {txt.securitySection}
          </h3>

          <form onSubmit={handlePasswordChange}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.currPassLabel}
              </label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.newPassLabel}
              </label>
              <input
                type="password"
                required
                value={passwords.newPassword}
                onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                {txt.confirmPassLabel}
              </label>
              <input
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
            </div>

            <button
              type="submit"
              style={{ width: '100%', background: '#475569', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
            >
              {txt.changePassBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
