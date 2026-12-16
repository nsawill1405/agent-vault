## The harvester route

**The harvester is a reference and prototype tool, not a pack.** It ships tooling and no
harvested effects. You build your own library, in this order:

1. **Take free VFX packs into your own Roblox account, by hand.** Find a pack on
   the Creator Store (or in Studio's Toolbox) and press its Get / Add to
   Inventory button while signed in. This step cannot be automated: `insert_asset`
   and `InsertService:LoadAsset` both refuse an asset your account does not own,
   with "User is not authorized to access Asset", **even when the listing says
   free**. Free means free to take, not free to load. (Roblox's own "Particle
   Effects" pack, `228304820`, is the one exception measured: it loads without
   being taken, which makes it the test pack.)
2. **Put the pack in a Studio place** (drag it from your inventory into
   Workspace, in any place you have open).
3. **Run the harvester** (`payload.py harvest` + `recipe_server.py`, below). The
   recipes land in YOUR library folder, outside the skill folder. The path is in
   `LOCAL.md` if you keep one, or the `ROBLOX_VFX_LIB` environment variable (`--lib` also works).
4. **Classify, find, curate, emit** from your own library: `classify_lib.py`
   tags it, `find_vfx.py` searches it, `audition.py` compares candidates,
   `curate.py` copies the ones a game uses, `emit_luau.py` writes the
   `VFXKit` ModuleScript (`--compact`, and `--data-dir` once a kit nears Roblox's
   200,000-character Source cap; a bigger file installs as NOTHING).

Keep your library private. Using a free pack's assets in your own game is within
the Creator Store terms; extracting their values and textures and redistributing
them as your own pack is a different act.

**Layout.** The skill and a library are separate on purpose: a library holds
extracted packs, so it lives OUTSIDE the skill directory and every script takes
`--lib` (or reads the `ROBLOX_VFX_LIB` environment variable).

```
<skill>/
  SKILL.md          this file
  LOCAL.md          optional machine-specific settings you wrote yourself; never shared
  scripts/          the harvester tooling (below)
  scripts/luau/     codec + harvest + build bodies, assembled by payload.py
  references/       VFXKit.lua, HitSystem.luau, design + style + corpus notes
  sim/              the simulator, texture and mesh generators, gate tools
  work/             scratch payloads, also served over localhost

<your library folder>/     from --lib or ROBLOX_VFX_LIB (recorded in LOCAL.md if kept), outside the skill folder
  harvested/        raw intake from the harvester. Look at it, then promote.
  recipes/*.json    the recipes you kept
  compositions/     optional: timelines you author over your recipes
  index.json        search index, built by classify_lib.py
  .cache/           texture thumbnails + tag caches, all regenerable
```

**Entry points**, all `--lib`-aware:

| Command | Does |
|---|---|
| `find_vfx.py --lib DIR <words> --layered` | find effects by what they ARE |
| `payload.py build --recipe F --target PATH --out work/b.lua` | assemble a build payload |
| `recipe_server.py` | sink for harvests **and** serves `work/*.lua` over localhost |
| `verify_vfx.py --lib DIR --quiet` | defect checks; `--self-test` proves they can fail |
| `classify_lib.py --lib DIR` | (re)build `index.json`; `--sheet ring` audits labels |
| `payload.py harvest --root PATH --out work/h.lua` | harvest a pack out of Studio |
| `assemble_kit.py`, `contact_grid.py`, `fetch_tex_hires.py` | build a game's kit from many recipes, see a whole kit on one sheet, pull high-res thumbnails of a flipbook |

**Before touching Studio**, confirm your Studio bridge is actually live. A
connected plugin and a working one are different things. With Roblox's official
Studio MCP (recommended), call `list_roblox_studios` (pass the returned id as
`studio_id`), then a trivial `execute_luau` (`return 1`) and a `screen_capture`.
Where this file says `capture_screenshot`, that is the official server's
`screen_capture`. With the older third-party `robloxstudio-mcp` server:

```bash
curl -s localhost:48741/health
```

`"pluginConnected": true` is the only signal that means anything there. If that
looks fine and tools still time out, see *"When the MCP is connected but every call
times out"* below.

**To build and judge effects from a library**, go to *"Previewing a harvested
recipe"*. To add packs to one, go to *"Harvesting a pack"*.

---

## The one idea the harvester is built on

**Do not generate particle parameters. Retrieve them.**

(For shipped, high-quality work this is superseded by the authoring route above: the sim makes
generated parameters verifiable offline, and the generated textures and meshes make every asset yours.
Retrieval stays the fast path for prototypes and placeholders.)

Generating a good emitter from a text prompt is unverifiable offline, because
nothing outside Roblox simulates a ParticleEmitter. Retrieving an effect a human
artist already tuned is trivially verifiable and immediately correct. This is the
same T1/T2 logic that makes Creator Store audio the right answer over generated
SFX.

What makes it a skill rather than copy-paste is the layer on top:

```
free VFX pack in Studio
   -> harvest.lua (explicit property walk)  -> recipe JSON (yours, portable)
   -> tune live in Studio, harvest back     -> recipe JSON (updated)
   -> emit_luau.py                          -> VFXKit ModuleScript
   -> VFXKit.build(name, part, {scale, tint, lifetime_mul, rate_mul, offset})
```

Retrieval gives you an explosion. The transform layer gives you "that explosion,
0.6 scale, tinted green, fired at this attachment on this event".

**This skill is the harvester, not the harvest.** Using free pack assets in your
own game is within the Creator Store terms. Extracting their values and
redistributing them as your own pack is a different act, and the textures are
unambiguously someone else's work. So the skill contains the tooling and each
user builds their own library from packs in their own account.

---
