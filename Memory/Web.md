---
title: Web
type: memory
updated: "2026-12-11"
tags:
  - memory
  - web
---

# Web

Lessons from William's small web services.

- Do not require an exact `Origin` header alone for same-origin form posts. A page served with `Referrer-Policy: no-referrer` can submit `Origin: null`; accept the post only when `Sec-Fetch-Site: same-origin` is present, and never accept `Origin: null` by itself.
- Normalize submitted `\r\n` line endings to `\n` before enforcing textarea character limits. Browser `maxlength` counts a line break as one character while form submission sends two bytes.
- Canonicalize configured public URLs with `new URL(value).origin` before appending paths. A trailing slash in the setting otherwise creates broken double-slash links.
- For a small Windows home server, Tailscale Funnel avoids router port forwarding and provides public HTTPS at `<machine>.<tailnet>.ts.net`; `tailscale funnel --bg --yes --https=443 <port>` persists across reboots. On macOS Funnel requires an open-source Tailscale variant, and Windows needs unattended mode plus manually disabled key expiry for reliable service.

## Related

- [[Memory Index]]
