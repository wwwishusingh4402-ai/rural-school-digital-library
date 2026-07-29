import React, { useState, useEffect, useCallback } from 'react';

function TeacherDashboard({ t, uiLang, isOnline }) {
  // State for filter values
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedBook, setSelectedBook] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // State for filter dropdown options
  const [filterOptions, setFilterOptions] = useState({
    classes: ['All'],
    books: [],
    dates: ['All']
  });

  // Data states
  const [progressList, setProgressList] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRecords: 0,
    totalPagesRead: 0,
    avgPagesRead: 0,
    avgCompletionRate: 0,
    totalTimeSpentMinutes: 0,
    completedCount: 0,
    inProgressCount: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch filter options (classes, books, dates)
  const fetchFilterOptions = useCallback(async () => {
    try {
      const response = await fetch('/api/dashboard/filters');
      if (response.ok) {
        const data = await response.json();
        setFilterOptions({
          classes: data.classes || ['All'],
          books: data.books || [],
          dates: data.dates || ['All']
        });
      }
    } catch (err) {
      console.warn('Failed to fetch filter options:', err);
    }
  }, []);

  // Fetch progress data and summary statistics
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const queryParams = new URLSearchParams();
    if (selectedClass && selectedClass !== 'All') queryParams.append('class', selectedClass);
    if (selectedBook && selectedBook !== 'All') queryParams.append('book', selectedBook);
    if (selectedDate && selectedDate !== 'All') queryParams.append('date', selectedDate);
    if (searchQuery.trim()) queryParams.append('search', searchQuery.trim());

    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';

    try {
      const [progressRes, statsRes] = await Promise.all([
        fetch(`/api/dashboard/progress${queryString}`),
        fetch(`/api/dashboard/stats${queryString}`)
      ]);

      if (progressRes.ok && statsRes.ok) {
        const progressData = await progressRes.json();
        const statsData = await statsRes.json();

        setProgressList(progressData);
        setStats(statsData);
      } else {
        throw new Error('Failed to load student progress dashboard data');
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err.message || 'Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  }, [selectedClass, selectedBook, selectedDate, searchQuery]);

  // Initial load
  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  // Refetch when filters change
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Reset filters
  const handleResetFilters = () => {
    setSelectedClass('All');
    setSelectedBook('All');
    setSelectedDate('All');
    setSearchQuery('');
  };

  // Helper to format minutes into hours and minutes
  const formatTimeSpent = (minutes) => {
    if (!minutes || minutes <= 0) return '0 mins';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins} mins`;
  };

  return (
    <div className="teacher-dashboard-container">
      {/* Header Banner */}
      <div className="dashboard-header">
        <div>
          <h2>{t('dashboardTitle')}</h2>
          <p className="dashboard-subtitle">{t('dashboardSubtitle')}</p>
        </div>
        {!isOnline && (
          <div className="status-badge offline" style={{ alignSelf: 'flex-start' }}>
            <span>⚠️ {t('offlineMode')}</span>
          </div>
        )}
      </div>

      {/* Filter Controls Card */}
      <div className="dashboard-filters-card">
        <div className="filters-header">
          <span className="filters-title">🔍 {t('filterByClass')} / {t('filterByBook')} / {t('filterByDate')}</span>
          {(selectedClass !== 'All' || selectedBook !== 'All' || selectedDate !== 'All' || searchQuery) && (
            <button className="btn-secondary btn-reset-filters" onClick={handleResetFilters}>
              🔄 {t('resetFilters')}
            </button>
          )}
        </div>

        <div className="filters-grid">
          {/* Search by Student Name */}
          <div className="filter-group">
            <label htmlFor="searchStudent">{t('searchStudent')}</label>
            <input
              type="text"
              id="searchStudent"
              className="search-input"
              placeholder={t('searchStudent')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filter by Class */}
          <div className="filter-group">
            <label htmlFor="filterClass">{t('filterByClass')}</label>
            <select
              id="filterClass"
              className="category-select"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="All">{t('allClasses')}</option>
              {filterOptions.classes.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Filter by Book */}
          <div className="filter-group">
            <label htmlFor="filterBook">{t('filterByBook')}</label>
            <select
              id="filterBook"
              className="category-select"
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
            >
              <option value="All">{t('allBooks')}</option>
              {filterOptions.books.map(b => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
          </div>

          {/* Filter by Date */}
          <div className="filter-group">
            <label htmlFor="filterDate">{t('filterByDate')}</label>
            <select
              id="filterDate"
              className="category-select"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            >
              <option value="All">{t('allDates')}</option>
              {filterOptions.dates.filter(d => d !== 'All').map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Aggregate Statistics Display */}
      <div className="dashboard-stats-grid">
        {/* Stat 1: Average Pages Read (Featured Metric) */}
        <div className="stat-card featured-stat">
          <div className="stat-icon-wrapper primary-glow">
            <span className="stat-icon">📄</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.avgPagesRead}</span>
            <span className="stat-label">{t('statAvgPages')}</span>
          </div>
        </div>

        {/* Stat 2: Total Students Monitored */}
        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <span className="stat-icon">👨‍🎓</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalStudents}</span>
            <span className="stat-label">{t('statTotalStudents')}</span>
          </div>
        </div>

        {/* Stat 3: Total Pages Read */}
        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <span className="stat-icon">📚</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalPagesRead}</span>
            <span className="stat-label">{t('statTotalPages')}</span>
          </div>
        </div>

        {/* Stat 4: Avg Completion Rate */}
        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <span className="stat-icon">🎯</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.avgCompletionRate}%</span>
            <span className="stat-label">{t('statAvgCompletion')} ({formatTimeSpent(stats.totalTimeSpentMinutes)})</span>
          </div>
        </div>
      </div>

      {/* Student Reading Progress Table / List */}
      <div className="dashboard-table-container">
        <div className="table-header-bar">
          <h3>📋 {t('studentListTitle')}</h3>
          <span className="records-count-pill">
            Showing {progressList.length} student records
          </span>
        </div>

        {loading ? (
          <div className="ai-loading-spinner" style={{ minHeight: '180px' }}>
            <div className="spinner"></div>
            <p>Loading student reading reports...</p>
          </div>
        ) : error ? (
          <div className="notification-banner warning" style={{ margin: '16px' }}>
            <span>⚠️ {error}</span>
            <button className="btn-secondary" onClick={fetchDashboardData} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
              Retry
            </button>
          </div>
        ) : progressList.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <h4>No Student Progress Records Found</h4>
            <p>Try adjusting your search criteria, class filter, or date range.</p>
            <button className="btn-secondary" onClick={handleResetFilters} style={{ marginTop: '12px' }}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>{t('colStudent')}</th>
                  <th>{t('colClass')}</th>
                  <th>{t('colBook')}</th>
                  <th>{t('colProgress')}</th>
                  <th>{t('colTime')}</th>
                  <th>{t('colLastRead')}</th>
                  <th>{t('colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {progressList.map((record) => {
                  const pct = record.completionPercentage !== undefined
                    ? record.completionPercentage
                    : Math.round((record.pagesRead / record.totalPages) * 100);

                  return (
                    <tr key={record._id || record.id || `${record.studentId}-${record.bookId}`}>
                      <td>
                        <div className="student-cell">
                          <span className="student-avatar">{record.studentName.charAt(0)}</span>
                          <div>
                            <div className="student-name">{record.studentName}</div>
                            <div className="student-id">{record.studentId}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="class-badge">{record.class}</span>
                      </td>
                      <td className="book-title-cell" title={record.bookTitle}>
                        {record.bookTitle}
                      </td>
                      <td>
                        <div className="progress-cell-content">
                          <div className="progress-text-row">
                            <span className="pages-read-text">
                              <strong>{record.pagesRead}</strong> / {record.totalPages} pages
                            </span>
                            <span className="progress-percentage">{pct}%</span>
                          </div>
                          <div className="progress-bar-track">
                            <div
                              className={`progress-bar-fill ${pct >= 100 ? 'complete' : ''}`}
                              style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="time-cell">
                        ⏱️ {formatTimeSpent(record.minutesSpent)}
                      </td>
                      <td className="date-cell">
                        📅 {record.lastReadDate}
                      </td>
                      <td>
                        <span className={`status-pill ${record.status === 'Completed' ? 'completed' : 'in-progress'}`}>
                          {record.status === 'Completed' ? `✓ ${t('statusCompleted')}` : `⏳ ${t('statusInProgress')}`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherDashboard;
