---
title: Web
type: memory
updated: "2026-12-16"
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
- Tailscale Funnel certificates cover only `*.ts.net`, so a custom public hostname needs another TLS front end. For a Windows home server with a domain already on Cloudflare, use a remotely managed tunnel token with `cloudflared.exe service install <token>`; only one cloudflared Windows service can exist on a machine.
- Match a Cloudflare Tunnel service URL to the local origin protocol. A healthy tunnel pointing at `https://127.0.0.1:<port>` for a plain HTTP Node service returns Cloudflare 502; use `http://127.0.0.1:<port>`, and prefer `127.0.0.1` over `localhost` because Windows may resolve localhost to IPv6 while the service listens on IPv4.
- For a persistent Node service on Windows, use WinSW rather than a boot scheduled task. Scheduled tasks can report result 0 while the real process never writes a log, and WinSW provides service recovery plus `WilliamVault*.log` output.
- When rerunning a WinSW service installer, repair log ACLs with `takeown`/`icacls /reset` before stop/uninstall, and invoke WinSW through captured `Start-Process` output because PowerShell 5 can turn native stderr into a terminating error even when the command succeeds.
- Do not combine `icacls /inheritance:r` with `/grant` in one recursive command on Windows. Child files end up with empty ACLs; run `/reset /T`, `/inheritance:r`, then `/grant ... /T` as separate commands.
- PowerShell 5 turns git's normal stderr progress such as `From https://github.com/...` into error records when stderr is merged. Use `git fetch/pull/clone --quiet` in unattended Windows scripts, or capture stdout and stderr through process files instead of `2>&1`.
- When replacing a WinSW executable, wait for the service record to disappear and the wrapper process to exit before copying. `uninstall` can return while the exe is still memory-mapped, and orphaned child scripts can keep running after the service is gone.
- When password verification is asynchronous, reserve the login attempt before starting scrypt and re-read the current password hash immediately before inserting the session. Otherwise concurrent attempts can bypass rate limits, and a password reset overlapping verification can let the old password create a session after sessions were revoked.
- A static GitHub Pages site cannot use server-side analytics. Inject the browser `posthog-js` loader into the generated static pages, gate it to the production hostname, and treat `phc_` project keys as public while never committing secret `phx_` personal API keys.
- An unattended updater for a private GitHub repo can use a read-only fine-grained token in an ACL-restricted file and pass it to git through `GIT_CONFIG_COUNT`, `GIT_CONFIG_KEY_0`, and `GIT_CONFIG_VALUE_0`. Do not embed the token in the remote URL or command line.
- A safe repository updater should refuse a dirty checkout, allow only fast-forward pulls, rerun tests before restarting the service, and reset back to the previous commit when those tests fail.
- Cloudflare-proxied hostnames cap each upload request by plan: 100 MB on Free and Pro, 200 MB on Business, and higher only on Enterprise. Large uploads through a tunnel need smaller separate requests, such as 32 MiB chunks assembled by the origin, or an unproxied upload path.
- Cookie-authenticated `fetch` upload clients must detect redirects to a login HTML page before calling `response.json()`; browsers follow the redirect, so the raw failure is `Unexpected token`. When refreshing a CSRF token from a session endpoint, compare the returned user id with the user id rendered in the page so an account switch in another tab cannot post as the wrong account.
- Do not commit deployable changes directly in a service's live checkout when an updater deploys by comparing `HEAD` with `origin/main`; after the push both already match, so the updater never treats it as a new update or restarts the service. Develop in a separate checkout, or restart the service manually after this kind of local fix.
- Before attempting SQLite recovery, copy the database plus its `-wal` and `-shm` files while the service is still running. Deleted rows often survive only in WAL frames, checkpointing can erase them, and frame order matters because SQLite can reuse rowids.
- When embedding several self-contained HTML prototypes in one switcher shell, do not inject scripts before the first `</body>` match. Prototype scripts often contain preview HTML template strings ending in `</body></html>`; replace only the last closing body tag (or inject after the final `</html>`) and smoke-test the composed file. When testing such pages with Playwright, wait for `load` and fonts rather than `networkidle`, and activate hidden tabs or scroll horizontal reels into view before judging lazy images. A centered pill or toolbar with `max-width` and non-shrinking flex children can fit the viewport while its buttons paint off-screen; assert each child rect stays inside its container at the narrowest supported width.

## Related

- [[Memory Index]]
