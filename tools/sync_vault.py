#!/usr/bin/env python3
# Validates, commits, and syncs agent-vault with GitHub, and handles Devin session hooks.
#
# Usage:
#   python3 tools/sync_vault.py pull
#   python3 tools/sync_vault.py push [commit message]
#   python3 tools/sync_vault.py session-start
#   python3 tools/sync_vault.py session-end
#   python3 tools/sync_vault.py stop

import io
import json
import subprocess
import sys
import unittest
from pathlib import Path

import check_authorship
import style_lint
import sync_skills
import vault_lint
from vault_git import (
    AUTO_SYNC_VAULT_PATHS,
    GIT_NETWORK_TIMEOUT_SECONDS,
    ahead_of_origin_count,
    commit_paths,
    current_branch,
    has_staged_changes,
    run_git,
    split_nul_paths,
    stage_auto_sync_paths,
    stage_managed_paths,
)

RECENT_MEMORY_LIMIT = 5

AUTO_SYNC_PREFIXES = tuple(path + "/" for path in AUTO_SYNC_VAULT_PATHS)


def should_install_global_skills() -> bool:
    devin_config_dir = Path.home() / ".config" / "devin"
    return devin_config_dir.is_dir()


def validate_vault(vault_root: Path) -> list[str]:
    errors = []
    for finding in vault_lint.lint_vault(vault_root):
        errors.append(str(finding))

    tools_dir = vault_root / "tools"
    for python_file in style_lint.collect_files([str(tools_dir)]):
        for finding in style_lint.lint_file(python_file):
            errors.append(str(finding))

    tests_dir = tools_dir / "tests"
    suite = unittest.defaultTestLoader.discover(start_dir=str(tests_dir))
    output_buffer = io.StringIO()
    runner = unittest.TextTestRunner(stream=output_buffer)
    result = runner.run(suite)
    if not result.wasSuccessful():
        errors.append("tools unit tests failed:\n" + output_buffer.getvalue())

    return errors


def pull_vault(vault_root: Path, quiet_network_errors: bool = False) -> bool:
    fetch_result = run_git(vault_root, ["fetch", "origin", "main"], timeout_seconds=GIT_NETWORK_TIMEOUT_SECONDS)
    if fetch_result.returncode != 0:
        if not quiet_network_errors:
            sys.stderr.write("git fetch failed: " + fetch_result.stderr.strip() + "\n")
        return False

    behind_result = run_git(vault_root, ["rev-list", "--count", "HEAD..origin/main"])
    if behind_result.returncode != 0:
        return False

    behind_count = int(behind_result.stdout.strip() or "0")
    if behind_count == 0:
        return True

    rebase_result = run_git(
        vault_root,
        ["pull", "--rebase", "--autostash", "origin", "main"],
        timeout_seconds=GIT_NETWORK_TIMEOUT_SECONDS,
    )
    if rebase_result.returncode != 0:
        if not quiet_network_errors:
            sys.stderr.write("git pull --rebase failed: " + rebase_result.stderr.strip() + "\n")
        return False

    sync_skills.sync_skills(vault_root, install_global=should_install_global_skills())
    return True


def push_vault(vault_root: Path, message: str) -> int:
    branch = current_branch(vault_root)
    if branch != "main":
        sys.stderr.write("Vault is on branch '" + branch + "'. Switch to main before syncing, or open a PR instead.\n")
        return 1

    authorship_error = check_authorship.inspect_message_text(message)
    if authorship_error is not None:
        sys.stderr.write(authorship_error + "\n")
        return 1

    sync_skills.sync_skills(vault_root, install_global=should_install_global_skills())
    validation_errors = validate_vault(vault_root)
    if len(validation_errors) > 0:
        for error in validation_errors:
            sys.stderr.write(error + "\n")
        return 1

    stage_managed_paths(vault_root)
    if has_staged_changes(vault_root):
        commit_result = run_git(vault_root, ["commit", "-m", message])
        if commit_result.returncode != 0:
            sys.stderr.write("git commit failed: " + commit_result.stderr.strip() + "\n")
            return 1

    if ahead_of_origin_count(vault_root) == 0:
        print("Vault is clean and already synced with origin/main.")
        return 0

    if not pull_vault(vault_root, quiet_network_errors=False):
        return 1

    push_result = run_git(vault_root, ["push", "origin", "main"], timeout_seconds=GIT_NETWORK_TIMEOUT_SECONDS)
    if push_result.returncode != 0:
        sys.stderr.write("git push failed: " + push_result.stderr.strip() + "\n")
        return 1

    print("Synced vault changes to origin/main.")
    return 0


