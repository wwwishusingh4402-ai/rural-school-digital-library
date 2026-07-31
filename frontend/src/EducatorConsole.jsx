import React, { useState, useEffect } from 'react';

export default function EducatorConsole({ language = 'en' }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const txt = {
    en: {
      title: 'Educator & Teacher Control Console',
      subtitle: 'Review student book requests, approve acquisitions, and assign curated reading materials.',
      statActiveStudents: '42 Active Readers 👨‍🎓',
      statPendingRequests: 'Pending Book Requests 📥',
      statAssignedBooks: '18 Assigned Reading Units 📖',
      sectionTitle: 'Student Book Requests & Acquisition Queue',
      filterAll: 'All Statuses',
      filterPending: 'Pending',
      filterApproved: 'Approved',
      filterProcuring: 'Procuring',
      colTitle: 'Book Title & Details',
      colRequestedBy: 'Requested By',
      colUpvotes: 'Upvotes',
      colReason: 'Student Reason',
      colStatus: 'Current Status',
      colActions: 'Approval Controls',
      btnApprove: '✅ Approve',
      btnProcure: '🛒 Procure',
      btnReject: '❌ Reject',
      assignedSection: 'Teacher Assigned Reading Units',
      assignBtn: '➕ Assign New Reading Material'
    },
    hi: {
      title: 'शिक्षक नियंत्रण कंसोल (Educator Console)',
      subtitle: 'छात्रों के पुस्तक अनुरोधों की समीक्षा करें, स्वीकृति दें, और पठन सामग्री असाइन करें।',
      statActiveStudents: '42 सक्रिय पाठक 👨‍🎓',
      statPendingRequests: 'लंबित पुस्तक अनुरोध 📥',
      statAssignedBooks: '18 असाइन की गई सामग्री 📖',
      sectionTitle: 'छात्र पुस्तक अनुरोध एवं स्वीकृति कतार',
      filterAll: 'सभी स्थिति',
      filterPending: 'समीक्षाधीन',
      filterApproved: 'स्वीकृत',
      filterProcuring: 'खरीद जारी',
      colTitle: 'पुस्तक शीर्षक एवं विवरण',
      colRequestedBy: 'अनुरोधकर्ता',
      colUpvotes: 'वोट',
      colReason: 'छात्र का कारण',
      colStatus: 'वर्तमान स्थिति',
      colActions: 'स्वीकृति नियंत्रण',
      btnApprove: '✅ स्वीकृत करें',
      btnProcure: '🛒 खरीद करें',
      btnReject: '❌ अस्वीकार',
      assignedSection: 'शिक्षक द्वारा असाइन की गई सामग्री',
      assignBtn: '➕ नई पठन सामग्री असाइन करें'
    }
  }[language] || txt.en;

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/requests');
      if (res.ok) {
        const data = await res.json();
        if (data.requests) setRequests(data.requests);
      }
    } catch (e) {
      console.warn('Error fetching requests in educator console:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId, newStatus) => {
    try {
      const res = await fetch('/api/v1/requests/status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, status: newStatus })
      });
      if (res.ok) {
        setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: newStatus } : r));
      }
    } catch (e) {
      console.error('Status update error:', e);
    }
  };

  const filteredRequests = statusFilter === 'All'
    ? requests
    : requests.filter(r => r.status.toLowerCase() === statusFilter.toLowerCase());

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        color: '#fff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 8px 0', color: '#a78bfa' }}>
              👨‍🏫 {txt.title}
            </h2>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem' }}>
              {txt.subtitle}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ background: '#4c1d95', color: '#ddd6fe', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
              {txt.statActiveStudents}
            </span>
            <span style={{ background: '#d97706', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
              {requests.filter(r => r.status === 'Pending').length} {txt.statPendingRequests}
            </span>
            <span style={{ background: '#059669', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
              {txt.statAssignedBooks}
            </span>
          </div>
        </div>
      </div>

      {/* Book Requests & Approval Table */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '28px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#1e293b' }}>
            📥 {txt.sectionTitle}
          </h3>

          <div style={{ display: 'flex', gap: '8px' }}>
            {['All', 'Pending', 'Approved', 'Procuring'].map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: statusFilter === st ? '#4f46e5' : '#f8fafc',
                  color: statusFilter === st ? '#fff' : '#475569',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {st === 'All' ? txt.filterAll : (st === 'Pending' ? txt.filterPending : (st === 'Approved' ? txt.filterApproved : txt.filterProcuring))}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1', color: '#334155' }}>
                <th style={{ padding: '12px' }}>{txt.colTitle}</th>
                <th style={{ padding: '12px' }}>{txt.colRequestedBy}</th>
                <th style={{ padding: '12px' }}>{txt.colUpvotes}</th>
                <th style={{ padding: '12px' }}>{txt.colReason}</th>
                <th style={{ padding: '12px' }}>{txt.colStatus}</th>
                <th style={{ padding: '12px' }}>{txt.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map(req => (
                <tr key={req.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{req.title}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Author: {req.author} | {req.category}</div>
                  </td>
                  <td style={{ padding: '12px', color: '#475569' }}>
                    <div>{req.requestedBy}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{req.studentGrade}</div>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#4f46e5' }}>
                    👍 {req.upvotes}
                  </td>
                  <td style={{ padding: '12px', color: '#475569', fontSize: '0.85rem', maxWidth: '240px' }}>
                    "{req.reason}"
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      background: req.status === 'Approved' ? '#dcfce7' : (req.status === 'Procuring' ? '#fef3c7' : '#f1f5f9'),
                      color: req.status === 'Approved' ? '#15803d' : (req.status === 'Procuring' ? '#b45309' : '#475569')
                    }}>
                      {req.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Approved')}
                        style={{ background: '#dcfce7', color: '#166534', border: '1px solid #86efac', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                      >
                        {txt.btnApprove}
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Procuring')}
                        style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                      >
                        {txt.btnProcure}
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Rejected')}
                        style={{ background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                      >
                        {txt.btnReject}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
