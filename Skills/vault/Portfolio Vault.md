---
title: Portfolio Vault
type: skill
name: portfolio-vault
description: Use whenever William asks to check, fetch, upload, or manage anything on his portfolio vault (vault.nsawill.co.uk), including projects, builds, comments, videos, screenshots, PDFs, gallery folders, unlisted share links, or analytics, via its HTTPS JSON API or MCP endpoint.
tags:
  - skill
  - vault
  - api
  - mcp
  - gallery
---

# Portfolio Vault

Use this skill whenever William asks to check his portfolio vault (`https://vault.nsawill.co.uk`) for project details, builds, comments, videos, screenshots, PDFs, gallery folders, analytics, or unlisted share links, or to upload, update, or delete anything there.

## Vault Platform agents

Cloud and Vault Platform agents use the control-plane Portfolio Vault tools instead of raw credentials: `portfolio_vault_list_projects`, `portfolio_vault_get_project`, `portfolio_vault_list_builds`, `portfolio_vault_list_comments`, `portfolio_vault_get_comment`, `portfolio_vault_list_gallery_folders`, `portfolio_vault_list_gallery_items`, `portfolio_vault_get_analytics`, `portfolio_vault_propose_action` and `portfolio_vault_execute_approved`. Credentials live encrypted in the control plane and never enter a task. Writes (creating/updating projects, publishing builds, commenting, creating gallery folders, uploading gallery items) must be proposed with the exact payload, approved by William in the dashboard Connectors tab, then executed with the returned request id. Upload payloads over about 6 MB are rejected.

## Authentication

Never store or log credentials in files, commits, or notes. Use the session's stored `VAULT_EMAIL` and `VAULT_PASSWORD` secrets (bind them via shell env without printing them):

- **HTTP Basic**: `curl -sS -u "$VAULT_EMAIL:$VAULT_PASSWORD" https://vault.nsawill.co.uk/api/...`
- **Bearer token**: `POST https://vault.nsawill.co.uk/api/login` with `{"email": "$VAULT_EMAIL", "password": "$VAULT_PASSWORD"}` returns `{"token": "..."}`. Use `Authorization: Bearer <token>` on `/api/*`, `/mcp`, `/files/:id/download`, `/attachments/:id`, and `/api/gallery/items/:id/raw`.
- Prefer `curl` or a browser-like HTTP client. Python `urllib`'s default client can be rejected by Cloudflare with `error code: 1010` even when the credentials are correct.

## JSON API (`https://vault.nsawill.co.uk/api/*`)

- **Projects & builds**:
  - `GET /api/projects`, `GET /api/projects/:id`, `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id`
  - `GET /api/projects/:id/builds`, `POST /api/projects/:id/builds`, `DELETE /api/builds/:id`
  - `GET /files/:id/download` (supports Bearer auth)
- **Comments & attachments**:
  - `GET /api/comments`, `GET /api/projects/:id/comments`, `GET /api/comments/:id`
  - `POST /api/projects/:id/comments`, `POST /api/comments/:id/replies`, `PATCH /api/comments/:id`, `DELETE /api/comments/:id`
  - `GET /attachments/:id` (supports Range streaming & Bearer auth; add `?download=1` to force download)
- **Gallery (folders, files, permissions, unlisted links)**:
  - `GET /api/gallery/folders`, `POST /api/gallery/folders`, `PATCH /api/gallery/folders/:id`, `DELETE /api/gallery/folders/:id`
  - `POST /api/gallery/folders/:id/access` with `{"user_id": <id>, "level": "none" | "view" | "upload"}`
  - `POST /api/gallery/folders/:id/unlisted` with `{"enabled": true | false}` (returns public `unlisted_url` at `/share/folder/<token>`)
  - `GET /api/gallery/folders/:id/items`
  - `POST /api/gallery/folders/:id/items` with JSON `{"filename": "...", "content_base64": "..."}` or raw bytes + `X-Filename` header (`.mkv` auto-converts to `.mp4`)
  - `GET /api/gallery/items/:id/raw` (Range-capable video/image/PDF stream; add `?download=1` to force download)
  - `POST /api/gallery/items/:id/unlisted` with `{"enabled": true | false}` (returns public `unlisted_url` at `/share/file/<token>`)
  - `DELETE /api/gallery/items/:id`
- **Analytics, telemetry, exports, users & sessions**:
  - `GET /api/analytics`, `GET /api/projects/:id/telemetry`, `GET /api/users`
  - `GET /api/analytics/export?format=json|csv`, `GET /api/projects/:id/analytics/export?format=json|csv`, `GET /api/users/:id/analytics/export?format=json|csv`
  - `POST /api/projects/:id/access`, `POST /api/users/:id/revoke-sessions`

## MCP Endpoint (`POST https://vault.nsawill.co.uk/mcp`)

Authenticate with the same Basic or Bearer header and send standard JSON-RPC 2.0 `tools/list` or `tools/call` requests. Available tools cover projects (`list_projects`, `get_project`, `create_project`, `update_project`, `delete_project`), builds (`list_builds`, `publish_build`, `delete_build`), comments (`list_comments`, `get_comment`, `create_comment`, `reply_comment`, `set_comment_status`, `delete_comment`, `delete_reply`), analytics (`get_analytics`, `get_project_telemetry`, `export_analytics`), access/sessions (`list_users`, `set_project_access`, `create_invite`, `revoke_user_sessions`), and gallery (`list_gallery_folders`, `create_gallery_folder`, `delete_gallery_folder`, `set_gallery_folder_access`, `set_gallery_folder_unlisted`, `list_gallery_items`, `upload_gallery_item`, `set_gallery_item_unlisted`, `delete_gallery_item`).

## Rules

- Always inspect attached videos/screenshots/PDFs by downloading them to a temporary local path via `GET /attachments/:id` or `GET /api/gallery/items/:id/raw` with the authenticated header when William asks to review media in the vault.
- Never hard-code or commit `VAULT_EMAIL`, `VAULT_PASSWORD`, or Bearer tokens anywhere.
- See [[Vault Build Gating]] and [[Vault Build Analytics]] for build-time Key Gate and telemetry workflows.
