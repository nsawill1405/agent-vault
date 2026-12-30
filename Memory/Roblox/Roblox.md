---
title: Roblox
type: index
tags:
  - memory
  - roblox
  - index
---

# Roblox

Cross-project Roblox lessons. Open only the note that matches the task. Repo-specific facts live in each repo's `AGENTS.md`.

Always look for the Studio copy of project notes, `ServerStorage/AGENTS.md`, before non-trivial Roblox work. Follow [[Roblox AGENTS Module]] for reading and editing it.

## Areas

- [[Roblox replication and networking]], replication ownership.
- [[Roblox physics and vehicles]], physics assemblies.
- [[Roblox driving controller tuning]], car input feel, collision handoff and ground sampling.
- [[Roblox vehicle camera and air visuals]], camera anchoring, airborne wheel handoff and spawn geometry traps.
- [[Roblox airborne ramps and stunt props]], ramp landing crashes, flight attitude and keeping rigid car parts off stunt props.
- [[Roblox characters and camera]], rig measurements.
- [[Roblox movement clips]], ready-made walk, run, crouch and jump clips, cutting and uploading them.
- [[Roblox procedural animation]], code-driven R15 poses, IK, foot planting and crouching.
- [[Roblox avatar wearables]], armour fit, two-handed gun holds, the real R15 block rig without Studio, and William's armour style.
- [[Roblox meshes and rendering]], editablemesh.
- [[Roblox lighting]], tone mapping, dark skies and light for painted textures.
- [[Roblox terrain props and overlays]], studded terrain overlays, biome props and water studs.
- [[Roblox UI and audio]], interface layout.
- [[Roblox gameplay and AI]], combat scoring.
- [[Roblox scripting and performance]], Luau tooling.
- [[Roblox market research]], live chart and player data endpoints, and checking whether a hook already exists.
- [[Roblox Studio MCP]], what the MCP command thread cannot do, and saving places.
- [[Roblox Studio multi-client tests]], live server probes, Input Action hold tests and `StudioTestService` sessions.
- [[Roblox Script Sync]], Roblox Studio's built-in sync timing, file reverts, duplicate folders, and source length verification.
- [[RuStudio Script Sync]], what William means by Script Sync: RuStudio File Sync MCP tools on the current runner.
- [[RuStudio MCP window]], the local desktop window's HTTP MCP endpoint, Play disconnect, and `send_input` key traps.

## Rules kept at this hub

- On cloud Windows VMs, Studio OAuth can fail after a successful browser authorization with `Authorization code may not be used from this device`. Roblox binds the code to the same outward IP or device fingerprint. Treat it as infrastructure, not bad credentials.
- Fragua client behavior startup is too timing-sensitive for seat occupancy. Start player-driven client physics from a polling loader script instead.
- Do not stamp bookkeeping data, such as an id attribute, onto instances in the user's place. Match same-named siblings to their saved copies on GitHub instead (stated).

## Related

- [[Memory Index]]
