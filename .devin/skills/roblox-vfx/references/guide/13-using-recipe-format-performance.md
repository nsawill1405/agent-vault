## Using it in a game

```lua
local VFXKit = require(game.ReplicatedStorage.VFXKit)

-- "MyAura" and "MyImpact" are recipes in YOUR emitted kit (names you chose in curate.py)
local aura = VFXKit.build("MyAura", character.HumanoidRootPart, {
    tint = Color3.fromRGB(255, 120, 40),   -- keeps the luminance ramp, swaps hue
})
aura.setEnabled(true)

local impact = VFXKit.build("MyImpact", character.HumanoidRootPart, {
    offset = Vector3.new(0, -(humanoid.HipHeight + root.Size.Y * 0.5), 0),
})
impact.emit(1.3)     -- multiplier scales particle counts and light peak
```

`opts`: `scale`, `tint`, `lifetime_mul`, `rate_mul`, `offset`, `suffix`.
`handle`: `emit(mult)`, `setEnabled(bool)`, `destroy()`.

Build twice with the same name and it replaces rather than duplicates. Use
`suffix` for a deliberately independent second instance.

**Tint keeps the luminance ramp and replaces only the hue.** A flat colour swap
destroys the bright-core-to-dark-tail arc, which is the thing that reads as fire.

### In a multiplayer game: who builds the effect

Delivery only. Nothing here changes what an effect looks like.

| Effect | Build it | Why |
|---|---|---|
| Persistent on a character (aura, trail) | **Server**, inside the character model (`references/CharacterVFX.server.lua`) | Replicates to every client and to late joiners with no remote; destroyed with the character |
| One-shot from gameplay (hit, cast, explosion) | **Each client**, from one server `RemoteEvent:FireAllClients(moveName, cframe or part, seed)` | One small message instead of replicating dozens of emitter instances; every client plays the same kit locally; the server stays the authority on WHETHER it happened |
| The caster's own move | The caster's client plays it at once (prediction) and IGNORES the server's echo of its own move (match by an id) | No input delay for the player who pressed the key, no double effect |
| Purely local feedback (UI flash, own screen shake) | That client only | Nobody else should see it |

Rules: the remote carries a move name and a position, never effect properties (a client
must not be able to make everyone render something else); clients rate-limit what they
play from the remote; a server-built effect is still bound by the kit's `destroy()`.

---

## Recipe format

```jsonc
{
  "name": "MyImpact",
  "duration": 1.9,              // longest tail, for previews
  "texture_portable": true,     // decided at ingest, verified against refs
  "texture_refs": ["rbxasset://textures/particles/fire_main.dds"],
  "layers": [{
    "name": "Fire",
    "class": "ParticleEmitter", // or Beam, Trail, PointLight
    "offset": [0, 0, 0],        // attachment offset from the container origin
    "emit": {"mode": "burst", "count": 16},
    "props": { /* all 31, typed */ }
  }]
}
```

A **harvested** layer carries three extra fields recording where the values came
from. They are provenance, not settings, and hand-authored recipes omit them:

```jsonc
"parent_class": "Model",      // what the emitter hung off in the source pack
"renders_in_place": false,    // ...and whether it could draw there at all
"emit": {
  "mode": "burst", "count": 100,
  "inferred": true,           // NOT recorded by the pack. A guess. Look at it.
  "burst_window": 0.1,        // the guess that produced count
  "harvested_rate": 1000      // the original Rate, which burst mode zeroes
}
```

Typed values, same convention as Rojo `.model.json` so nothing has to be guessed
from a bare array: `{"NumberSequence": [[t, value, envelope], ...]}`,
`{"ColorSequence": [[t, [r, g, b]], ...]}`, `{"NumberRange": [min, max]}`,
`{"Vector3": [x, y, z]}`, `{"Enum": "NormalId.Top"}`.

`emit.mode` is one of `burst` (one-shot `:Emit(count)`), `continuous`
(streams at `Rate`), `pulse` (a light that decays from `from` over `seconds`),
`constant` (a light that stays on).

Beam and Trail `Attachment0`/`Attachment1` are instance references, not values.
They are recorded as `{"Ref": "<full name>"}` and are structure to be rebuilt,
never faked as data.

---

## Performance

- `Rate` is per second and continuous emitters cost every frame. Prefer one-shot
  `:Emit(n)` for anything event-driven.
- Set `LightInfluence = 0` on anything meant to glow, or the world's lighting
  drags it toward grey.
- `LightEmission` is free brightness. A real `PointLight` is not. A typical
  impact recipe uses exactly one, pulsed for about 0.3s.
- Long-lived large soft particles are the expensive case: heavy overdraw. Keep
  aura lifetimes under about a second for this reason.
- Measure the cost in the engine, not by these rules alone: with the kit installed
  in a real place, load Roblox's `rbx-perf-profiling` and `rbx-scene-analysis`
  skills (`get_roblox_skill`) and record the frame cost of the move. This is about
  COST only: it never changes the look. Routing: the upstream `roblox-code` skill's
  `references/roblox-official-skills.md` (not bundled in this vault).
