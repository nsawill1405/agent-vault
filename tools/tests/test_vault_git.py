import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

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
                "Skills/agent/Compound Memory.md",
                ".devin/skills/compound-memory/SKILL.md",
                "tools/vault_lint.py",
                "README.md",
            ):
                path = repo / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("change\n", encoding="utf-8")

            staged_paths = vault_git.stage_auto_sync_paths(repo)
            result = subprocess.run(
                ["git", "diff", "--cached", "--name-only"],
                cwd=folder,
                capture_output=True,
                text=True,
                check=True,
            )

        self.assertEqual(staged_paths, vault_git.AUTO_SYNC_VAULT_PATHS)
        self.assertEqual(
            sorted(result.stdout.splitlines()),
            [
                ".devin/skills/compound-memory/SKILL.md",
                "Memory/Topic.md",
                "Skills/agent/Compound Memory.md",
                "William/William North.md",
            ],
        )

    def test_staged_changes_can_be_scoped_to_auto_sync_paths(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            (repo / "Memory").mkdir()
            (repo / "README.md").write_text("structural\n", encoding="utf-8")
            subprocess.run(["git", "add", "README.md"], cwd=folder, check=True)

            self.assertTrue(vault_git.has_staged_changes(repo))
            self.assertFalse(vault_git.has_staged_changes(repo, ["Memory"]))

            (repo / "Memory" / "Topic.md").write_text("memory\n", encoding="utf-8")
            subprocess.run(["git", "add", "Memory"], cwd=folder, check=True)
            self.assertTrue(vault_git.has_staged_changes(repo, ["Memory"]))

    def test_commit_paths_leaves_unrelated_staged_changes_out(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            (repo / "Memory").mkdir()
            (repo / "README.md").write_text("base\n", encoding="utf-8")
            subprocess.run(["git", "add", "README.md"], cwd=folder, check=True)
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

            (repo / "README.md").write_text("structural\n", encoding="utf-8")
            (repo / "Memory" / "Topic.md").write_text("memory\n", encoding="utf-8")
            subprocess.run(["git", "add", "README.md", "Memory"], cwd=folder, check=True)
            environment = os.environ.copy()
            environment.update(
                {
                    "GIT_AUTHOR_NAME": "Test User",
                    "GIT_AUTHOR_EMAIL": "test@users.noreply.github.com",
                    "GIT_COMMITTER_NAME": "Test User",
                    "GIT_COMMITTER_EMAIL": "test@users.noreply.github.com",
                }
            )
            with mock.patch.object(vault_git, "git_environment", return_value=environment):
                commit_result = vault_git.commit_paths(repo, "memory", ["Memory"])
            self.assertEqual(commit_result.returncode, 0, commit_result.stderr)

            committed = subprocess.run(
                ["git", "show", "--name-only", "--format=", "HEAD"],
                cwd=folder,
                capture_output=True,
                text=True,
                check=True,
            ).stdout.splitlines()
            status = subprocess.run(
                ["git", "status", "--porcelain"],
                cwd=folder,
                capture_output=True,
                text=True,
                check=True,
            ).stdout

        self.assertEqual(committed, ["Memory/Topic.md"])
        self.assertEqual(status, "M  README.md\n")


if __name__ == "__main__":
    unittest.main()
