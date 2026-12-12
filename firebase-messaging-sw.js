/* global importScripts, firebase */
// Service worker for background push notifications.
// MUST live at the site root (/firebase-messaging-sw.js) — the browser
// only allows a service worker to control pages at or below its own path.

importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js",
);

// same web config as the page — safe to expose, these are public identifiers
firebase.initializeApp({
  apiKey: "AIzaSyBbO1T2TNbZKfXf_qn4EpK2rAeHV9ibr4U",
  authDomain: "social-media-c46-38a1d.firebaseapp.com",
  projectId: "social-media-c46-38a1d",
  storageBucket: "social-media-c46-38a1d.firebasestorage.app",
  messagingSenderId: "952644128820",
  appId: "1:952644128820:web:5ff7230be89262858c3a61",
  measurementId: "G-S4M685690F"
});
const messaging = firebase.messaging();

// fires when a push arrives while the tab is closed or in the background
messaging.onBackgroundMessage((payload) => {
  console.log("[SW] background message:", payload);

  self.registration.showNotification(
    payload.notification?.title ?? "Social App",
    {
      body: payload.notification?.body ?? "",
      data: payload.data,
      requireInteraction: true,
    },
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("/"));
});
