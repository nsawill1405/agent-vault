---
title: Unity NavMesh
type: memory
tags:
  - memory
  - unity
  - navmesh
---

# Unity NavMesh

NavMesh baking, agent radius, path retry, and runtime rebake traps.

- To bake a NavMesh from editor code, add a `NavMeshSurface`, call `BuildNavMesh()`, then save `surface.navMeshData` with `AssetDatabase.CreateAsset` or it is lost on reload. Bake before spawning moving objects, and add a `NavMeshModifier` with `ignoreFromBuild` to ceilings so their tops are not walkable.
- If ceiling tops do end up in the bake, `NavMesh.SamplePosition` can choose those disconnected islands over the floor below. Probe just above the intended floor and reject hits at the wrong height when placing floor-only dressing.
- The default agent radius of 0.5 closes 1.3 metre doorways. Change it from code with `new SerializedObject(Unsupported.GetSerializedAssetInterfaceSingleton("NavMeshProjectSettings"))` and `m_Settings.Array.data[0].agentRadius`.
- A `NavMeshAgent` that starts off the NavMesh never gets a destination if `Start` returns early. Treat "no path" as arrived so it retries.
- Runtime NavMesh rebakes after procedural layout changes need moving players, entities and loot marked `ignoreFromBuild` with `NavMeshModifier`, plus a physics sync/frame delay before `BuildNavMesh`, or agents use stale or self-blocked geometry.

- Solid-block stairs only join the floor below at the stair foot: the step sides are ledges, which NavMesh baking does not connect. Keep the lane at the stair foot completely clear of furniture or the entire lower floor becomes an unreachable island even though mesh exists there. Diagnose with a SamplePosition grid coloured by path status, not by mesh presence.

## Related

- [[Unity API traps]]
- [[Unity]]
