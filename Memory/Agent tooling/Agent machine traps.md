---
title: Agent machine traps
type: memory
updated: "2026-12-14"
tags:
  - memory
  - agents
---

# Agent machine traps

- `tools/style_lint.py` reports hundreds of existing findings in older repos such as unity-debug-watch. Map `git diff -U0` hunks to finding line numbers and fix only the lines you added.
- On William's Mac, the `~/.rokit/bin/stylua` and `selene` shims can be broken aftman wrappers. Use the real binaries under `~/.aftman/tool-storage/`, and pass selene's config explicitly with `--config` because `SELENE_CONFIG` is not enough.
- On Windows Devin VMs, Git Bash `npm` can hang or resolve a broken shim. Use `cmd //c "npm.cmd <script>"`, or bypass npm with the underlying `node` commands.
- On William's Mac, `/usr/bin/python3` includes PyObjC `Quartz` even when the default `python3` does not. For stubborn native GUI clicks, bring the process frontmost through System Events and post `CGEventCreateMouseEvent` events; cua-driver foreground clicks can miss custom menus because it restores the prior app immediately.
- `pkill -f "godot --headless"` inside a shell command also matches that command line and kills the shell. Kill a hung run by its shell id or a narrower pattern.
- PowerShell syntax can be checked on a Linux cloud VM by extracting the portable PowerShell Linux tar.gz and calling `[System.Management.Automation.Language.Parser]::ParseFile(...)`; remember to `chmod +x pwsh` after extracting it.

## Related

- [[Agent tooling]]
