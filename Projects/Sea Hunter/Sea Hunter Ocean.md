---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Ocean

FFT wave field sampled by both server buoyancy and the client renderer, so creatures, boats and visuals all ride the same water. Rendering is chunked with LOD bands; the parallel worker experiments never won because the main thread still applies thousands of part updates. Wave calming near islands happens inside the shared sampler rather than the renderer.

## Links

- buoyancy rides [[Sea Hunter Boats]]- swimmers ride [[Sea Hunter Sea Creatures]]- wave calming keys off the island field of [[Sea Hunter Islands]]- storm state changes the water mood alongside [[Sea Hunter Weather]]