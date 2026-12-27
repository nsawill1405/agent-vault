---
title: Web page layout
type: memory
tags:
  - memory
  - web
  - css
---

# Web page layout

CSS and layout traps in self-contained HTML pages, such as prototypes and mock-ups.

- When embedding several self-contained HTML prototypes in one switcher shell, do not inject scripts before the first `</body>` match. Prototype scripts often contain preview HTML template strings ending in `</body></html>`; replace only the last closing body tag (or inject after the final `</html>`) and smoke-test the composed file. When testing such pages with Playwright, wait for `load` and fonts rather than `networkidle`, and activate hidden tabs or scroll horizontal reels into view before judging lazy images. A centered pill or toolbar with `max-width` and non-shrinking flex children can fit the viewport while its buttons paint off-screen; assert each child rect stays inside its container at the narrowest supported width.
- An absolutely positioned child of a `<button>` starts at the button's vertical middle when it has no offsets, because buttons centre their content. Give overlay wrappers `inset: 0`.
- Pages shown with T3 Code's `html_render` get its theme variables, such as `--accent`, `--border` and `--card`. A fallback like `var(--accent, tan)` never applies there, so give your own variables other names.

## Related

- [[Memory Index]]
- [[Web]]
- [[Painted model viewer]]
