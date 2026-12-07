import json
import unittest
from pathlib import Path


VAULT_ROOT = Path(__file__).resolve().parent.parent.parent


class HooksFileTests(unittest.TestCase):
    def test_hooks_reference_existing_scripts_and_supported_events(self):
        hooks_path = VAULT_ROOT / "hooks.json"
        hooks = json.loads(hooks_path.read_text(encoding="utf-8"))

        self.assertEqual(set(hooks), {"PreToolUse", "PostToolUse", "SessionStart", "Stop"})
        referenced_scripts = {
            "check_authorship.py",
            "post_edit_check.py",
            "sync_vault.py",
        }
        for entries in hooks.values():
            self.assertGreater(len(entries), 0)
            for entry in entries:
                self.assertIn("matcher", entry)
                self.assertEqual(len(entry["hooks"]), 1)
                hook = entry["hooks"][0]
                self.assertEqual(hook["type"], "command")
                self.assertIn("command", hook)
                self.assertGreater(hook["timeout"], 0)
                for platform in ("linux", "osx", "windows"):
                    self.assertIn(platform, hook)

        serialized = hooks_path.read_text(encoding="utf-8")
        for script in referenced_scripts:
            self.assertIn(script, serialized)
            self.assertTrue((VAULT_ROOT / "tools" / script).is_file())

    def test_edit_hook_matches_only_edit_and_write_tools(self):
        import re

        hooks = json.loads((VAULT_ROOT / "hooks.json").read_text(encoding="utf-8"))
        matcher = hooks["PostToolUse"][0]["matcher"]
        pattern = re.compile(matcher)
        self.assertIsNotNone(pattern.fullmatch("edit"))
        self.assertIsNotNone(pattern.fullmatch("write"))
        self.assertIsNone(pattern.fullmatch("write_to_process"))
        self.assertIsNone(pattern.fullmatch("MultiEdit"))


if __name__ == "__main__":
    unittest.main()
