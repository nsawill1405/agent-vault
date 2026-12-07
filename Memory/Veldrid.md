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
- Veldrid Metal crashes with a null reference inside `MTLCommandList` when a pipeline layout has more resource sets than are bound at draw time, even when the shader never samples the extra set. Bind every set in the layout.
- Veldrid Metal framebuffers are fragile when switched mid-command-list, especially with deferred clears. Split separate render passes into separate submits.
- Veldrid binds Metal textures cumulatively in set order, while spirv-cross numbers Metal texture slots by first appearance in the SPIR-V module. Define helper functions after `main` (with prototypes above) so first-appearance order matches set order; dump the generated MSL with `SpirvCompilation.CompileVertexFragment` when debugging.
- Create color textures with `TextureUsage.Sampled` up front when a post-processing or readback chain may sample them later. Usage flags cannot change after creation.

## Related

- [[Memory Index]]
