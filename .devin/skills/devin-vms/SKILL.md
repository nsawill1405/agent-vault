---
name: devin-vms
description: "Use when William wants ad-hoc Linux compute on a Devin Cloud VM, to wake a named VM, or to run a task through the Devin CLI."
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
# Devin VMs

Use Devin Cloud VMs directly through the `devin` CLI for ad-hoc Linux work. This is separate from Vault Platform. Do not use `vault-cloud`, `vault-devin-wake` or `vault-burst-runner`, and do not change the Vault runner setup.

## Check access

```sh
command -v devin
devin auth status
```

If `devin` is missing or not signed in, stop and tell William. Never print credentials, account emails or `~/.local/share/devin/credentials.toml`.

## Choose the session

- **Fresh work:** start a new cloud session. This is the default.
- **Named saved VM:** only resume one when William names it or confirms it is not a Vault burst VM.
- **Vault burst VMs:** never resume them for ad-hoc work. Their prompt and `AGENTS.md` only allow the foreground Vault burst runner. Starting a second task there can start a runner or leave the VM awake.

There is no non-interactive cloud-session list in this CLI. Use the interactive `devin ssh` picker, the `devin cloud` REPL with `/resume`, or `https://app.devin.ai`. `devin list` shows local sessions only, not cloud VMs.

## Start or resume

Start a fresh cloud session:

```sh
devin --cloud -p "Complete, self-contained task brief"
```

For a long brief, write it to a temporary prompt file first:

```sh
devin --cloud -p --prompt-file /path/to/prompt.md
```

Resume a specific non-Vault saved VM:

```sh
devin --cloud -r <session-id> -p --prompt-file /path/to/prompt.md
```

A throwaway repo sandbox is available through DRS:

```sh
devin cloud drs sandbox-create --repo owner/repo --prompt "Task brief"
devin cloud drs run --devin-id <id> --command "command here" --timeout 600
```

`devin cloud drs run` is for DRS sandbox sessions. For a normal cloud session, use `devin ssh <session-id-or-url>`. Forward a port with `devin forward <session-id> 3000`.

## Write the prompt

Include the repository as `owner/repo`, the branch or ref, the goal, constraints, how to test, and what to return. Never put tokens, cookies, passwords or private keys in a prompt; prompts are saved in session history. Use Devin org secrets or blueprint secrets for credentials.

## Finish cleanly

Active cloud sessions use ACUs/credits. Let foreground work finish so the VM can sleep, and do not add keepalives or background loops. In an interactive session, `/session-stats` shows usage. End abandoned work from the Devin app or REPL instead of leaving the VM idling.

Report the session id, what ran, the result or commit/branch, and whether the VM is still active. Do not claim success without the session's actual output or a verified commit.
