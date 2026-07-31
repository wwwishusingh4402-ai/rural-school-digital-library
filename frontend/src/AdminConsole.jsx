import React, { useState, useEffect } from 'react';

export default function AdminConsole({ language = 'en' }) {
  const [users, setUsers] = useState([]);
  const [trash, setTrash] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  const txt = {
    en: {
      title: 'Enterprise Admin Console',
      subtitle: 'Manage user access permissions, view audit logs, process teacher approvals, and recover soft-deleted catalog items.',
      tabUsers: '👥 User Accounts & Roles',
      tabTrash: '🗑️ Trash Bin & Soft-Delete',
      tabAudit: '📜 Security Audit Logs',
      colName: 'User Name',
      colEmail: 'Email Address',
      colRole: 'Role',
      colStatus: 'Account Status',
      colAction: 'Actions',
      btnToggleStatus: 'Toggle Status',
      btnApprove: '✅ Approve Teacher',
      pendingSection: 'Pending Educator Verification Requests',
      noPending: 'No pending teacher approval requests.',
      trashSection: 'Soft-Deleted Book Catalog Items',
      noTrash: 'Trash bin is empty.',
      btnRestore: '🔄 Restore Book',
      btnPermanentDelete: '❌ Delete Permanently',
      auditSection: 'System Audit Logs & Security Events'
    },
    hi: {
      title: 'एंटरप्राइज एडमिन कंसोल',
      subtitle: 'उपयोगकर्ता अनुमतियां प्रबंधित करें, ऑडिट लॉग देखें, और हटाए गए आइटम पुनर्स्थापित करें।',
      tabUsers: '👥 उपयोगकर्ता खाते एवं भूमिकाएं',
      tabTrash: '🗑️ रीसाइकिल बिन एवं सॉफ्ट-डिलीट',
      tabAudit: '📜 सुरक्षा ऑडिट लॉग',
      colName: 'उपयोगकर्ता नाम',
      colEmail: 'ईमेल पता',
      colRole: 'भूमिका',
      colStatus: 'खाता स्थिति',
      colAction: 'कार्रवाई',
      btnToggleStatus: 'स्थिति बदलें',
      btnApprove: '✅ शिक्षक स्वीकृत करें',
      pendingSection: 'लंबित शिक्षक सत्यापन अनुरोध',
      noPending: 'कोई लंबित शिक्षक अनुरोध नहीं है।',
      trashSection: 'सॉफ्ट-हटाए गए पुस्तक आइटम',
      noTrash: 'रीसाइकिल बिन खाली है।',
      btnRestore: '🔄 पुस्तक पुनर्स्थापित करें',
      btnPermanentDelete: '❌ स्थायी रूप से हटाएं',
      auditSection: 'सिस्टम ऑडिट लॉग एवं सुरक्षा घटनाएं'
    }
  }[language] || txt.en;

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const uRes = await fetch('/api/v1/admin/users');
      if (uRes.ok) {
        const uData = await uRes.json();
        if (uData.users) setUsers(uData.users);
        if (uData.pendingTeachers) setPendingTeachers(uData.pendingTeachers);
      }

      const tRes = await fetch('/api/v1/trash');
      if (tRes.ok) {
        const tData = await tRes.json();
        if (tData.trash) setTrash(tData.trash);
      }

      const aRes = await fetch('/api/v1/audit-logs');
      if (aRes.ok) {
        const aData = await aRes.json();
        if (aData.logs) setAuditLogs(aData.logs);
      }
    } catch (e) {
      console.warn('Error fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'Suspended' ? 'Active' : 'Suspended';
    try {
      const res = await fetch('/api/v1/admin/toggle-user-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newStatus })
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      }
    } catch (e) {
      console.error('Toggle status error:', e);
    }
  };

  const handleApproveTeacher = async (teacherId) => {
    try {
      const res = await fetch('/api/v1/admin/approve-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId })
      });
      if (res.ok) {
        setPendingTeachers(prev => prev.filter(t => t.id !== teacherId));
      }
    } catch (e) {
      console.error('Approve teacher error:', e);
    }
  };

  const handleRestoreBook = async (bookId) => {
    try {
      const res = await fetch('/api/v1/books/v2/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, role: 'admin' })
      });
      if (res.ok) {
        setTrash(prev => prev.filter(b => b.id !== bookId));
        fetchAdminData(); // Refresh audit logs
      }
    } catch (e) {
      console.error('Restore book error:', e);
    }
  };

  const handlePermanentDelete = async (bookId) => {
    try {
      const res = await fetch(`/api/v1/books/v2/permanent/${bookId}`, {
        method: 'DELETE',
        headers: { 'x-user-role': 'admin' }
      });
      if (res.ok) {
        setTrash(prev => prev.filter(b => b.id !== bookId));
      }
    } catch (e) {
      console.error('Permanent delete error:', e);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Admin Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #172554 100%)',
        color: '#fff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
      }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 8px 0', color: '#60a5fa' }}>
          🛡️ {txt.title}
        </h2>
        <p style={{ margin: 0, color: '#93c5fd', fontSize: '0.95rem' }}>
          {txt.subtitle}
        </p>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
          {[
            { id: 'users', label: txt.tabUsers },
            { id: 'trash', label: `${txt.tabTrash} (${trash.length})` },
            { id: 'audit', label: txt.tabAudit }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                background: activeTab === t.id ? '#2563eb' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: User Accounts & Approvals */}
      {activeTab === 'users' && (
        <>
          {/* Pending Teacher Approvals */}
          {pendingTeachers.length > 0 && (
            <div style={{ background: '#fffbe6', borderRadius: '12px', padding: '20px', marginBottom: '24px', border: '1px solid #ffe58f' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#d48806', fontSize: '1rem' }}>
                ⏳ {txt.pendingSection}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {pendingTeachers.map(t => (
                  <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ffe58f' }}>
                    <div>
                      <strong style={{ color: '#1e293b' }}>{t.name}</strong> ({t.email}) — <span style={{ color: '#64748b' }}>{t.schoolName}</span>
                    </div>
                    <button
                      onClick={() => handleApproveTeacher(t.id)}
                      style={{ background: '#52c41a', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
                    >
                      {txt.btnApprove}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User Accounts Table */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#1e293b' }}>👥 User Accounts Directory</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1', color: '#334155' }}>
                    <th style={{ padding: '12px' }}>{txt.colName}</th>
                    <th style={{ padding: '12px' }}>{txt.colEmail}</th>
                    <th style={{ padding: '12px' }}>{txt.colRole}</th>
                    <th style={{ padding: '12px' }}>{txt.colStatus}</th>
                    <th style={{ padding: '12px' }}>{txt.colAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>{u.name}</td>
                      <td style={{ padding: '12px', color: '#64748b' }}>{u.email}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600',
                          background: u.role === 'teacher' ? '#ede9fe' : '#e0f2fe',
                          color: u.role === 'teacher' ? '#6d28d9' : '#0369a1'
                        }}>
                          {u.role ? u.role.toUpperCase() : 'STUDENT'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600',
                          background: u.status === 'Suspended' ? '#fee2e2' : '#dcfce7',
                          color: u.status === 'Suspended' ? '#991b1b' : '#15803d'
                        }}>
                          {u.status || 'Active'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <button
                          onClick={() => handleToggleStatus(u.id, u.status || 'Active')}
                          style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}
                        >
                          {txt.btnToggleStatus}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Tab 2: Soft-Delete Trash Bin (Story 25) */}
      {activeTab === 'trash' && (
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#1e293b' }}>🗑️ {txt.trashSection}</h3>

          {trash.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '12px' }}>
              <p style={{ margin: 0, fontWeight: '500' }}>{txt.noTrash}</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {trash.map(book => (
                <div key={book.id} style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px', padding: '16px' }}>
                  <h4 style={{ margin: '0 0 4px 0', color: '#9f1239' }}>{book.title}</h4>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#be123c' }}>Author: {book.author}</p>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleRestoreBook(book.id)}
                      style={{ flex: 1, background: '#10b981', color: '#fff', border: 'none', padding: '8px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.8rem' }}
                    >
                      {txt.btnRestore}
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(book.id)}
                      style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.8rem' }}
                    >
                      {txt.btnPermanentDelete}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Security Audit Logs (Story 25) */}
      {activeTab === 'audit' && (
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#1e293b' }}>📜 {txt.auditSection}</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1', color: '#334155' }}>
                  <th style={{ padding: '10px' }}>Timestamp</th>
                  <th style={{ padding: '10px' }}>User Role</th>
                  <th style={{ padding: '10px' }}>Action</th>
                  <th style={{ padding: '10px' }}>Resource Title</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '10px', color: '#64748b' }}>{new Date(log.timestamp).toLocaleString()}</td>
                    <td style={{ padding: '10px' }}>
                      <span style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>
                        {log.userRole}
                      </span>
                    </td>
                    <td style={{ padding: '10px', fontWeight: '700', color: '#2563eb' }}>{log.action}</td>
                    <td style={{ padding: '10px', color: '#0f172a' }}>{log.bookTitle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
