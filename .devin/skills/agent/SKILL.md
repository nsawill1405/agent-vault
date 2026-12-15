---
name: agent
description: "Use when William writes /agent, mentions agent-1 or another agent-N host, or asks for work to run on a remote agent machine. Pick a reachable agent-N Rex host, run the requested work there, and report back with verification."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# Agent

Use a remote Rex host for work William wants done away from this machine. Host labels are `agent-1`, `agent-2`, and so on. The request after `/agent` is the task. Run it on the host, not locally.

Load the Rex skill as well when it is available.

## Pick the host

1. If William names a host, use that exact label. Otherwise list the known hosts:

```sh
rex hosts check --json
```

2. Choose a reachable host whose label matches `agent-[0-9]+`. Prefer the lowest number unless the task points at another one. For independent pieces of work, use different agent hosts in parallel when more than one is reachable.
3. Check the host identity, account, and platform before trusting assumptions about the machine. `server.version` reports `windows_amd64`, `darwin_arm64`, and similar values:

```sh
rex -S agent-1 whoami --json
rex -S agent-1 api call server.version
```

4. If no agent host is reachable, say that first and stop. Do not move the work back to this laptop unless William says to.

## Keep the work contained

- Create a new session for each task unless William named an existing one. Use a two-to-four-word lowercase hyphenated label.

```sh
rex -S agent-1 new fix-login-bug --json
```

- Save `.session_id` from `new` and `.block_ids[0]` from `run`. Use full IDs in later commands.
- Remote terminals start in the home folder. Change directory inside the command, or pass `--cwd` only after verifying the folder exists.
- Never type secrets into a terminal. Rex saves terminal scrollback.
- Ask before overwriting files, deleting data, installing software, or opening a port.
- Do not install or reconfigure Rex on the host as part of the task. That is [[Rex Windows Server]] work.
- Clean up Rex terminals continuously. After capturing a command block, close it (`rex -S agent-1 block close -s SESSION BLOCK`). When a task session is finished, kill it (`rex -S agent-1 session kill SESSION_LABEL`) and report anything intentionally left open. Keep only `main` unless William asked for a specific session to stay. Also prune leftover placed shell blocks and extra windows inside `main`: keep the single main `shell` block and the detached forward tunnels (`127.0.0.1:8788` dashboard/control plane and `127.0.0.1:8789` embedded OpenCode chat proxy), close every other terminal block, and verify `rex -S agent-1 block ls -s main` and `rex -S agent-1 window ls -s main` show only those. Never leave stray blocks, windows or throwaway sessions behind.

## Run commands

On Windows agent hosts, use PowerShell directly:

```sh
rex -S agent-1 run -s SESSION --label LABEL --keep-open --focus=false --json --wait --shell=none -- powershell -NoProfile -Command 'Write-Output probe'
```

On macOS or Linux agent hosts, use the shell:

```sh
rex -S agent-1 run -s SESSION --label LABEL --keep-open --focus=false --json --wait -- sh -c 'echo probe'
```

`rex run --wait` returns the command's exit status, but the terminal output stays in the block. Capture it after the command finishes:

```sh
rex -S agent-1 capture -b BLOCK --trim
```

For a long-running command, omit `--wait`, then wait or poll without blocking forever:

```sh
rex -S agent-1 wait BLOCK --for 10m --json
rex -S agent-1 capture -b BLOCK --trim
```

## Copy files

Use `rex cp` when the task needs files moved between this machine and the agent host:

```sh
rex cp ./input.txt agent-1:tmp/
rex cp 'agent-1:tmp/output.txt' ./output.txt
```

Check the destination first. `rex cp` replaces files with the same name.

## Coding work

Use the host as the machine that does the work. Clone or pull the repo there, edit and test there, and move the result back through git or `rex cp`. If William asks for a specific coding-agent CLI on the host, probe that it exists before launching it. Do not install one or sign in unless he asks.

## Report back

Report the host, session label, what ran, and the proof. Proof means captured output, a test result, a commit hash, or a file path. If the host could not do the task, say exactly what blocked it.
