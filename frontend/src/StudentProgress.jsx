import React, { useState, useEffect, useCallback } from 'react';

function StudentProgress({ t, uiLang, isOnline }) {
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Task 1: Fetch progress data from backend API
  const fetchProgressData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/student/progress');
      
      if (!response.ok) {
        throw new Error('Unable to load student progress. Please check your connection or try again.');
      }

      const data = await response.json();
      setProgressData(data);
      try {
        localStorage.setItem('gyanganga-student-progress', JSON.stringify(data));
      } catch (e) {
        console.warn('Could not cache student progress:', e);
      }
    } catch (err) {
      console.error('Error fetching progress data:', err);
      const clearErrorMsg = uiLang === 'hi' 
        ? 'छात्र पठन प्रगति डेटा लोड नहीं किया जा सका। कृपया अपना कनेक्शन जांचें या पुनः प्रयास करें।'
        : 'Unable to load student progress. Please check your connection or try again.';
      setError(clearErrorMsg);
    } finally {
      setLoading(false);
    }
  }, [uiLang]);

  useEffect(() => {
    fetchProgressData();
  }, [fetchProgressData]);

  // Extract unique students for filter dropdown
  const uniqueStudents = Array.from(
    new Map(
      progressData.map(item => [item.studentId || item.studentName, { id: item.studentId, name: item.studentName }])
    ).values()
  );

  // Filter progress items based on student selection and search query
  const filteredProgress = progressData.filter(item => {
    const matchesStudent = selectedStudentId === 'All' || item.studentId === selectedStudentId;
    const matchesQuery = !searchQuery.trim() || 
      item.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.studentName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStudent && matchesQuery;
  });

  // Calculate summary metrics
  const totalBooks = filteredProgress.length;
  const completedBooks = filteredProgress.filter(b => b.status === 'Completed' || (b.completionPercentage && b.completionPercentage >= 100)).length;
  const totalPagesCompleted = filteredProgress.reduce((sum, b) => sum + (b.pagesRead || 0), 0);
  const avgCompletion = totalBooks > 0 
    ? Math.round(filteredProgress.reduce((sum, b) => sum + (b.completionPercentage || Math.round(((b.pagesRead || 0) / (b.totalPages || 1)) * 100)), 0) / totalBooks)
    : 0;

  return (
    <div className="student-progress-container">
      {/* Header Banner */}
      <div className="dashboard-header" style={{ marginBottom: '20px' }}>
        <div>
          <h2>📈 {t('progressTitle') || (uiLang === 'hi' ? 'छात्र पठन प्रगति' : 'Student Reading Progress')}</h2>
          <p className="dashboard-subtitle">
            {t('progressSubtitle') || (uiLang === 'hi'
              ? 'पढ़ी गई पुस्तकें, पूर्ण किए गए पृष्ठ, प्रगति प्रतिशत और अंतिम गतिविधि दिनांक देखें।'
              : 'Track books read, pages completed, progress percentages, and last activity dates.')}
          </p>
        </div>
        {!isOnline && (
          <div className="status-badge offline" style={{ alignSelf: 'flex-start' }}>
            <span>⚠️ {t('offlineMode')}</span>
          </div>
        )}
      </div>

      {/* Filter and Search Controls */}
      <div className="dashboard-filters-card" style={{ marginBottom: '24px' }}>
        <div className="filters-grid">
          <div className="filter-group">
            <label htmlFor="studentSelect">
              👤 {uiLang === 'hi' ? 'छात्र चुनें:' : 'Select Student:'}
            </label>
            <select
              id="studentSelect"
              className="category-select"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              <option value="All">{uiLang === 'hi' ? 'सभी छात्र (All Students)' : 'All Students'}</option>
              {uniqueStudents.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.id})
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="progressSearch">
              🔍 {uiLang === 'hi' ? 'खोजें:' : 'Search:'}
            </label>
            <input
              type="text"
              id="progressSearch"
              className="search-input"
              placeholder={uiLang === 'hi' ? 'पुस्तक का नाम या छात्र खोजें...' : 'Search book title or student...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card featured-stat">
          <div className="stat-icon-wrapper primary-glow">
            <span className="stat-icon">📚</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{totalBooks}</span>
            <span className="stat-label">
              {t('booksRead') || (uiLang === 'hi' ? 'पढ़ी गई पुस्तकें' : 'Books Read')} ({completedBooks} {uiLang === 'hi' ? 'पूर्ण' : 'Completed'})
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <span className="stat-icon">📖</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{totalPagesCompleted}</span>
            <span className="stat-label">
              {t('totalPagesCompleted') || (uiLang === 'hi' ? 'कुल पूर्ण पृष्ठ' : 'Pages Completed')}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <span className="stat-icon">📊</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{avgCompletion}%</span>
            <span className="stat-label">
              {t('avgProgress') || (uiLang === 'hi' ? 'औसत प्रगति' : 'Avg. Progress')}
            </span>
          </div>
        </div>
      </div>

      {/* Task 1: Loading State */}
      {loading && (
        <div className="ai-loading-spinner" style={{ minHeight: '200px' }}>
          <div className="spinner"></div>
          <p>{uiLang === 'hi' ? 'पठन प्रगति लोड हो रही है...' : 'Loading student reading progress data...'}</p>
        </div>
      )}

      {/* Task 1: Error State Banner */}
      {error && !loading && (
        <div className="notification-banner warning" style={{ margin: '20px 0' }}>
          <span>{error}</span>
          <button 
            className="btn-secondary" 
            onClick={fetchProgressData} 
            style={{ padding: '4px 12px', fontSize: '0.8rem', marginLeft: '12px', cursor: 'pointer' }}
          >
            🔄 {uiLang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
          </button>
        </div>
      )}

      {/* Task 2: Render Progress UI */}
      {!loading && !error && filteredProgress.length === 0 && (
        <div className="empty-state">
          <h3>{uiLang === 'hi' ? 'कोई छात्र प्रगति नहीं मिली' : 'No student progress found'}</h3>
          <p>{uiLang === 'hi' ? 'कृपया अपनी खोज या फ़िल्टर मानदंड बदलें।' : 'Try adjusting your student filter or search term.'}</p>
        </div>
      )}

      {!loading && !error && filteredProgress.length > 0 && (
        <div className="progress-books-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {filteredProgress.map((item) => {
            const pct = item.completionPercentage !== undefined
              ? item.completionPercentage
              : Math.round(((item.pagesRead || 0) / (item.totalPages || 1)) * 100);

            const isCompleted = item.status === 'Completed' || pct >= 100;

            return (
              <div 
                key={item._id || item.id || `${item.studentId}-${item.bookId}`} 
                className="stat-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  alignItems: 'stretch',
                  padding: '20px'
                }}
              >
                {/* Book & Student Info */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>
                      {item.bookTitle}
                    </h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      👤 {item.studentName} {item.class ? `(${item.class})` : ''}
                    </div>
                  </div>
                  <span className={`status-pill ${isCompleted ? 'completed' : 'in-progress'}`} style={{ whiteSpace: 'nowrap' }}>
                    {isCompleted ? (uiLang === 'hi' ? '✓ पूर्ण' : '✓ Completed') : (uiLang === 'hi' ? '⏳ प्रगति पर' : '⏳ In Progress')}
                  </span>
                </div>

                {/* Task 2: Pages Completed & Percentage */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    📖 <strong>{item.pagesRead}</strong> / {item.totalPages} {t('pagesCompleted') || (uiLang === 'hi' ? 'पृष्ठ पूर्ण' : 'pages completed')}
                  </span>
                  <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
                    {pct}%
                  </span>
                </div>

                {/* Task 2: Progress Bar for each book */}
                <div className="progress-bar-track" style={{ height: '10px', borderRadius: 'var(--radius-full)' }}>
                  <div
                    className={`progress-bar-fill ${isCompleted ? 'complete' : ''}`}
                    style={{
                      width: `${Math.min(100, Math.max(0, pct))}%`,
                      transition: 'width 0.4s ease'
                    }}
                  ></div>
                </div>

                {/* Task 2: Last Activity Date */}
                <div style={{
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--border-color)',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)'
                }}>
                  <span>
                    📅 {t('lastActivity') || (uiLang === 'hi' ? 'अंतिम गतिविधि' : 'Last Activity')}: <strong>{item.lastReadDate}</strong>
                  </span>
                  {item.minutesSpent > 0 && (
                    <span>⏱️ {item.minutesSpent} {uiLang === 'hi' ? 'मिनट' : 'mins'}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StudentProgress;
