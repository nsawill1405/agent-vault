---
title: Vault Build Gating
type: skill
name: vault-build-gating
description: Use whenever William asks for a build of any game, desktop app, Roblox plugin, or Unity plugin. Ask whether to gate it for vault.nsawill.co.uk and integrate the matching lock-gate template when needed.
tags:
  - skill
  - vault
  - builds
---

# Vault Build Gating

Whenever William asks for a build of any game, desktop app, Roblox plugin, or Unity plugin, ask before packaging whether he wants the build gated for `vault.nsawill.co.uk`.

If he says **no**, skip gating completely: package/upload normally with **Lock with Key Gate** unchecked, do not add a plugin gate template, and if a Roblox or Unity plugin already has `VaultKeyGate` wired into its entry point, bypass or remove it for that ungated build.

## When William wants the build gated

1. **Windows / macOS games and desktop apps** (Godot, Unity builds, custom engines, CLI/GUI apps):
   - Export normally into a `.zip`.
   - When uploading to `vault.nsawill.co.uk`, check **Lock with Key Gate** (or pass `lock_with_gate: true` to `POST /api/projects/:id/builds`).
   - The vault encrypts the build into `data.vpak` and wraps the Per-Game Key Gate launcher automatically.
   - The full desktop Key Gate template is `Templates/Lock Gate/desktop-launcher/Gate.command` plus the latest compiled launcher binaries in `portfolio/vault/launcher/dist/` (`keygate-darwin-arm64`, `keygate-darwin-amd64`, `keygate-windows-amd64.exe`). The `.command` wrapper closes its Terminal window (and quits Terminal if no windows remain) via a detached `nohup` closer when Key Gate exits; the compiled launchers handle the Windows console window and masked password input.
   - Key Gate launchers self-update on startup: they fetch `/api/keygate/manifest`, compare SHA-256 hashes and download changed binaries from `/api/keygate/bin/<platform>`, replacing themselves atomically (Windows takes effect next launch; macOS also updates the sibling arch binary). The manifest is hash-addressed from `launcher/dist`.
   - Keep the `.command` script byte-for-byte in sync with `macCommandScript()` in `portfolio/vault/src/key_gate_bundle.js`. When either the script or the launcher binaries change, refresh every existing key-locked download (folders and zips) in `~/Downloads`: macOS bundles take the canonical script plus the two new Darwin binaries (app bundles take the arm64 binary as `Contents/MacOS/KeyGate`), Windows bundles take the new `keygate-windows-amd64.exe` as `<name>-Gate.exe`. Downloads made before the self-updater was added cannot update themselves and need this refresh. Also check that the Windows Vault production checkout at `C:\vault\portfolio\vault` is on a commit containing the new binaries and manifest route, because the server serves downloads and the manifest from its own checkout.
2. **Roblox Studio plugins**:
   - Leave **Lock with Key Gate** unchecked on upload.
   - If the plugin does not already have a Vault gate, copy the single canonical template from `Templates/Lock Gate/roblox-plugin/VaultKeyGate.lua` in `agent-vault` and wrap the plugin entry point with `VaultKeyGate.ensureUnlocked(...)`.
3. **Unity Editor plugins / packages**:
   - Leave **Lock with Key Gate** unchecked on upload.
   - If the plugin does not already have a Vault gate, copy the single canonical template from `Templates/Lock Gate/unity-plugin/VaultKeyGateWindow.cs` in `agent-vault` into an `Editor/` folder and gate the tool entry point with `VaultKeyGate.EnsureUnlocked(...)`.

## Security rules

- Never hard-code emails, passwords, Bearer tokens, or AES keys into any repo, plugin, or build.
- Keep one consistent template per platform inside `Templates/Lock Gate/` so every gated plugin uses the same auth flow and UI.
