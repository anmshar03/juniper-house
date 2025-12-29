// Bootloader Service Worker: preserves root scope, delegates to performance/sw.js
// Ensures existing clients get updated without changing registration path.
self.addEventListener('install', (event) => {
  // Activate immediately to control pages faster
  // Skip waiting so the new bootloader takes over
  // Use both patterns for broad compatibility
  self.skipWaiting && self.skipWaiting();
  event.waitUntil(Promise.resolve());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Allow clients to trigger immediate activation of this worker by sending a message
// Example from client: reg.waiting.postMessage({ type: 'SKIP_WAITING' })
self.addEventListener('message', (event) => {
  try {
    if (event.data && event.data.type === 'SKIP_WAITING') {
      self.skipWaiting && self.skipWaiting();
    }
  } catch (e) {
    // ignore malformed messages
  }
});

// Delegate all logic to the real SW file
try {
  importScripts('./performance/sw.js');
} catch (err) {
  // If import fails, provide a minimal fetch passthrough so app still works online
  self.addEventListener('fetch', () => {});
}