def list_recent_memory_notes(vault_root: Path) -> list[str]:
    memory_dir = vault_root / "Memory"
    if not memory_dir.is_dir():
        return []

    candidates = []
    for path in memory_dir.rglob("*.md"):
        if path.name == "Memory Index.md":
            continue
        stat = path.stat()
        candidates.append((stat.st_mtime, path.stem))

    candidates.sort(reverse=True)
    titles = []
    for _, stem in candidates[:RECENT_MEMORY_LIMIT]:
        titles.append(stem)
    return titles


def list_william_notes(vault_root: Path) -> list[str]:
    william_dir = vault_root / "William"
    if not william_dir.is_dir():
        return []
    notes = []
    primary = william_dir / "William North.md"
    if primary.is_file():
        notes.append("William/William North.md")
    for path in sorted(william_dir.glob("*.md")):
        if path.name == "William North.md":
            continue
        notes.append("William/" + path.name)
    return notes


def list_skill_names(vault_root: Path) -> list[str]:
    skills_dir = vault_root / "Skills"
    if not skills_dir.is_dir():
        return []
    names = []
    for path in sorted(skills_dir.glob("*.md")):
        names.append(path.stem)
    return names


def find_repo_code_graph(start_dir: Path) -> tuple[Path | None, list[str]]:
    current = start_dir.resolve()
    for directory in [current, *current.parents]:
        code_graph_dir = directory / "Code Graph"
        if code_graph_dir.is_dir():
            notes = []
            for path in sorted(code_graph_dir.glob("*.md")):
                notes.append(path.name)
            return code_graph_dir, notes
        if (directory / ".git").exists():
            break
    return None, []


def build_session_context(vault_root: Path, cwd: Path | None = None) -> str:
    memory_dir = vault_root / "Memory"
    note_count = 0
    if memory_dir.is_dir():
        for path in memory_dir.rglob("*.md"):
            if path.name != "Memory Index.md":
                note_count = note_count + 1

    recent_titles = list_recent_memory_notes(vault_root)
    william_notes = list_william_notes(vault_root)
    skill_names = list_skill_names(vault_root)
    working_dir = cwd if cwd is not None else Path.cwd()
    code_graph_dir, code_graph_notes = find_repo_code_graph(working_dir)

    parts = [
        "agent-vault synced at " + str(vault_root) + " (" + str(note_count) + " memory note(s)).",
    ]
    if len(william_notes) > 0:
        parts.append(
            "IMMEDIATE STARTUP REQUIRED: read EVERY file in William/ before planning or editing: "
            + ", ".join(william_notes)
            + "."
        )
    else:
        parts.append("IMMEDIATE STARTUP REQUIRED: read every file in William/ before planning or editing.")

    if code_graph_dir is not None:
        note_list = ", ".join(code_graph_notes) if len(code_graph_notes) > 0 else "check folder contents"
        parts.append(
            "IMMEDIATE CODE GRAPH: this repository has a Code Graph at "
            + str(code_graph_dir)
            + "; read it immediately before exploring code ("
            + note_list
            + ")."
        )
    else:
        parts.append(
            "Check if the active repository has a Code Graph/ folder and read it immediately when present "
            "(or bootstrap it with /code-graph)."
        )

    if len(skill_names) > 0:
        parts.append(
            "Available vault skills (check before starting AND halfway through work, and use every relevant skill): "
            + ", ".join(skill_names)
            + "."
        )
    if len(recent_titles) > 0:
        parts.append("Recent memory notes: " + ", ".join(recent_titles) + ".")

    parts.append(
        "Check Memory/Memory Index.md and relevant Memory/*.md notes BEFORE starting work AND halfway through "
        "whenever new topics or questions arise. "
        "Split independent work across parallel subagents with /parallel-agents, "
        "keep changes minimal and clean with /ponytail, "
        "record lessons with /compound-memory, and write reusable procedures as skills with /writing-skills. "
        "After creating, deleting, renaming or publishing a repo, "
        "update the GitHub profile README with /profile-readme. "
        "Never add Devin co-author trailers or mention Devin in commits, PRs, or comments."
    )
    return " ".join(parts)


def handle_session_start(vault_root: Path) -> int:
    if current_branch(vault_root) == "main":
        try:
            pull_vault(vault_root, quiet_network_errors=True)
        except subprocess.TimeoutExpired as error:
            sys.stderr.write("agent-vault pull timed out during session-start: " + str(error) + "\n")

    sync_skills.sync_skills(vault_root, install_global=should_install_global_skills())
    payload = {
        "hookSpecificOutput": {
            "hookEventName": "SessionStart",
            "additionalContext": build_session_context(vault_root),
        }
    }
    print(json.dumps(payload))
    return 0


