# Git helpers for syncing agent-vault with GitHub. Used by sync_vault.py.

import os
import re
import shlex
import subprocess
from pathlib import Path

GIT_NETWORK_TIMEOUT_SECONDS = 15
GIT_LOCAL_TIMEOUT_SECONDS = 10

MANAGED_VAULT_PATHS = [
    "Memory",
    "William",
    "Skills",
    "tools",
    ".devin",
    ".devin-plugin",
    ".github",
    ".gitignore",
    ".pre-commit-config.yaml",
    "AGENTS.md",
    "CLAUDE.md",
    "Home.md",
    "README.md",
    "hooks.json",
]

AUTO_SYNC_VAULT_PATHS = [
    "Memory",
    "William",
    "Skills",
    ".devin/skills",
]

AUTO_SYNC_VAULT_PREFIXES = tuple(path + "/" for path in AUTO_SYNC_VAULT_PATHS)


def read_git_author_environment(author_file: Path) -> dict[str, str]:
    values = {}
    assignment_pattern = re.compile(r"^export\s+(GIT_(?:AUTHOR|COMMITTER)_(?:NAME|EMAIL))=(.*)$")
    for line in author_file.read_text(encoding="utf-8").splitlines():
        match = assignment_pattern.match(line.strip())
        if match is None:
            continue
        try:
            value = shlex.split(match.group(2))[0]
        except (ValueError, IndexError):
            continue
        values[match.group(1)] = value
    return values


def git_environment() -> dict[str, str]:
    environment = os.environ.copy()
    author_file = Path("/opt/.devin/git_author")
    if author_file.is_file():
        environment.update(read_git_author_environment(author_file))
    return environment


def run_git(
    vault_root: Path,
    args: list[str],
    timeout_seconds: int = GIT_LOCAL_TIMEOUT_SECONDS,
) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", *args],
        cwd=str(vault_root),
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=timeout_seconds,
        check=False,
        env=git_environment(),
    )


def stage_existing_paths(vault_root: Path, relative_paths: list[str]) -> None:
    existing = []
    for relative_path in relative_paths:
        candidate = vault_root / relative_path
        if candidate.exists():
            existing.append(relative_path)
    if len(existing) > 0:
        run_git(vault_root, ["add", "--", *existing])


def stage_managed_paths(vault_root: Path) -> None:
    stage_existing_paths(vault_root, MANAGED_VAULT_PATHS)


def stage_auto_sync_paths(vault_root: Path) -> None:
    stage_existing_paths(vault_root, AUTO_SYNC_VAULT_PATHS)


def split_nul_paths(output: str) -> list[str]:
    return [path for path in output.split("\0") if path != ""]


def staged_paths(vault_root: Path) -> list[str]:
    diff_result = run_git(vault_root, ["diff", "--cached", "--name-only", "--no-renames", "-z"])
    if diff_result.returncode != 0:
        return []
    return split_nul_paths(diff_result.stdout)


def has_unrelated_staged_paths(vault_root: Path) -> bool:
    for path in staged_paths(vault_root):
        if not path.startswith(AUTO_SYNC_VAULT_PREFIXES):
            return True
    return False


def commit_diff_paths(vault_root: Path, commit: str) -> list[str]:
    parent_result = run_git(vault_root, ["rev-parse", "--verify", commit + "^1"])
    if parent_result.returncode == 0:
        parent = parent_result.stdout.strip()
        diff_result = run_git(
            vault_root,
            ["diff", "--name-only", "--no-renames", "-z", parent, commit],
        )
    else:
        diff_result = run_git(
            vault_root,
            [
                "diff-tree",
                "--root",
                "--no-commit-id",
                "--name-only",
                "--no-renames",
                "-z",
                "-r",
                commit,
            ],
        )
    if diff_result.returncode != 0:
        return []
    return split_nul_paths(diff_result.stdout)


def ahead_of_origin_paths(vault_root: Path) -> list[str]:
    commits_result = run_git(vault_root, ["rev-list", "origin/main..HEAD"])
    if commits_result.returncode != 0:
        return []

    paths = set()
    for commit in commits_result.stdout.splitlines():
        paths.update(commit_diff_paths(vault_root, commit))
    return sorted(paths)


def has_unrelated_ahead_paths(vault_root: Path) -> bool:
    for path in ahead_of_origin_paths(vault_root):
        if not path.startswith(AUTO_SYNC_VAULT_PREFIXES):
            return True
    return False


def has_staged_changes(vault_root: Path) -> bool:
    diff_result = run_git(vault_root, ["diff", "--cached", "--quiet"])
    return diff_result.returncode != 0


def ahead_of_origin_count(vault_root: Path) -> int:
    ahead_result = run_git(vault_root, ["rev-list", "--count", "origin/main..HEAD"])
    if ahead_result.returncode != 0:
        return 0
    return int(ahead_result.stdout.strip() or "0")


def current_branch(vault_root: Path) -> str:
    branch_result = run_git(vault_root, ["rev-parse", "--abbrev-ref", "HEAD"])
    return branch_result.stdout.strip()
