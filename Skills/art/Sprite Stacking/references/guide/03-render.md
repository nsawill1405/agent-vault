# 3. Render: the loop and its numbers

Paths are relative to the skill folder, the directory two levels above this guide.

Every renderer runs the same loop, bottom to top:

```js
// sheet: horizontal strip of `count` slices, each w × h, ground slice at z = 0
// pos: ground contact centre, rounded to whole pixels
for (let z = 0; z < count; z++) {
  // 1. rotate the slice around its centre (-floor(w/2), -floor(h/2)) by `turn`
  // 2. scale y by `squash` (camera pitch)
  // 3. lift by -round(z * spacing)
  // 4. translate to whole-pixel `pos`, draw with nearest filtering
}
```

Do not guess these:

- **`spacing = 1.0`** screen px at the art-pixel scale.
- **`squash = 0.75`** for an angled top-down camera. 1.0 looks straight down; below 0.6 roofs flatten to slivers. For a tilting camera, `squash = sin(elevation)`, `spacing = cos(elevation)`.
- **Symmetric rotation centres.** In software/pixel-buffer rasterizers, sample around `(w - 1) * 0.5, (h - 1) * 0.5` with `Math.round(...)` nearest sampling. Using `Math.floor(... + w / 2)` on even-sized slices shifts the centre by 0.5 art px and creates visible rotational wobble across 90°/180°/270° turns.
- **Smooth 60 fps placement.** Keep continuous motion (bobbing, floating, orbiting, parent-to-child projection) in floating-point screen pixels and snap only once at the final 1-screen-pixel blit (`Math.round(dx), Math.round(dy)`) with an integer display `scale`. Never quantize motion to art-pixel steps (`Math.round(...) * scale`) or round child projections independently — both cause harsh multi-pixel jumps and prop-to-ground jitter.
- **Validate strip counts at load time.** Assert `sheet.width % count === 0` (and expected slice dimensions) when slicing a strip so upgrading a strip's slice count never silently slices mid-frame.
- **Nearest-neighbour filtering.** `imageSmoothingEnabled = false` and `image-rendering: pixelated` on the web, Nearest/Point filter in engines.
- **Ground shadow:** for vehicles, the union footprint at z = 0, offset +2, +3 art px, drawn before slice 0. For tall props, project the stacked slices along the sun vector per layer, with Bayer 4×4 dithered edges, not a generic oval.
- **Outline the finished stack once, never per slice.** Per-slice outlines draw seams and speckle through the body. Render into a 1x art-pixel buffer, trace a 1px outline around its alpha, then scale up.
- **Heading:** the sheet's front points down (+y), so `turn = atan2(vy, vx) - PI / 2`. For anything that reverses, drive `turn` from a stored heading, not raw velocity.
- **Y-sort whole stacks by ground point.** Never interleave slices of two objects.
- **Bake static stacks** into plain sprites at load time. 200 trees × 30 slices is 6,000 draws a frame.
- **Animate entrances with slices, not opacity fades.** Fading a stack in mid-air looks flat; grow grounded props bottom-to-top via per-slice `lifts` (slice-bloom with a gentle spring settle and ground ring), and glide airborne/waterborne stacks (clouds, boats) in along their travel arc. Extend the `lifts` reveal frontier past `count` by the per-slice blend width (`mix(start, count + width, ...)`) so the top slices reach full `spacing` before switching `lifts` back to `null` — otherwise the upper slices snap in a single frame. Never blur crisp stacks with `defocus` cuts in video — use continuous camera moves instead.
- **Organic sway, 3D pitch tilt & body undulation via per-slice offsets.** For anchored flexible props (kelp, grass, banners), offset each slice horizontally by `sin(t * freq - z * wave + phase) * amp * (z / (count - 1))²` so `z = 0` stays pinned while tips sway smoothly. For leaping creatures (porpoising dolphins pitching nose-up on breach → level at apex → nose-down on re-entry) or rolling vessels, apply per-slice longitudinal/lateral tilt offsets `(xOffsets, yOffsets)` proportional to `(z - centerZ) * sin(pitchAngle)` along the body axis so pitch and roll read as true 3D tilt rather than a flat vertical lift.
- **Verify native nose axis & depth-attenuate submerged stacks.** Confirm whether each strip's nose faces `+x`, `+y`, or `-y` by visual inspection before binding `turn = atan2(vy, vx) ± PI / 2` so vessels and creatures travel nose-first. For stacks submerged underwater (seafloor props, deep manta, submerged dolphin phase), apply Beer-Lambert depth tinting (desaturating reds toward the water hue) and soften or omit the hard outer outline; drive floating stacks' heave, pitch, and roll from a damped spring-mass response to the shared wave field (not instantaneous wave height).
- **Multi-frame articulated 3D animation strips.** For living creatures (fluke-beating dolphins, wing-flapping mantas, tail-swishing fish, flapping/gliding birds), generate a compact set of full-3D slice strips (`f0..fN-1`, plus distinct pose frames like `leap` or `glide`) that share the exact same `(sliceWidth, sliceHeight, count)` and symmetric pivot `(w - 1) * 0.5, (h - 1) * 0.5` across every frame so switching frames never shifts the center. Give articulated strips extra Z-slice headroom (e.g., 18–20 slices instead of 12–16) so vertical wingbeats and tail flukes never clip the top or bottom slice, and select frames deterministically from the subject's physical motion phase.
- **Articulated steering/spinning 3D wheels & suspension roll/pitch on vehicles.** Never bake static wheels onto a moving car body — carved-in tires look rigid the instant a car turns or drifts. Carve hollow wheel arches with `carve_wheel_wells()` (`scripts/articulate.py`), export a 4-phase rotating tire/rim set with `build_spinning_wheel(0..3)`, and stamp all four wheels independently into the vehicle's shared `zBuf` before the chassis: front wheels at `yaw + steer` driven by `wheelSpinF`, rear wheels at `yaw` driven by `wheelSpinR`. Pair articulated wheels with physics-driven per-slice body roll (lateral weight transfer during high-slip drifts) and longitudinal pitch (nose dive on braking, squat on acceleration) via per-slice `(xOffsets, yOffsets)` so the chassis visibly leans on its suspension.
- **Spherical bodies, world-space lighting & planetary rings.** A naive equal-radius sphere (`R_z = R_xy`) stretches into a vertical egg when rendered with pitch `squash` and vertical slice `spacing`: compute the exact Cauchy-Schwarz vertical half-height `R_z = R_xy · √(1 − squash²) / spacing` so the projected silhouette is a true circle (or controlled oblateness). For rotating planets and moons, store pure albedo bands/craters in the strip and apply a directional world-space solar terminator at render time so surface features spin while day/night stays locked to the star. For ringed bodies, split planar ring particles into back (`y_local < 0`, drawn before the planet stack) and front (`y_local >= 0`, drawn after) and eclipse particles inside the planet's cylindrical shadow cone.

