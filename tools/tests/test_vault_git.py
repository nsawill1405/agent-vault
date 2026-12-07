import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import vault_git


class GitAuthorEnvironmentTests(unittest.TestCase):
    def test_reads_only_git_identity_exports(self):
        with tempfile.TemporaryDirectory() as folder:
            author_file = Path(folder) / "git_author"
            author_file.write_text(
                "export GIT_AUTHOR_NAME='William North'\n"
                "export GIT_AUTHOR_EMAIL=user@users.noreply.github.com\n"
                "export GIT_COMMITTER_NAME=\"William North\"\n"
                "export GIT_COMMITTER_EMAIL=user@users.noreply.github.com\n"
                "export DEVIN_SESSION_ID=ignored\n",
                encoding="utf-8",
            )

            values = vault_git.read_git_author_environment(author_file)

        self.assertEqual(
            values,
            {
                "GIT_AUTHOR_NAME": "William North",
                "GIT_AUTHOR_EMAIL": "user@users.noreply.github.com",
                "GIT_COMMITTER_NAME": "William North",
                "GIT_COMMITTER_EMAIL": "user@users.noreply.github.com",
            },
        )
        self.assertNotIn("DEVIN_SESSION_ID", values)

    def test_ignores_comments_and_malformed_exports(self):
        with tempfile.TemporaryDirectory() as folder:
            author_file = Path(folder) / "git_author"
            author_file.write_text(
                "# export GIT_AUTHOR_NAME=Wrong\n"
                "GIT_AUTHOR_EMAIL=not-exported@users.noreply.github.com\n"
                "export GIT_AUTHOR_NAME='William North'\n",
                encoding="utf-8",
            )

            values = vault_git.read_git_author_environment(author_file)

        self.assertEqual(values, {"GIT_AUTHOR_NAME": "William North"})


