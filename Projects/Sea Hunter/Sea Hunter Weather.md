---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Weather

Weather zones pick conditions replicated through attributes on `Workspace.LocalWeatherEffects` - Calm, Windy, Rainy, Stormy plus the blood moon override. Client clouds tint toward the weather and extra storm clouds fade in low and heavy: 15 percent cover in wind, 60 in rain, full in storms. The fade converges with a snap because a pure lerp never arrives, and the dirty check compares against what was written to parts, not last frame's value.

## Links

- the big weather events come from [[Sea Hunter Disasters]]- stormy weather matches rougher water in [[Sea Hunter Ocean]]