---
name: ael-architecture
description: "Use when working in any folder or repository. AEL is mandatory, so use an existing `.ael/` spec before editing or bootstrap one before substantive work when the project lacks it."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# AEL architecture

AEL is mandatory in William's projects. It owns the machine-checked architecture: component ownership, forbidden dependencies, locked public contracts, and `ael check`. It does not replace [[Code Graph]], which still owns judgement, behavior, traps, and debugging context.

Use William's fork until upstream merges C#, GDScript, and Luau support:

```bash
cargo install --locked --git https://github.com/nsawill1405/ael --rev 8b81312479515916dca7e3b89e3728da44bef9e1 ael-cli
```

If `ael` or Cargo is missing, install or build the CLI before substantive work. Do not skip AEL because the binary is absent; report a blocker only if the environment cannot build it. When the fork moves forward, update this pin and every CI pin together.

## Use an existing spec

1. Find the project root. Prefer the git root. If the task is in a standalone project folder outside git, use that folder.
2. If `.ael/` exists at that root, orient before planning or editing:

   ```bash
   ael --no-daemon map
   ```

3. Before editing each source file, read its contract:

   ```bash
   ael --no-daemon contract path/to/file
   ```

4. After editing, run:

   ```bash
   ael --no-daemon check
   ```

5. Never edit `.ael/` or bound tests just to silence a failure. If the architecture must change, say so explicitly and treat the spec edit as part of the architecture change.

## Bootstrap a missing spec

Do this before substantive work in any project that lacks `.ael/`.

1. Install the CLI above, then initialise the workspace:

   ```bash
   ael --no-daemon init --root .
   ```

2. Inspect the repository before writing the spec:

   ```bash
   ael --no-daemon scan --root . --git-window 0
   ```

   Read the project README, build files, existing docs, and dependency graph too. Scan output is facts, not architecture judgement.
3. Edit `.ael/kcl.mod` to ignore test suites, generated code, build outputs, vendored dependencies, and artifacts. Do not ignore production source just because it is hard to classify.
4. Write a small `.ael/system.k`. Start with the real layers or subsystems, ownership globs, and one or two dependency rules that matter. Do not model every operation. A useful minimal shape is:

   ```kcl
   import ael
   import ael.impl
   import ael.ref

   ael.Decision("layered_architecture") {
       title = "Layered architecture"
       statement = "Core domain code does not depend on interface, editor, tool, or application shell code."
       rationale = "Keeps the core reusable and testable while shells compose it."
   }

   ael.Component("core") {
       title = "Core"
       statement = "Domain and runtime logic."
       forbids = [
           ael.Forbid(ref.component("shell")) { per = [ref.decision("layered_architecture")] }
       ]
   }

   ael.Component("shell") {
       title = "Shell"
       statement = "Application, editor, interface, and tool entry points."
   }

   impl.Bind(ref.component("core")) {
       owns = [impl.glob("src/core/**", purpose = "Domain and runtime logic.")]
   }

   impl.Bind(ref.component("shell")) {
       owns = [impl.glob("src/app/**", purpose = "Application entry points and interface code.")]
   }
   ```

   Adapt the names and globs to the project. Use real component boundaries from the codebase, not this example verbatim.
5. Verify and lock the initial spec:

   ```bash
   ael --no-daemon check
   ael --no-daemon lock
   ```

   Ownership coverage should reach 100% for public source symbols in supported languages. Fix ownership globs or explicit anchors when it does not.
6. Commit `.ael/kcl.mod`, `.ael/system.k`, `.ael/ael.lock`, and `.ael/.gitignore`. Do not commit `.ael/.gen/`; it is generated cache.
7. Update the project's `AGENTS.md` with these rules:

   ```bash
   ael --no-daemon map
   ael --no-daemon contract <file>
   ael --no-daemon check
   ```

   State that AEL is mandatory and that `.ael/` must not be edited to silence failures.
8. Where the project has CI, add `ael --no-daemon check`. Pin the CLI install to the commit above and cache `~/.cargo/bin/ael` when possible.
9. If the project has a `Code Graph/`, update the architecture or validation node to say what AEL now checks. Keep behavioral traps in the graph.

## Limits and judgement

- AEL currently understands Rust, TypeScript/JavaScript, C, Python, Go, C#, GDScript, and Luau in William's fork. In other languages it still records ownership and intent, but import enforcement is weaker.
- Keep specs small at first. A few true boundaries beat a broad spec nobody trusts.
- `ael map` tells agents what the architecture is. `ael contract` tells them what a file may touch. `ael check` proves whether the code stayed inside those rules.
- Do not copy `Code Graph` prose into `.ael/`. Put machine-checkable architecture in AEL and human judgement in the graph.
