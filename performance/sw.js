/**
 * performance/sw.js
 * Production-grade service worker responsible for caching panorama tiles and
 * images. Strategy:
 * - HTML/JS/CSS: network-only (prevent stale app shell)
 * - Tiles: cache-first with long max-age and graceful fallbacks to preview images
 * - Images: stale-while-revalidate in image cache
 * Also supports messages for PRELOAD_SCENE_TILES, GET_CACHE_STATS, CLEAR_CACHES.
 */
// Performance-focused service worker with enhanced tile and image caching
const VERSION = 'v7';
const TILE_CACHE = `tour-tiles-${VERSION}`;
const IMAGE_CACHE = `tour-images-${VERSION}`;

// Only pre-cache small image assets (logo). Do not pre-cache HTML/CSS/JS to avoid stale app code.
const IMAGE_CORE = [
  './images/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(IMAGE_CACHE)
      .then(cache => cache.addAll(IMAGE_CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => (key !== IMAGE_CACHE && key !== TILE_CACHE) ? caches.delete(key) : undefined)
    )).then(() => self.clients.claim())
  );
});

// Enhanced tile detection for all panorama tile paths and preview images
function isTilePath(pathname) {
  return /\/tiles\//.test(pathname) || 
          (/\.(jpg|jpeg|png|webp)$/i.test(pathname) && /\/tiles\//.test(pathname));
}

// Check if it's a preview image
function isPreviewImage(pathname) {
  return /\/preview\.(jpg|jpeg|png|webp)$/i.test(pathname);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Documents (HTML): network-only (no caching by SW)
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(fetch(req).catch(() => new Response('Offline', { status: 503, statusText: 'Service Unavailable' })));
    return;
  }

  // Enhanced Tiles & Preview Images: Aggressive cache-first with long-term storage
  if (isTilePath(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(TILE_CACHE);
      const cached = await cache.match(req);
      
      if (cached) {
        // For tiles, serve from cache immediately and optionally revalidate in background
        // Only revalidate preview images since individual tiles rarely change
        if (isPreviewImage(url.pathname)) {
          fetch(req, { cache: 'no-cache' }).then(resp => { 
            if (resp && resp.ok) cache.put(req, resp.clone()); 
          }).catch(() => {});
        }
        return cached;
      }
      
      try {
        // Fetch with longer cache headers for tiles
        const fetchOptions = { 
          cache: isPreviewImage(url.pathname) ? 'no-cache' : 'force-cache'
        };
        const resp = await fetch(req, fetchOptions);
        
        if (resp && resp.ok) {
          // Store in cache with modified headers for better caching
          const modifiedResponse = new Response(resp.body, {
            status: resp.status,
            statusText: resp.statusText,
            headers: {
              ...Object.fromEntries(resp.headers.entries()),
              'Cache-Control': 'public, max-age=31536000', // 1 year for tiles
              'SW-Cache-Date': new Date().toISOString()
            }
          });
          await cache.put(req, modifiedResponse.clone());
          return modifiedResponse;
        }
        return resp;
      } catch (e) {
        // Enhanced fallback strategy for tiles
        const pathParts = url.pathname.split('/');
        const sceneFolder = pathParts.slice(0, -3).join('/'); // Get scene folder path
        const previewUrl = `${sceneFolder}/preview.jpg`;
        
        // Try to serve preview image as fallback
        const previewFallback = await cache.match(previewUrl);
        if (previewFallback) return previewFallback;
        
        // Last resort: serve logo
        return cache.match('./images/logo.png') || new Response('Tile not found', { status: 404 });
      }
    })());
    return;
  }

  // Images (non-tiles): cache-first stale-while-revalidate in IMAGE_CACHE
  if (/\.(png|jpg|jpeg|gif|webp|svg|avif)$/i.test(url.pathname) || req.destination === 'image') {
    event.respondWith((async () => {
      const cache = await caches.open(IMAGE_CACHE);
      const cached = await cache.match(req);
      if (cached) {
        fetch(req).then(resp => { if (resp && resp.ok) cache.put(req, resp.clone()); }).catch(() => {});
        return cached;
      }
      try {
        const resp = await fetch(req, { cache: 'no-cache' });
        if (resp && resp.ok) await cache.put(req, resp.clone());
        return resp;
      } catch (e) {
        return cached || caches.match('./images/logo.png');
      }
    })());
    return;
  }

  // For all other requests (JS/CSS/fonts/etc.), do not cache: network-only
  event.respondWith(fetch(req));
});

self.addEventListener('message', async (event) => {
  const { data } = event;
  
  if (data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  
  // Preload tiles for a specific scene
  if (data && data.type === 'PRELOAD_SCENE_TILES') {
    const { sceneId, tileUrls } = data;
    try {
      const cache = await caches.open(TILE_CACHE);
      const preloadPromises = tileUrls.map(async (url) => {
        const cached = await cache.match(url);
        if (!cached) {
          try {
            const resp = await fetch(url, { cache: 'force-cache' });
            if (resp && resp.ok) {
              await cache.put(url, resp);
            }
          } catch (e) {
            console.log(`Failed to preload tile: ${url}`);
          }
        }
      });
      await Promise.allSettled(preloadPromises);
    } catch (e) {
      console.error('Error preloading scene tiles:', e);
    }
    return;
  }
  
  // Get cache statistics
  if (data && data.type === 'GET_CACHE_STATS') {
    try {
      const tileCache = await caches.open(TILE_CACHE);
      const imageCache = await caches.open(IMAGE_CACHE);
      const tileKeys = await tileCache.keys();
      const imageKeys = await imageCache.keys();
      
      event.ports[0].postMessage({
        tiles: tileKeys.length,
        images: imageKeys.length,
        version: VERSION
      });
    } catch (e) {
      event.ports[0].postMessage({ error: e.message });
    }
    return;
  }
  
  // Clear all caches
  if (data && data.type === 'CLEAR_CACHES') {
    try {
      await caches.delete(TILE_CACHE);
      await caches.delete(IMAGE_CACHE);
      event.ports[0]?.postMessage({ success: true });
    } catch (e) {
      event.ports[0]?.postMessage({ error: e.message });
    }
    return;
  }
});

// Utility function to estimate cache size (called externally)
async function getCacheSize() {
  try {
    const tileCache = await caches.open(TILE_CACHE);
    const imageCache = await caches.open(IMAGE_CACHE);
    
    let totalSize = 0;
    const allCaches = [tileCache, imageCache];
    
    for (const cache of allCaches) {
      const keys = await cache.keys();
      for (const key of keys) {
        const response = await cache.match(key);
        if (response) {
          const blob = await response.blob();
          totalSize += blob.size;
        }
      }
    }
    
    return totalSize;
  } catch (e) {
    return 0;
  }
}
