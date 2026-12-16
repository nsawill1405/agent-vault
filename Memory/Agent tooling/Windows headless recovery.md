---
title: Windows headless recovery
type: memory
updated: "2026-12-16"
tags:
  - memory
  - agents
  - windows
---

# Windows headless recovery

- A Windows 11 update can reboot `agent-1` to the sign-in screen: boot services (`WilliamVault`, `Cloudflared`) return while `--user` Rex, Docker Desktop, the Startup launcher and non-unattended Tailscale stay down. Make headless recovery real with `tailscale set --unattended`, `tailscale up --unattended` (reconnects with the saved node key), and S4U boot scheduled tasks as `headl` for Docker Desktop/control plane, Rex and the wake watcher; test by launching tasks directly and cold-starting Docker.
- Windows 11 Home has no RDP server, so don't plan remote recovery around port 3389. A loopback-only OpenSSH Server (`ListenAddress 127.0.0.1`, `PasswordAuthentication no`, `AllowUsers headl`) behind a random Cloudflare Tunnel hostname gives a key-only admin shell through `cloudflared access ssh`; keep the hostname and private key out of this public vault.
- PowerShell over SSH: `powershell -Command -` executes stdin line-by-line and silently drops multiline here-strings; upload a `.ps1` with `scp` and run `powershell -File`, or use `-EncodedCommand` for short scripts. `query` and `qwinsta` are absent on Home; inspect `LogonUI`/process sessions instead. Long-lived headless processes (Docker Desktop, Rex) started via WMI `Win32_Process Create` as `headl` survive SSH disconnect; `Start-Process` from an SSH session can die with it.

## Related

- [[Agent tooling]]
- [[Agent machine traps]]
