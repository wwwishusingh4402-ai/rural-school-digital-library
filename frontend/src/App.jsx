import React, { useState, useEffect, useCallback } from 'react';
import AiAssistantWidget from './AiAssistantWidget';
import CacheManager from './CacheManager';
import TeacherDashboard from './TeacherDashboard';
import StudentProgress from './StudentProgress';
import UploadForm from './UploadForm';
import PermissionsModal from './PermissionsModal';
import StoriesShowcase from './StoriesShowcase';
import StudentPortal from './StudentPortal';
import EducatorConsole from './EducatorConsole';
import AdminConsole from './AdminConsole';
import UserProfile from './UserProfile';
import LoginPortal from './LoginPortal';
import { isBookCached, autoCachePopularBooks } from './offlineCache';
import { isWordDifficult, getSuggestedDifficultWords } from './difficultyDetector';

// Local language translations dictionary (English & Hindi)
const i18n = {
  en: {
    appTitle: 'GyanGanga',
    appSubtitle: 'Rural School Digital Library',
    suggestedWordsLabel: '💡 Suggested Words for Explanation:',
    difficultWordsHighlightToggle: '✨ Highlighting Difficult Words',
    difficultWordTooltip: 'Auto-detected difficult word - tap for AI explanation',
    browseTab: '📚 Browse Digital Books',
    cacheTab: '💾 Offline & Cache',
    progressTab: '📈 Student Progress',
    dashboardTab: '📊 Teacher Dashboard',
    manageTab: '✏️ Manage Collection',
    portalGeneralTab: '🏠 General Library Dashboard',
    portalStudentTab: '👨‍🎓 Student Learning Portal',
    portalEducatorTab: '👨‍🏫 Educator & Teacher Console',
    portalAdminTab: '⚙️ Enterprise Admin Console',
    portalProfileTab: '👤 User Profile & Security',
    portalLoginTab: '🔑 Authentication/Login',
    searchPlaceholder: 'Search books, authors, description...',
    borrowBtn: '📥 Borrow Book',
    borrowingBtn: '⏳ Borrowing...',
    borrowedBtn: '✓ Borrowed',
    unavailableBtn: '⛔ Unavailable',
    returnBtn: '↩ Return Book',
    returningBtn: '⏳ Returning...',
    statusAvailable: 'Available',
    statusBorrowed: 'Borrowed',
    statusUnavailable: 'Unavailable',
    borrowCountLabel: 'Borrowed {{count}} times',
    borrowSuccess: 'Book borrowed successfully!',
    returnSuccess: 'Book returned successfully!',
    alreadyBorrowedError: 'You have already borrowed this book.',
    unavailableError: 'This book is currently unavailable for borrowing.',
    offlineBorrowError: 'You are offline. Please connect to the internet to borrow books.',
    readOffline: '📖 Read Offline',
    noBooksFound: 'No Books Found',
    noBooksSubtext: 'Try refining your search text or choosing a different category filter.',
    allCategories: 'All',
    online: 'Online',
    offlineMode: 'Offline Mode',
    syncLibrary: '🔄 Sync Library',
    cacheStatusLabel: '📦 Library Cache Status:',
    aiInstruction: 'Highlight any word or phrase in the text on the left, or type a concept below.',
    aiInputPlaceholder: 'Type or highlight a word...',
    requestExplanationBtn: '✨ Explain',
    askingAssistant: 'Asking assistant...',
    localTranslation: 'Local Translation:',
    cacheManagerTitle: 'Offline Storage & Cache Manager',
    cacheManagerDesc: 'Manually download books for offline reading, view local storage usage, and manage cached content.',
    storageUsed: 'Storage Used',
    totalCachedBooks: 'Cached Books',
    downloadedBooksSection: 'Downloaded Books for Offline',
    availableToDownloadSection: 'Available Books for Offline Download',
    downloadBtn: '⬇️ Download Offline',
    downloadingBtn: '⏳ Downloading...',
    downloadedBtn: '✓ Cached Offline',
    deleteCacheBtn: '🗑️ Delete Cache',
    deletingBtn: '⏳ Deleting...',
    clearAllCacheBtn: '🗑️ Clear All Offline Cache',
    noCachedBooks: 'No books currently cached for offline reading.',
    noCachedBooksSubtext: 'Select books from below to download them for offline access.',
    dashboardTitle: 'Teacher Reading Dashboard',
    dashboardSubtitle: 'Monitor, filter, and analyze student reading progress, page completion, and aggregate engagement statistics.',
    filterByClass: 'Filter by Class',
    filterByBook: 'Filter by Book',
    filterByDate: 'Filter by Date',
    searchStudent: 'Search Student Name or ID...',
    allClasses: 'All Classes',
    allBooks: 'All Books',
    allDates: 'All Dates',
    resetFilters: 'Reset Filters',
    statTotalStudents: 'Total Students',
    statTotalPages: 'Total Pages Read',
    statAvgPages: 'Avg. Pages Read',
    statAvgCompletion: 'Avg. Completion Rate',
    studentListTitle: 'Student Progress Reports',
    colStudent: 'Student Name',
    colClass: 'Class',
    colBook: 'Book Title',
    colProgress: 'Reading Progress',
    colTime: 'Time Spent',
    colLastRead: 'Last Active',
    colStatus: 'Status',
    statusCompleted: 'Completed',
    statusInProgress: 'In Progress'
  },
  hi: {
    appTitle: 'ज्ञानगंगा',
    appSubtitle: 'ग्रामीण विद्यालय डिजिटल पुस्तकालय',
    suggestedWordsLabel: '💡 व्याख्या के लिए सुझाए गए कठिन शब्द:',
    difficultWordsHighlightToggle: '✨ कठिन शब्द हाइलाइटिंग',
    difficultWordTooltip: 'स्वतः पहचाना गया कठिन शब्द - AI व्याख्या के लिए टैप करें',
    browseTab: '📚 डिजिटल पुस्तकें देखें',
    cacheTab: '💾 ऑफ़लाइन एवं कैश',
    progressTab: '📈 छात्र प्रगति',
    dashboardTab: '📊 शिक्षक डैशबोर्ड',
    manageTab: '✏️ संग्रह प्रबंधन',
    portalGeneralTab: '🏠 सामान्य पुस्तकालय डैशबोर्ड',
    portalStudentTab: '👨‍🎓 छात्र शिक्षण पोर्टल',
    portalEducatorTab: '👨‍🏫 शिक्षक एवं शिक्षक कंसोल',
    portalAdminTab: '⚙️ एंटरप्राइज़ एडमिन कंसोल',
    portalProfileTab: '👤 उपयोगकर्ता प्रोफाइल और सुरक्षा',
    portalLoginTab: '🔑 प्रमाणीकरण / लॉगिन',
    searchPlaceholder: 'पुस्तकें, लेखक, विवरण खोजें...',
    borrowBtn: '📥 पुस्तक उधार लें',
    borrowingBtn: '⏳ उधार ले रहे हैं...',
    borrowedBtn: '✓ उधार ली गई',
    unavailableBtn: '⛔ अनुपलब्ध',
    returnBtn: '↩ पुस्तक लौटाएं',
    returningBtn: '⏳ लौटा रहे हैं...',
    statusAvailable: 'उपलब्ध',
    statusBorrowed: 'उधार ली गई',
    statusUnavailable: 'अनुपलब्ध',
    borrowCountLabel: '{{count}} बार उधार ली गई',
    borrowSuccess: 'पुस्तक सफलतापूर्वक उधार ली गई!',
    returnSuccess: 'पुस्तक सफलतापूर्वक लौटा दी गई!',
    alreadyBorrowedError: 'आप यह पुस्तक पहले ही उधार ले चुके हैं।',
    unavailableError: 'यह पुस्तक वर्तमान में उधार लेने के लिए उपलब्ध नहीं है।',
    offlineBorrowError: 'आप ऑफ़लाइन हैं। पुस्तकें उधार लेने के लिए कृपया इंटरनेट से जुड़ें।',
    readOffline: '📖 ऑफ़लाइन पढ़ें',
    noBooksFound: 'कोई पुस्तक नहीं मिली',
    noBooksSubtext: 'खोज शब्द बदलें या कोई अन्य श्रेणी फ़िल्टर चुनें।',
    allCategories: 'सभी',
    online: 'ऑनलाइन',
    offlineMode: 'ऑफ़लाइन मोड',
    syncLibrary: '🔄 पुस्तकालय सिंक करें',
    cacheStatusLabel: '📦 पुस्तकालय कैश स्थिति:',
    aiInstruction: 'बाईं ओर के टेक्स्ट में किसी भी शब्द या वाक्यांश को हाइलाइट करें, या नीचे कोई शब्द टाइप करें।',
    aiInputPlaceholder: 'शब्द टाइप या हाइलाइट करें...',
    requestExplanationBtn: '✨ व्याख्या का अनुरोध करें',
    askingAssistant: 'सहायक से पूछ रहे हैं...',
    localTranslation: 'स्थानीय अनुवाद:',
    cacheManagerTitle: 'ऑफ़लाइन संग्रहण एवं कैश प्रबंधक',
    cacheManagerDesc: 'ऑफ़लाइन पढ़ने के लिए पुस्तकें डाउनलोड करें, स्थानीय संग्रहण उपयोग देखें और कैश की गई सामग्री का प्रबंधन करें।',
    storageUsed: 'उपयोग किया गया संग्रहण',
    totalCachedBooks: 'कैश की गई पुस्तकें',
    downloadedBooksSection: 'ऑफ़लाइन डाउनलोड की गई पुस्तकें',
    availableToDownloadSection: 'ऑफ़लाइन डाउनलोड के लिए उपलब्ध पुस्तकें',
    downloadBtn: '⬇️ ऑफ़लाइन डाउनलोड करें',
    downloadingBtn: '⏳ डाउनलोड हो रहा है...',
    downloadedBtn: '✓ ऑफ़लाइन कैश',
    deleteCacheBtn: '🗑️ कैश हटाएं',
    deletingBtn: '⏳ हटा रहे हैं...',
    clearAllCacheBtn: '🗑️ सभी ऑफ़लाइन कैश साफ़ करें',
    noCachedBooks: 'वर्तमान में ऑफ़लाइन पढ़ने के लिए कोई पुस्तक कैश नहीं की गई है।',
    noCachedBooksSubtext: 'ऑफ़लाइन पहुंच के लिए नीचे से पुस्तकें चुनें और डाउनलोड करें।',
    dashboardTitle: 'शिक्षक पठन डैशबोर्ड',
    dashboardSubtitle: 'छात्रों की पठन प्रगति, पढ़े गए पृष्ठों और कुल आँकड़ों को देखें तथा फ़िल्टर करें।',
    filterByClass: 'कक्षा अनुसार फ़िल्टर',
    filterByBook: 'पुस्तक अनुसार फ़िल्टर',
    filterByDate: 'दिनांक अनुसार फ़िल्टर',
    searchStudent: 'छात्र का नाम या ID खोजें...',
    allClasses: 'सभी कक्षाएं',
    allBooks: 'सभी पुस्तकें',
    allDates: 'सभी दिनांक',
    resetFilters: 'फ़िल्टर रीसेट करें',
    statTotalStudents: 'कुल छात्र',
    statTotalPages: 'कुल पढ़े गए पृष्ठ',
    statAvgPages: 'औसत पढ़े गए पृष्ठ',
    statAvgCompletion: 'औसत पूर्णता दर',
    studentListTitle: 'छात्र प्रगति रिपोर्ट',
    colStudent: 'छात्र का नाम',
    colClass: 'कक्षा',
    colBook: 'पुस्तक',
    colProgress: 'पठन प्रगति',
    colTime: 'समय spent',
    colLastRead: 'अंतिम सक्रिय',
    colStatus: 'स्थिति',
    statusCompleted: 'पूर्ण',
    statusInProgress: 'प्रगति पर'
  }
};

