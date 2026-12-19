import sys
import types
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import vault_cloud


class VaultCloudTest(unittest.TestCase):
    def test_parse_capabilities_trims_and_deduplicates(self):
        self.assertEqual(vault_cloud.parse_capabilities("docker, rustudio,docker"), ["docker", "rustudio"])
        with self.assertRaises(vault_cloud.VaultError):
            vault_cloud.parse_capabilities(" , ")

    def test_resolve_project_matches_id_prefix_name_and_substring(self):
        projects = [
            {"id": "aaaa1111-0000-0000-0000-000000000000", "name": "alpha-app"},
            {"id": "bbbb2222-0000-0000-0000-000000000000", "name": "beta-tools"},
        ]
        self.assertEqual(vault_cloud.resolve_project(projects, "aaaa")["name"], "alpha-app")
        self.assertEqual(vault_cloud.resolve_project(projects, "BETA-TOOLS")["name"], "beta-tools")
        self.assertEqual(vault_cloud.resolve_project(projects, "alpha")["name"], "alpha-app")
        with self.assertRaises(vault_cloud.VaultError):
            vault_cloud.resolve_project(projects, "missing")
        with self.assertRaises(vault_cloud.VaultError):
            vault_cloud.resolve_project(projects, "")

    def test_resolve_project_only_defaults_when_one_project_exists(self):
        single = [{"id": "aaaa1111-0000-0000-0000-000000000000", "name": "only"}]
        self.assertEqual(vault_cloud.resolve_project(single, None)["name"], "only")
        two_projects = single + [{"id": "bbbb2222-0000-0000-0000-000000000000", "name": "other"}]
        with self.assertRaises(vault_cloud.VaultError):
            vault_cloud.resolve_project(two_projects, None)

    def test_command_run_sets_personal_roblox_account_mode_only_on_request(self):
        payloads = []

        class FakeClient:
            auto_forward = False

            def list_projects(self):
                return [{"id": "project-1", "name": "alpha"}]

            def create_task(self, payload):
                payloads.append(payload)
                return {"task": {"id": "task-1", "status": "queued"}}

        args = types.SimpleNamespace(
            command="roblox",
            project="alpha",
            prompt=["make a new experience"],
            capabilities="docker,rustudio-pool",
            mode="worktree",
            priority=0,
            title=None,
            no_wait=True,
            json=False,
            personal_account=True,
        )
        original_ensure = vault_cloud.ensure_connection
        vault_cloud.ensure_connection = lambda *a, **k: None
        try:
            self.assertEqual(vault_cloud.command_run(FakeClient(), args), 0)
            args.personal_account = False
            self.assertEqual(vault_cloud.command_run(FakeClient(), args), 0)
            args.personal_account = True
            args.capabilities = "docker"
            with self.assertRaises(vault_cloud.VaultError):
                vault_cloud.command_run(FakeClient(), args)
        finally:
            vault_cloud.ensure_connection = original_ensure
        self.assertEqual(payloads[0]["robloxAccountMode"], "personal")
        self.assertEqual(payloads[0]["requiredCapabilities"], ["docker", "rustudio-pool"])
        self.assertNotIn("robloxAccountMode", payloads[1])

    def test_format_event_and_assistant_text(self):
        line = vault_cloud.format_event({
            "type": "agent.tool_use",
            "createdAt": "2026-12-15T00:00:00Z",
            "payload": {"tool": "read", "title": "/workspace/README.md"},
        })
        self.assertIn("agent.tool_use tool read: /workspace/README.md", line)
        events = [
            {"attempt": 1, "type": "agent.text", "payload": {"text": "one "}},
            {"attempt": 1, "type": "agent.text", "payload": {"text": "two"}},
            {"attempt": 2, "type": "agent.text", "payload": {"text": "later"}},
        ]
        self.assertEqual(vault_cloud.assistant_text(events, 1), "one two")
        self.assertEqual(vault_cloud.assistant_text(events, 2), "later")


if __name__ == "__main__":
    unittest.main()
