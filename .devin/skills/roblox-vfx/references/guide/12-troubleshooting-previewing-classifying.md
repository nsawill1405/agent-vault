## When the MCP is connected but every call times out

> **Third-party `robloxstudio-mcp` only.** Everything in this section is about that server on ports
> 48741/48742, kept because it was measured. Roblox's official Studio MCP has no ports, proxy or plugin
> poll: check it with `list_roblox_studios`, and if a call times out, restart Studio and the MCP client.

Costs an hour if you have not seen it. `/health` says `pluginConnected: true`
and every tool call returns *"Studio plugin connection timeout"*.

**Applies to the third-party `robloxstudio-mcp` server: two copies are running.** The second one does not enter
proxy mode as intended: `listenWithRetry(app, host, 48741, 5)` succeeds on
**48742**, so it believes it is primary and never promotes. Meanwhile the Studio
plugin only ever polls **48741**. Your tools talk to one server; the plugin
talks to the other, and neither reports anything wrong.

```bash
curl -s localhost:48741/health; curl -s localhost:48742/health
```

Two `"status":"ok"` replies with only one showing `pluginConnected: true` is the
signature. Then:

1. Kill the server holding the port the plugin is on — the one your tools are
   NOT attached to. Killing yours ends the session's MCP.
2. **A raw TCP forwarder from 48741 to your port is enough**, because the plugin
   reconnects to whatever answers on 48741.
3. **The plugin will still show as disconnected.** `GET /poll` does *not*
   register an instance — only `POST /ready` does, and the plugin sends that
   once at startup. Register it yourself, using the `instanceId` its polls
   carry:

   ```bash
   curl -X POST http://localhost:<yourport>/ready \
     -H "Content-Type: application/json" \
     -d '{"instanceId":"<from the /poll query string>","role":"edit"}'
   ```

An ESTABLISHED TCP connection and a 200 on `/poll` both look healthy while the
bridge is doing nothing. `pluginConnected` in `/health` is the only signal that
means anything.

## Previewing a harvested recipe

The loop for judging one recipe out of a library. Everything here is measured;
the traps referenced are the numbered ones above.

1. **Sink up, payload assembled.** The sink also serves payloads over localhost.

   ```bash
   python scripts/recipe_server.py --out "<lib>/harvested"
   ```

   ```bash
   python scripts/payload.py build --recipe "<lib>/recipes/X.json" --target "Workspace.__VFXTarget" --out work/b.lua
   ```

2. **Stage a target RELATIVE TO THE CAMERA.** Setting `CurrentCamera.CFrame` in
   edit mode does not stick (trap 14). Read the camera, then place the part at
   `cf.Position + cf.LookVector * d`. The target must be a `BasePart` (trap 3).
   Put a mid-grey backdrop behind it but keep some sky or ground in frame, or the
   capture fails on the solid-colour bug (trap 5).

3. **Run it via `loadstring`,** not by pasting:

   ```lua
   local fn = loadstring(game:GetService("HttpService"):GetAsync("http://127.0.0.1:48752/payload/b.lua"))
   return fn()
   ```

4. **Emit, then phase-freeze, then capture.** Use the emit count the recipe
   carries, not a number you invented:

   ```lua
   for _, e in ipairs(emitters) do e.TimeScale = 1; e:Clear() end
   for _, e in ipairs(emitters) do e:Emit(e:GetAttribute("EmitCount") or 20) end
   task.wait(0.22)                                   -- the phase you want
   for _, e in ipairs(emitters) do e.TimeScale = 0 end
   ```

   Sample early / mid / late. Maximise and foreground the Studio window first
   (trap 5) — `IsIconic == false` is not enough.

**What you are looking for, beyond "does it look nice":**

- **Is the emit count sane?** Almost every harvested recipe is `emit-inferred`:
  the pack recorded no burst window, so the count is a guess from `Rate * 0.1`
  with `harvested_rate` kept beside it. A faithful recipe with an invented count
  can be five times too dense and still pass every check. **This is the single
  most likely reason a harvested effect looks wrong**, and only your eye finds it.
- **Does it read against BOTH a light and a dark surface?** (trap 8)
- **Does it stop?** A burst layer with `Rate > 0` streams forever (trap 7).

Fix by editing the recipe JSON and rebuilding — the JSON is the source of truth,
and `emit_luau.py` reads the same files, so what you tuned and what ships cannot
disagree.

## Finding anything again: classify, then search

**A harvested library is unusable without this, and that is not a small caveat.**
Names come from whatever the pack author typed. Measured on a real 1813-recipe
library, **only 29% of names say anything at all** — the rest are `Part`, `78`, or
a texture id. The harvest was complete, verified and impossible to search, which
is the same as not having it.

```bash
python scripts/classify_lib.py --lib "~/Roblox-VFX-Library"     # -> index.json
python scripts/find_vfx.py    --lib "~/Roblox-VFX-Library" ice ring --layered
```

Three signals, because no one of them is enough:

| Signal | Coverage | What only it can answer |
|---|---|---|
| **Values** — motion and timing from the harvested props | 100% | one-shot vs continuous, expanding, high-drag, glowing, colour |
| **Sprite** — shape from the texture's pixels | 97% | ring / streak / star / soft — the ONLY signal for texture swatches |
| **Name** — what the artist called it | 29% | `RasenShuriken`. Not derivable from pixels or numbers, and it outranks both |

Together: **98%**.

**Why values alone fail.** A texture-swatch entry is deliberately neutral —
white, speed 0, spread 0, size 1 — so the pack can show off the image. 1552 of
1813 recipes classified identically on values. Everything that distinguishes them
is in the pixels.

**Why the sprite pass needs the flipbook layout.** Most particle textures are
sprite **sheets**, not sprites — 1481 of 2180 layers here are `Grid4x4`. Measure
the whole image and you measure the geometry of the tiling: a 4x4 grid of rings
reads as dense, round and not hollow no matter what the frames hold. Crop to one
frame using the layout the recipe declares, and pick the frame with the most ink,
because frame 0 of a `OneShot` flipbook is usually near-empty.

**Audit the labels before you trust them.**

```bash
python scripts/classify_lib.py --lib DIR --sheet ring
```

That writes a contact sheet with each sprite's assigned tags printed under it.
Look at it. The first version of this classifier scored well and was reading
tiling geometry; the sheet is what showed it. A classifier nobody eyeballed is a
classifier that says yes.

Tags are honest about their own confidence: `is:explosion` came from a name,
`maybe:shockwave` is an inference from sprite shape, and `emit-inferred` means the
burst count was a guess. Search weights them in that order.
