---
title: OpenCode server task sessions
type: memory
tags:
  - memory
  - opencode
  - vault-platform
---

# OpenCode server task sessions

Tested rules for running OpenCode as a steerable task session instead of one-shot `opencode run`.

- `opencode serve --hostname 127.0.0.1 --port <port>` with `OPENCODE_SERVER_PASSWORD` set exposes the v2 HTTP API under `/api/*`; authenticate with HTTP Basic `opencode:<password>`.
- Create or resume a session with `POST /api/session` and body `{id?, title, model:{providerID:"vault", id:"<model>"}, location:{directory}}`; passing an existing `id` returns that session unchanged, and its messages persist in the agent home volume.
- Send input with `POST /api/session/:id/prompt` and `{text, delivery:"steer"}` to steer before the next model call (or `delivery:"queue"`); subscribe to `GET /api/event` (SSE) before prompting and finish only on the root session's `session.execution.succeeded` / `failed` events.
- `session.text.delta`, `session.reasoning.delta`, `session.tool.input.started`, `session.tool.called`, `session.tool.success|failed`, `session.skill.activated` map cleanly to task events; auto-reply `{decision:"once"}` to `permission.asked`.
- Questions arrive as `form.created` (`data.form.fields[].key`, options with `value`); answer with `POST /api/session/:id/form/:formId/reply` and body `{answer:{<key>:<value>}}`. Reply to child sessions using the form's own `sessionID`.
- Keep the server port on runner loopback with a per-task random password, and update the task container image's OpenCode version and entrypoint together; old one-shot images do not run a server and need a fallback or rebuild.
