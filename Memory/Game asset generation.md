---
title: Game asset generation
type: memory
tags:
  - memory
  - game-art
  - generation
  - sprites
---

# Game asset generation

Rules for generated 2D game art, adapted from [Agent Sprite Forge](https://github.com/0x0funky/agent-sprite-forge). Verify engine-specific output in the target project.

- Approve one master still per character before animation. Every action prompt starts from that still so identity, facing, palette and proportions stay fixed.
- Use image-to-video for character motion, one clip per action. Use sheets for props, icons and FX, not as the default for characters.
- Keep collision, damage, timing and state changes in game logic. Art clips carry pose and motion only.
- Use one fixed transform per animated clip. Never crop or resize frames to their own alpha bounds, because that pumps scale and pins airborne feet to the root.
- Keep one body height and one source-to-display scale across every action of a character. Never upscale a finished sprite.
- An image model cannot place real pixels reliably. Ask for the character or flat art, then enforce grid, palette, alpha and outline with deterministic processing; use nearest scaling only for a verified pixel grid.
- Meshy API v2 creates every task with `POST /openapi/v2/<endpoint>` and reads it through `GET /openapi/v2/tasks/:id` (not endpoint-specific read paths). Outputs appear in `output` with signed URLs that expire at `expires_at`; creation spends credits and returns `PENDING` immediately.
- Attach reference images through the generation tool's real reference input. A file path mentioned in prose is not a reference.
- Numeric QC finds symptoms such as spill, drift, duplicate frames or loop seams; it cannot approve anatomy, identity, motion or appeal. Inspect contact sheets and final frames at game size over light and dark backgrounds.
- Vault's default task model `deepseek-v4.1-flash` declares `input: ['text']`; `image_fetch` returns valid MCP image blocks, but OpenCode rejects them in default tasks ("this model does not support image input"). Use a vision-capable model to inspect reference images; text-only tasks can still use image metadata and pass direct URLs to Meshy.
- When William asks for a model, ask Meshy (AI generation, spends credits) vs self-made Baku/Three.js (no Meshy). If he says make it yourself or not to use Meshy, use Baku (`https://github.com/anomalyco/baku`) for headless-Blender mesh/GLB work or Three.js for browser/procedural geometry; never call Meshy tools.
- Report the actual generation route and returned model, plus prompt, cost estimate when known, and output hash or path. Never claim a generation that did not happen.
- Review loops by seam and ground contact, and one-shots by impact, recovery and rest pose. Do not ping-pong walks or play attacks backwards to recover.
- Validate engine exports inside the target engine before calling them ready. File-format verification proves the export parses, not that the game draws it correctly.
- For procedural tiling materials, validate the flat exported maps in the target lighting before applying them; smart materials can bake flat on planes while plain materials tile correctly.

## Related

- [[Memory Index]]
- [[FormFrame]]
