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
   - Keep `Templates/Lock Gate/desktop-launcher/Gate.command` in sync with `vault/src/key_gate_bundle.js` in `portfolio`: when Key Gate exits, the macOS `.command` wrapper closes its Terminal window (and quits Terminal if no windows remain) via a detached `nohup` closer, and the Windows launcher closes its own dedicated console window instead of leaving `[Process completed]` open.
2. **Roblox Studio plugins**:
   - Leave **Lock with Key Gate** unchecked on upload.
   - If the plugin does not already have a Vault gate, copy the single canonical template from `Templates/Lock Gate/roblox-plugin/VaultKeyGate.lua` in `agent-vault` and wrap the plugin entry point with `VaultKeyGate.ensureUnlocked(...)`.
3. **Unity Editor plugins / packages**:
   - Leave **Lock with Key Gate** unchecked on upload.
   - If the plugin does not already have a Vault gate, copy the single canonical template from `Templates/Lock Gate/unity-plugin/VaultKeyGateWindow.cs` in `agent-vault` into an `Editor/` folder and gate the tool entry point with `VaultKeyGate.EnsureUnlocked(...)`.

## Security rules

- Never hard-code emails, passwords, Bearer tokens, or AES keys into any repo, plugin, or build.
- Keep one consistent template per platform inside `Templates/Lock Gate/` so every gated plugin uses the same auth flow and UI.
