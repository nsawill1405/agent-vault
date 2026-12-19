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

Vault MCP tool names are shown bare. On DeepSeek Harness prefix them with `mcp__vault__` (for example `mcp__vault__vault_list_roblox_accounts`). OpenCode uses the bare names.

If you are a local agent without the Vault MCP tools (for example local Mac OpenCode), gather the details and invite yes/no in chat first, then launch a cloud RuStudio task with `vault-cloud roblox --personal-account` and a self-contained brief stating the work is under William's personal main account and whether to invite all rotation accounts. The flag sets `robloxAccountMode=personal` on the task so the cloud agent starts with the personal account instead of the rotation pool. Do not claim you created it locally. See [[Cloud Agents]].

## Accounts and authorization

- Start with `vault_list_roblox_accounts` (no arguments). It returns only non-secret account metadata: `personal` (`configured`, `ready`, `authorizedForTask`, `label`, `username`, `robloxUserId`, `status`, `enabled`), `rotationAccounts` (`id`, `label`, `username`, `robloxUserId`, `displayName`, `enabled`, `status`) and `task` (`robloxAccountMode`, `runtimeProfile`).
- Rotation accounts are William's pool accounts that rotate automatically for RuStudio tasks. They are distinct from his personal main account.
- The three write tools require the task to be authorized for William's personal main account (`task.robloxAccountMode === 'personal'`). Otherwise they fail with `personal_roblox_account_not_authorized`. Never try to create or convert with a rotation cookie, switch accounts yourself or bypass approval.
- Check `personal.authorizedForTask` before any write. If it is false, settle the details first, then call `vault_request_personal_account` with a short reason and end the turn immediately with no further tool calls and no final answer. The task parks in `waiting_approval`; William approves or denies it from the Vault dashboard Roblox accounts or Inbox. On approval the task resumes with the personal account assigned. If denied, do not create, enable or invite through a rotation or other account: stop and report that the personal main account was not authorized and ask how to proceed. Do not ask again unless circumstances change.
- If the personal account is not configured or not ready, tell William to add or check his Personal Main account in the Vault dashboard Roblox accounts tab.
- Never read, print, copy or inspect `/run/vault/roblox-cookie`, `RUSTUDIO_COOKIE_FILE`, `~/.config/rustudio` or any cookie or token. Never ask William to paste one.

## 1. Gather details before creating or converting

Call `vault_list_roblox_accounts` first, then ask for missing details in one concise message:

- Experience name.
- What it should be, and the description.
- Starting point: a new blank experience, converting an existing local project folder or repo, or converting an existing Roblox experience.
- If converting: the project path, repo or place, or the `universe_id`.
- Whether to invite all rotation accounts (yes or no). Name the accounts from `rotationAccounts` (count and labels or usernames) and say they get Edit access.

Ask only for details the request did not already answer. If William already gave the name, or already said yes to inviting all rotation accounts, do not re-ask it.

Do not call any invitation path unless William explicitly said yes. If he says no, omit `invite_rotation_accounts` or pass `false` and never call `vault_invite_rotation_accounts`.

## 2. New experience (including a new Team Create experience)

After the details are settled and `personal.authorizedForTask` is true:

