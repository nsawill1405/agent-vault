import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import sync_roblox_agents_md


class LongBracketTest(unittest.TestCase):
    def test_plain_text_uses_minimum_level(self):
        source = sync_roblox_agents_md.build_module_source("hello\n")
        self.assertIn("return [==[\n", source)

    def test_wikilink_text_still_uses_minimum_level(self):
        source = sync_roblox_agents_md.build_module_source("see [[Note]]\n")
        self.assertIn("return [==[\n", source)

    def test_deeper_closer_raises_level(self):
        source = sync_roblox_agents_md.build_module_source("close ]==] here\n")
        self.assertIn("return [===[\n", source)


class SyncProjectTest(unittest.TestCase):
    def test_writes_module_and_second_run_is_clean(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            markdown = "# Notes\n\nSee [[Systems]].\n"
            (root / "AGENTS.md").write_text(markdown, encoding="utf-8")

            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                wrote = sync_roblox_agents_md.sync_project(root)
            self.assertTrue(wrote)

            target = root / "ServerStorage" / "AGENTS.md.luau"
            source = target.read_text(encoding="utf-8")
            self.assertIn("return [==[\n", source)
            self.assertIn(markdown, source)

            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                wrote_again = sync_roblox_agents_md.sync_project(root)
            self.assertFalse(wrote_again)


if __name__ == "__main__":
    unittest.main()
