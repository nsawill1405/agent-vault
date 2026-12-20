import ael
import ael.impl
import ael.ref

# Agent Vault's architecture is intentionally small. Most of the repository is
# Markdown knowledge, so the checked boundary is the Python and script tooling
# that validates, syncs, and supports that knowledge.

ael.Decision("vault_tooling_layers") {
    title = "Vault tooling layers"
    statement = "Validation tools remain independent of sync automation, skill tools, platform helpers, and lock-gate templates. Sync automation may use validation tools. Skill tools, platform helpers, and templates remain standalone so copying, exporting, or running them does not drag vault automation with them."
    rationale = "The vault's checks must run before syncs, while exported skills, platform helpers and templates must remain usable outside the vault repository."
    governs = [
        ref.component("validation_core")
        ref.component("sync_automation")
        ref.component("skill_tools")
        ref.component("platform_helpers")
        ref.component("lock_gate_templates")
    ]
    rejected_alternatives = {
        single_tooling_component = "A single component cannot catch validation tools growing dependencies on sync automation or exported skill tools becoming coupled to the vault."
        ignore_tooling_boundaries = "The vault is operational infrastructure for every project, so circular or accidental tooling dependencies affect every agent workflow."
    }
}

ael.Component("vault_content") {
    title = "Vault knowledge"
    statement = "Markdown notes about William, cross-project memory, reusable skills, and the exported Devin skill definitions."
}

ael.Component("validation_core") {
    title = "Validation core"
    statement = "Vault lint, authorship checks, and style lint rules used before commit, inside hooks, and by sync automation."
    forbids = [
        ael.Forbid(ref.component("sync_automation")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("skill_tools")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("platform_helpers")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("lock_gate_templates")) { per = [ref.decision("vault_tooling_layers")] }
    ]
}

ael.Component("sync_automation") {
    title = "Sync automation"
    statement = "Skill export, Roblox AGENTS sync, vault push automation, shared git helpers, and post-edit check composition."
    uses = [
        ael.Use(ref.component("validation_core")) { purpose = "Runs vault, authorship, and style checks before accepting or syncing changes." }
    ]
    forbids = [
        ael.Forbid(ref.component("skill_tools")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("platform_helpers")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("lock_gate_templates")) { per = [ref.decision("vault_tooling_layers")] }
    ]
}

ael.Component("skill_tools") {
    title = "Exported skill tools"
    statement = "Standalone helper scripts packaged with exported Devin skills plus the Roblox z-fighting Studio check."
    forbids = [
        ael.Forbid(ref.component("validation_core")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("sync_automation")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("platform_helpers")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("lock_gate_templates")) { per = [ref.decision("vault_tooling_layers")] }
    ]
}

ael.Component("platform_helpers") {
    title = "Platform helpers"
    statement = "Standalone Vault Platform task-container helpers for GitHub snapshot publishing, artifact upload, and URL screenshots."
    forbids = [
        ael.Forbid(ref.component("validation_core")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("sync_automation")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("skill_tools")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("lock_gate_templates")) { per = [ref.decision("vault_tooling_layers")] }
    ]
}

ael.Component("lock_gate_templates") {
    title = "Lock gate templates"
    statement = "Standalone Unity, Roblox, desktop launcher, and telemetry templates copied into game and app projects."
    forbids = [
        ael.Forbid(ref.component("validation_core")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("sync_automation")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("skill_tools")) { per = [ref.decision("vault_tooling_layers")] }
        ael.Forbid(ref.component("platform_helpers")) { per = [ref.decision("vault_tooling_layers")] }
    ]
}

impl.Bind(ref.component("vault_content")) {
    owns = [
        impl.glob("William/**", purpose = "William's stated and observed working rules.")
        impl.glob("Memory/**", purpose = "Cross-project memory notes.")
        impl.glob("Skills/**", purpose = "Reusable workflow skill notes.")
        impl.glob("Home.md", purpose = "Vault index.")
    ]
}

impl.Bind(ref.component("validation_core")) {
    owns = [
        impl.glob("tools/vault_lint.py", purpose = "Vault structure, wikilink, secrecy, and prose checks.")
        impl.glob("tools/check_authorship.py", purpose = "Commit authorship enforcement.")
        impl.glob("tools/style_lint.py", purpose = "Style lint command-line entry point.")
        impl.glob("tools/style_lint_common.py", purpose = "Shared style lint rules.")
        impl.glob("tools/style_lint_python.py", purpose = "Python style lint rules.")
        impl.glob("tools/style_lint_text.py", purpose = "Text style lint rules.")
    ]
}

impl.Bind(ref.component("sync_automation")) {
    owns = [
        impl.glob("tools/sync_skills.py", purpose = "Exports vault skill notes into Devin skill folders.")
        impl.glob("tools/sync_roblox_agents_md.py", purpose = "Syncs AGENTS instructions into Roblox projects.")
        impl.glob("tools/sync_vault.py", purpose = "Checks, commits, and pushes vault memory sync changes.")
        impl.glob("tools/vault_git.py", purpose = "Shared git helpers for vault automation.")
        impl.glob("tools/vault_cloud.py", purpose = "Vault Platform cloud agent CLI.")
        impl.glob("tools/vault_cloud_helpers.py", purpose = "Helpers shared by the cloud CLI and tests.")
        impl.glob("tools/post_edit_check.py", purpose = "Runs the post-edit validation hook composition.")
    ]
}

impl.Bind(ref.component("skill_tools")) {
    owns = [
        impl.glob(".devin/skills/**", purpose = "Exported skill notes, scripts, references and assets generated from Skills/.")
        impl.glob("tools/ZFightCheck.luau", purpose = "Roblox Studio geometry overlap check.")
    ]
}

impl.Bind(ref.component("platform_helpers")) {
    owns = [
        impl.glob("tools/vault-github.mjs", purpose = "Publishes a workspace snapshot to a GitHub branch and pull request.")
        impl.glob("tools/vault-publish-artifact.mjs", purpose = "Uploads a local file as a Vault Platform artifact.")
        impl.glob("tools/vault-screenshot.mjs", purpose = "Captures a URL screenshot with headless Chromium over CDP.")
    ]
}

impl.Bind(ref.component("lock_gate_templates")) {
    owns = [impl.glob("Templates/Lock Gate/**", purpose = "Standalone lock-gate and telemetry templates for downstream projects.")]
}
