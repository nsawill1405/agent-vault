# CI and runners

- Vault CI is the only CI. Jobs declared in `vault-ci.yaml` run in fresh hardened containers on Vault runner nodes: the Windows server, the MacBook when the **MacBook container overflow** toggle is on and the CI image is built, and any joined Linux runner. See [[Vault CI]].
- Never create, edit or rely on GitHub Actions workflows (`.github/workflows`) or any other GitHub-hosted CI. GitHub is only for source hosting, pull requests, webhooks, check reporting and automated review. Do not add GitHub Actions for builds, tests or deployment.
- If a repository needs checks, add or update `vault-ci.yaml` with approved images (`vault/ci:pass5`, or another image in `CI_ALLOWED_IMAGES`). CI jobs have no internet egress or secrets; do not write checks that assume package downloads or credentials.
- Runner nodes join through `nsawill1405/vault-runners` for Linux. A runner advertises only the capabilities its local Docker images and configuration support.