Open `references/engines.md` when wiring into web Canvas, React, Godot, Unity or Phaser. `scripts/viewer.html` is the complete web reference for single stacks, `scripts/rig_viewer.html` is the interactive 3D articulated rig viewer, and `scripts/runtime.js` is the zero-dependency ES module implementing the watertight multi-axis inverse-mapped rasterizer, recursive parent-child rigs, analytical 2-bone/3-bone sector-clamped limb IK + world-locked gait, Fritsch-Carlson monotone splines + acceleration-coupled flight dynamics, per-slice downwash/wind prop physics, and automated `auditGait()` / `auditKinematics()` checks.

### When motion leaves a trace

Pick a trace the material and medium actually support (spray leaving a paddle, dust at a tire, gas leaving a thruster). A still object may need none. Use the same physical event to drive the sprite and its effect: a spacecraft speeds up opposite the expelled gas, then coasts when the valve closes. A turn under torque changes angular velocity; it need not change the center's path.

Emit at the port's **pose at birth**, not its position this frame. Give each packet the port's world velocity (including rotation about the pivot) plus its exit velocity. After release, apply only forces from the medium; don't drag the old trail with the sprite or camera. Seed birth times/directions once, or bake the simulation so scrubbing backwards gives the same frame. Group the particles into a readable shape near the source; let them separate as they travel. More isolated bright dots rarely make a better effect.
