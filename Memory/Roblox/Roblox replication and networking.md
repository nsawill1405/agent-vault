---
title: Roblox replication and networking
type: memory
tags:
  - memory
  - roblox
  - networking
---

# Roblox replication and networking

Replication ownership, client prediction, streamed state, and server synchronisation traps.

- `SetNetworkOwner` fails while the root part is anchored. Unanchor first.
- Never give players network ownership of vehicles that have their own kinematic sim. The owner's client physics becomes a second truth: rider contact noise, friction and wave rocking fold back into the sim, walking pushes the boat, and every coupling fix spawns another one. For slow vehicles the architecture that works is server-authoritative kinematic sim plus client input prediction: client input integrates locally into a module the local follow sim reads (never `shared` globals; check the writer exists), the server owns the replicated input attributes, and clients reconcile toward server state. Input feel stays snappy because boats accelerate slowly, and riders physically cannot couple into the truth.
- `ReplicatedFirst` scripts can run before `ReplicatedStorage` children replicate. Use `WaitForChild` before requiring shared modules there.
- With StreamingEnabled, a client that pivots a server model (sway, bob) can grab the pivot before the parts arrive. `GetPivot()` then returns the origin and `PivotTo` drags the parts there. Make such models `ModelStreamingMode.Atomic` and wait for `PrimaryPart` before reading the pivot.
- If the client and the server both SetAttribute the same replicated value, it ping-pongs. Keep the client's predicted copy in a local module and let only the server write the attribute.
- When several independent sources can drive one client motion, key each force by its source and sum the unexpired contributions; one shared force slot lets the newest source erase the others.
- Replicate concurrent instanced effects as per-instance state objects with a run id, not as attributes on one shared singleton folder; clients need to reconcile each instance independently and detect same-id restarts. Set every attribute before parenting so clients never sample half-written state, and cache attribute snapshots outside hot per-point sampling loops.
- Sync server-owned oscillating surfaces (waves, sway) to clients by replicating the server's integrated phase clock a few times a second and easing the client's own integrated value onto it, snapping only the first measurement. Do not latency-compensate: entity positions replicate with the same lag, so the lagged clock is the one that lines up with what rides the surface.
- A replicated phase clock only holds while both sides integrate at the same rate, so rate mutations (weather intensity, time scale) must run on the server through the same blending pipeline and smoothing rate as the client, or the clock chases the drift forever.
- Weather or zone effects that change a shared wave/terrain field must be positional scalars inside the sampler, not mutations of global config: crossing a zone border otherwise visibly changes the whole world. Multiply beside existing positional scales, cache per static position, invalidate caches with a content version that only bumps when zone values actually change. Phase and time-scale can never be positional, they tear the surface at borders.
- Client-simulated vehicles with anchored parts: validate streamed poses with a distance token bucket (refill at max speed, cap about half a second of travel), not a per-packet elapsed allowance, which lets a client sustain about 3x speed at 20 Hz. Reset validation state on every driver change.
- Snapshot interpolation playback clock: never re-derive server time per publish (`newest.serverTime + (now - newest.arrivalTime)`). Per-packet detection jitter jumps the playback position back and forth on every publish, constant speed noise. Filter the server-vs-local clock offset slowly (alpha ~0.05 per snapshot) and advance playback by monotonic local time.
- Collision resolution must never teleport replicated state. An instant multi-stud jump in the truth reads as a hard snap on every client no matter how good the interpolation is. Shove with velocity in the escape direction instead; the sweep permits the move because it improves the overlap.
- Rigid replicated models should capture part rest offsets once and only re-take a provisional capture while settled (low linear and angular velocity). One server frame of part updates can land across several client frames, and `PivotTo` otherwise bakes a half-applied pose; measured mixed-frame captures reached 0.7 studs at mast tips.

- Module loaders must run each service or controller `require` in its own task, not only each `Init`. A module that waits for replicated shared modules can otherwise block the loader loop and keep every later service dead.

- For plain Script Sync projects that want signal-style typed remotes without Zap or Blink codegen, Packet is a practical vendored option. Declare every packet once in one shared ModuleScript; it batches through one library-owned RemoteEvent and exposes `OnServerEvent` and `OnClientEvent` signal objects. Chrono complements it for entity replication but is not a general message library.

## Related

- [[Roblox engine]]
- [[Roblox]]
