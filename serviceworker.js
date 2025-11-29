// Service Worker for Khaana Express PWA
const CACHE_NAME = 'khaana-express-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/admin-complete.html',
  '/delivery-portal.html',
  '/track-order.html',
  '/manifest.json'
];

// Install Service Worker
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .catch(err => console.log('Service Worker: Cache error', err))
  );
});

// Activate Service Worker
self.addEventListener('activate', event => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Fetch Event - Network First, then Cache
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Clone the response
        const responseClone = response.clone();
        
        // Save to cache
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });
        
        return response;
      })
      .catch(() => {
        // If network fails, try cache
        return caches.match(event.request);
      })
  );
});

// Push Notification Event
self.addEventListener('push', event => {
  console.log('Service Worker: Push notification received', event);
  
  let notificationData = {};
  
  if (event.data) {
    try {
      notificationData = event.data.json();
    } catch (e) {
      notificationData = {
        title: 'Khaana Express',
        body: event.data.text(),
        icon: '/icon-192.png',
        badge: '/badge-72.png'
      };
    }
  }
  
  const title = notificationData.title || 'Khaana Express';
  const options = {
    body: notificationData.body || 'New update!',
    icon: notificationData.icon || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="45" fill="%23ff6b6b"/%3E%3Ctext x="50" y="65" font-size="50" text-anchor="middle" fill="white"%3E🍔%3C/text%3E%3C/svg%3E',
    badge: notificationData.badge || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"%3E%3Ccircle cx="36" cy="36" r="32" fill="%23ff6b6b"/%3E%3C/svg%3E',
    vibrate: [200, 100, 200],
    tag: notificationData.tag || 'khaana-express-notification',
    data: notificationData.data || {},
    actions: notificationData.actions || []
  };
  
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Notification Click Event
self.addEventListener('notificationclick', event => {
  console.log('Service Worker: Notification clicked', event);
  
  event.notification.close();
  
  // Open the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(clientList => {
        // Check if app is already open
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        // If not open, open new window
        if (clients.openWindow) {
          const urlToOpen = event.notification.data.url || '/index.html';
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Background Sync
self.addEventListener('sync', event => {
  console.log('Service Worker: Background sync', event);
  
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncOrders());
  }
});

async function syncOrders() {
  try {
    // Get pending orders from IndexedDB or localStorage
    // Sync with server
    console.log('Service Worker: Syncing orders...');
    return Promise.resolve();
  } catch (error) {
    console.error('Service Worker: Sync error', error);
    return Promise.reject(error);
  }
}

// Message Event (for communication with main app)
self.addEventListener('message', event => {
  console.log('Service Worker: Message received', event.data);
  
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
  
  if (event.data.action === 'clearCache') {
    event.waitUntil(
      caches.delete(CACHE_NAME).then(() => {
        return self.clients.claim();
      })
    );
  }
});

console.log('Service Worker: Loaded successfully! 🚀');