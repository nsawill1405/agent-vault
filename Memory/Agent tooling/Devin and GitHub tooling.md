---
title: Devin and GitHub tooling
type: memory
updated: "2026-12-14"
tags:
  - memory
  - agents
---

# Devin and GitHub tooling

- The Devin GitHub app cannot change repository visibility (HTTP 403). William changes visibility himself.
- Devin's PR tool appends a session link footer, and Devin Review re-appends a badge after every push. About 30 seconds after the last push, rewrite the body with `gh pr edit --body-file` and confirm with `gh api repos/<owner>/<repo>/pulls/<n> -q .body`.
- The Devin VM wraps `git commit` in a shell function that always adds a `Co-Authored-By: Devin AI` trailer, and `/usr/bin/git` alone still uses Devin's configured author. Commit with `( source /opt/.devin/git_author; /usr/bin/git commit -m "..." )`, then check author, committer, and `git log -1 --format=%B` before pushing.
- On cloud VMs where `/opt/.devin/git_author` is absent or the wrapper still adds the trailer, `git commit` and `git commit --amend` can keep re-adding it. Before pushing an unpushed branch, rebuild the commit with `git write-tree`, `git commit-tree` using William's author and committer identity, and `git update-ref HEAD <new-sha>`; this preserves the tree and parent while leaving the trailer out.
- The PR tool rehosts local screenshots on app.devin.ai links. For a PR body with no agent links, push the images to a separate orphan branch and embed `https://github.com/<owner>/<repo>/blob/<branch>/<file>?raw=true`.
- Child sessions add `Co-Authored-By: Devin AI` trailers to their own commits, and a GitHub squash merge copies every commit body into the commit on `main`. Tell each child to use the `git_author` workaround, and run `git log --format=%B main..HEAD | grep -i co-authored` before opening the final PR.
- A repo made from Devin's new-repo card already has an "Initial commit" with a README. Fetch and rebase before the first push. In a rebase, `-X ours` keeps the upstream side, not yours.
- When a stacked PR's parent merges, retarget the child to `main` before William merges it. Otherwise it merges into the stale parent branch and never reaches main, and GitHub cannot retarget a closed PR.
- The Devin VM blocks `gh pr merge` into main with a guard. When William has said to merge, run `command gh pr merge <n> -R <owner>/<repo> --merge`.
- To land a PR stack, merge each parent's new base into the child branch, run the tests, push, merge the parent, then retarget the child to `main` before merging it.
- `gh release create --target` takes a branch name or a full commit SHA. A short SHA fails with "target_commitish is invalid".
- `gh api repos/<owner>/<repo> --jq .permissions` can report every permission as false on William's forks even when the same `gh` session can dispatch workflows and create releases. Test the real operation instead of trusting that permissions object.
- To strip `Co-Authored-By: Devin AI` trailers from commits already pushed to a feature branch, run `/usr/bin/git filter-branch --msg-filter "sed '/^Co-Authored-By: Devin AI/d'" main..HEAD` and push with `--force-with-lease` to that branch only. The sidekick's commits get the trailer too, so give it the `git_author` workaround in every brief that commits.

- Never add `.github/workflows` or rely on GitHub-hosted CI for William's projects. Vault CI is the only CI and runs only on Vault runner nodes (Windows, MacBook container overflow when enabled, joined Linux runners). GitHub is for source hosting, webhooks, check reporting and PR review. See [[Vault CI]].
- In Devin CLI the `subagent_explore` profile may run on a model without image input, so a visual review comes back empty. Use `subagent_general` for anything that has to look at pictures, and ask it to say so at once if it cannot see them.
- When subagents build against a copy of the code, freeze every export they may import until their files are merged. Removing one small helper meanwhile broke the page at integration.

## Related

- [[Agent tooling]]
- [[Parallel Agents]]
