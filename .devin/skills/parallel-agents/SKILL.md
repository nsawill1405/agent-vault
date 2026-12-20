---
name: parallel-agents
description: "Use when a task has independent parts: split it across parallel subagents with distinct roles and coordinate results."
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
# Parallel agents

William wants agents to split tasks and work in parallel with different roles, to get code written quickly. See [[Workflow Preferences]]. Treat this note as his standing instruction to create subagents and child sessions.

## Plan and task list first

Write the plan and task list before splitting, and show both to William. Mark which tasks run in parallel and which agent owns each one. Tick tasks off as results come in.

## Always use subagents

Standing rule reinforced by William on 2026-12-18: **always use subagents**. Do not default to working alone through a long tool-call streak. Before the first edit, spawn subagents for the independent slices; keep spawning them as new slices appear (tests, review, research, docs, QA, deploy checks). Even while implementing the core yourself, keep at least a reviewer or tester subagent active on the diff. Do not wait for William to ask why you are not using them.

Only skip subagents for a genuinely atomic one-line change. If you ever work without a subagent on a larger task, state why explicitly.

## When to split

Split whenever the task has two or more parts that can be done without waiting on each other. Typical splits:

- One unit per repo, package, or feature area.
- Research next to implementation: one agent reads docs or an API while another writes code.
- Implementation next to review and testing.
- Docs and Code Graph updates next to code.
- Deployment/verification checks next to the build.

Give each subagent a non-overlapping file ownership map so parallel edits do not collide. Ask for findings or commits as the deliverable, and fold the results back yourself.

## Roles

| Role | Job | Output |
| --- | --- | --- |
| Coordinator | You. Plan the split, write the prompts, merge results, talk to William | The final answer or PRs |
| Explorer | Read code, docs or logs and answer one question | A short written finding |
| Implementer | Build one independent unit on its own branch | A PR or a pushed branch |
| Reviewer | Read another agent's diff against [[Coding Principles]] and the repo's `AGENTS.md` | A list of real issues |
| Tester | Run the change in the real app or a UI and report what broke | Steps, result, screenshots |

Give every non-trivial implementation a separate reviewer. A second agent catches what the author misses.

## Parallel tool calls

Slow sessions are usually waiting on serial round trips, not slow commands. Run independent tools together:

- Send independent tool calls in the same turn, or run them in one `execute` block with `Promise.allSettled` (OpenCode Code Mode). Do not make one shell call per turn when the calls do not depend on each other.
- Use `background: true` for dev servers, watchers, long test runs and builds, and keep working while they run.
- Run one combined check command, such as a repo's `tools/check.sh`, instead of separate formatter, linter and build calls.
- Use the built-in read, edit, glob and grep tools for file work instead of shell `cat`, `sed`, `find` or `rg`.
- Subagents run in the background already; start them early and collect results when they finish.

## How to start them in Devin

- Child sessions with `devin_session_create`: one session per independent unit, each on its own machine. Pass `notify_on_response=true` and do not poll.
- `run_workflow` when there are about five or more units, or a pipeline where one stage feeds the next. Invoke the `dynamic-workflows` skill first.
- The `testing_agent` tool for UI testing in the same checkout.

In other agents, use their subagent feature, such as the Task tool in Claude Code.

## Writing a subagent prompt

A subagent sees only its prompt. Include:

1. The repo as `owner/name` and the branch to start from.
2. William's request word for word, plus the slice this agent owns.
3. Facts you already found that it cannot find quickly itself.
4. The rules it must follow: read `agent-vault/AGENTS.md`, no Devin mentions or footers in commits and PRs, do not merge.
5. The deliverable: a PR link, a finding, or a test report.

Keep units independent. Two agents must never edit the same files. If unit B needs unit A's output, run them in sequence or as a workflow pipeline.

## After they finish

- Read each result, check the diff, and run the checks yourself before reporting.
- Send one short message to William with every PR link.
- Record anything reusable through [[Compound Memory]].
