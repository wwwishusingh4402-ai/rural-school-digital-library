/**
 * Utility for managing offline cached books and storage usage.
 * Uses CacheStorage API (if available) backed by localStorage for metadata & fallback persistence.
 */

const CACHE_NAME = 'rural-library-offline-books-v1';
const STORAGE_KEY = 'gyanganga-offline-books';

/**
 * Format raw bytes into human-readable string (B, KB, MB)
 */
export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Calculate size in bytes of a book object
 */
export function calculateBookSize(book) {
  try {
    const jsonStr = JSON.stringify(book);
    return new Blob([jsonStr]).size;
  } catch (e) {
    return 50 * 1024; // Default estimate ~50KB
  }
}

/**
 * Get list of all manually cached books
 */
export function getCachedBooks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading offline books from storage:', e);
    return [];
  }
}

/**
 * Check if a specific book is cached offline
 */
export function isBookCached(bookId) {
  if (!bookId) return false;
  const cached = getCachedBooks();
  return cached.some(b => (b._id === bookId || b.id === bookId));
}

/**
 * Save array of cached books to storage and Cache API
 */
export async function saveCachedBooks(books) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    
    // Sync with CacheStorage API if available
    if ('caches' in window) {
      try {
        const cache = await caches.open(CACHE_NAME);
        // Put synthetic cache entry for index lookup
        const indexBlob = new Blob([JSON.stringify(books)], { type: 'application/json' });
        await cache.put('/api/offline-books-index', new Response(indexBlob));
      } catch (cacheErr) {
        console.warn('Cache API sync warning:', cacheErr);
      }
    }
  } catch (e) {
    console.error('Error saving offline books to storage:', e);
  }
}

/**
 * Download and cache a book for offline access
 */
export async function downloadBook(book) {
  if (!book) return getCachedBooks();
  const bookId = book._id || book.id;

  const currentCached = getCachedBooks();
  const exists = currentCached.some(b => (b._id === bookId || b.id === bookId));

  if (exists) {
    return currentCached;
  }

  const sizeBytes = calculateBookSize(book);
  const cachedEntry = {
    ...book,
    _id: bookId,
    id: bookId,
    sizeBytes,
    downloadedAt: new Date().toISOString()
  };

  const updatedList = [cachedEntry, ...currentCached];
  await saveCachedBooks(updatedList);

  // Store individual book response in Cache API if available
  if ('caches' in window) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const bookBlob = new Blob([JSON.stringify(cachedEntry)], { type: 'application/json' });
      await cache.put(`/api/books/${bookId}`, new Response(bookBlob));
    } catch (e) {
      console.warn('Failed to cache book response in Cache API:', e);
    }
  }

  return updatedList;
}

/**
 * Remove a single book from offline cache
 */
export async function deleteCachedBook(bookId) {
  if (!bookId) return getCachedBooks();

  const currentCached = getCachedBooks();
  const updatedList = currentCached.filter(b => (b._id !== bookId && b.id !== bookId));
  
  await saveCachedBooks(updatedList);

  if ('caches' in window) {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.delete(`/api/books/${bookId}`);
    } catch (e) {
      console.warn('Failed to delete book from Cache API:', e);
    }
  }

  return updatedList;
}

/**
 * Clear all cached books
 */
export async function clearAllCache() {
  localStorage.removeItem(STORAGE_KEY);
  
  if ('caches' in window) {
    try {
      await caches.delete(CACHE_NAME);
    } catch (e) {
      console.warn('Failed to delete cache storage:', e);
    }
  }

  return [];
}

/**
 * Calculate total storage used by cached books and system estimate
 */
export async function calculateStorageUsage() {
  const cachedBooks = getCachedBooks();
  const totalBytes = cachedBooks.reduce((sum, b) => sum + (b.sizeBytes || calculateBookSize(b)), 0);
  const formattedBytes = formatBytes(totalBytes);

  let systemEstimate = null;
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      systemEstimate = {
        usageBytes: estimate.usage || totalBytes,
        quotaBytes: estimate.quota || 0,
        formattedUsage: formatBytes(estimate.usage || totalBytes),
        formattedQuota: formatBytes(estimate.quota || 0),
        usagePercentage: estimate.quota ? ((estimate.usage / estimate.quota) * 100).toFixed(2) : '0'
      };
    } catch (e) {
      console.warn('Storage estimate failed:', e);
    }
  }

  return {
    totalBytes,
    formattedBytes,
    itemCount: cachedBooks.length,
    systemEstimate
  };
}

