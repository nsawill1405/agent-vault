---
name: roblox-thumbnails
description: "Use for Roblox thumbnails, icons, store art and ad creatives: study top games in the niche, write briefs, generate and review images."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# Roblox thumbnails

Make thumbnails (and icons) for a Roblox game, based on what the most-played games in its niche put on theirs.

The helper scripts are in `scripts/` next to this note's companion folder (the skill folder that holds the exported `SKILL.md`). They need only Python 3. Pillow (`python3 -m pip install pillow`) adds contact sheets and the 1920x1080 exports. Paths in the guides are relative to the skill folder.

## Workflow

1. **Learn the game and study the niche.** Write down the core action, hook, look and 3-6 clean in-game captures. Use `python3 scripts/find_references.py` to pull the niche's top and bottom games and compare their sheets. Show the user the counts at step 2. Full method: `references/guide/01-learn-and-study.md`.
2. **Ask how to make the images** (Gemini API key with Nano Banana Pro, another image tool, or briefs only), then write 6-10 thumbnail briefs and 3-4 icon briefs into `briefs.json`. Dry-run the prompts. Full steps: `references/guide/02-ask-and-brief.md`.
3. **Generate, review and deliver.** Run `python3 scripts/generate_images.py briefs.json --out generated`, inspect every image at full size and at about 300 px wide, fix the brief and regenerate only failed images. Deliver a contact sheet and `generated/upload/` files. Full steps: `references/guide/03-generate-review-deliver.md`.

## Rules to keep in the router

- One idea per image; 6-10 thumbnails, 3-4 icons. No text by default, no genre words, no Roblox logo, no real brands, no other game's characters, no gore.
- Reference captures from the user's own game are the only images passed to the image model. Other creators' thumbnails are for learning patterns only, never references to pass or copy.
- Ask before generating or spending money. Never write API keys to files or print them. Uploading, ordering or deleting store images is the user's call.
- Check the full prompt list with `--dry-run` before spending. Run one generation process at a time.
- Intelfy API: free, no key, 30 requests a minute. Full endpoint details: `references/guide/04-api.md`.

Adapted from [Intelfy-Co/virality-skills](https://github.com/Intelfy-Co/virality-skills) at commit `e51a7e5b109229e5bf7f9c16733531459b00380f`. The exported skill folder carries the upstream MIT license and helper files.
