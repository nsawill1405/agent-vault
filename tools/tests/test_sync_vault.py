import contextlib
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import sync_vault


class PushVaultTests(unittest.TestCase):
    def test_refuses_to_sync_from_a_topic_branch(self):
        with tempfile.TemporaryDirectory() as folder:
            subprocess.run(["git", "init", "-q", "-b", "topic", folder], check=True)
            result = sync_vault.push_vault(Path(folder), "Record lesson")
            self.assertEqual(result, 1)


class SessionStartTests(unittest.TestCase):
    def run_session_start(self, branch):
        output = io.StringIO()
        with tempfile.TemporaryDirectory() as folder:
            with (
                mock.patch.object(sync_vault, "current_branch", return_value=branch),
                mock.patch.object(sync_vault, "pull_vault", return_value=True) as pull,
                mock.patch.object(sync_vault.sync_skills, "sync_skills"),
                contextlib.redirect_stdout(output),
            ):
                result = sync_vault.handle_session_start(Path(folder))
        self.assertEqual(result, 0)
        return pull

    def test_pulls_only_on_main(self):
        self.assertEqual(self.run_session_start("main").call_count, 1)
        self.assertEqual(self.run_session_start("topic").call_count, 0)

    def test_session_context_lists_all_william_notes_skills_and_code_graph(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            vault = root / "vault"
            (vault / "William").mkdir(parents=True)
            (vault / "William" / "William North.md").write_text("# William\n", encoding="utf-8")
            (vault / "William" / "Coding Principles.md").write_text("# Coding\n", encoding="utf-8")
            (vault / "Skills").mkdir()
            (vault / "Skills" / "Ponytail.md").write_text("# Ponytail\n", encoding="utf-8")
            (vault / "Memory").mkdir()
            (vault / "Memory" / "Web.md").write_text("# Web\n", encoding="utf-8")

            repo = root / "project"
            (repo / ".git").mkdir(parents=True)
            (repo / "Code Graph").mkdir()
            (repo / "Code Graph" / "Overview.md").write_text("# Overview\n", encoding="utf-8")

            context = sync_vault.build_session_context(vault, cwd=repo)

        self.assertIn("William/William North.md", context)
        self.assertIn("William/Coding Principles.md", context)
        self.assertLess(
            context.index("William/William North.md"),
            context.index("William/Coding Principles.md"),
        )
        self.assertIn("Ponytail", context)
        self.assertIn("Code Graph", context)
        self.assertIn("1 note(s)", context)
        self.assertNotIn("Overview.md", context)
        self.assertIn("halfway through", context)


class AutoSyncTests(unittest.TestCase):
    def test_existing_local_commits_require_manual_review(self):
        with (
            mock.patch.object(sync_vault, "current_branch", return_value="main"),
            mock.patch.object(sync_vault, "ahead_of_origin_count", return_value=1),
            mock.patch.object(sync_vault.sync_skills, "sync_skills") as sync_skills,
        ):
            error = sync_vault.auto_sync_vault(Path("."))

        self.assertIn("already has local commits", error)
        self.assertEqual(sync_skills.call_count, 0)


class AutoSyncIntegrationTests(unittest.TestCase):
    def make_repo(self, folder):
        root = Path(folder)
        bare = root / "origin.git"
        work = root / "work"

        def git(cwd, *args):
            return subprocess.run(
                [
                    "git",
                    "-c",
                    "user.name=Test User",
                    "-c",
                    "user.email=test@users.noreply.github.com",
                    *args,
                ],
                cwd=cwd,
                capture_output=True,
                text=True,
                check=True,
            ).stdout.strip()

        git(root, "init", "-q", "--bare", str(bare))
        git(root, "init", "-q", "-b", "main", str(work))
        (work / "README.md").write_text("base\n", encoding="utf-8")
        git(work, "add", "README.md")
        git(work, "commit", "-qm", "base")
        git(work, "remote", "add", "origin", str(bare))
        git(work, "push", "-q", "-u", "origin", "main")
        return bare, work, git

    def run_auto_sync(self):
        environment = {
            "GIT_AUTHOR_NAME": "Test User",
            "GIT_AUTHOR_EMAIL": "test@users.noreply.github.com",
            "GIT_COMMITTER_NAME": "Test User",
            "GIT_COMMITTER_EMAIL": "test@users.noreply.github.com",
        }
        with (
            mock.patch.dict(os.environ, environment),
            mock.patch.object(sync_vault, "validate_vault", return_value=[]),
            mock.patch.object(sync_vault.sync_skills, "sync_skills"),
        ):
            return sync_vault.auto_sync_vault(self.work)

    def test_auto_sync_pushes_memory_in_a_clean_checkout(self):
        with tempfile.TemporaryDirectory() as folder:
            bare, self.work, git = self.make_repo(folder)
            (self.work / "Memory").mkdir()
            (self.work / "Memory" / "Topic.md").write_text("memory\n", encoding="utf-8")

            error = self.run_auto_sync()

            self.assertIsNone(error)
            committed = git(self.work, "show", "--name-only", "--format=", "HEAD").splitlines()
            self.assertEqual(committed, ["Memory/Topic.md"])
            self.assertEqual(git(self.work, "rev-parse", "HEAD"), git(bare, "rev-parse", "main"))

    def test_auto_sync_refuses_unrelated_vault_changes(self):
        with tempfile.TemporaryDirectory() as folder:
            bare, self.work, git = self.make_repo(folder)
            (self.work / "Memory").mkdir()
            (self.work / "Memory" / "Topic.md").write_text("memory\n", encoding="utf-8")
            (self.work / "README.md").write_text("structural\n", encoding="utf-8")
            git(self.work, "add", "README.md")
            original_head = git(self.work, "rev-parse", "HEAD")

            error = self.run_auto_sync()

            self.assertIn("unrelated vault changes", error)
            self.assertEqual(git(self.work, "rev-parse", "HEAD"), original_head)
            self.assertEqual(git(bare, "rev-parse", "main"), original_head)
            self.assertEqual(
                git(self.work, "status", "--porcelain", "--untracked-files=normal"),
                "M  README.md\n?? Memory/",
            )


class DirtyAutoSyncFileTests(unittest.TestCase):
    def test_memory_and_generated_skill_paths_trigger_sync(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)

            self.assertFalse(sync_vault.has_dirty_auto_sync_files(repo))
            (repo / "README.md").write_text("structural\n", encoding="utf-8")
            self.assertFalse(sync_vault.has_dirty_auto_sync_files(repo))

            (repo / "Memory").mkdir()
            (repo / "Memory" / "Café.md").write_text("memory\n", encoding="utf-8")
            self.assertTrue(sync_vault.has_dirty_auto_sync_files(repo))

        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(["git", "init", "-q", folder], check=True)
            skill_dir = repo / ".devin" / "skills" / "example"
            skill_dir.mkdir(parents=True)
            (skill_dir / "SKILL.md").write_text("export\n", encoding="utf-8")
            self.assertTrue(sync_vault.has_dirty_auto_sync_files(repo))


class StopHookTests(unittest.TestCase):
    def run_stop(self, stop_hook_active):
        output = io.StringIO()
        stdin = io.StringIO(json.dumps({"stop_hook_active": stop_hook_active}))
        with (
            mock.patch.object(sync_vault, "auto_sync_vault", return_value="sync failed"),
            mock.patch.object(sys, "stdin", stdin),
            contextlib.redirect_stdout(output),
        ):
            result = sync_vault.handle_stop(Path("."))
        self.assertEqual(result, 0)
        return output.getvalue()

    def test_first_stop_failure_blocks_once_with_reason(self):
        output = self.run_stop(False)
        payload = json.loads(output)
        self.assertEqual(payload["decision"], "block")
        self.assertIn("sync failed", payload["reason"])

    def test_repeat_stop_failure_does_not_loop(self):
        self.assertEqual(self.run_stop(True), "")


if __name__ == "__main__":
    unittest.main()
