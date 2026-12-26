---
title: Agent preview and media traps
type: memory
updated: "2026-12-26"
tags:
  - memory
  - agents
---

# Agent preview and media traps

- T3 Code's `html_preview` runs with WebGL disabled. Give WebGL pages a fallback, such as pre-rendered turntable frames, and test the live version in headless Chrome with `--use-angle=metal`. T3 browser tabs from `preview_open` do have WebGL.
- Fetching an x.com post returns only a JavaScript notice. `https://api.fxtwitter.com/<user>/status/<id>` returns JSON with the text and the original image URLs.
- The `subagent_explore` profile could not see images when asked to review renders. Use it for code review and do the visual comparison yourself, or pick a model with vision.

## Related

- [[Agent tooling]]
- [[Agent machine traps]]
- [[3D asset generation]]
