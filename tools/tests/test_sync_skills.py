import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import sync_skills

SAMPLE_SKILL = (
    "---\n"
    "name: sample-skill\n"
    "description: Run sample checks on changed files.\n"
    "type: skill\n"
    "tags:\n"
    "  - skill\n"
    "---\n\n"
    "# Sample skill\n\n"
    "Follow [[Coding Principles]].\n"
)


class SyncSkillsTest(unittest.TestCase):
    def test_exports_nested_skills_and_companions_and_passes_check(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            vault = root / "vault"
            global_dir = root / "global-skills"
            skills_folder = vault / "Skills" / "agent"
            skills_folder.mkdir(parents=True)
            (skills_folder / "Sample.md").write_text(SAMPLE_SKILL, encoding="utf-8")
            companion_reference = vault / "Skills" / "agent" / "Sample" / "references" / "guide.md"
            companion_reference.parent.mkdir(parents=True)
            companion_reference.write_text("# Guide\n", encoding="utf-8")

            stale_repo = vault / ".devin" / "skills" / "old-skill"
            stale_repo.mkdir(parents=True)
            (stale_repo / "SKILL.md").write_text("old", encoding="utf-8")

            other_global = global_dir / "third-party"
            other_global.mkdir(parents=True)
            (other_global / "SKILL.md").write_text("keep", encoding="utf-8")

            exported = sync_skills.sync_skills(vault, install_global=True, global_dir=global_dir)
            self.assertEqual(exported, ["sample-skill"])
            self.assertFalse(stale_repo.exists())
            self.assertTrue((other_global / "SKILL.md").is_file())
            self.assertTrue((global_dir / "sample-skill" / "SKILL.md").is_file())
            exported_reference = global_dir / "sample-skill" / "references" / "guide.md"
            self.assertTrue(exported_reference.is_file())

            expected = sync_skills.collect_expected_skills(vault)
            problems = sync_skills.check_target_dir(vault / ".devin" / "skills", expected)
            self.assertEqual(problems, [])

            companion_reference.write_text("# Guide changed\n", encoding="utf-8")
            problems = sync_skills.check_target_dir(vault / ".devin" / "skills", expected)
            self.assertEqual(len(problems), 1)
            self.assertIn("out-of-date exported skill file", problems[0])

    def test_companion_notes_are_not_treated_as_skills(self):
        with tempfile.TemporaryDirectory() as folder:
            vault = Path(folder)
            skills_folder = vault / "Skills" / "roblox"
            skills_folder.mkdir(parents=True)
            (skills_folder / "Sample.md").write_text(SAMPLE_SKILL, encoding="utf-8")
            reference = skills_folder / "Sample" / "references" / "guide.md"
            reference.parent.mkdir(parents=True)
            reference.write_text("# Guide\n", encoding="utf-8")
            (skills_folder / "_sources.md").write_text("# Sources\n", encoding="utf-8")

            expected = sync_skills.collect_expected_skills(vault)
            self.assertEqual(list(expected.keys()), ["sample-skill"])


if __name__ == "__main__":
    unittest.main()