function App() {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('gyanganga-theme') || 'light';
  });

  // Language state
  const [uiLang, setUiLang] = useState(() => {
    return localStorage.getItem('gyanganga-lang') || 'en';
  });

  // App & Book States
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      if (tabParam === 'dashboard.html' || tabParam === 'portal-general') return 'portal-general';
      if (tabParam === 'student-dashboard.html' || tabParam === 'portal-student') return 'portal-student';
      if (tabParam === 'teacher-dashboard.html' || tabParam === 'portal-educator') return 'portal-educator';
      if (tabParam === 'admin-dashboard.html' || tabParam === 'portal-admin') return 'portal-admin';
      if (tabParam === 'profile.html' || tabParam === 'portal-profile') return 'portal-profile';
      if (tabParam === 'login.html' || tabParam === 'portal-login') return 'portal-login';
      return tabParam;
    }
    return 'browse';
  });
  
  // Connection & Cache States
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [cacheStatus, setCacheStatus] = useState('none'); // 'none', 'network-fresh', 'hit-fresh', 'hit-stale', 'hit-fresh-offline'
  const [cacheTimestamp, setCacheTimestamp] = useState(null);
  const [cacheAgeText, setCacheAgeText] = useState('');
  const [syncStatus, setSyncStatus] = useState(''); // Status messages for manual syncing

  // Borrowing States
  const [borrowedBookIds, setBorrowedBookIds] = useState(() => {
    try {
      const saved = localStorage.getItem('gyanganga-borrowed-books');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [borrowingId, setBorrowingId] = useState(null);
  const [borrowMessage, setBorrowMessage] = useState(null);

  // Book Reader State
  const [selectedBook, setSelectedBook] = useState(null);
  const [highlightedText, setHighlightedText] = useState('');
  const [aiWord, setAiWord] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [highlightDifficultWords, setHighlightDifficultWords] = useState(true);

  // Detect text highlighted by user in the reader
  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection) {
      const text = selection.toString().trim();
      if (text.length > 0) {
        setHighlightedText(text);
        setAiWord(text);
      }
    }
  };

  // Story 10 Permission & Role States
  const [userRole, setUserRole] = useState('teacher'); // 'student' or 'teacher'
  const [userGrade, setUserGrade] = useState('All');
  const [userGroup, setUserGroup] = useState('All');
  const [permissionsBook, setPermissionsBook] = useState(null);

  // Helper: Check if active user grade/group can access a book
  const canUserAccessBook = useCallback((book, role = userRole, grade = userGrade, group = userGroup) => {
    if (!book) return false;
    if (role === 'teacher' || role === 'librarian') return true;
    const grades = Array.isArray(book.allowedGrades) && book.allowedGrades.length > 0 ? book.allowedGrades : ['All'];
    const groups = Array.isArray(book.allowedGroups) && book.allowedGroups.length > 0 ? book.allowedGroups : ['All'];

    const gradeMatch = !grade || grade === 'All' || grades.includes('All') || grades.includes(grade);
    const groupMatch = !group || group === 'All' || groups.includes('All') || groups.includes(group);

    return gradeMatch && groupMatch;
  }, [userRole, userGrade, userGroup]);

  // New Book Form State
  const [formSuccess, setFormSuccess] = useState('');
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    category: 'Science',
    description: '',
    language: 'English',
    coverImage: '',
    content: '',
    allowedGrades: 'All',
    allowedGroups: 'All'
  });

  // Initialize Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gyanganga-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleLanguage = () => {
    const nextLang = uiLang === 'en' ? 'hi' : 'en';
    setUiLang(nextLang);
    localStorage.setItem('gyanganga-lang', nextLang);
  };

  const t = (key, params = {}) => {
    let text = (i18n[uiLang] && i18n[uiLang][key]) || i18n.en[key] || key;
    Object.keys(params).forEach(p => {
      text = text.replace(`{{${p}}}`, params[p]);
    });
    return text;
  };

  // Fetch books
  const fetchBooks = useCallback(async (isManualSync = false) => {
    setLoading(true);
    setError(null);
    if (isManualSync) {
      setSyncStatus('Syncing digital collection...');
    }
    
    try {
      const params = new URLSearchParams();
      if (isManualSync && isOnline) {
        params.append('_sync', Date.now());
      }
      if (userRole === 'student') {
        if (userGrade && userGrade !== 'All') params.append('userGrade', userGrade);
        if (userGroup && userGroup !== 'All') params.append('userGroup', userGroup);
        params.append('userRole', 'student');
      } else {
        params.append('userRole', 'teacher');
      }

      const queryString = params.toString();
      const url = queryString ? `/api/books?${queryString}` : '/api/books';

      const response = await fetch(url);
      
      // Read custom headers from Service Worker
      const swCacheStatus = response.headers.get('x-cache-status') || 'network-fresh';
      const swCacheTimestamp = response.headers.get('x-cache-timestamp');

      const data = await response.json();
      
      if (response.ok) {
        setBooks(data);
        setCacheStatus(swCacheStatus);
        if (swCacheTimestamp) {
          setCacheTimestamp(parseInt(swCacheTimestamp, 10));
        } else {
          setCacheTimestamp(Date.now());
        }
        
        if (isManualSync) {
          setSyncStatus('Collection synced successfully!');
          setTimeout(() => setSyncStatus(''), 3000);
        }
      } else {
        throw new Error(data.error || 'Failed to fetch digital collection');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'Server connection failed. No cached library found.');
      if (isManualSync) {
        setSyncStatus('Sync failed: Server unreachable.');
        setTimeout(() => setSyncStatus(''), 3000);
      }
    } finally {
      setLoading(false);
    }
  }, [isOnline, userRole, userGrade, userGroup]);

  // Connection listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus('Internet restored. Syncing collection...');
      fetchBooks(true).then(() => {
        setSyncStatus('Sync completed automatically!');
        setTimeout(() => setSyncStatus(''), 3000);
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial load
    fetchBooks();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchBooks]);

  // Background Auto-Cache for Popular Books based on usage statistics (Story 8)
  useEffect(() => {
    if (isOnline && books.length > 0) {
      autoCachePopularBooks(3).catch(err => {
        console.warn('[Story 8] Background auto-cache warning:', err);
      });
    }
  }, [isOnline, books.length]);

  // Update Cache Age display text every few seconds
  useEffect(() => {
    if (!cacheTimestamp) return;

    const updateAge = () => {
      const diffMs = Date.now() - cacheTimestamp;
      const diffSec = Math.floor(diffMs / 1000);
      
      if (diffSec < 10) {
        setCacheAgeText('Just now');
      } else if (diffSec < 60) {
        setCacheAgeText(`${diffSec} seconds ago`);
      } else {
        const diffMin = Math.floor(diffSec / 60);
        const remSec = diffSec % 60;
        setCacheAgeText(`${diffMin}m ${remSec}s ago`);
      }
    };

    updateAge();
    const interval = setInterval(updateAge, 5000);
    return () => clearInterval(interval);
  }, [cacheTimestamp]);

  // Borrow Book Handler
  const handleBorrowBook = async (book) => {
    if (!book) return;
    if (!canUserAccessBook(book)) {
      const restMsg = uiLang === 'hi'
        ? '⛔ पहुँच प्रतिबंधित: यह पुस्तक आपकी चुनी गई कक्षा/समूह के लिए उपलब्ध नहीं है।'
        : '⛔ Access Restricted: This resource is restricted for your selected grade/group.';
      setBorrowMessage({ type: 'danger', text: restMsg });
      alert(restMsg);
      return;
    }
    const bookId = book._id || book.id;

    // Handle offline borrowing check
    if (!navigator.onLine || !isOnline) {
      const offlineMsg = t('offlineBorrowError');
      setBorrowMessage({ type: 'danger', text: offlineMsg });
      alert(offlineMsg);
      return;
    }

    if (borrowedBookIds.includes(bookId)) {
      setBorrowMessage({ type: 'warning', text: t('alreadyBorrowedError') });
      return;
    }

    if (!book.available) {
      setBorrowMessage({ type: 'danger', text: t('unavailableError') });
      return;
    }

    setBorrowingId(bookId);
    setBorrowMessage(null);

    try {
      const response = await fetch(`/api/books/${bookId}/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.book) {
        const updatedList = [...borrowedBookIds, bookId];
        setBorrowedBookIds(updatedList);
        localStorage.setItem('gyanganga-borrowed-books', JSON.stringify(updatedList));

        setBooks(prev => prev.map(b => (b._id === bookId || b.id === bookId) ? data.book : b));

        if (selectedBook && (selectedBook._id === bookId || selectedBook.id === bookId)) {
          setSelectedBook(data.book);
        }

        setBorrowMessage({ type: 'success', text: `${t('borrowSuccess')} ("${book.title}")` });
      } else {
        const isOffline = !navigator.onLine || !isOnline || response.status === 503;
        const errMsg = isOffline ? t('offlineBorrowError') : (data.error || t('unavailableError'));
        setBorrowMessage({ type: 'danger', text: errMsg });
        if (isOffline) {
          alert(errMsg);
        }
      }
    } catch (err) {
      console.error('Borrow error:', err);
      const offlineMsg = t('offlineBorrowError');
      setBorrowMessage({ type: 'danger', text: offlineMsg });
      alert(offlineMsg);
    } finally {
      setBorrowingId(null);
    }
  };

  // Return Book Handler
  const handleReturnBook = async (book) => {
    if (!book) return;
    const bookId = book._id || book.id;

    if (!isOnline) {
      setBorrowMessage({ type: 'warning', text: t('offlineBorrowError') });
      return;
    }

    setBorrowingId(bookId);
    setBorrowMessage(null);

    try {
      const response = await fetch(`/api/books/${bookId}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();

      if (response.ok && data.book) {
        const updatedList = borrowedBookIds.filter(id => id !== bookId);
        setBorrowedBookIds(updatedList);
        localStorage.setItem('gyanganga-borrowed-books', JSON.stringify(updatedList));

        setBooks(prev => prev.map(b => (b._id === bookId || b.id === bookId) ? data.book : b));

        if (selectedBook && (selectedBook._id === bookId || selectedBook.id === bookId)) {
          setSelectedBook(data.book);
        }

        setBorrowMessage({ type: 'success', text: `${t('returnSuccess')} ("${book.title}")` });
      } else {
        setBorrowMessage({ type: 'danger', text: data.error || 'Failed to return book.' });
      }
    } catch (err) {
      console.error('Return error:', err);
      setBorrowMessage({ type: 'danger', text: 'Error returning book.' });
    } finally {
      setBorrowingId(null);
    }
  };

  // Open Book Reader & Track Read Popularity Count (Story 8)
  const handleOpenBook = async (book) => {
    if (!book) return;
    if (!canUserAccessBook(book)) {
      const restMsg = uiLang === 'hi'
        ? '⛔ पहुँच प्रतिबंधित: यह पुस्तक आपकी चुनी गई कक्षा/समूह के लिए उपलब्ध नहीं है।'
        : '⛔ Access Restricted: This resource is restricted for your selected grade/group.';
      setBorrowMessage({ type: 'danger', text: restMsg });
      alert(restMsg);
      return;
    }
    setSelectedBook(book);
    const bookId = book._id || book.id;

    if (isOnline) {
      try {
        const response = await fetch(`/api/books/${bookId}/read`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.book) {
            setBooks(prev => prev.map(b => (b._id === bookId || b.id === bookId) ? data.book : b));
          }
        }
      } catch (err) {
        console.warn('Failed to record read count:', err);
      }
    }
  };

  // Handle clarifying words via NLP
  const handleWordClarification = async (word) => {
    if (!word || word.trim().length === 0) return;
    
    setAiLoading(true);
    setAiResult(null);
    setAiWord(word);
    setHighlightedText(word.trim());

    // Minimum delay to ensure loading state is visually rendered for user feedback
    const delayPromise = new Promise(resolve => setTimeout(resolve, 450));

    try {
      const cleanWord = encodeURIComponent(word.trim());
      const context = selectedBook ? encodeURIComponent(selectedBook.title) : '';
      
      const [response] = await Promise.all([
        fetch(`/api/ai/clarify?word=${cleanWord}&contextText=${context}`),
        delayPromise
      ]);
      
      const swCacheStatus = response.headers.get('x-cache-status') || 'network-fresh';
      const data = await response.json();

      if (response.ok) {
        setAiResult({
          ...data,
          status: swCacheStatus
        });
      } else {
        throw new Error(data.error || 'Failed to clarify term.');
      }
    } catch (error) {
      console.error('AI Clarification failed:', error);
      setAiResult({
        word,
        definition: `Explanation for "${word}": Could not connect to the clarification service. Check network connection.`,
        context: 'Offline Mode fallback',
        translation: `"${word}" के लिए अनुवाद उपलब्ध नहीं है।`,
        status: 'offline-error'
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Add a new book (Teacher / Librarian Panel)
  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!isOnline) {
      alert('You are currently offline. You cannot add new books to the remote library without an internet connection.');
      return;
    }

    setFormSuccess('');
    setError(null);

    // Basic validation
    if (!newBook.title || !newBook.author || !newBook.category || !newBook.description || !newBook.content) {
      alert('Please fill out all required fields.');
      return;
    }

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newBook)
      });

      const data = await response.json();

      if (response.ok) {
        setFormSuccess('Book successfully added to the digital collection!');
        setNewBook({
          title: '',
          author: '',
          category: 'Science',
          description: '',
          language: 'English',
          coverImage: '',
          content: ''
        });
        // Refresh the list of books
        fetchBooks();
      } else {
        throw new Error(data.error || 'Failed to add book.');
      }
    } catch (err) {
      console.error('Add book error:', err);
      alert(err.message || 'Error occurred while saving book.');
    }
  };

  // Input change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBook(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Interactive reading text parser
  const renderInteractiveText = (text, bookLang = 'English') => {
    if (!text) return null;
    const paragraphs = text.split('\n');
    return paragraphs.map((para, pIdx) => {
      // Split on spacing elements to preserve spacing, and map words
      const words = para.split(/(\s+)/);
      return (
        <p key={pIdx} style={{ marginBottom: '16px' }}>
          {words.map((word, wIdx) => {
            if (/^\s+$/.test(word)) {
              return word;
            }
            // Strip punctuation for lookup purposes
            const cleanWord = word.replace(/[.,/#!$%^&*;:{}=\-_`~()?"'|“”‘’–—\[\]\\]/g, "");
            if (cleanWord.length === 0) {
              return word;
            }
            
            const isDiff = highlightDifficultWords && isWordDifficult(cleanWord, bookLang);

            return (
              <span 
                key={wIdx} 
                className={`interactive-word ${isDiff ? 'difficult-word' : ''}`}
                onClick={() => handleWordClarification(cleanWord)}
                title={isDiff ? t('difficultWordTooltip') : "Tap to explain with AI assistant"}
              >
                {word}
              </span>
            );
          })}
        </p>
      );
    });
  };

  // Filter books locally by query & category
  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          book.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;

    // Story 10 Permission Enforcement
    const matchesPermission = canUserAccessBook(book, userRole, userGrade, userGroup);

    return matchesSearch && matchesCategory && matchesPermission;
  });

  // Extract unique categories for filtering
  const categories = ['All', ...new Set(books.map(b => b.category))];

  return (
    <>
      {/* App Header */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">GG</div>
          <div className="logo-title">
            <h1>{t('appTitle')}</h1>
            <div className="logo-subtitle">{t('appSubtitle')}</div>
          </div>
        </div>

        <div className="header-controls">
          {/* Online status indicator */}
          <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
            <span className="status-dot"></span>
            <span>{isOnline ? t('online') : t('offlineMode')}</span>
          </div>



          {/* Language Toggle Button */}
          <button 
            className="btn-secondary lang-toggle-btn" 
            onClick={toggleLanguage} 
            aria-label="Toggle Language" 
            title="Switch Language (English / हिंदी)"
            style={{ padding: '6px 12px', fontSize: '0.85rem' }}
          >
            🌐 {uiLang === 'en' ? 'हिंदी' : 'English'}
          </button>

          {/* Theme switcher */}
          <button className="btn-icon-only" onClick={toggleTheme} aria-label="Toggle Theme" title="Toggle Light/Dark Theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      {/* Connection notification bar */}
      {syncStatus && (
        <div className="notification-banner info">
          <span>ℹ️ {syncStatus}</span>
        </div>
      )}

      {/* Borrowing workflow UI error / success notification bar */}
      {borrowMessage && (
        <div className={`notification-banner ${borrowMessage.type}`} style={{ margin: '16px 0' }}>
          <span>
            {borrowMessage.type === 'success' ? '✅' : borrowMessage.type === 'danger' ? '⛔' : '⚠️'} {borrowMessage.text}
          </span>
          <button className="btn-icon-only" onClick={() => setBorrowMessage(null)} style={{ padding: '2px 8px', fontSize: '0.8rem' }}>✕</button>
        </div>
      )}

      {/* Cache Status bar */}
      <section className="cache-info-banner">
        <div className="cache-info-text">
          <span>{t('cacheStatusLabel')}</span>
          {cacheStatus === 'network-fresh' && (
            <span className="cache-indicator-pill fresh">Live (Network)</span>
          )}
          {cacheStatus === 'hit-fresh' && (
            <span className="cache-indicator-pill fresh">Cached (Fresh)</span>
          )}
          {cacheStatus === 'hit-fresh-offline' && (
            <span className="cache-indicator-pill fresh">Offline (Fresh Cache)</span>
          )}
          {cacheStatus.includes('stale') && (
            <span className="cache-indicator-pill stale">Stale Cache (Expired)</span>
          )}
          {cacheStatus === 'none' && (
            <span className="cache-indicator-pill offline">Not Cached</span>
          )}
          {cacheTimestamp && (
            <span style={{ color: 'var(--text-muted)' }}>
              (Last Updated: {cacheAgeText})
            </span>
          )}
        </div>
        
        {isOnline && (
          <button 
            className="btn-secondary" 
            onClick={() => fetchBooks(true)} 
            disabled={loading}
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            {t('syncLibrary')}
          </button>
        )}
      </section>

      {/* Story 10: User Role & Access Permission Bar */}
      <div className="user-permission-bar" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '12px 18px',
        margin: '16px 0 20px 0',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            👤 {uiLang === 'hi' ? 'भूमिका (Role):' : 'Active Role:'}
          </span>
          <button
            className="btn-secondary"
            onClick={() => setUserRole('teacher')}
            style={{
              padding: '4px 12px',
              fontSize: '0.85rem',
              borderRadius: 'var(--radius-full)',
              backgroundColor: userRole === 'teacher' ? 'var(--primary)' : 'var(--bg-tertiary)',
              color: userRole === 'teacher' ? '#ffffff' : 'var(--text-secondary)',
              borderColor: userRole === 'teacher' ? 'var(--primary)' : 'var(--border-color)',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            👨‍🏫 {uiLang === 'hi' ? 'शिक्षक / लाइब्रेरियन' : 'Teacher / Librarian'}
          </button>
          <button
            className="btn-secondary"
            onClick={() => setUserRole('student')}
            style={{
              padding: '4px 12px',
              fontSize: '0.85rem',
              borderRadius: 'var(--radius-full)',
              backgroundColor: userRole === 'student' ? 'var(--primary)' : 'var(--bg-tertiary)',
              color: userRole === 'student' ? '#ffffff' : 'var(--text-secondary)',
              borderColor: userRole === 'student' ? 'var(--primary)' : 'var(--border-color)',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            👨‍🎓 {uiLang === 'hi' ? 'विद्यार्थी (Student)' : 'Student'}
          </button>
        </div>

        {userRole === 'student' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>🎓 {uiLang === 'hi' ? 'कक्षा:' : 'Grade:'}</span>
              <select
                className="category-select"
                value={userGrade}
                onChange={(e) => setUserGrade(e.target.value)}
                style={{ padding: '4px 10px', fontSize: '0.85rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="All">{uiLang === 'hi' ? 'सभी कक्षाएं (All)' : 'All Grades'}</option>
                {['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>👥 {uiLang === 'hi' ? 'समूह:' : 'Group:'}</span>
              <select
                className="category-select"
                value={userGroup}
                onChange={(e) => setUserGroup(e.target.value)}
                style={{ padding: '4px 10px', fontSize: '0.85rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="All">{uiLang === 'hi' ? 'सभी समूह (All)' : 'All Groups'}</option>
                {['Science Club', 'Advanced Readers', 'Beginner Readers', 'Group A', 'Group B', 'Group C'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            🔒 {uiLang === 'hi' ? 'शिक्षक मोड: अनुमतियां सेट करें और सभी संसाधनों तक पहुँचें' : 'Teacher Mode: Full library access & permission management controls'}
          </span>
        )}
      </div>

      {/* Tab Selectors */}
      <div className="controls-row">
        <div className="tab-buttons" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          <button 
            className={`tab-btn ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => { setActiveTab('browse'); setFormSuccess(''); setBorrowMessage(null); }}
          >
            {t('browseTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'cache' ? 'active' : ''}`}
            onClick={() => { setActiveTab('cache'); setFormSuccess(''); setBorrowMessage(null); }}
          >
            {t('cacheTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`}
            onClick={() => { setActiveTab('progress'); setFormSuccess(''); setBorrowMessage(null); }}
          >
            {t('progressTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('dashboard'); setFormSuccess(''); setBorrowMessage(null); }}
          >
            {t('dashboardTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'manage' ? 'active' : ''}`}
            onClick={() => { setActiveTab('manage'); setBorrowMessage(null); }}
          >
            {t('manageTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'portal-general' ? 'active' : ''}`}
            onClick={() => { setActiveTab('portal-general'); setBorrowMessage(null); }}
          >
            {t('portalGeneralTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'portal-student' ? 'active' : ''}`}
            onClick={() => { setActiveTab('portal-student'); setBorrowMessage(null); }}
          >
            {t('portalStudentTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'portal-educator' ? 'active' : ''}`}
            onClick={() => { setActiveTab('portal-educator'); setBorrowMessage(null); }}
          >
            {t('portalEducatorTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'portal-admin' ? 'active' : ''}`}
            onClick={() => { setActiveTab('portal-admin'); setBorrowMessage(null); }}
          >
            {t('portalAdminTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'portal-profile' ? 'active' : ''}`}
            onClick={() => { setActiveTab('portal-profile'); setBorrowMessage(null); }}
          >
            {t('portalProfileTab')}
          </button>
          <button 
            className={`tab-btn ${activeTab === 'portal-login' ? 'active' : ''}`}
            onClick={() => { setActiveTab('portal-login'); setBorrowMessage(null); }}
          >
            {t('portalLoginTab')}
          </button>
        </div>

        {activeTab === 'browse' && (
          <div className="search-filter-box">
            <input 
              type="text"
              placeholder={t('searchPlaceholder')}
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select 
              className="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? t('allCategories') : cat}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="notification-banner warning" style={{ margin: '20px 0' }}>
          <span>⚠️ {error}</span>
          <button className="btn-secondary" onClick={() => fetchBooks(false)} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>Retry</button>
        </div>
      )}

      {/* Browse Tab content */}
      {activeTab === 'browse' && (
        <>
          {loading && books.length === 0 ? (
            <div className="ai-loading-spinner" style={{ minHeight: '200px' }}>
              <div className="spinner"></div>
              <p>Loading digital books catalog...</p>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="empty-state">
              <h3>{t('noBooksFound')}</h3>
              <p>{t('noBooksSubtext')}</p>
            </div>
          ) : (
            <div className="books-grid">
              {filteredBooks.map((book) => {
                const bookId = book._id || book.id;
                const isBorrowed = borrowedBookIds.includes(bookId);

                return (
                  <article key={bookId} className="book-card">
                    <div className="book-cover-container">
                      <img 
                        src={book.coverImage || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80"} 
                        alt={book.title} 
                        className="book-cover"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";
                        }}
                      />
                      <span className="book-badge">{book.category}</span>
                      <span className="book-lang-badge">{book.language}</span>

                      {/* Offline Cached Badge Indicator (Story 4) */}
                      {isBookCached(bookId) && (
                        <span className="cached-offline-badge" title="Cached for offline reading">
                          💾 {uiLang === 'hi' ? 'ऑफ़लाइन' : 'Cached'}
                        </span>
                      )}

                      {/* Borrow Status Badge Overlay */}
                      {isBorrowed ? (
                        <span className="borrow-status-badge borrowed">
                          ✓ {t('statusBorrowed')}
                        </span>
                      ) : !book.available ? (
                        <span className="borrow-status-badge unavailable">
                          ⛔ {t('statusUnavailable')}
                        </span>
                      ) : (
                        <span className="borrow-status-badge available">
                          ● {t('statusAvailable')}
                        </span>
                      )}
                    </div>
                    <div className="book-details">
                      <h3 className="book-title" title={book.title}>{book.title}</h3>
                      <div className="book-meta-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span className="book-author" style={{ marginBottom: 0 }}>By {book.author}</span>
                        <span className="borrowed-count-pill" title="Total borrow count">
                          📊 {t('borrowCountLabel', { count: book.borrowedCount || 0 })}
                        </span>
                      </div>
                      <p className="book-desc">{book.description}</p>

                      {/* Story 10 Access Permission Badges */}
                      <div style={{ marginTop: '6px', marginBottom: '8px', fontSize: '0.75rem' }}>
                        {(() => {
                          const grades = Array.isArray(book.allowedGrades) && book.allowedGrades.length > 0 ? book.allowedGrades : ['All'];
                          const groups = Array.isArray(book.allowedGroups) && book.allowedGroups.length > 0 ? book.allowedGroups : ['All'];
                          const isRestricted = !grades.includes('All') || !groups.includes('All');

                          return (
                            <span style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: isRestricted ? 'var(--warning-bg)' : 'var(--bg-tertiary)',
                              color: isRestricted ? 'var(--warning)' : 'var(--text-muted)',
                              border: `1px solid ${isRestricted ? 'var(--warning-border)' : 'var(--border-color)'}`,
                              fontWeight: '500'
                            }}>
                              {isRestricted
                                ? `🔒 ${grades.join(', ')} | ${groups.join(', ')}`
                                : `🌐 ${uiLang === 'hi' ? 'सभी कक्षाएं और समूह' : 'All Grades & Groups'}`}
                            </span>
                          );
                        })()}
                      </div>
                      
                      <div className="book-footer" style={{ gap: '8px', flexWrap: 'wrap' }}>
                        <button className="btn-primary" onClick={() => handleOpenBook(book)}>
                          {t('readOffline')}
                        </button>

                        {/* Borrow / Return Action Button */}
                        {isBorrowed ? (
                          <button 
                            className="btn-secondary btn-borrow-action"
                            onClick={() => handleReturnBook(book)}
                            disabled={borrowingId === bookId}
                            style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                          >
                            {borrowingId === bookId ? t('returningBtn') : t('returnBtn')}
                          </button>
                        ) : (
                          <button 
                            className={`btn-borrow-action ${!book.available ? 'btn-unavailable' : 'btn-borrow-active'}`}
                            onClick={() => handleBorrowBook(book)}
                            disabled={!book.available || borrowingId === bookId}
                            title={!book.available ? t('unavailableError') : t('borrowBtn')}
                          >
                            {borrowingId === bookId
                              ? t('borrowingBtn')
                              : !book.available
                              ? t('unavailableBtn')
                              : t('borrowBtn')}
                          </button>
                        )}

                        {/* Story 10 Manage Permissions Button (Teachers/Librarians) */}
                        {userRole === 'teacher' && (
                          <button
                            className="btn-secondary"
                            onClick={() => setPermissionsBook(book)}
                            title="Set access permissions for grade or group"
                            style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                          >
                            🔒 {uiLang === 'hi' ? 'अनुमतियां' : 'Permissions'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Offline Storage & Cache Manager Tab content (Story 4) */}
      {activeTab === 'cache' && (
        <CacheManager 
          books={books}
          setSelectedBook={setSelectedBook}
          t={t}
          isOnline={isOnline}
          uiLang={uiLang}
        />
      )}

      {/* Student Progress Tab content (Story 6) */}
      {activeTab === 'progress' && (
        <StudentProgress 
          t={t}
          uiLang={uiLang}
          isOnline={isOnline}
        />
      )}

      {/* Teacher Reading Dashboard Tab content (Story 5) */}
      {activeTab === 'dashboard' && (
        <TeacherDashboard 
          t={t}
          uiLang={uiLang}
          isOnline={isOnline}
        />
      )}

      {/* Teacher / Collection Management Tab content */}
      {/* Teacher / Collection Management Tab content (Story 9) */}
      {activeTab === 'manage' && (
        <section style={{ maxWidth: '850px', margin: '0 auto 40px auto' }}>
          <UploadForm 
            onUploadSuccess={() => fetchBooks(true)}
            isOnline={isOnline}
            t={t}
            uiLang={uiLang}
          />

          <details style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px', marginTop: '24px' }}>
            <summary style={{ fontWeight: '600', cursor: 'pointer', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              📝 {uiLang === 'hi' ? 'वैकल्पिक: पाठ्य सामग्री के साथ मैन्युअल पुस्तक जोड़ें' : 'Alternative: Add Book with Manual Text Content'}
            </summary>
            <div style={{ marginTop: '16px' }}>
              {!isOnline && (
                <div className="notification-banner warning" style={{ marginBottom: '20px' }}>
                  <span>⚠️ <strong>Collection management is locked:</strong> You are offline. Please restore your internet connection to add books to the database.</span>
                </div>
              )}

              {formSuccess && (
                <div className="notification-banner success" style={{ marginBottom: '20px' }}>
                  <span>✅ {formSuccess}</span>
                </div>
              )}

              <form onSubmit={handleAddBook}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="title">Book Title *</label>
                    <input 
                      type="text" 
                      id="title" 
                      name="title" 
                      placeholder="e.g. Life Under the Oceans" 
                      value={newBook.title}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="author">Author *</label>
                    <input 
                      type="text" 
                      id="author" 
                      name="author" 
                      placeholder="e.g. Dr. Robert Ballard" 
                      value={newBook.author}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="category">Category *</label>
                    <select 
                      id="category" 
                      name="category" 
                      value={newBook.category}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                    >
                      <option value="Science">Science & Nature</option>
                      <option value="Literature">Literature & Stories</option>
                      <option value="Mathematics">Mathematics & Puzzles</option>
                      <option value="History">History & Geography</option>
                      <option value="General">General Knowledge</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="language">Language *</label>
                    <select 
                      id="language" 
                      name="language" 
                      value={newBook.language}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi (हिंदी)</option>
                      <option value="Bilingual">Bilingual</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="allowedGrades">Allowed Grade Access</label>
                    <select
                      id="allowedGrades"
                      name="allowedGrades"
                      value={newBook.allowedGrades || 'All'}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                    >
                      <option value="All">All Grades (Public)</option>
                      <option value="Grade 1">Grade 1</option>
                      <option value="Grade 2">Grade 2</option>
                      <option value="Grade 3">Grade 3</option>
                      <option value="Grade 4">Grade 4</option>
                      <option value="Grade 5">Grade 5</option>
                      <option value="Grade 6">Grade 6</option>
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                      <option value="Grade 11">Grade 11</option>
                      <option value="Grade 12">Grade 12</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="allowedGroups">Allowed Group Access</label>
                    <select
                      id="allowedGroups"
                      name="allowedGroups"
                      value={newBook.allowedGroups || 'All'}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                    >
                      <option value="All">All Groups (Public)</option>
                      <option value="Science Club">Science Club</option>
                      <option value="Advanced Readers">Advanced Readers</option>
                      <option value="Beginner Readers">Beginner Readers</option>
                      <option value="Group A">Group A</option>
                      <option value="Group B">Group B</option>
                      <option value="Group C">Group C</option>
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="coverImage">Cover Image URL</label>
                    <input 
                      type="url" 
                      id="coverImage" 
                      name="coverImage" 
                      placeholder="https://images.unsplash.com/..." 
                      value={newBook.coverImage}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                    />
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="description">Short Description *</label>
                    <textarea 
                      id="description" 
                      name="description" 
                      placeholder="Describe what the book is about, summaries, target age..." 
                      value={newBook.description}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                      required
                    ></textarea>
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="content">Book Text / Chapter Content *</label>
                    <textarea 
                      id="content" 
                      name="content" 
                      placeholder="Paste the book pages, content, or chapters here. Words will be interactive for student lookups." 
                      value={newBook.content}
                      onChange={handleInputChange}
                      disabled={!isOnline}
                      style={{ height: '180px' }}
                      required
                    ></textarea>
                  </div>
                </div>
                
                <div className="form-actions">
                  <button 
                    type="submit" 
                    className="btn-primary" 
                    disabled={!isOnline}
                  >
                    📥 Add Book to Catalog
                  </button>
                </div>
              </form>
            </div>
          </details>
        </section>
      )}

      {/* Application Portals Content (Connected to Native Components) */}
      {activeTab === 'portal-general' && (
        <StoriesShowcase language={uiLang} />
      )}

      {activeTab === 'portal-student' && (
        <StudentPortal language={uiLang} userRole={userRole} />
      )}

      {activeTab === 'portal-educator' && (
        <EducatorConsole language={uiLang} />
      )}

      {activeTab === 'portal-admin' && (
        <AdminConsole language={uiLang} />
      )}

      {activeTab === 'portal-profile' && (
        <UserProfile language={uiLang} userRole={userRole} />
      )}

      {activeTab === 'portal-login' && (
        <LoginPortal 
          language={uiLang} 
          onLoginSuccess={(u) => {
            if (u && u.role) setUserRole(u.role);
          }} 
        />
      )}

      {/* Book Reader Modal */}
      {selectedBook && (
        <div className="modal-overlay" onClick={() => { setSelectedBook(null); setAiResult(null); setAiWord(''); setHighlightedText(''); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <h2>{selectedBook.title}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>By {selectedBook.author}</span>
                  
                  {borrowedBookIds.includes(selectedBook._id || selectedBook.id) ? (
                    <span className="borrow-status-badge borrowed" style={{ position: 'static' }}>✓ {t('statusBorrowed')}</span>
                  ) : !selectedBook.available ? (
                    <span className="borrow-status-badge unavailable" style={{ position: 'static' }}>⛔ {t('statusUnavailable')}</span>
                  ) : (
                    <span className="borrow-status-badge available" style={{ position: 'static' }}>● {t('statusAvailable')}</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {/* Borrow / Return Button inside Modal Header */}
                {borrowedBookIds.includes(selectedBook._id || selectedBook.id) ? (
                  <button 
                    className="btn-secondary" 
                    onClick={() => handleReturnBook(selectedBook)}
                    disabled={borrowingId === (selectedBook._id || selectedBook.id)}
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    {borrowingId === (selectedBook._id || selectedBook.id) ? t('returningBtn') : t('returnBtn')}
                  </button>
                ) : (
                  <button 
                    className={`btn-borrow-action ${!selectedBook.available ? 'btn-unavailable' : 'btn-borrow-active'}`}
                    onClick={() => handleBorrowBook(selectedBook)}
                    disabled={!selectedBook.available || borrowingId === (selectedBook._id || selectedBook.id)}
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    {borrowingId === (selectedBook._id || selectedBook.id)
                      ? t('borrowingBtn')
                      : !selectedBook.available
                      ? t('unavailableBtn')
                      : t('borrowBtn')}
                  </button>
                )}
                <button className="btn-icon-only" onClick={() => { setSelectedBook(null); setAiResult(null); setAiWord(''); setHighlightedText(''); }}>✕</button>
              </div>
            </div>
            <div className="modal-body">
              {/* Story 7: Suggested Words & Difficult Word Highlighting Bar */}
              {(() => {
                const suggestedWords = selectedBook ? getSuggestedDifficultWords(selectedBook.content, 10, selectedBook.language) : [];
                return (
                  <>
                    {suggestedWords.length > 0 && (
                      <div className="suggested-words-bar">
                        <div className="suggested-words-header">
                          <span className="suggested-words-title">
                            {t('suggestedWordsLabel')}
                          </span>
                          <button 
                            className={`btn-secondary btn-toggle-highlight ${highlightDifficultWords ? 'active' : ''}`}
                            onClick={() => setHighlightDifficultWords(prev => !prev)}
                            title="Toggle automatic difficulty highlighting in text"
                          >
                            {highlightDifficultWords ? '⚡ Highlighting: ON' : '⚡ Highlighting: OFF'}
                          </button>
                        </div>
                        <div className="suggested-words-chips">
                          {suggestedWords.map((item, sIdx) => (
                            <button
                              key={sIdx}
                              className="suggested-chip"
                              onClick={() => handleWordClarification(item.displayWord)}
                              title={`Click for instant explanation of "${item.displayWord}"`}
                            >
                              ✨ {item.displayWord}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="reader-container">
                      {/* Book Text Reader Panel */}
                      <div 
                        className="reader-text-area"
                        onMouseUp={handleTextSelection}
                        onKeyUp={handleTextSelection}
                      >
                        {renderInteractiveText(selectedBook.content, selectedBook.language)}
                      </div>

                      {/* Story 3 & 7: AI Assistant Widget with Suggested Words */}
                      <AiAssistantWidget 
                        highlightedText={highlightedText}
                        aiWord={aiWord}
                        setAiWord={setAiWord}
                        onExplainRequest={handleWordClarification}
                        aiLoading={aiLoading}
                        aiResult={aiResult}
                        suggestedWords={suggestedWords}
                        t={t}
                      />
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Story 10: Access Permissions Modal */}
      {permissionsBook && (
        <PermissionsModal
          book={permissionsBook}
          onClose={() => setPermissionsBook(null)}
          onPermissionsSaved={(updatedBook) => {
            setBooks(prev => prev.map(b => (b._id === updatedBook._id || b.id === updatedBook.id) ? updatedBook : b));
            fetchBooks(true);
          }}
          isOnline={isOnline}
          uiLang={uiLang}
        />
      )}

      {/* App Footer */}
      <footer className="app-footer">
        <p>© 2026 GyanGanga Library. Designed for low bandwidth connectivity and rural digital literacy.</p>
      </footer>
    </>
  );
}

export default App;
