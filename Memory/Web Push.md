---
title: Web Push
type: memory
updated: "2026-12-15"
tags:
  - memory
  - web
---

# Web Push

Lessons from browser push notification work.

- For Web Push, Safari/WebKit requires `Notification.requestPermission()` synchronously inside the click gesture: prefetch the service worker registration and VAPID key after login, dispatch notification actions before any unrelated awaits, and time out `pushManager.subscribe()`. A `/push/test` endpoint should return real delivery counts/errors instead of claiming success when the push service rejects a send.
- Electron-based browsers such as Strawberry cannot run background Web Push: service workers never become ready and Electron has no browser push service. Detect Electron or the service-worker timeout, offer page `Notification` alerts while the tab is open, and point users to Chrome, Edge, Safari or an installed Home Screen web app for closed-tab alerts.

## Related

- [[Web]]
- [[Memory Index]]
