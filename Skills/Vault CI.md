---
title: Vault CI
type: skill
name: vault-ci
description: Use when adding, changing or debugging CI for any project, when a repository needs checks, or when unsure where CI jobs run. Vault CI runs only on Vault runner nodes and never on GitHub Actions.
tags:
  - skill
  - vault-platform
  - ci
  - github
---

# Vault CI

Vault CI is the only CI for William's repositories. It runs in fresh hardened Linux containers on Vault runner nodes. GitHub is used for source hosting, pull requests, webhooks, check reporting and automated review, never for running CI.

## Where CI runs

- **Windows server (`agent-1`)** always runs Vault CI when its runner is online.
- **MacBook** runs Vault CI when the **MacBook container overflow** toggle is on in Dashboard > Machines, Docker Desktop is running and the `vault/ci:pass5` image is built (`npm run build:images:mac`).
- **Linux runner nodes** run Vault CI when online. Add them with the setup repo `nsawill1405/vault-runners` (`install-linux.sh`, systemd `vault-runner.service`, `/etc/vault-runner/runner.env` mode 600). The runner advertises `ci` only when the `vault/ci:pass5` image exists locally.
- All runners claim from the same durable queue, so CI still runs if one machine is busy or offline and another runner node is available.

## Never do CI on GitHub

- Never create or edit `.github/workflows/*` for builds, tests, releases or deployment.
- Never add `act`, GitHub-hosted runners, third-party CI services, or a workflow that calls back into Vault just to satisfy branch protection.
- GitHub check runs are reports posted by the control plane. They are not executed by GitHub.
- If a repository has no CI and needs it, add `vault-ci.yaml` instead of a GitHub Actions workflow.

## Adding CI to a repository

Create `vault-ci.yaml` at the repository root:

```yaml
version: 1
checks:
  - name: unit
    image: vault/ci:pass5
    commands:
      - npm test
```

- `version` must be `1`.
- `checks` is a list of jobs with `name`, approved `image`, `commands`, optional `needs`, `required` (default true), `artifacts` and `timeoutSeconds`.
- Approved images come from the control plane's `CI_ALLOWED_IMAGES`, normally `vault/ci:pass5`, `vault/general:pass2` and `vault/reviewer:pass2`.
- Jobs run with no internet egress, no secrets and no host mounts. Only the checked-out job workspace is mounted read-write. Checks that need package downloads from the network will fail; rely on tooling already in the approved image or vendor what you need.
- Required jobs that fail, skip or cancel make the run fail. A pull request merge requires checks to pass for the exact head SHA and a separate human approval for that same SHA.

## Debugging

- Dashboard > CI & reviews shows recent runs, automated reviews and check results.
- Admin API: `POST /api/ci/runs`, `GET /api/ci/runs`, `GET /api/ci/runs/:id`, `POST /api/ci/runs/:id/cancel`.
- If runs stay queued, check Dashboard > Machines for a runner with the `ci` capability, its Docker images and whether Git can clone the project's repository URL.
- Pull request webhooks need a public ingress; without one the 15-minute PR reconciliation schedule queues missed runs and reviews when GitHub is connected.
- Never auto-merge or auto-approve pull requests.
