import React, { useState, useEffect } from 'react';

export default function StudentPortal({ language = 'en', userRole = 'student' }) {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    title: '',
    author: '',
    category: 'Science',
    reason: ''
  });
  const [requestStatusMsg, setRequestStatusMsg] = useState('');

  // i18n dictionary for Student Portal
  const txt = {
    en: {
      title: 'Student Learning Portal',
      subtitle: 'View your borrowed digital books, track reading milestones, and request new titles.',
      borrowedSection: 'Currently Borrowed Books',
      noBorrowed: 'You have no active book loans.',
      returnBtn: '↩ Return Book',
      dueDate: 'Due Date:',
      readingStreak: '7 Day Reading Streak 🔥',
      totalRead: '14 Hours Spent Reading ⏱️',
      badgesEarned: '4 Learning Badges Earned 🏆',
      requestSection: 'Student Book Requests & Peer Upvotes',
      btnSubmitRequest: '➕ Request New E-Book',
      colTitle: 'Book Title',
      colAuthor: 'Author',
      colCategory: 'Category',
      colUpvotes: 'Upvotes',
      colStatus: 'Status',
      colAction: 'Action',
      upvoteBtn: '👍 Upvote',
      statusPending: 'Pending Review',
      statusApproved: 'Approved',
      statusProcuring: 'In Procurement',
      modalTitle: 'Submit New Book Request',
      inputTitle: 'Book Title *',
      inputAuthor: 'Author Name',
      inputCategory: 'Subject Category',
      inputReason: 'Reason / Why should we add this book?',
      cancelBtn: 'Cancel',
      submitBtn: 'Submit Request'
    },
    hi: {
      title: 'छात्र शिक्षण पोर्टल (Student Portal)',
      subtitle: 'अपनी उधार ली गई पुस्तकें देखें, पठन लक्ष्यों को ट्रैक करें, और नई पुस्तकों का अनुरोध करें।',
      borrowedSection: 'वर्तमान में उधार ली गई पुस्तकें',
      noBorrowed: 'आपके पास कोई सक्रिय पुस्तक उधार नहीं है।',
      returnBtn: '↩ पुस्तक लौटाएं',
      dueDate: 'लौटाने की तिथि:',
      readingStreak: '7 दिन की पठन श्रृंखला 🔥',
      totalRead: '14 घंटे पढ़ाई की ⏱️',
      badgesEarned: '4 अर्जित बैज 🏆',
      requestSection: 'छात्र पुस्तक अनुरोध एवं साथी वोटिंग',
      btnSubmitRequest: '➕ नई पुस्तक का अनुरोध करें',
      colTitle: 'पुस्तक का नाम',
      colAuthor: 'लेखक',
      colCategory: 'श्रेणी',
      colUpvotes: 'वोट',
      colStatus: 'स्थिति',
      colAction: 'कार्रवाई',
      upvoteBtn: '👍 वोट दें',
      statusPending: 'समीक्षाधीन',
      statusApproved: 'स्वीकृत',
      statusProcuring: 'खरीद जारी',
      modalTitle: 'नई पुस्तक का अनुरोध जमा करें',
      inputTitle: 'पुस्तक का नाम *',
      inputAuthor: 'लेखक का नाम',
      inputCategory: 'विषय श्रेणी',
      inputReason: 'कारण / हमें यह पुस्तक क्यों जोड़नी चाहिए?',
      cancelBtn: 'रद्द करें',
      submitBtn: 'अनुरोध भेजें'
    }
  }[language] || txt.en;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch books to show borrowed items
      const bRes = await fetch('/api/books');
      if (bRes.ok) {
        const books = await bRes.json();
        const borrowed = books.filter(b => b.available === false || b.borrowedCount > 0);
        setBorrowedBooks(borrowed.slice(0, 4));
      }
      // Fetch student book requests
      const rRes = await fetch('/api/v1/requests');
      if (rRes.ok) {
        const data = await rRes.json();
        if (data.requests) setRequests(data.requests);
      }
    } catch (e) {
      console.warn('Error fetching student portal data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (bookId) => {
    try {
      const res = await fetch(`/api/books/${bookId}/return`, { method: 'POST' });
      if (res.ok) {
        setBorrowedBooks(prev => prev.filter(b => b._id !== bookId && b.id !== bookId));
      }
    } catch (e) {
      console.error('Return book error:', e);
    }
  };

  const handleUpvote = async (requestId) => {
    try {
      const res = await fetch('/api/v1/requests/upvote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId })
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(prev => prev.map(r => r.id === requestId ? { ...r, upvotes: data.upvotes } : r));
      }
    } catch (e) {
      console.error('Upvote error:', e);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!newRequest.title.trim()) return;

    try {
      const res = await fetch('/api/v1/requests/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newRequest.title,
          author: newRequest.author,
          category: newRequest.category,
          reason: newRequest.reason,
          requestedBy: 'Aarav Kumar (Student)'
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.request) {
          setRequests(prev => [data.request, ...prev]);
        }
        setRequestStatusMsg('✅ Request submitted successfully!');
        setNewRequest({ title: '', author: '', category: 'Science', reason: '' });
        setTimeout(() => {
          setShowRequestModal(false);
          setRequestStatusMsg('');
        }, 1200);
      }
    } catch (e) {
      console.error('Request submit error:', e);
    }
  };

  return (
    <div className="student-portal-container" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: '#fff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 8px 0', color: '#38bdf8' }}>
              🎓 {txt.title}
            </h2>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
              {txt.subtitle}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ background: '#0284c7', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
              {txt.readingStreak}
            </span>
            <span style={{ background: '#059669', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
              {txt.totalRead}
            </span>
            <span style={{ background: '#d97706', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
              {txt.badgesEarned}
            </span>
          </div>
        </div>
      </div>

      {/* Currently Borrowed Books Section */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '28px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📚 {txt.borrowedSection}
        </h3>

        {borrowedBooks.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '12px' }}>
            <p style={{ margin: 0, fontSize: '1rem', fontWeight: '500' }}>{txt.noBorrowed}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
            {borrowedBooks.map(book => (
              <div key={book._id || book.id} style={{
                background: '#f8fafc',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid #cbd5e1',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between'
              }}>
                <div>
                  <span style={{ background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600' }}>
                    {book.category || 'Textbook'}
                  </span>
                  <h4 style={{ margin: '8px 0 4px 0', fontSize: '1rem', color: '#0f172a' }}>{book.title}</h4>
                  <p style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: '#64748b' }}>By {book.author}</p>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: '#d97706', fontWeight: '600' }}>
                    📅 {txt.dueDate} 14 Days Remaining
                  </p>
                </div>
                <button
                  onClick={() => handleReturn(book._id || book.id)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  {txt.returnBtn}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Book Requests Section (Story 24) */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', color: '#1e293b' }}>
              💡 {txt.requestSection}
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
              Suggest books you want in the digital library and upvote requests from fellow classmates.
            </p>
          </div>
          <button
            onClick={() => setShowRequestModal(true)}
            style={{
              background: '#0284c7',
              color: '#fff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: '10px',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '0.9rem',
              boxShadow: '0 4px 10px rgba(2,132,199,0.3)'
            }}
          >
            {txt.btnSubmitRequest}
          </button>
        </div>

        {/* Requests Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1', color: '#334155' }}>
                <th style={{ padding: '12px' }}>{txt.colTitle}</th>
                <th style={{ padding: '12px' }}>{txt.colAuthor}</th>
                <th style={{ padding: '12px' }}>{txt.colCategory}</th>
                <th style={{ padding: '12px' }}>{txt.colUpvotes}</th>
                <th style={{ padding: '12px' }}>{txt.colStatus}</th>
                <th style={{ padding: '12px' }}>{txt.colAction}</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>{req.title}</td>
                  <td style={{ padding: '12px', color: '#64748b' }}>{req.author}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>
                      {req.category}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#0284c7' }}>
                    👍 {req.upvotes}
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
                    <button
                      onClick={() => handleUpvote(req.id)}
                      style={{
                        background: '#f0f9ff',
                        color: '#0284c7',
                        border: '1px solid #bae6fd',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontWeight: '600',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      {txt.upvoteBtn}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Requesting a Book */}
      {showRequestModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '28px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#1e293b', fontSize: '1.3rem' }}>
              📚 {txt.modalTitle}
            </h3>

            {requestStatusMsg && (
              <div style={{ background: '#dcfce7', color: '#15803d', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontWeight: '600' }}>
                {requestStatusMsg}
              </div>
            )}

            <form onSubmit={handleSubmitRequest}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                  {txt.inputTitle}
                </label>
                <input
                  type="text"
                  required
                  value={newRequest.title}
                  onChange={e => setNewRequest({ ...newRequest, title: e.target.value })}
                  placeholder="e.g. Space Science for Rural Schools"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                  {txt.inputAuthor}
                </label>
                <input
                  type="text"
                  value={newRequest.author}
                  onChange={e => setNewRequest({ ...newRequest, author: e.target.value })}
                  placeholder="e.g. Dr. A.P.J. Abdul Kalam"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                  {txt.inputCategory}
                </label>
                <select
                  value={newRequest.category}
                  onChange={e => setNewRequest({ ...newRequest, category: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                >
                  <option value="Science">Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Environmental">Environmental</option>
                  <option value="Literature">Literature</option>
                  <option value="History">History</option>
                  <option value="Technology">Technology</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '0.85rem', color: '#475569' }}>
                  {txt.inputReason}
                </label>
                <textarea
                  rows="3"
                  value={newRequest.reason}
                  onChange={e => setNewRequest({ ...newRequest, reason: e.target.value })}
                  placeholder="Tell us why this book will help your studies..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
                >
                  {txt.cancelBtn}
                </button>
                <button
                  type="submit"
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
                >
                  {txt.submitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
