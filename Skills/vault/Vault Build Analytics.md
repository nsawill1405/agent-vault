---
title: Vault Build Analytics
type: skill
name: vault-build-analytics
description: Use whenever William asks for a build of any game, desktop app, Roblox plugin, or Unity plugin. Ask whether to include session analytics/telemetry, ask what to track and the sample rate if yes, and wire it into vault.nsawill.co.uk.
tags:
  - skill
  - vault
  - analytics
  - builds
---

# Vault Build Analytics

Whenever William asks for a build of any game, desktop app, Roblox plugin, or Unity plugin, ask before packaging whether he wants **session analytics/telemetry** included in the build.

If he says **no**, skip analytics completely (and if telemetry is already wired into the project, disable or omit it for that analytics-free build).

## When William says yes

1. **Ask William for the tracking plan before implementing**:
   - **What to track**:
     - For games: player positions over time, deaths (with position), items picked up, items used, entities encountered, session duration, usage count, plus any game-specific metrics.
     - For plugins / desktop apps: buttons pressed, press counts, average input values, feature usage, errors, session duration, usage count, plus any tool-specific metrics.
   - **Sample rate**: e.g. position sampling Hz (such as `1 Hz` or `0.5 Hz`) and any summary fields.
2. **Integrate the canonical telemetry client from `Templates/Lock Gate/telemetry/` in `agent-vault`**:
   - Roblox plugin / game: `Templates/Lock Gate/telemetry/VaultTelemetry.lua`
   - Unity game / Editor plugin: `Templates/Lock Gate/telemetry/VaultTelemetry.cs`
   - Godot game / app: `Templates/Lock Gate/telemetry/vault_telemetry.gd`
   - Custom app / other engine: buffer session events locally and `POST` JSON to `https://vault.nsawill.co.uk/api/projects/<projectId>/telemetry` at the end of the session using `Authorization: Bearer <token>` from the user's Vault login.
3. **Verify the per-project analytics view**:
   - Every project automatically gets a dashboard at `https://vault.nsawill.co.uk/admin/analytics/projects/<projectId>` (also readable via `GET /api/projects/<projectId>/telemetry` and MCP `get_project_telemetry`), showing sessions over time, per-user usage counts and duration, tracked event counts/averages/ranges, position + death map, and errors.
   - If the build needs project-specific visualizations beyond the standard view, extend the view in `nsawill1405/portfolio`.

## Security rules

- Never hard-code emails, passwords, or Bearer tokens in any build. Always reuse the user's Vault session token from `POST /api/login`.
