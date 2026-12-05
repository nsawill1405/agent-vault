---
title: Veldrid
type: memory
updated: "2026-12-04"
tags:
  - memory
  - dotnet
  - rendering
---

# Veldrid

Lessons from using Veldrid for .NET rendering spikes.

- Veldrid 4.9 can create a headless Vulkan device on Linux and render offscreen, but its transitive `vk` assembly looks for `libdl`; on modern glibc register a resolver for the `vk` assembly that loads `libdl.so.2` before creating the device.
- Veldrid queues framebuffer clears until a render pass begins. A clear-only validation harness must force a pass, normally by drawing or by switching framebuffers, before readback contains the clear color.
- Veldrid's public maintenance status is uncertain. Use it only behind an engine-owned renderer abstraction and do not expose Veldrid types through gameplay, editor, scene, or scripting APIs.

## Related

- [[Memory Index]]
