---
name: roblox-team-create-experiences
description: "Use when William asks to make or convert a Roblox experience into Team Create under his personal account, with optional rotation invites."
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
# Roblox Team Create experiences

Create a new Roblox experience or convert an existing project or experience into a Team Create experience under William's personal main account, invite his rotation accounts only when he explicitly says yes, and keep working in the same task.

> **On the t3os server, use the local `roblox` MCP server, not the Vault tools below.** Call `roblox_list_team_create_accounts` first, then `roblox_request_personal_account` with a stable `job_id`; after William runs `roblox-mcp approve-personal <request-id>`, use `roblox_create_team_create_experience`, `roblox_enable_team_create` and `roblox_invite_rotation_accounts` with that `job_id`. Rotation accounts come from `roblox_assign_account`, which returns a credential file path for `RUSTUDIO_COOKIE_FILE`. The Vault instructions below apply only to the old Vault Platform setup.

There are two work modes. For most changes, the recommended default is an isolated copy with a GitHub pull request; use live Team Create when William wants agents editing the live place with him.

- **Live session:** the agent joins the Team Create session with RuStudio and edits the live place directly. Its changes are immediately visible to collaborators.
- **Isolated copy + GitHub PR:** the agent still creates or enables Team Create under William's personal account and invites rotation accounts when asked, but it never joins the live session. It works in its own copy in the task workspace, pushes a real `vault/*` branch to a real GitHub repository, and opens a pull request. William reviews and merges the PR on GitHub, then applies the merged changes to the place.

Vault MCP tool names are shown bare. On DeepSeek Harness prefix them with `mcp__vault__` (for example `mcp__vault__vault_list_roblox_accounts`). OpenCode uses the bare names.

If you are a local agent without the Vault MCP tools (for example local Mac OpenCode), gather the details, work mode and invite yes/no in chat first, then launch a cloud RuStudio task with `vault-cloud roblox --personal-account` and a self-contained brief stating the work is under William's personal main account, which work mode he chose, and whether to invite all rotation accounts. The flag sets `robloxAccountMode=personal` on the task so the cloud agent starts with the personal account instead of the rotation pool. Do not claim you created it locally. See [[Cloud Agents]].

## Accounts and authorization

- Start with `vault_list_roblox_accounts` (no arguments). It returns only non-secret account metadata: `personal` (`configured`, `ready`, `authorizedForTask`, `label`, `username`, `robloxUserId`, `status`, `enabled`), `rotationAccounts` (`id`, `label`, `username`, `robloxUserId`, `displayName`, `enabled`, `status`) and `task` (`robloxAccountMode`, `runtimeProfile`).
- Rotation accounts are William's pool accounts that rotate automatically for RuStudio tasks. They are distinct from his personal main account.
- The three Roblox write tools require the task to be authorized for William's personal main account (`task.robloxAccountMode === 'personal'`). Otherwise they fail with `personal_roblox_account_not_authorized`. Never try to create or convert with a rotation cookie, switch accounts yourself or bypass approval.
- Check `personal.authorizedForTask` before any write. If it is false, settle the details first, then call `vault_request_personal_account` with a short reason and end the turn immediately with no further tool calls and no final answer. The task parks in `waiting_approval`; William approves or denies it from the Vault dashboard Roblox accounts or Inbox. On approval the task resumes with the personal account assigned. If denied, do not create, enable or invite through a rotation or other account: stop and report that the personal main account was not authorized and ask how to proceed. Do not ask again unless circumstances change.
- If the personal account is not configured or not ready, tell William to add or check his Personal Main account in the Vault dashboard Roblox accounts tab.
- Never read, print, copy or inspect `/run/vault/roblox-cookie`, `RUSTUDIO_COOKIE_FILE`, `~/.config/rustudio` or any cookie or token. Never ask William to paste one.

## 1. Gather details before creating or converting

Call `vault_list_roblox_accounts` first, then ask for missing details in one concise message:

- Experience name.
- What it should be, and the description.
- Starting point: a new blank experience, converting an existing local project folder or repo, or converting an existing Roblox experience.
- If converting: the project path, repo or place, or the `universe_id`.
- Work mode: **live Team Create** or **isolated copy + GitHub PR**. Explain both in one line each if William did not already choose one; recommend isolated copy + GitHub PR for normal development and live Team Create when he wants real-time collaboration in the place.
- Whether to invite all rotation accounts (yes or no). Name the accounts from `rotationAccounts` (count and labels or usernames) and say they get Edit access.

Ask only for details the request did not already answer. If William already gave the name, work mode, or already said yes to inviting all rotation accounts, do not re-ask it.

Do not call any invitation path unless William explicitly said yes. If he says no, omit `invite_rotation_accounts` or pass `false` and never call `vault_invite_rotation_accounts`.

## 2. New experience (including a new Team Create experience)

After the details are settled and `personal.authorizedForTask` is true:

