---
title: Agent machine traps
type: memory
updated: "2026-12-19"
tags:
  - memory
  - agents
---

# Agent machine traps

- `tools/style_lint.py` reports hundreds of existing findings in older repos such as unity-debug-watch. Map `git diff -U0` hunks to finding line numbers and fix only the lines you added.
- On William's Mac, the `~/.rokit/bin/stylua` and `selene` shims can be broken aftman wrappers. Use the real binaries under `~/.aftman/tool-storage/`, and pass selene's config explicitly with `--config` because `SELENE_CONFIG` is not enough.
- On Windows Devin VMs, Git Bash `npm` can hang or resolve a broken shim. Use `cmd //c "npm.cmd <script>"`, or bypass npm with the underlying `node` commands.
- On William's Mac, `/usr/bin/python3` includes PyObjC `Quartz` even when the default `python3` does not. For stubborn native GUI clicks, bring the process frontmost through System Events and post `CGEventCreateMouseEvent` events; cua-driver foreground clicks can miss custom menus because it restores the prior app immediately.
- `pkill -f "godot --headless"` inside a shell command also matches that command line and kills the shell. Kill a hung run by its shell id or a narrower pattern.
- PowerShell syntax can be checked on a Linux cloud VM by extracting the portable PowerShell Linux tar.gz and calling `[System.Management.Automation.Language.Parser]::ParseFile(...)`; remember to `chmod +x pwsh` after extracting it.

- On William's Mac the Rex CLI is not on PATH. Run it from the app bundle at `/Applications/Rex.app/Contents/Helpers/Rex Server.rex/Contents/MacOS/rex`; `-S agent-1` reaches the Windows laptop (`rex-desktop-fg4kod2`). Check with `rex hosts check --json`.
- The Windows laptop `agent-1` already hosts the portfolio Vault at `C:\vault` (`WilliamVault` service, native PostgreSQL on 5432, node on port 3100). Keep new services in their own directory, port and database. Vault Platform lives at `C:\vault-platform` on `127.0.0.1:8788`, with its own Docker PostgreSQL that is not published on the host. `vault.nsawill.co.uk` reaches `agent-1` through the `Cloudflared` Windows service, a token-managed remote tunnel with no local `config.yml`; adding a second public hostname such as a Vault Platform dashboard needs Cloudflare Zero Trust dashboard or API access, pointed at `http://127.0.0.1:8788`.
- In PowerShell on the Windows laptop, `tar.exe` resolves to Git's GNU tar first, which treats `C:\` paths as remote hosts. Call `$env:SystemRoot\System32\tar.exe` for Windows paths.
- On Windows, a runner started as `node ... dist/runners/windows/src/main.js` records forward slashes in its CommandLine. Match both slash directions when stopping old runner processes, or duplicates fight over runner tokens.
- Windows PowerShell blocks `npm.ps1` under the default execution policy. Call `npm.cmd` directly, or use `powershell -ExecutionPolicy Bypass`.

- Docker Compose `env_file` on `agent-1` interpolates `$VAR` sequences in values, which truncates scrypt hashes or tokens containing `$`. Store colon-separated hashes or escape literal dollars as `$$`, and verify the container receives the expected variable length.
- On `agent-1`, a WMI-launched `start-platform.ps1` can linger after starting the runner and skip a later runner restart. After deploying runner changes, confirm `/api/machines` reports the new `runnerVersion`; if not, kill old `runners/windows/src/main.js` node processes and launch `start-runner.ps1` detached via `Win32_Process Create`.
- On `agent-1`, the elevated runner pair started by the `VaultPlatform-HeadlessStart` scheduled task is invisible to a non-elevated Rex shell (`CommandLine` is blank and `Stop-Process` returns Access denied), so duplicate pairs fight over `runner_tokens` and an old pair can claim CI with stale code. Stop that scheduled task, restore its original `C:\vault-platform-data\vault-headless\start-platform.ps1` if it was temporarily replaced to run an elevated script, then rerun the task so WMI starts one elevated runner; confirm one `updater/src/cli.js` + `main.js` pair, a rising `runnerUptimeSeconds`, and a `Ready` task.
- On `agent-1`, after changing `%USERPROFILE%\.wslconfig` or running `wsl --shutdown`, restart Docker Desktop cleanly (`docker desktop stop`, then launch `Docker Desktop.exe` through `Win32_Process Create`). Otherwise its published `127.0.0.1:8788` port can accept and immediately drop connections even though the control plane is healthy inside the container; verify with Windows `curl.exe`.
- On Windows, `wsl.exe -d <distro> -- sh -c 'script' arg1 arg2` drops positional args before `sh` sees them; use `wsl.exe -d <distro> --exec ...` so `$0`/`$1`/`"$@"` arrive intact. Services bound to `127.0.0.1` inside WSL are not reachable through Windows localhost forwarding unless a proxy binds `0.0.0.0` inside WSL (the Vault RuStudio pool does this per worker and connects via WSL localhost forwarding).
- Vault Platform Windows capacity comes from WSL memory: `.wslconfig` with `memory=9GB` and `swap=2GB` gives Docker about 8.9 GB, so two 3072 MB / 4 CPU RuStudio containers fit after the 2048 MB / 1.5 CPU reserve on the 14 GB laptop. `vault-cloud status` shows runner capabilities including `ci`; check `/api/machines` and the runner log for the computed usable budget.
- Clean up Rex terminals continuously: close each command block (`rex -S agent-1 block close -s SESSION BLOCK`) right after capturing its output, and kill throwaway sessions when work on a remote host is done (`rex -S agent-1 session kill <label>`). Keep only `main` unless William asked for a session to stay, and list sessions/blocks before finishing. Do not assume `main` itself is clean: older command blocks accumulate as separate placed windows there (`block ls -s main` showed 60+ windows at one point). Keep only the single main `shell` block `25dad1` and the detached `127.0.0.1:8788` port-forward tunnel for the dashboard/control plane, close every other placed `com.superlogical.terminal.shell` block, and verify `window ls -s main` shows just `main`. Stray blocks and throwaway sessions fill up the host's Rex state. Processes started from a throwaway Rex terminal (including Docker Desktop and runners) can die with that session; start long-lived Windows services through `Invoke-CimMethod Win32_Process Create` or the Startup launcher instead. Use `rex -S agent-1 forward new -s main -L 127.0.0.1:8788:127.0.0.1:8788` for the Mac-to-Windows control-plane tunnel.
- Vault Platform's DeepSeek Harness SDK profile ignores headless `--permission-mode` flags; set `DSH_PERMISSION_MODE=danger-full-access` in container and Mac native env or SDK sessions default to `workspace-write`/ask and bash tries a nested sandbox. Hardened containers also need `NARB_DISABLE_NATIVE_CACHE=1` so the N-API binding loads in place from `/opt/dsh` instead of the non-executable `/tmp` tmpfs.
- When refreshing key-locked desktop downloads in `~/Downloads`, check both the `*-Gate.command` script and the bundled `keygate-*` binaries or `<name>-Gate.exe` against `portfolio/vault/launcher/dist`; zips must be updated too, not only the extracted folders.

## Related

- [[Agent tooling]]
- [[Windows headless recovery]]