def dirty_status_paths(vault_root: Path) -> list[str]:
    status_result = run_git(
        vault_root,
        ["status", "--porcelain", "--no-renames", "--untracked-files=all", "-z"],
    )
    if status_result.returncode != 0:
        return []

    paths = []
    for record in split_nul_paths(status_result.stdout):
        if len(record) >= 4:
            paths.append(record[3:])
    return paths


def has_dirty_auto_sync_files(vault_root: Path) -> bool:
    for path in dirty_status_paths(vault_root):
        if path.startswith(AUTO_SYNC_PREFIXES):
            return True
    return False


def has_dirty_non_auto_sync_files(vault_root: Path) -> bool:
    for path in dirty_status_paths(vault_root):
        if not path.startswith(AUTO_SYNC_PREFIXES):
            return True
    return False


def auto_sync_vault(vault_root: Path) -> str | None:
    if current_branch(vault_root) != "main":
        return None
    if ahead_of_origin_count(vault_root) > 0:
        return (
            "Automatic vault sync skipped because main already has local commits. "
            + "Review them, then run tools/sync_vault.py push manually if they belong on main."
        )
    if not has_dirty_auto_sync_files(vault_root):
        return None
    if has_dirty_non_auto_sync_files(vault_root):
        return (
            "Automatic vault sync skipped because unrelated vault changes are present. "
            + "Commit them on a branch or clean the checkout, then sync again."
        )

    try:
        sync_skills.sync_skills(vault_root, install_global=should_install_global_skills())
        validation_errors = validate_vault(vault_root)
        if len(validation_errors) > 0:
            return (
                "Automatic vault sync skipped because validation failed. "
                + "Run tools/sync_vault.py push after fixing the vault."
            )

        auto_sync_paths = stage_auto_sync_paths(vault_root)
        if len(auto_sync_paths) == 0:
            return "Automatic vault sync skipped because the memory-sync folders are missing."

        if has_staged_changes(vault_root, auto_sync_paths):
            commit_result = commit_paths(vault_root, "Update vault memory notes", auto_sync_paths)
            if commit_result.returncode != 0:
                return "Automatic vault sync could not commit the vault notes. Run tools/sync_vault.py push manually."

        if ahead_of_origin_count(vault_root) > 0:
            if not pull_vault(vault_root, quiet_network_errors=True):
                return "Automatic vault sync could not pull origin/main. Run tools/sync_vault.py push manually."
            push_result = run_git(vault_root, ["push", "origin", "main"], timeout_seconds=GIT_NETWORK_TIMEOUT_SECONDS)
            if push_result.returncode != 0:
                return "Automatic vault sync could not push origin/main. Run tools/sync_vault.py push manually."
    except subprocess.TimeoutExpired:
        return "Automatic vault sync timed out. Run tools/sync_vault.py push manually."

    return None


def handle_session_end(vault_root: Path) -> int:
    auto_sync_vault(vault_root)
    return 0


def stop_hook_is_active() -> bool:
    try:
        payload = json.load(sys.stdin)
    except (json.JSONDecodeError, OSError, UnicodeDecodeError):
        return False
    if not isinstance(payload, dict):
        return False
    return bool(payload.get("stop_hook_active"))


def handle_stop(vault_root: Path) -> int:
    sync_error = auto_sync_vault(vault_root)
    if sync_error is not None and not stop_hook_is_active():
        payload = {
            "decision": "block",
            "reason": sync_error + " This stop hook blocks only once.",
        }
        print(json.dumps(payload))
    return 0


def main() -> None:
    vault_root = Path(__file__).resolve().parent.parent
    command = sys.argv[1] if len(sys.argv) > 1 else "pull"

    if command == "pull":
        ok = pull_vault(vault_root, quiet_network_errors=False)
        sys.exit(0 if ok else 1)

    if command == "push":
        message = " ".join(sys.argv[2:]).strip()
        if message == "":
            message = "Update vault memory notes"
        sys.exit(push_vault(vault_root, message))

    if command == "session-start":
        sys.exit(handle_session_start(vault_root))

    if command == "session-end":
        sys.exit(handle_session_end(vault_root))

    if command == "stop":
        sys.exit(handle_stop(vault_root))

    sys.stderr.write("Unknown command: " + command + "\n")
    sys.exit(1)


if __name__ == "__main__":
    main()