class AutoSyncStagingTests(unittest.TestCase):
    def test_auto_sync_stages_only_memory_preferences_skills_and_exports(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            for relative in (
                "Memory/Topic.md",
                "William/William North.md",
                "Skills/Compound Memory.md",
                ".devin/skills/compound-memory/SKILL.md",
                "tools/vault_lint.py",
                "README.md",
            ):
                path = repo / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("change\n", encoding="utf-8")

            vault_git.stage_auto_sync_paths(repo)
            result = subprocess.run(
                ["git", "diff", "--cached", "--name-only"],
                cwd=folder,
                capture_output=True,
                text=True,
                check=True,
            )

        self.assertEqual(
            sorted(result.stdout.splitlines()),
            [
                ".devin/skills/compound-memory/SKILL.md",
                "Memory/Topic.md",
                "Skills/Compound Memory.md",
                "William/William North.md",
            ],
        )

    def test_unrelated_staged_paths_are_detected(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            (repo / "Memory").mkdir()
            (repo / "Memory" / "Topic.md").write_text("change\n", encoding="utf-8")
            (repo / "README.md").write_text("change\n", encoding="utf-8")

            subprocess.run(["git", "add", "Memory/Topic.md"], cwd=folder, check=True)
            self.assertFalse(vault_git.has_unrelated_staged_paths(repo))
            subprocess.run(["git", "add", "README.md"], cwd=folder, check=True)
            self.assertTrue(vault_git.has_unrelated_staged_paths(repo))

    def test_unrelated_ahead_commits_are_detected(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", "-b", "main", folder], check=True)

            def commit_file(relative, message):
                path = repo / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(message + "\n", encoding="utf-8")
                subprocess.run(["git", "add", relative], cwd=folder, check=True)
                subprocess.run(
                    [
                        "git",
                        "-c",
                        "user.name=Test User",
                        "-c",
                        "user.email=test@users.noreply.github.com",
                        "commit",
                        "-qm",
                        message,
                    ],
                    cwd=folder,
                    check=True,
                )

            commit_file("README.md", "base")
            subprocess.run(
                ["git", "update-ref", "refs/remotes/origin/main", "HEAD"],
                cwd=folder,
                check=True,
            )
            commit_file("README.md", "structural")
            self.assertTrue(vault_git.has_unrelated_ahead_paths(repo))

            subprocess.run(
                ["git", "reset", "-q", "--hard", "refs/remotes/origin/main"],
                cwd=folder,
                check=True,
            )
            commit_file("Memory/Topic.md", "memory")
            self.assertFalse(vault_git.has_unrelated_ahead_paths(repo))

            subprocess.run(
                ["git", "reset", "-q", "--hard", "refs/remotes/origin/main"],
                cwd=folder,
                check=True,
            )
            commit_file("README.md", "structural")
            commit_file("README.md", "base")
            self.assertTrue(vault_git.has_unrelated_ahead_paths(repo))

    def test_remote_only_edits_do_not_block_ahead_paths(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", "-b", "main", folder], check=True)

            def git(*args):
                return subprocess.run(
                    ["git", *args],
                    cwd=folder,
                    capture_output=True,
                    text=True,
                    check=True,
                ).stdout.strip()

            def commit_file(relative, message):
                path = repo / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(message + "\n", encoding="utf-8")
                git("add", relative)
                git(
                    "-c",
                    "user.name=Test User",
                    "-c",
                    "user.email=test@users.noreply.github.com",
                    "commit",
                    "-qm",
                    message,
                )

            commit_file("README.md", "base")
            base_sha = git("rev-parse", "HEAD")
            git("update-ref", "refs/remotes/origin/main", base_sha)
            commit_file("README.md", "remote structural")
            git("update-ref", "refs/remotes/origin/main", "HEAD")
            git("reset", "-q", "--hard", base_sha)
            commit_file("Memory/Topic.md", "memory")

            self.assertFalse(vault_git.has_unrelated_ahead_paths(repo))

    def test_merge_commit_paths_are_checked_against_first_parent(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", "-b", "main", folder], check=True)

            def git(*args):
                return subprocess.run(
                    [
                        "git",
                        "-c",
                        "user.name=Test User",
                        "-c",
                        "user.email=test@users.noreply.github.com",
                        *args,
                    ],
                    cwd=folder,
                    capture_output=True,
                    text=True,
                    check=True,
                ).stdout.strip()

            def commit_file(relative, message):
                path = repo / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(message + "\n", encoding="utf-8")
                git("add", relative)
                git("commit", "-qm", message)

            commit_file("README.md", "base")
            git("update-ref", "refs/remotes/origin/main", "HEAD")
            git("checkout", "-q", "-b", "side")
            commit_file("tools/note.md", "structural")
            git("checkout", "-q", "main")
            commit_file("Memory/Topic.md", "memory")
            git("merge", "-q", "--no-ff", "-m", "merge side", "side")

            self.assertTrue(vault_git.has_unrelated_ahead_paths(repo))

    def test_rename_into_memory_still_flags_unrelated_source(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            (repo / "tools").mkdir()
            (repo / "Memory").mkdir()
            (repo / "tools" / "note.md").write_text("change\n", encoding="utf-8")
            subprocess.run(["git", "add", "tools/note.md"], cwd=folder, check=True)
            subprocess.run(
                [
                    "git",
                    "-c",
                    "user.name=Test User",
                    "-c",
                    "user.email=test@users.noreply.github.com",
                    "commit",
                    "-qm",
                    "base",
                ],
                cwd=folder,
                check=True,
            )

            subprocess.run(["git", "mv", "tools/note.md", "Memory/note.md"], cwd=folder, check=True)
            self.assertTrue(vault_git.has_unrelated_staged_paths(repo))

    def test_accented_memory_note_names_are_allowed(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            (repo / "Memory").mkdir()
            (repo / "Memory" / "Café.md").write_text("change\n", encoding="utf-8")
            subprocess.run(["git", "add", "Memory/Café.md"], cwd=folder, check=True)

            self.assertFalse(vault_git.has_unrelated_staged_paths(repo))


if __name__ == "__main__":
    unittest.main()
