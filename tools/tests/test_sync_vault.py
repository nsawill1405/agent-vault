import contextlib
import io
import json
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
