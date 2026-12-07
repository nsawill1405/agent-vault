---
title: Unity networking
type: memory
tags:
  - memory
  - unity
  - networking
---

# Unity networking

Netcode for GameObjects scene, spawn, prefab, and multi-instance testing traps.

- Netcode for GameObjects in-scene `NetworkObject`s built from editor code have no `GlobalObjectIdHash` until the scene is saved at its path and in Build Settings. Save, call the internal `NetworkObject.OnValidate` by reflection on each, then save again. Any scene rebuild means rebuilding player builds too.
- Never `AddComponent` a `NetworkBehaviour` at runtime onto a spawned or in-scene `NetworkObject`. Behaviour lists must match on every machine at spawn, so builders add them.
- `PrefabUtility.SaveAsPrefabAsset` can drop settings made on a freshly added `NetworkTransform` (it came out server-authoritative). Set the authority on the saved asset and check it.
- An in-scene `NetworkManager` is destroyed by a networked scene reload. Mark it `DontDestroyOnLoad` and have the reloaded scene's copy destroy itself.
- Test Netcode on one Mac with the editor as host plus a development build launched with `open -n App.app --args -join 127.0.0.1 -logFile ...`, and log state changes so the client log is evidence.

## Related

- [[Unity API traps]]
- [[Unity]]
