const STATIC_CACHE_NAME = 'rural-library-static-v1';
const DATA_CACHE_NAME = 'rural-library-data-v1';

// Cache expiration time: 2 minutes (120000 ms) for demo purposes, so it's easy to test
const CACHE_EXPIRY_MS = 120000; 

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.jsx',
  '/src/App.jsx',
  '/src/index.css',
  '/src/App.css'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS).catch(err => {
        console.warn('[Service Worker] Some pre-cache assets failed to load: ', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== STATIC_CACHE_NAME && cache !== DATA_CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Skip non-http/https requests
  if (!requestUrl.protocol.startsWith('http')) {
    return;
  }

  // Check if it's an API request
  if (requestUrl.pathname.startsWith('/api/')) {
    // Only cache GET requests
    if (event.request.method === 'GET') {
      event.respondWith(handleApiFetch(event.request));
    } else {
      // POST, PUT, DELETE requests go straight to network
      event.respondWith(fetch(event.request));
    }
  } else {
    // Static assets - Cache First strategy (only for GET requests)
    if (event.request.method === 'GET') {
      event.respondWith(handleStaticFetch(event.request));
    } else {
      event.respondWith(fetch(event.request));
    }
  }
});

// Cache First Strategy for Static Assets
async function handleStaticFetch(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    // Return offline fallback if it's a document/page
    if (request.headers.get('accept') && request.headers.get('accept').includes('text/html')) {
      const fallback = await caches.match('/index.html');
      if (fallback) return fallback;
    }
    throw error;
  }
}

// Helper to remove custom cache bypass parameter '_sync'
function getCleanRequest(request) {
  const url = new URL(request.url);
  if (url.searchParams.has('_sync')) {
    url.searchParams.delete('_sync');
    return new Request(url.toString(), {
      method: request.method,
      headers: request.headers,
      mode: request.mode,
      credentials: request.credentials,
      redirect: request.redirect
    });
  }
  return request;
}

// Network-First with Cache Expiry and Fallback Strategy for API
async function handleApiFetch(request) {
  const cache = await caches.open(DATA_CACHE_NAME);
  
  // Create clean request for cache lookup/storage (without _sync param)
  const cleanRequest = getCleanRequest(request);
  const cachedResponse = await cache.match(cleanRequest);
  
  const isOnline = navigator.onLine;
  const hasSyncParam = new URL(request.url).searchParams.has('_sync');

  // If a manual or automatic sync is requested (represented by _sync param) and we are online,
  // bypass cache and fetch directly from network to refresh the cache.
  if (hasSyncParam && isOnline) {
    try {
      console.log(`[Service Worker] Sync requested. Fetching fresh from network: ${request.url}`);
      const networkResponse = await fetch(request);
      if (networkResponse && networkResponse.status === 200) {
        const now = Date.now();
        await cacheResponseWithTimestamp(cache, cleanRequest, networkResponse.clone(), now);
        return cloneResponseWithStatus(networkResponse, 'network-fresh', now);
      }
    } catch (err) {
      console.warn(`[Service Worker] Sync fetch failed.`, err);
    }
  }

  if (cachedResponse) {
    const timestampHeader = cachedResponse.headers.get('x-cache-timestamp');
    const cachedTime = timestampHeader ? parseInt(timestampHeader, 10) : 0;
    const now = Date.now();
    const age = now - cachedTime;
    const isExpired = age > CACHE_EXPIRY_MS;

    console.log(`[Service Worker] API Cache Hit: ${cleanRequest.url}. Age: ${Math.round(age/1000)}s. Expired: ${isExpired}`);

    if (!isExpired && isOnline) {
      // Return fresh cache
      const freshCachedResponse = cloneResponseWithStatus(cachedResponse, 'hit-fresh', cachedTime);
      return freshCachedResponse;
    }

    if (isOnline) {
      // Online but expired - try to fetch fresh from network
      try {
        console.log(`[Service Worker] Cache expired. Fetching fresh data from network: ${request.url}`);
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.status === 200) {
          await cacheResponseWithTimestamp(cache, cleanRequest, networkResponse.clone(), now);
          return cloneResponseWithStatus(networkResponse, 'network-fresh', now);
        }
      } catch (err) {
        console.warn(`[Service Worker] Failed to fetch fresh data, falling back to expired cache.`, err);
      }
    }

    // Offline or Network fetch failed - fallback to cached response (even if expired/stale)
    const status = isExpired ? 'hit-stale' : 'hit-fresh-offline';
    console.log(`[Service Worker] Returning cached response with status: ${status}`);
    return cloneResponseWithStatus(cachedResponse, status, cachedTime);
  }

  // Not in cache, try network
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const now = Date.now();
      await cacheResponseWithTimestamp(cache, cleanRequest, networkResponse.clone(), now);
      return cloneResponseWithStatus(networkResponse, 'network-fresh', now);
    }
    return networkResponse;
  } catch (error) {
    console.error(`[Service Worker] Network error and no cache entry for ${request.url}`, error);
    // Return custom JSON error so the client knows it's offline and uncached
    return new Response(
      JSON.stringify({ 
        error: 'You are currently offline and this resource is not cached.', 
        offline: true 
      }), 
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: new Headers({ 
          'Content-Type': 'application/json',
          'x-cache-status': 'offline-error'
        })
      }
    );
  }
}

// Helper to store response with custom timestamp header
async function cacheResponseWithTimestamp(cache, request, response, timestamp) {
  const headers = new Headers(response.headers);
  headers.set('x-cache-timestamp', timestamp.toString());
  
  try {
    const bodyBlob = await response.blob();
    const modifiedResponse = new Response(bodyBlob, {
      status: response.status,
      statusText: response.statusText,
      headers: headers
    });
    await cache.put(request, modifiedResponse);
  } catch (err) {
    console.error('[Service Worker] Failed to store custom response with timestamp', err);
    await cache.put(request, response);
  }
}

// Helper to clone a response and append the x-cache-status header
function cloneResponseWithStatus(response, status, timestamp) {
  const headers = new Headers(response.headers);
  headers.set('x-cache-status', status);
  headers.set('x-cache-timestamp', timestamp.toString());
  // Expose headers to the client-side JavaScript
  headers.set('Access-Control-Expose-Headers', 'x-cache-status, x-cache-timestamp');

  // We read the body as a clone or create a new response
  try {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: headers
    });
  } catch (e) {
    // In case body is already used or locked
    return response;
  }
}
