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

## Related

- [[Memory Index]]
