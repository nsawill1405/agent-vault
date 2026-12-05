---
title: Networking
type: memory
updated: "2026-12-05"
tags:
  - memory
  - networking
---

# Networking

Lessons from network transport work.

- LiteNetLib 2.1.5 `NetManager.Stop()` does not raise `PeerDisconnectedEvent` for a locally stopped client, even when the remote peer receives the disconnect. If a wrapper uses that event to clear connection state, raise the wrapper event once after stop when the client was connected.
- LiteNetLib 2.1.5 keeps connection maintenance alive even when `PollEvents` is not called, so simply stopping host polling does not create a client timeout in a loopback test. Test timeout reason mapping directly unless the test can close the remote socket without LiteNetLib sending a shutdown packet.
- LiteNetLib 2.1.5 sequenced packets throw `TooBigPacketException` above the peer MTU-sized single-packet limit, and `NetDataWriter.PutBytesWithLength` adds a two-byte length prefix. Size unreliable or sequenced application payloads with `NetPeer.GetMaxSinglePacketSize(...)` minus that prefix; loopback measured a 1018-byte usable payload.
- In replication loopback tests, wait for the session-ready state that includes both the welcome message and an applied manifest before reading replicated entities. Waiting only for a peer id or ownership can hit `.Single()`/`First()` before the manifest has created `NetworkIdentityComponent`, producing flaky "Sequence contains no elements" failures.
- Loopback tests with fixed ports collide when two checkouts (git worktrees, parallel agents) run their suites at the same time; a burst of unrelated network test failures during concurrent runs is port contention, so rerun alone before debugging, or bind tests to port 0.
- In multi-client loopback tests, join order is racy even when clients connect in sequence; don't assert which client becomes a migration successor or gets a given peer id. Find it from the plan or the outcome instead.
- Steamworks on macOS/Linux from .NET: `Environment.SetEnvironmentVariable` doesn't reach native `getenv`, so set `SteamAppId`/`SteamGameId` through libc `setenv` before `SteamAPI.Init`, or steam_api never sees the app id.
- With Steam networking sockets, drain the messages still queued on a connection before handling its closed status; otherwise a goodbye message sent just before shutdown (like a migration hand-over) is lost.
- When a session switches role in place (client becomes host), reuse the physics worlds and re-apply the role's script rules instead of adding new ones; two physics worlds stepping one ECS world fight over transforms, and client-side script filters keyed on the client peer id skip everything once that id is gone.
- Steamworks.NET.AnyCPU 2026.165.2 on macOS: its `SteamNativeLibraryNameHelper` keeps the ``AnyCPU`` `` marker and asks for `libAnyCPU``steam_api.dylib`, so Steam never loads; register your own `DllImportResolver` on the Steamworks assembly before the first Steam call that maps the name to `libsteam_api.dylib` under `runtimes/<rid>/native`. Fake-backend tests can't catch this, so run a real init smoke test once.

## Related

- [[Memory Index]]
