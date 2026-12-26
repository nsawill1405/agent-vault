---
title: AEL tooling
type: memory
updated: "2026-12-14"
tags:
  - memory
  - agents
---

# AEL tooling

- AEL is mandatory in every project. If `.ael/` is missing, bootstrap it before substantive work with [[AEL Architecture]]; if it exists, use `ael --no-daemon map`, `contract`, and `check` around edits.
- AEL CLI commands such as `ael map` can look hung in noninteractive automation because the auto-started daemon inherits stdout. Set `AEL_NO_DAEMON=1` for one-shot commands and tests.
- AEL's Python import resolver does not currently treat flat sibling scripts as importable modules. For example, `tools/sync_vault.py` importing `vault_git` is classified as external. Do not assume Python `forbids` rules are enforced in flat script directories until that resolver improves.
- Installing AEL with `cargo install --locked --git https://github.com/nsawill1405/ael --rev <sha> ael-cli` works, but a cold release build takes minutes. CI should cache `~/.cargo/bin/ael` by the pinned commit.
- `ael check` and `ael scan` spin at 100% CPU forever on Roblox's 900 KB `globalTypes.d.luau`, even when its folder is in the `kcl.mod` ignore list. Keep it outside the project, such as `~/.cache/luau-lsp`.
- AEL doesn't resolve `@game/...` requires in Luau, so a forbidden dependency written that way passes the check. Use relative requires inside `ReplicatedStorage`, and plant one bad require to prove the spec catches it.

## Related

- [[Agent tooling]]
- [[AEL Architecture]]