1. Call `vault_create_team_create_experience` with `{name, description, team_create: true, invite_rotation_accounts: <true only after an explicit yes>}`. `description`, `team_create` (default `true`) and `invite_rotation_accounts` (default `false`) are optional. It creates the experience under the personal main account, sets name and description, enables Team Create, optionally invites every enabled rotation account as Edit collaborator, then verifies Team Create status. It returns `universe_id`, `root_place_id`, `name`, `description`, `team_create_enabled`, `invited` (`accounts`, `added`, `upgraded`, `skipped`, `failed`) and `warnings`. Partial failures appear in `warnings`.
2. If `team_create_enabled` is false, read `warnings` and call `vault_enable_team_create` with `{universe_id, invite_rotation_accounts: false}` to retry enabling it (do not invite again there unless William's yes still applies and the earlier invite failed). Do not claim Team Create is on until it is verified.

### Live session mode

3. Immediately call RuStudio `join_team_create` with `{universe_id, place_id}` (use `root_place_id` as `place_id`) and verify with `team_create_status`. The task is now live in Team Create.
4. Keep working in the same task: build the requested experience through the RuStudio MCP tools. Use helpers only for independent slices on the current runner.
5. Verify with a playtest (`play`, `stop`) and `screenshot`. Save with `save_roblox_place` when requested or when the requested change is done. Pass `publish: true` only when William asked to publish. Do not stop after creation just to report IDs.

### Isolated copy + GitHub PR mode

3. Do **not** call `join_team_create` and do not edit the live session. Get your own copy in the workspace: call RuStudio `open_roblox_place` with `{place_id: <root_place_id>, local_copy: true}`, then `project_bootstrap` with `{parent: "/workspace", name: "<name>-teamcreate", github: false}` to export the place into a project folder. Remove the nested `.git` that `project_bootstrap` creates (`rm -rf "/workspace/<name>-teamcreate/.git"`), then call `file_sync_detach` with `{forget: true}` so File Sync does not attach or compete with later MCP edits.
4. Edit and build in that workspace copy only: use RuStudio MCP (`open_place`, `run_luau`, `set_source`, `play`, `stop`, `screenshot`) or edit project files. Nothing here joins or changes the live place.
5. Publish the copy to a real GitHub repository and open a PR with the helper described in section 5. Use `--create` if the project has no GitHub repository yet; otherwise use the existing `owner/repo`. Report the PR URL and do not merge it. The place stays as it was until William merges the PR and applies the merged project to it.

## 3. Convert an existing local project into Team Create

After the details are settled and `personal.authorizedForTask` is true:

1. Call `vault_create_team_create_experience` under the personal account as above, with `invite_rotation_accounts: true` only after an explicit yes, and handle warnings as in section 2.
2. If William chose **live Team Create**: call RuStudio `join_team_create` with `{universe_id, place_id}`, then `apply_project` with `{project: "/workspace" or "/workspace/<path>/default.project.json", dry_run: false}` (`dry_run` defaults to `true`; relative paths resolve inside `/workspace` on pooled workers). If Collaborative Editing drafts are in use, call `team_create_commit_drafts`, then `team_create_wait` and `team_create_status`; save with `save_roblox_place`; keep working on the project's requested changes in the same task.
3. If William chose **isolated copy + GitHub PR**: do not call `join_team_create` and do not apply the project to the live place. Work in the project folder already in the workspace (or make a separate copy if you need to preserve the source). Make the requested changes and verify them locally with RuStudio or project tooling, then publish the folder to GitHub with the helper and open a PR. Report the PR URL; William merges and applies it when he is ready.

If the project is a binary `.rbxl` or `.rbxlx` place (including the file a pooled worker opens automatically), export it first with the RuStudio tools so its contents can be worked on:

1. Make sure the place file is open (`open_place` with `{file: "/workspace/<name>.rbxl"}` if it is not already the open place).
2. Call `project_bootstrap` with `{parent: "/workspace", name: "<name>-teamcreate", github: false}` to export every standard service folder. It creates a nested git repo and commits files, so remove that nested `.git` from the container workspace before finishing (`rm -rf "/workspace/<name>-teamcreate/.git"`), then call `file_sync_detach` with `{forget: true}` so File Sync does not reattach or compete with MCP for the same scripts.
3. For **live mode**: call `vault_create_team_create_experience` with the invite choice, then `join_team_create`, then `apply_project` with `{project: "<dir from project_bootstrap, usually /workspace/<name>-teamcreate>", dry_run: false, delete_extra: true}` to replace the blank template contents with the exported place. Commit drafts if Collaborative Editing is on, verify with `team_create_status`, and `save_roblox_place`.
4. For **isolated copy + GitHub PR mode**: call `vault_create_team_create_experience` with the invite choice, do not call `join_team_create`, edit the exported project locally as needed, and publish that project folder to GitHub with the helper and open a PR.

If any step or tool is unavailable or fails, report the exact error and what was and was not converted instead of claiming success.

## 4. Convert an existing Roblox experience

1. Call `vault_enable_team_create` with `{universe_id, invite_rotation_accounts: <true only after an explicit yes>}`. The tool checks ownership by William's personal main account and rejects anything else with `roblox_experience_not_owned`; report that rather than retrying on another account. Returns `universe_id`, `team_create_enabled`, `invited` and `warnings`.
2. If William chose **live Team Create**: call RuStudio `join_team_create`, apply any local project files (`apply_project` as above), save with `save_roblox_place`, and continue with the requested changes in the same task.
3. If William chose **isolated copy + GitHub PR**: do not call `join_team_create`. Get an independent copy with RuStudio `open_roblox_place {place_id: <root place id>, local_copy: true}` or `import_experience`, export it with `project_bootstrap` and detach File Sync if needed, make the requested changes locally, then publish the project to GitHub with the helper and open a PR. If the project is already a GitHub repo, publish to that repo; otherwise create one with `--create`.

If the existing experience belongs to a rotation account or someone else, explain that it must be created or copied under the personal account. Do not silently edit another account's experience.

## 5. Publishing a real GitHub repository and pull request

In isolated-copy mode, a local branch or local commit is never enough. The changes must be pushed to a real GitHub repository and open as a pull request. Use the snapshot helper, which reads your workspace files and calls the Vault GitHub write tools in the control plane (the token never enters the container):

```bash
node <snapshot>/tools/vault-github.mjs pr \
  --repo <owner/repo> --dir /workspace \
  --branch vault/<feature-or-task> --base main \
  --title "Short PR title" --body "What changed and how it was verified"
```

- When no GitHub repository exists yet, pass a bare repository name with `--create` (private by default; add `--owner <org>` if not under the connected user, or `--public` only if William asks). The helper calls `github_ensure_repository` first, then publishes and opens the PR. Example: `--repo my-new-game --create --private --description "Team Create experience"`.
- When the project already has a GitHub repository, use `--repo owner/repo` without `--create` and set `--base` to its default branch (omit to use the repository default). Branch names must start with `vault/` and must differ from the base branch; the helper never pushes to the base branch and never merges the PR.
- The helper prints the repository URL, branch, commit SHA and pull request number/URL. Verify that output contains a `https://github.com/.../pull/<n>` URL before reporting success. `github_ensure_repository` and `github_publish_pull_request` are also direct Vault MCP tools if a small explicit call is needed, but prefer the helper so file contents do not flood context.
- If GitHub is not connected, push permission is missing, or the helper fails, report the exact error and do not claim the PR exists. Never create a local-only git repository as a substitute for GitHub.

## 6. Invitations

- Only invite rotation accounts after William explicitly says yes. If he said no, omit `invite_rotation_accounts` or pass `false` and do not call `vault_invite_rotation_accounts`.
- If he changes his mind later, call `vault_invite_rotation_accounts` with `{universe_id}`.
- Invitations cover every enabled rotation account as an Edit collaborator. Existing Play collaborators are upgraded to Edit. Each account gets an `outcome` of `added`, `upgraded`, `skipped` or `failed` with `detail` (for example disabled, owner, already has Edit or Admin).
- Report per-account outcomes and failures from `invited.accounts` and `warnings`. Never invite anyone else or change permissions beyond Edit collaborators. Invitations are independent of work mode.

## 7. RuStudio tools

Available RuStudio MCP tools: `list_experiences` (`source: "mine"` or `"shared"`, or `group_id`), `list_experience_places`, `create_experience`, `create_place`, `open_roblox_place`, `join_team_create {universe_id, place_id, discard_changes?}`, `team_create_status`, `team_create_wait`, `team_create_commit_drafts`, `team_create_discard_drafts`, `save_roblox_place {publish?, overwrite?}`, `save_place`, `apply_project {project, dry_run, delete_extra?}` (`dry_run` defaults to `true`), `open_place {file, discard_changes?}`, `import_experience {place_id, parent?, name?, github?, private?, discard_changes?}`, `project_bootstrap`, `file_sync_detach {forget?}`, `screenshot`, `play` and `stop`. Do not invent tools. `open_place` opens a local `.rbxl` or `.rbxlx` file, a model or a project folder.

- In live Team Create, `join_team_create` connects the window to the shared session; script edits sync automatically (Live Scripting) or become drafts (Collaborative Editing). Commit drafts with `team_create_commit_drafts`, then call `team_create_wait` or `team_create_status` to verify.
- In isolated-copy mode, `open_roblox_place` with `local_copy: true` opens a private local copy and never joins the live session; edits stay in your workspace until published. Do not call `join_team_create`.
- Keep one writer per script: RuStudio MCP script edits or File Sync/disk, never both on the same script. Save live work with `save_roblox_place`; save local copies with `save_place` if needed for verification.

## 8. Finish

Report the chosen work mode, what was created/enabled/invited, the `universe_id` and place IDs, whether Team Create was verified, and what was built and verified. In live mode include what was saved to the place; in PR mode include the GitHub repository URL, branch, commit SHA and pull request URL/number. Include per-account invite outcomes, warnings or blockers. Include no cookies or tokens. See [[Vault Platform Agents]] and [[Cloud Agents]].
