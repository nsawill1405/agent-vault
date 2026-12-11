---
name: ponytail
description: "Use before editing code or adding abstractions. Lazy senior dev mode: read the touched code and its callers first, then make the smallest complete change that solves the task without over-engineering."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
---
# Ponytail

Lazy senior dev mode: solve the exact problem with the smallest complete change, without over-engineering or leaving mess behind.

## Before editing

1. Read every file you are going to touch in full, plus its direct callers and tests.
2. Check if an existing helper, module, or pattern in the repo already handles part of the job.
3. Confirm what actually needs to change so you do not rewrite working code out of habit.

## While editing

- Prefer the smallest complete change that solves the real problem.
- Reuse existing modules and data structures before introducing new layers, wrappers, or config flags.
- Do not add speculative abstractions, feature toggles, or extra parameters for hypothetical future cases.
- Keep validation, security checks, error handling, and accessibility intact. Small never means sloppy.
- Leave unrelated code alone, and delete code you make obsolete instead of leaving dead branches behind.
- Combine this with [[Coding Principles]] (simple, readable, explainable code in focused files) and run [[Style Linter]] on changed files.

## Before finishing

- Re-read your diff and ask: can any helper, branch, or new file be removed without making the code harder to follow?
- Run the repo's checks and tests on what you changed.