1. Call `vault_create_team_create_experience` with `{name, description, team_create: true, invite_rotation_accounts: <true only after an explicit yes>}`. `description`, `team_create` (default `true`) and `invite_rotation_accounts` (default `false`) are optional. It creates the experience under the personal main account, sets name and description, enables Team Create, optionally invites every enabled rotation account as Edit collaborator, then verifies Team Create status. It returns `universe_id`, `root_place_id`, `name`, `description`, `team_create_enabled`, `invited` (`accounts`, `added`, `upgraded`, `skipped`, `failed`) and `warnings`. Partial failures appear in `warnings`.
2. If `team_create_enabled` is false, read `warnings` and call `vault_enable_team_create` with `{universe_id, invite_rotation_accounts: false}` to retry enabling it (do not invite again there unless William's yes still applies and the earlier invite failed). Do not claim Team Create is on until it is verified.
3. Immediately call RuStudio `join_team_create` with `{universe_id, place_id}` (use `root_place_id` as `place_id`) and verify with `team_create_status`. The task is now live in Team Create.
4. Keep working in the same task: build the requested experience through the RuStudio MCP tools. Use helpers only for independent slices on the current runner.
5. Verify with a playtest (`play`, `stop`) and `screenshot`. Save with `save_roblox_place` when requested or when the requested change is done. Pass `publish: true` only when William asked to publish. Do not stop after creation just to report IDs.

## 3. Convert an existing local project into Team Create

After the details are settled and `personal.authorizedForTask` is true:

1. Call `vault_create_team_create_experience` under the personal account as above, with `invite_rotation_accounts: true` only after an explicit yes.
2. Call RuStudio `join_team_create` with `{universe_id, place_id}`.
3. Call `apply_project` with `{project: "/workspace" or "/workspace/<path>/default.project.json", dry_run: false}`. `dry_run` defaults to `true` (plan only), so pass `false` to actually apply it; relative paths resolve inside `/workspace` on pooled workers.
4. If Collaborative Editing drafts are in use, call `team_create_commit_drafts`, then `team_create_wait` and `team_create_status`.
5. Save with `save_roblox_place`, then keep working on the project's requested changes in the same task.

If the project is a binary `.rbxl` or `.rbxlx` place (including the file a pooled worker opens automatically), export it first with the RuStudio tools so it can be pushed into Team Create:

1. Make sure the place file is open (`open_place` with `{file: "/workspace/<name>.rbxl"}` if it is not already the open place).
2. Call `project_bootstrap` with `{parent: "/workspace", name: "<name>-teamcreate", github: false}` to export every standard service folder. It creates a nested git repo and commits files, so remove that nested `.git` from the container workspace before finishing (`rm -rf "/workspace/<name>-teamcreate/.git"`), then call `file_sync_detach` with `{forget: true}` so File Sync does not reattach or compete with MCP for the same scripts.
3. Call `vault_create_team_create_experience` under the personal account with the invite choice, then `join_team_create` with the returned IDs.
4. Call `apply_project` with `{project: "<dir from project_bootstrap, usually /workspace/<name>-teamcreate>", dry_run: false, delete_extra: true}` to replace the blank template contents with the exported place. Commit drafts if Collaborative Editing is on, verify with `team_create_status`, and `save_roblox_place`.

If any step or tool is unavailable or fails, report the exact error and what was and was not converted instead of claiming success.

## 4. Convert an existing Roblox experience

1. Call `vault_enable_team_create` with `{universe_id, invite_rotation_accounts: <true only after an explicit yes>}`. The tool checks ownership by William's personal main account and rejects anything else with `roblox_experience_not_owned`; report that rather than retrying on another account. Returns `universe_id`, `team_create_enabled`, `invited` and `warnings`.
2. Call RuStudio `join_team_create`, or `open_roblox_place` / `import_experience` when appropriate for an existing place.
3. Apply any local project files (`apply_project` as above), save with `save_roblox_place`, and continue with the requested changes in the same task.

If the existing experience belongs to a rotation account or someone else, explain that it must be created or copied under the personal account. Do not silently edit another account's experience.

## 5. Invitations

- Only invite rotation accounts after William explicitly says yes. If he said no, omit `invite_rotation_accounts` or pass `false` and do not call `vault_invite_rotation_accounts`.
- If he changes his mind later, call `vault_invite_rotation_accounts` with `{universe_id}`.
- Invitations cover every enabled rotation account as an Edit collaborator. Existing Play collaborators are upgraded to Edit. Each account gets an `outcome` of `added`, `upgraded`, `skipped` or `failed` with `detail` (for example disabled, owner, already has Edit or Admin).
- Report per-account outcomes and failures from `invited.accounts` and `warnings`. Never invite anyone else or change permissions beyond Edit collaborators.

## 6. RuStudio tools in a live Team Create place

Available RuStudio MCP tools: `list_experiences` (`source: "mine"` or `"shared"`, or `group_id`), `list_experience_places`, `create_experience`, `create_place`, `open_roblox_place`, `join_team_create {universe_id, place_id, discard_changes?}`, `team_create_status`, `team_create_wait`, `team_create_commit_drafts`, `team_create_discard_drafts`, `save_roblox_place {publish?, overwrite?}`, `save_place`, `apply_project {project, dry_run, delete_extra?}` (`dry_run` defaults to `true`), `open_place {file, discard_changes?}`, `import_experience {place_id, parent?, name?, github?, private?, discard_changes?}`, `project_bootstrap`, `file_sync_detach {forget?}`, `screenshot`, `play` and `stop`. Do not invent tools. `open_place` opens a local `.rbxl` or `.rbxlx` file, a model or a project folder.

- Script edits in a live place either sync automatically (Live Scripting) or become drafts (Collaborative Editing). Commit drafts with `team_create_commit_drafts`, then call `team_create_wait` or `team_create_status` to verify.
- Keep one writer per script: RuStudio MCP script edits or File Sync/disk, never both on the same script.
- Save with `save_roblox_place` when requested or when the change is done; use `publish: true` only when William asked to publish.

## 7. Finish

Report what was created, enabled or invited, the `universe_id` and place IDs, whether Team Create was verified, what was built and verified locally (playtest or screenshot), per-account invite outcomes, warnings or blockers. Include no cookies or secrets. See [[Vault Platform Agents]] and [[Cloud Agents]].
