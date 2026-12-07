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


if __name__ == "__main__":
    unittest.main()
