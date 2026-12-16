#!/usr/bin/env python3
# Exports foldered Obsidian skill notes in Skills/<category>/<Name>.md to the
# SKILL.md directory layout:
#   1. <vault>/.devin/skills/<name>/SKILL.md (for the repo plugin, OpenCode and cloud sessions)
#   2. ~/.config/devin/skills/<name>/SKILL.md (when --install-global is passed)
#
# A skill note may have a companion folder with the same stem next to it:
#   Skills/roblox/roblox-vfx.md          -> note, exported as SKILL.md
#   Skills/roblox/roblox-vfx/references/ -> copied next to SKILL.md
# Files inside a companion folder are exported unchanged. Other notes
# (files starting with "_") are never exported.
#
# Usage:
#   python3 tools/sync_skills.py                  # update .devin/skills/
#   python3 tools/sync_skills.py --install-global # update .devin/skills/ and ~/.config/devin/skills/
#   python3 tools/sync_skills.py --check          # exit 1 if .devin/skills/ is out of date

import shutil
import sys
from dataclasses import dataclass
from pathlib import Path

DEFAULT_ALLOWED_TOOLS = ["read", "edit", "grep", "glob", "exec"]
IGNORED_COMPANION_NAMES = {".DS_Store", "__pycache__", ".git"}


@dataclass(frozen=True)
class SkillExport:
    name: str
    markdown: str
    note_path: Path
    companion_dir: Path | None


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---\n"):
        raise ValueError("missing YAML frontmatter")
    end_marker = text.find("\n---\n", 4)
    if end_marker == -1:
        raise ValueError("unclosed YAML frontmatter")

    raw_header = text[4:end_marker]
    body = text[end_marker + 5:]
    fields: dict[str, str] = {}
    for line in raw_header.split("\n"):
        if ":" not in line or line.startswith(" ") or line.startswith("-"):
            continue
        key, raw_value = line.split(":", 1)
        cleaned = raw_value.strip()
        if len(cleaned) >= 2 and cleaned[0] == cleaned[-1] and cleaned[0] in {'"', "'"}:
            cleaned = cleaned[1:-1]
        fields[key.strip()] = cleaned
    return fields, body


