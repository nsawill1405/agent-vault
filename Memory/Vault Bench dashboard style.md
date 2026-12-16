---
title: Vault Bench dashboard style
type: memory
updated: "2026-12-16"
tags:
  - memory
  - design
  - vault-platform
  - portfolio-vault
---

# Vault Bench dashboard style

The workbench style William chose for the Vault Platform dashboard from the five design directions. It is also the reference for the Portfolio Vault adaptation. Related web traps live in [[Web]].

## Core principles

- **Workbench, not dashboard.** Stable regions: title bar, activity rail, side tree, tabbed editor canvas, right inspector, bottom output console, status bar. Regions keep their place; views swap inside the editor.
- **Density with hierarchy.** 12 to 13 px UI, 1 px hairline borders, tight rows, monospace for ids, versions, timestamps and logs. Panels sit on surfaces instead of floating as cards.
- **Wordmark only.** No brand icon next to the title bar name; one small text wordmark is enough.
- **Tabs are working state, capped at five.** Opening a sixth tab replaces the least recently used non-active tab. The active and newly opened tabs are never evicted. Forms open as draft tabs. Closing the active tab selects its neighbour.
- **Flat list plus grouped tree.** Explorer starts with an All tasks list sorted by attention (running, waiting approval, waiting, queued, failed, completed, cancelled) with a status word on each row. Per-project Tasks, Releases and Artifacts groups follow below it.
- **Attention is a single inbox.** Pending personal Roblox requests, connector action requests and Portfolio Vault action requests merge into one approvals queue. Notification unread counts and open issues share the same surface.
- **Inspector and console give context.** The right inspector carries selected-entity facts and actions. The bottom console streams live task events, release logs or recent audit events and can be collapsed.
- **Keyboard first.** Command or Ctrl+P opens quick open over views, actions, tasks, releases, artifacts, machines and projects. `/` opens it from a neutral context; Esc closes overlays; `n` starts a task and `p` starts a release.
- **Real state only.** No invented progress percentages, fake pipeline steps or placeholder charts. Derive durations from timestamps and show honest empty or degraded states.
- **Inline feedback.** Toasts and inline form messages confirm actions. Destructive or irreversible actions use an in-page confirm dialog, never `window.confirm`. Role restrictions hide or disable controls before the server rejects them.
- **Tokenised light and dark themes.** Surfaces, text, lines, tracks and tinted banners are CSS custom properties with a `html[data-theme="dark"]` override and `localStorage` persistence. One primary accent carries action; semantic colours carry state with a word label as well as a dot.
- **Form state survives polling.** Polling preserves focus, caret and scroll. Renders are deferred while typing or while a confirm dialog is open; drafts live in JS state.
- **CSP-safe production build.** Scripts and styles are external self-hosted assets, with no inline scripts, inline handlers or `style="..."` attributes. Fonts and the Tabler icon subset are vendored locally. Dynamic bar widths use progress elements or CSSOM properties.
- **Mobile has parity.** The rail becomes a horizontal strip, side panel and inspector become overlays, tabs scroll horizontally, and the mobile menu carries workspace, theme and console controls. No horizontal page scrolling at 390 px.

## Vault Platform palette

Light: slate `#F3F5F9` background, white panels, `#131A26` ink, `#1F4FD8` cobalt primary, hairline `#DDE2EA`. Dark: `#0B1118` background, `#111923` panels, `#E8EEF7` ink, `#2F5FE0` primary buttons with `#6A98FF` accents, hairline `#212E3E`.

Type: Inter for UI, JetBrains Mono for data. Status pills and tags stay tonal and readable in both themes. Tabler icons only.

Production source: `apps/web/public/` in Vault Platform (`core.js`, `bench-shell.js`, `bench-log.js`, `bench-quickopen.js`, domain `bench-*.js`, `app.css`, `bench-extra.css`). Prototype reference: `design-lab/vault-dashboard-redesigns.html`.

## Portfolio Vault adaptation

- Keep Portfolio Vault's own identity: near-black `#0b0c0c`, `#141515` and `#212222` surfaces, `#303131` borders, `#f2f1ee` text, copper `#ffa876`, ice `#c8dbea`, danger `#ff7b93`, DM Sans and IBM Plex Mono, the NS mark and 6 to 7 px radii. Do not import the Vault Platform cobalt palette or its developer-control-plane language.
- Borrow the Bench structure and interaction rules: persistent left rail with scope switcher, top context bar with quick find, capped working tabs or detail views, inspector drawer, dense rows, recent-first Now view, optimistic actions with undo, confirm for destructive actions, and a light mode derived from warm paper and ink while dark stays the default.
- Portfolio Vault objects stay releases, friends and access, feedback threads, play sessions, downloads, telemetry, gallery folders and derived activity. No runners, queues, Devin VMs, containers or deployment targets.

## Related

- [[Memory Index]]
- [[Web]]