/**
 * Auto-cache popular books based on usage statistics without exceeding local storage quota.
 * Task (2): Select and cache top N popular books locally.
 * Task (3): Check available space before caching, evict least popular cached books if needed.
 */
export async function autoCachePopularBooks(topN = 3) {
  try {
    let popularBooks = [];
    try {
      const response = await fetch(`/api/books/popular?limit=${topN}`);
      if (response.ok) {
        popularBooks = await response.json();
      }
    } catch (e) {
      console.warn('Could not fetch popular books API for auto-caching:', e);
    }

    if (!popularBooks || popularBooks.length === 0) {
      return getCachedBooks();
    }

    const topBooks = popularBooks.slice(0, topN);

    // Determine storage quota cap (e.g., max 10MB cap or 80% of estimate quota)
    let maxStorageQuotaBytes = 10 * 1024 * 1024; 
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        if (estimate.quota) {
          maxStorageQuotaBytes = Math.min(estimate.quota * 0.8, 25 * 1024 * 1024);
        }
      } catch (e) {
        console.warn('Storage estimate failed during auto-cache:', e);
      }
    }

    let currentCached = getCachedBooks();

    for (const book of topBooks) {
      const bookId = book._id || book.id;
      const alreadyCached = currentCached.some(b => (b._id === bookId || b.id === bookId));
      if (alreadyCached) continue;

      const bookSize = calculateBookSize(book);
      let currentTotalBytes = currentCached.reduce((sum, b) => sum + (b.sizeBytes || calculateBookSize(b)), 0);

      // Task (3): Quota management & eviction of least popular cached books
      while (currentTotalBytes + bookSize > maxStorageQuotaBytes && currentCached.length > 0) {
        let leastPopularIdx = -1;
        let lowestScore = Infinity;

        currentCached.forEach((cb, idx) => {
          const score = (cb.popularityScore !== undefined)
            ? cb.popularityScore
            : ((cb.borrowedCount || 0) + (cb.readCount || 0));
          if (score < lowestScore) {
            lowestScore = score;
            leastPopularIdx = idx;
          }
        });

        const newBookScore = (book.popularityScore !== undefined)
          ? book.popularityScore
          : ((book.borrowedCount || 0) + (book.readCount || 0));

        if (leastPopularIdx !== -1 && lowestScore < newBookScore) {
          const evictedBook = currentCached[leastPopularIdx];
          console.log(`[AutoCache] Evicting least popular cached book "${evictedBook.title}" (Score: ${lowestScore}) to free space for popular book "${book.title}" (Score: ${newBookScore})`);
          currentCached = await deleteCachedBook(evictedBook._id || evictedBook.id);
          currentTotalBytes = currentCached.reduce((sum, b) => sum + (b.sizeBytes || calculateBookSize(b)), 0);
        } else {
          console.warn(`[AutoCache] Cannot cache popular book "${book.title}" - would exceed storage quota.`);
          break;
        }
      }

      currentTotalBytes = currentCached.reduce((sum, b) => sum + (b.sizeBytes || calculateBookSize(b)), 0);
      if (currentTotalBytes + bookSize <= maxStorageQuotaBytes) {
        const cachedEntry = {
          ...book,
          isAutoCached: true,
          autoCachedAt: new Date().toISOString()
        };
        currentCached = await downloadBook(cachedEntry);
        console.log(`[AutoCache] Automatically cached popular book: "${book.title}" (Score: ${(book.borrowedCount || 0) + (book.readCount || 0)})`);
      }
    }

    return currentCached;
  } catch (err) {
    console.error('Error in autoCachePopularBooks:', err);
    return getCachedBooks();
  }
}