def yaml_quote(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return '"' + escaped + '"'


def build_skill_markdown(name: str, description: str, body: str) -> str:
    lines = [
        "---",
        "name: " + name,
        "description: " + yaml_quote(description),
        "triggers:",
        "  - user",
        "  - model",
        "allowed-tools:",
    ]
    for tool_name in DEFAULT_ALLOWED_TOOLS:
        lines.append("  - " + tool_name)
    lines.append("---")
    lines.append("")
    trimmed_body = body.lstrip("\n")
    return "\n".join(lines) + trimmed_body


def find_companion_dirs(skills_dir: Path) -> list[Path]:
    candidates = sorted(skills_dir.rglob("*.md"))
    companion_dirs = []
    for note_path in candidates:
        companion_dir = note_path.with_suffix("")
        if companion_dir.is_dir():
            companion_dirs.append(companion_dir)
    return companion_dirs


def is_inside_companion(note_path: Path, companion_dirs: list[Path]) -> bool:
    for companion_dir in companion_dirs:
        if note_path.is_relative_to(companion_dir):
            return True
    return False


def find_skill_notes(skills_dir: Path) -> list[Path]:
    if not skills_dir.is_dir():
        return []
    companion_dirs = find_companion_dirs(skills_dir)
    notes = []
    for note_path in sorted(skills_dir.rglob("*.md")):
        if note_path.name.startswith("_"):
            continue
        if is_inside_companion(note_path, companion_dirs):
            continue
        notes.append(note_path)
    return notes


def companion_dir_for(note_path: Path) -> Path | None:
    companion_dir = note_path.with_suffix("")
    if companion_dir.is_dir():
        return companion_dir
    return None


def collect_expected_skills(vault_root: Path) -> dict[str, SkillExport]:
    skills_dir = vault_root / "Skills"
    rendered: dict[str, SkillExport] = {}
    for note_path in find_skill_notes(skills_dir):
        text = note_path.read_text(encoding="utf-8")
        fields, body = parse_frontmatter(text)
        skill_name = fields.get("name", "").strip()
        description = fields.get("description", "").strip()
        if skill_name == "" or description == "":
            raise ValueError(str(note_path) + " must define 'name' and 'description' in frontmatter")
        if skill_name in rendered:
            raise ValueError("duplicate skill name '" + skill_name + "' in " + str(note_path))
        markdown = build_skill_markdown(skill_name, description, body)
        rendered[skill_name] = SkillExport(
            name=skill_name,
            markdown=markdown,
            note_path=note_path,
            companion_dir=companion_dir_for(note_path),
        )
    return rendered


def list_companion_files(companion_dir: Path | None) -> dict[str, Path]:
    files: dict[str, Path] = {}
    if companion_dir is None or not companion_dir.is_dir():
        return files
    for path in sorted(companion_dir.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(companion_dir)
        if any(part in IGNORED_COMPANION_NAMES for part in relative.parts):
            continue
        files[relative.as_posix()] = path
    return files


def list_exported_files(skill_dir: Path) -> dict[str, Path]:
    files: dict[str, Path] = {}
    if not skill_dir.is_dir():
        return files
    for path in sorted(skill_dir.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(skill_dir)
        if relative.as_posix() == "SKILL.md":
            continue
        files[relative.as_posix()] = path
    return files


def check_skill_dir(skill_dir: Path, skill: SkillExport) -> list[str]:
    problems = []
    skill_file = skill_dir / "SKILL.md"
    if not skill_file.is_file():
        problems.append("missing exported skill: " + str(skill_file))
    else:
        actual_text = skill_file.read_text(encoding="utf-8")
        if actual_text != skill.markdown:
            problems.append("out-of-date exported skill: " + str(skill_file))

    expected_files = list_companion_files(skill.companion_dir)
    actual_files = list_exported_files(skill_dir)
    for relative_text, source_path in expected_files.items():
        destination = skill_dir / relative_text
        if not destination.is_file():
            problems.append("missing exported skill file: " + str(destination))
            continue
        if destination.read_bytes() != source_path.read_bytes():
            problems.append("out-of-date exported skill file: " + str(destination))
    for relative_text in sorted(set(actual_files.keys()) - set(expected_files.keys())):
        problems.append("stale exported skill file: " + str(skill_dir / relative_text))
    return problems


def check_target_dir(target_root: Path, expected: dict[str, SkillExport]) -> list[str]:
    problems = []
    existing_dirs = set()
    if target_root.is_dir():
        for child in sorted(target_root.iterdir()):
            if child.is_dir():
                existing_dirs.add(child.name)

    for skill_name, skill in expected.items():
        problems.extend(check_skill_dir(target_root / skill_name, skill))

    for extra_name in sorted(existing_dirs - set(expected.keys())):
        problems.append("stale exported skill folder: " + str(target_root / extra_name))

    return problems


def remove_stale_files(skill_dir: Path, expected_relative_paths: set[str]) -> None:
    actual_files = list_exported_files(skill_dir)
    for relative_text, destination in actual_files.items():
        if relative_text in expected_relative_paths:
            continue
        destination.unlink()

    directories = sorted([path for path in skill_dir.rglob("*") if path.is_dir()], reverse=True)
    for directory in directories:
        if any(directory.iterdir()):
            continue
        directory.rmdir()


def write_skill_dir(target_root: Path, skill: SkillExport, prune_extra: bool) -> None:
    skill_dir = target_root / skill.name
    if skill_dir.is_symlink():
        skill_dir.unlink()
    skill_dir.mkdir(parents=True, exist_ok=True)

    skill_file = skill_dir / "SKILL.md"
    if not skill_file.is_file() or skill_file.read_text(encoding="utf-8") != skill.markdown:
        skill_file.write_text(skill.markdown, encoding="utf-8")

    companion_files = list_companion_files(skill.companion_dir)
    for relative_text, source_path in companion_files.items():
        destination = skill_dir / relative_text
        destination.parent.mkdir(parents=True, exist_ok=True)
        if destination.is_file() and destination.read_bytes() == source_path.read_bytes():
            continue
        if destination.is_file():
            destination.unlink()
        shutil.copy2(source_path, destination)

    if prune_extra:
        remove_stale_files(skill_dir, set(companion_files.keys()))


def write_target_dir(target_root: Path, expected: dict[str, SkillExport], prune_extra: bool) -> None:
    target_root.mkdir(parents=True, exist_ok=True)
    for skill_name in sorted(expected.keys()):
        write_skill_dir(target_root, expected[skill_name], prune_extra)

    if not prune_extra:
        return
    for child in sorted(target_root.iterdir()):
        if child.is_dir() and child.name not in expected:
            shutil.rmtree(child)


def default_global_skills_dir() -> Path:
    return Path.home() / ".config" / "devin" / "skills"


def sync_skills(vault_root: Path, install_global: bool = False, global_dir: Path | None = None) -> list[str]:
    expected = collect_expected_skills(vault_root)
    repo_skills_dir = vault_root / ".devin" / "skills"
    write_target_dir(repo_skills_dir, expected, prune_extra=True)

    if install_global:
        destination = global_dir if global_dir is not None else default_global_skills_dir()
        write_target_dir(destination, expected, prune_extra=False)

    return sorted(expected.keys())


def main() -> None:
    args = set(sys.argv[1:])
    vault_root = Path(__file__).resolve().parent.parent
    expected = collect_expected_skills(vault_root)
    repo_skills_dir = vault_root / ".devin" / "skills"

    if "--check" in args:
        problems = check_target_dir(repo_skills_dir, expected)
        for problem in problems:
            print(problem)
        if len(problems) > 0:
            sys.exit(1)
        print("Exported skills are in sync (" + str(len(expected)) + " skills).")
        return

    install_global = "--install-global" in args
    names = sync_skills(vault_root, install_global=install_global)
    summary = ", ".join(names)
    print("Synced " + str(len(names)) + " skills: " + summary)


if __name__ == "__main__":
    main()
