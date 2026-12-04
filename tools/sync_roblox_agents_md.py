#!/usr/bin/env python3
"""Mirror a Roblox project's AGENTS.md into ServerStorage as a ModuleScript source."""

import sys
from pathlib import Path

MINIMUM_LONG_BRACKET_LEVEL = 2
GENERATED_HEADER = (
    "-- style-lint: ignore-file markdown document module, not handwritten code\n"
    "-- project notes in markdown\n"
    "-- with script sync, edit the root AGENTS.md and regenerate this file\n"
    "-- without script sync, edit the text inside the long string\n\n"
)


def long_bracket_level(text: str) -> int:
    highest_level = -1
    index = 0
    while index < len(text):
        if text[index] != "]":
            index += 1
            continue

        equals_count = 0
        cursor = index + 1
        while cursor < len(text) and text[cursor] == "=":
            equals_count += 1
            cursor += 1

        if cursor < len(text) and text[cursor] == "]":
            if equals_count > highest_level:
                highest_level = equals_count
        index += 1

    return highest_level + 1


def build_module_source(markdown: str) -> str:
    level = long_bracket_level(markdown)
    if level < MINIMUM_LONG_BRACKET_LEVEL:
        level = MINIMUM_LONG_BRACKET_LEVEL

    padding = "=" * level
    opening = "[" + padding + "["
    closing = "]" + padding + "]"

    source = GENERATED_HEADER
    source += "return " + opening + "\n"
    source += markdown
    source += closing + "\n"
    return source


def sync_project(project_root: Path) -> bool:
    source_path = project_root / "AGENTS.md"
    target_path = project_root / "ServerStorage" / "AGENTS.md.luau"

    if not source_path.is_file():
        raise SystemExit("missing AGENTS.md in " + str(project_root))

    markdown = source_path.read_text(encoding="utf-8")
    module_source = build_module_source(markdown)

    if target_path.is_file():
        current_source = target_path.read_text(encoding="utf-8")
        if current_source == module_source:
            print("ServerStorage/AGENTS.md.luau is already in sync")
            return False

    target_path.parent.mkdir(parents=True, exist_ok=True)
    target_path.write_text(module_source, encoding="utf-8")
    print("Wrote ServerStorage/AGENTS.md.luau")
    return True


def main() -> None:
    if len(sys.argv) > 2:
        raise SystemExit("usage: python3 sync_roblox_agents_md.py [project-root]")

    if len(sys.argv) == 2:
        project_root = Path(sys.argv[1]).resolve()
    else:
        project_root = Path(__file__).resolve().parent.parent

    sync_project(project_root)


if __name__ == "__main__":
    main()
