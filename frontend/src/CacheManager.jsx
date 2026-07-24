import React, { useState, useEffect, useCallback } from 'react';
import {
  getCachedBooks,
  downloadBook,
  deleteCachedBook,
  clearAllCache,
  calculateStorageUsage,
  formatBytes,
  calculateBookSize
} from './offlineCache';

function CacheManager({ books, setSelectedBook, t, isOnline, uiLang }) {
  const [cachedBooks, setCachedBooks] = useState([]);
  const [storageInfo, setStorageInfo] = useState({
    totalBytes: 0,
    formattedBytes: '0 KB',
    itemCount: 0,
    systemEstimate: null
  });
  const [actionMessage, setActionMessage] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Load cached books and calculate storage usage
  const refreshCacheData = useCallback(async () => {
    const list = getCachedBooks();
    setCachedBooks(list);
    const usage = await calculateStorageUsage();
    setStorageInfo(usage);
  }, []);

  useEffect(() => {
    refreshCacheData();
  }, [refreshCacheData]);

  // Handle Download Book
  const handleDownload = async (book) => {
    if (!book) return;
    const bookId = book._id || book.id;
    setProcessingId(bookId);
    setActionMessage(null);

    // Simulate network delay if online, or instant offline caching
    const delayMs = isOnline ? 300 : 150;
    await new Promise(resolve => setTimeout(resolve, delayMs));

    const updatedList = await downloadBook(book);
    setCachedBooks(updatedList);
    const usage = await calculateStorageUsage();
    setStorageInfo(usage);
    setProcessingId(null);

    setActionMessage({
      type: 'success',
      text: uiLang === 'hi' 
        ? `"${book.title}" ऑफ़लाइन पढ़ने के लिए सफलतापूर्वक डाउनलोड हो गई!` 
        : `"${book.title}" downloaded for offline reading!`
    });
  };

  // Handle Delete Cached Book
  const handleDelete = async (book) => {
    if (!book) return;
    const bookId = book._id || book.id;
    setProcessingId(bookId);
    setActionMessage(null);

    const updatedList = await deleteCachedBook(bookId);
    setCachedBooks(updatedList);
    const usage = await calculateStorageUsage();
    setStorageInfo(usage);
    setProcessingId(null);

    setActionMessage({
      type: 'success',
      text: uiLang === 'hi' 
        ? `"${book.title}" ऑफ़लाइन कैश से हटा दी गई।` 
        : `"${book.title}" removed from offline cache.`
    });
  };

  // Handle Clear All Cache
  const handleClearAll = async () => {
    const confirmMsg = uiLang === 'hi'
      ? 'क्या आप निश्चित हैं कि आप सभी ऑफ़लाइन कैश की गई पुस्तकों को हटाना चाहते हैं?'
      : 'Are you sure you want to delete all offline cached books?';
    
    if (window.confirm(confirmMsg)) {
      setProcessingId('all');
      const updatedList = await clearAllCache();
      setCachedBooks(updatedList);
      const usage = await calculateStorageUsage();
      setStorageInfo(usage);
      setProcessingId(null);

      setActionMessage({
        type: 'info',
        text: uiLang === 'hi'
          ? 'सभी ऑफ़लाइन कैश पुस्तकें साफ़ कर दी गईं।'
          : 'All offline cached books have been cleared.'
      });
    }
  };

  // Filter available books not yet cached
  const cachedIds = new Set(cachedBooks.map(b => b._id || b.id));
  
  const availableBooks = books.filter(b => {
    const bId = b._id || b.id;
    const isNotCached = !cachedIds.has(bId);
    
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory;

    return isNotCached && matchesSearch && matchesCategory;
  });

  const categories = ['All', ...new Set(books.map(b => b.category))];

  return (
    <div className="cache-manager-container">
      {/* Header Banner & Title */}
      <div className="cache-manager-header">
        <div>
          <h2>💾 {t('cacheManagerTitle')}</h2>
          <p className="cache-manager-desc">{t('cacheManagerDesc')}</p>
        </div>
        {cachedBooks.length > 0 && (
          <button 
            className="btn-danger clear-all-btn" 
            onClick={handleClearAll}
            disabled={processingId === 'all'}
          >
            {processingId === 'all' ? '⏳ Cleared...' : t('clearAllCacheBtn')}
          </button>
        )}
      </div>

      {/* Action Toast / Notification */}
      {actionMessage && (
        <div className={`notification-banner ${actionMessage.type}`} style={{ margin: '16px 0' }}>
          <span>
            {actionMessage.type === 'success' ? '✅' : 'ℹ️'} {actionMessage.text}
          </span>
          <button className="btn-icon-only" onClick={() => setActionMessage(null)} style={{ padding: '2px 8px', fontSize: '0.8rem' }}>✕</button>
        </div>
      )}

      {/* Storage Dashboard Summary Cards */}
      <div className="storage-summary-grid">
        <div className="storage-card">
          <div className="storage-card-icon">📊</div>
          <div className="storage-card-details">
            <span className="storage-card-label">{t('storageUsed')}</span>
            <span className="storage-card-value">{storageInfo.formattedBytes}</span>
            {storageInfo.systemEstimate && (
              <span className="storage-card-subtext">
                ({storageInfo.systemEstimate.formattedUsage} used of {storageInfo.systemEstimate.formattedQuota} total quota)
              </span>
            )}
          </div>
        </div>

        <div className="storage-card">
          <div className="storage-card-icon">📚</div>
          <div className="storage-card-details">
            <span className="storage-card-label">{t('totalCachedBooks')}</span>
            <span className="storage-card-value">{storageInfo.itemCount}</span>
            <span className="storage-card-subtext">
              {uiLang === 'hi' ? 'ऑफ़लाइन उपयोग हेतु उपलब्ध' : 'Available for offline reading'}
            </span>
          </div>
        </div>

        <div className="storage-card">
          <div className="storage-card-icon">📡</div>
          <div className="storage-card-details">
            <span className="storage-card-label">{uiLang === 'hi' ? 'नेटवर्क मोड' : 'Network Mode'}</span>
            <span className={`storage-card-value-badge ${isOnline ? 'online' : 'offline'}`}>
              {isOnline ? (uiLang === 'hi' ? 'ऑनलाइन' : 'Online') : (uiLang === 'hi' ? 'ऑफ़लाइन' : 'Offline')}
            </span>
            <span className="storage-card-subtext">
              {isOnline 
                ? (uiLang === 'hi' ? 'लाइव सिंक चालू' : 'Live sync active') 
                : (uiLang === 'hi' ? 'कैश से पढ़ी जा रही हैं पुस्तकें' : 'Reading directly from offline cache')}
            </span>
          </div>
        </div>

        <div className="storage-card">
          <div className="storage-card-icon">⚡</div>
          <div className="storage-card-details">
            <span className="storage-card-label">{uiLang === 'hi' ? 'लोकप्रिय ऑटो-कैश' : 'Popular Auto-Cache'}</span>
            <span className="storage-card-value-badge online">
              {uiLang === 'hi' ? 'सक्रिय (शीर्ष पुस्तकें)' : 'Active (Top Books)'}
            </span>
            <span className="storage-card-subtext">
              {uiLang === 'hi' ? 'उपयोग सांख्यिकी आधार पर ऑटो-कैशिंग' : 'Auto-caches top books within quota'}
            </span>
          </div>
        </div>
      </div>

      {/* Storage Progress Bar */}
      {storageInfo.systemEstimate && (
        <div className="storage-progress-container">
          <div className="storage-progress-labels">
            <span>Quota Usage</span>
            <span>{storageInfo.systemEstimate.usagePercentage}%</span>
          </div>
          <div className="storage-progress-track">
            <div 
              className="storage-progress-bar" 
              style={{ width: `${Math.max(2, Math.min(100, parseFloat(storageInfo.systemEstimate.usagePercentage)))}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Section 1: Cached Books List */}
      <section className="cache-section">
        <h3 className="section-title">
          📦 {t('downloadedBooksSection')} ({cachedBooks.length})
        </h3>

        {cachedBooks.length === 0 ? (
          <div className="empty-state cache-empty">
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📭</div>
            <h4>{t('noCachedBooks')}</h4>
            <p>{t('noCachedBooksSubtext')}</p>
          </div>
        ) : (
          <div className="cached-books-grid">
            {cachedBooks.map((book) => {
              const bookId = book._id || book.id;
              const isDeleting = processingId === bookId;
              const sizeStr = formatBytes(book.sizeBytes || calculateBookSize(book));
              const downloadDate = book.downloadedAt 
                ? new Date(book.downloadedAt).toLocaleDateString(uiLang === 'hi' ? 'hi-IN' : 'en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                : 'Recently';

              return (
                <div key={bookId} className="cached-book-item">
                  <div className="cached-book-cover">
                    <img 
                      src={book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80"} 
                      alt={book.title} 
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";
                      }}
                    />
                    <span className="cached-size-badge">{sizeStr}</span>
                  </div>

                  <div className="cached-book-info">
                    <h4 className="cached-book-title">{book.title}</h4>
                    <p className="cached-book-author">By {book.author}</p>
                    <div className="cached-book-meta">
                      <span className="cached-category-pill">{book.category}</span>
                      <span className="cached-date-pill">🕒 {downloadDate}</span>
                      {book.isAutoCached && (
                        <span className="cached-category-pill" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)', borderColor: 'rgba(99, 102, 241, 0.3)' }}>
                          🤖 {uiLang === 'hi' ? 'स्वतः कैश' : 'Auto-Cached'}
                        </span>
                      )}
                      <span className="cached-date-pill" style={{ color: 'var(--text-secondary)' }}>
                        🔥 {uiLang === 'hi' ? `उधार: ${book.borrowedCount || 0} | पढ़ा: ${book.readCount || 0}` : `Borrowed: ${book.borrowedCount || 0} | Read: ${book.readCount || 0}`}
                      </span>
                    </div>
                  </div>

                  <div className="cached-book-actions">
                    <button 
                      className="btn-primary read-cached-btn"
                      onClick={() => setSelectedBook(book)}
                    >
                      {t('readOffline')}
                    </button>
                    
                    <button 
                      className="btn-danger delete-cached-btn"
                      onClick={() => handleDelete(book)}
                      disabled={isDeleting}
                      title={t('deleteCacheBtn')}
                    >
                      {isDeleting ? t('deletingBtn') : t('deleteCacheBtn')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Available Books for Download */}
      <section className="cache-section" style={{ marginTop: '40px' }}>
        <div className="section-header-row">
          <h3 className="section-title">
            📥 {t('availableToDownloadSection')} ({availableBooks.length})
          </h3>

          <div className="search-filter-box" style={{ maxWidth: '400px' }}>
            <input 
              type="text"
              placeholder={t('searchPlaceholder')}
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ fontSize: '0.85rem' }}
            />
            <select 
              className="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ fontSize: '0.85rem' }}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? t('allCategories') : cat}</option>
              ))}
            </select>
          </div>
        </div>

        {availableBooks.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px' }}>
            <p>
              {books.length === cachedBooks.length 
                ? (uiLang === 'hi' ? 'सभी डिजिटल पुस्तकें पहले से ही ऑफ़लाइन डाउनलोड की जा चुकी हैं! 🎉' : 'All digital books are already downloaded for offline reading! 🎉')
                : t('noBooksSubtext')}
            </p>
          </div>
        ) : (
          <div className="available-download-grid">
            {availableBooks.map((book) => {
              const bookId = book._id || book.id;
              const isDownloading = processingId === bookId;
              const estSize = formatBytes(calculateBookSize(book));

              return (
                <div key={bookId} className="available-book-card">
                  <div className="available-book-cover">
                    <img 
                      src={book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80"} 
                      alt={book.title} 
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";
                      }}
                    />
                  </div>

                  <div className="available-book-details">
                    <h4>{book.title}</h4>
                    <p className="author-name">By {book.author}</p>
                    <p className="available-book-desc">{book.description}</p>
                    <div className="available-meta-tags">
                      <span className="cached-category-pill">{book.category}</span>
                      <span className="cached-date-pill">💾 ~{estSize}</span>
                      <span className="cached-date-pill" style={{ color: 'var(--text-secondary)' }}>
                        🔥 {uiLang === 'hi' ? `उधार: ${book.borrowedCount || 0} | पढ़ा: ${book.readCount || 0}` : `Borrowed: ${book.borrowedCount || 0} | Read: ${book.readCount || 0}`}
                      </span>
                    </div>
                  </div>

                  <div className="available-book-footer">
                    <button 
                      className="btn-primary download-action-btn"
                      onClick={() => handleDownload(book)}
                      disabled={isDownloading}
                    >
                      {isDownloading ? t('downloadingBtn') : t('downloadBtn')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default CacheManager;
