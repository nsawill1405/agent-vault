import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import vault_lint

GOOD_HEADER = "---\ntype: note\ntags:\n  - test\n---\n\n"
MEMORY_HEADER = "---\ntype: memory\ntags:\n  - memory\n---\n\n"
INDEX_HEADER = "---\ntype: index\ntags:\n  - memory\n---\n\n"


def write(folder, relative, text):
    path = Path(folder) / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def rules_for(folder):
    rules = []
    for finding in vault_lint.lint_vault(Path(folder)):
        rules.append(finding.rule)
    return rules


class VaultLintTest(unittest.TestCase):
    def test_clean_vault(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "A.md", GOOD_HEADER + "See [[B]] and [[B#Part|label]] and [[Sub/B]].\n")
            write(folder, "Sub/B.md", GOOD_HEADER + "# B\n")
            write(folder, "README.md", "# No frontmatter needed\n")
            self.assertEqual(rules_for(folder), [])

    def test_missing_frontmatter_and_keys(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "A.md", "# No header\n")
            write(folder, "B.md", "---\ntype: note\n---\n")
            self.assertEqual(rules_for(folder), ["frontmatter", "frontmatter"])

    def test_broken_link(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "A.md", GOOD_HEADER + "See [[Missing]].\n")
            self.assertEqual(rules_for(folder), ["broken-link"])

    def test_links_inside_code_are_ignored(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "A.md", GOOD_HEADER + "`[[Missing]]`\n\n```\n[[Also missing]]\n```\n")
            self.assertEqual(rules_for(folder), [])

    def test_trashed_notes_do_not_count_as_link_targets(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "A.md", GOOD_HEADER + "See [[Gone]].\n")
            write(folder, ".trash/Gone.md", GOOD_HEADER)
            self.assertEqual(rules_for(folder), ["broken-link"])

    def test_duplicate_names(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "One/Same.md", GOOD_HEADER)
            write(folder, "Two/Same.md", GOOD_HEADER)
            self.assertEqual(rules_for(folder), ["duplicate-name"])

    def test_prose_rules_only_apply_to_hand_written_notes(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "William/Me.md", GOOD_HEADER + "We leverage tools \u2014 always.\n")
            write(folder, "Memory/Unity.md", GOOD_HEADER + "A robust fix.\n")
            write(folder, "Skills/code/Unslop.md", GOOD_HEADER + "We leverage tools \u2014 always.\n")
            write(folder, ".devin/skills/one/SKILL.md", "---\nname: one\n---\n")
            write(folder, ".devin/skills/two/SKILL.md", "---\nname: two\n---\n")
            self.assertEqual(rules_for(folder), ["prose", "prose", "prose"])

    def test_private_data_is_flagged_everywhere(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "Memory/Paths.md", GOOD_HEADER + "Run `/Users/someone/tool`.\n")
            write(folder, "Skills/Mail.md", GOOD_HEADER + "Mail me at someone@example.com.\n")
            write(folder, "Memory/Key.md", GOOD_HEADER + "```\nghp_" + "a" * 36 + "\n```\n")
            self.assertEqual(rules_for(folder), ["private-data", "private-data", "private-data"])

    def test_noreply_email_and_tilde_paths_are_allowed(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "Memory/Ok.md", GOOD_HEADER + "Use ~/tool and 1+bot@users.noreply.github.com.\n")
            self.assertEqual(rules_for(folder), [])

    def write_memory_index(self, folder, links="[[Topic]]"):
        write(folder, "Memory/Memory Index.md", INDEX_HEADER + "# Memory Index\n\n- " + links + "\n")

    def test_clean_memory_structure(self):
        with tempfile.TemporaryDirectory() as folder:
            self.write_memory_index(folder)
            note = (
                MEMORY_HEADER
                + "# Topic\n\n- One rule.\n\n## Related\n\n- [[Memory Index]]\n"
            )
            write(folder, "Memory/Topic.md", note)
            self.assertEqual(rules_for(folder), [])

    def test_memory_related_sections_only_hold_links(self):
        with tempfile.TemporaryDirectory() as folder:
            self.write_memory_index(folder)
            note = (
                MEMORY_HEADER
                + "# Topic\n\n## Related\n\n- [[Memory Index]]\n- a loose lesson\n"
            )
            write(folder, "Memory/Topic.md", note)
            self.assertEqual(rules_for(folder), ["related-links"])

    def test_oversized_memory_note_is_flagged(self):
        with tempfile.TemporaryDirectory() as folder:
            self.write_memory_index(folder)
            bullets = "".join("- rule " + str(number) + "\n" for number in range(21))
            write(folder, "Memory/Topic.md", MEMORY_HEADER + "# Topic\n\n" + bullets)
            self.assertEqual(rules_for(folder), ["memory-size"])

    def test_memory_heading_duplicate_and_orphan_rules(self):
        with tempfile.TemporaryDirectory() as folder:
            self.write_memory_index(folder, "[[Present]]")
            write(folder, "Memory/Present.md", MEMORY_HEADER + "# Present\n")
            write(folder, "Memory/Missing.md", MEMORY_HEADER + "- same\n- same\n")
            self.assertEqual(rules_for(folder), ["memory-heading", "duplicate-memory-rule", "memory-index"])

    def test_memory_hub_links_reach_child_notes(self):
        with tempfile.TemporaryDirectory() as folder:
            self.write_memory_index(folder, "[[Hub]]")
            write(folder, "Memory/Hub.md", INDEX_HEADER + "# Hub\n\n- [[Topic]]\n")
            write(folder, "Memory/Topic.md", MEMORY_HEADER + "# Topic\n")
            self.assertEqual(rules_for(folder), [])

    def test_skill_companion_files_are_skipped_and_home_must_link_skills(self):
        with tempfile.TemporaryDirectory() as folder:
            write(folder, "Home.md", GOOD_HEADER + "[[Sample Skill]] [[Listed]]\n")
            write(folder, "Skills/roblox/Sample Skill.md", GOOD_HEADER + "# Sample Skill\n")
            write(folder, "Skills/roblox/Listed.md", GOOD_HEADER + "# Listed\n")
            write(folder, "Skills/roblox/Sample Skill/references/guide.md", "# No frontmatter needed\n")
            self.assertEqual(rules_for(folder), [])
            write(folder, "Skills/roblox/Orphan.md", GOOD_HEADER + "# Orphan\n")
            self.assertEqual(rules_for(folder), ["skill-index"])

    def test_related_backlink_does_not_make_topic_reachable(self):
        with tempfile.TemporaryDirectory() as folder:
            self.write_memory_index(folder, "[[Topic]]")
            write(folder, "Memory/Topic.md", MEMORY_HEADER + "# Topic\n\n## Related\n\n- [[Other]]\n")
            write(folder, "Memory/Other.md", MEMORY_HEADER + "# Other\n")
            self.assertEqual(rules_for(folder), ["memory-index"])


if __name__ == "__main__":
    unittest.main()
