#!/usr/bin/env python3
# Checks that the vault is consistent. Usage: python3 tools/vault_lint.py [vault folder]
#
# Rules:
#   frontmatter       every note starts with YAML frontmatter containing "type:" and "tags:"
#   broken-link       every [[wikilink]] points at a note that exists
#   duplicate-name    two notes share a file name, which makes wikilinks ambiguous
#   skill-index       every skill note is linked from Home.md (companion files are skipped)
#   bad-file-name     file name contains a character Obsidian does not allow
#   prose             hand-written notes avoid the AI tells listed in Skills/code/Unslop.md

import re
import sys
from pathlib import Path

SKIPPED_FOLDERS = {
    ".git",
    ".github",
    ".obsidian",
    ".trash",
    ".devin",
    ".devin-plugin",
    "tools",
    "node_modules",
}
ROOT_FILES_WITHOUT_FRONTMATTER = {"README.md", "AGENTS.md", "CLAUDE.md"}

# Hand-written and agent-compounded notes. Skills adapted from other repos keep their author's wording.
PROSE_CHECKED_PREFIXES = [
    "William/",
    "Memory/",
    "Home.md",
    "Skills/agent/Compound Memory.md",
    "Skills/agent/PR Review Loop.md",
    "Skills/code/Style Linter.md",
    "Skills/agent/Parallel Agents.md",
    "Skills/agent/Writing Skills.md",
    "Skills/agent/Profile README.md",
]

BANNED_CHARACTERS = {
    "\u2014": "em dash",
    "\u2013": "en dash",
    "\u201c": "curly quote",
    "\u201d": "curly quote",
    "\u2018": "curly quote",
    "\u2019": "curly quote",
}

BANNED_WORDS = [
    "delve",
    "tapestry",
    "testament",
    "seamless",
    "seamlessly",
    "leverage",
    "utilize",
    "pivotal",
    "vibrant",
    "showcase",
    "crucial",
    "robust",
]

FORBIDDEN_FILE_NAME_CHARACTERS = '*"<>:|?#^[]\\'

# Data that must never reach the repo, because the vault may be public.
PRIVATE_DATA_PATTERNS = [
    ("email address", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")),
    ("full home path; use ~", re.compile(r"/(Users|home)/[A-Za-z0-9._-]+")),
    ("GitHub token", re.compile(r"\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}")),
    ("API key", re.compile(r"\bsk-[A-Za-z0-9_-]{20,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{35}")),
    ("Slack token", re.compile(r"\bxox[abposr]-[A-Za-z0-9-]{10,}")),
    ("private key", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
]

ALLOWED_EMAIL_SUFFIX = "@users.noreply.github.com"

WIKILINK_PATTERN = re.compile(r"!?\[\[([^\]]+)\]\]")
MEMORY_BULLET_LIMIT = 20


class Finding:
    def __init__(self, path, line, rule, message):
        self.path = path
        self.line = line
        self.rule = rule
        self.message = message

    def __str__(self):
        return str(self.path) + ":" + str(self.line) + ": " + self.rule + " " + self.message


def collect_skill_companion_dirs(vault_root, candidates):
    companion_dirs = []
    for relative in candidates:
        if relative.parts[0] != "Skills":
            continue
        companion_dir = relative.with_suffix("")
        if (vault_root / companion_dir).is_dir():
            companion_dirs.append(companion_dir)
    return companion_dirs


def collect_notes(vault_root):
    candidates = []
    for path in sorted(vault_root.rglob("*.md")):
        relative = path.relative_to(vault_root)
        if any(part in SKIPPED_FOLDERS for part in relative.parts):
            continue
        candidates.append(relative)
    companion_dirs = collect_skill_companion_dirs(vault_root, candidates)
    notes = []
    for relative in candidates:
        if any(relative.is_relative_to(companion_dir) for companion_dir in companion_dirs):
            continue
        notes.append(relative)
    return notes


def strip_code(text):
    # Blanks fenced blocks and inline code but keeps line numbers the same.
    lines = text.split("\n")
    inside_fence = False
    result = []
    for line in lines:
        if line.strip().startswith("```"):
            inside_fence = not inside_fence
            result.append("")
            continue
        if inside_fence:
            result.append("")
            continue
        result.append(re.sub(r"`[^`]*`", "", line))
    return result


def check_frontmatter(relative, text):
    if relative.as_posix() in ROOT_FILES_WITHOUT_FRONTMATTER:
        return []
    if not text.startswith("---\n"):
        return [Finding(relative, 1, "frontmatter", "missing YAML frontmatter")]

    end = text.find("\n---", 4)
    if end == -1:
        return [Finding(relative, 1, "frontmatter", "frontmatter is not closed")]

    header_lines = text[4:end].split("\n")
    findings = []
    for required_key in ["type", "tags"]:
        has_key = False
        for line in header_lines:
            if line.startswith(required_key + ":"):
                has_key = True
        if not has_key:
            findings.append(Finding(relative, 1, "frontmatter", "missing '" + required_key + "'"))
    return findings


def link_target(raw_link):
    # [[Note#Heading|Label]] -> "Note"
    target = raw_link.split("|")[0]
    target = target.split("#")[0]
    return target.strip()


def check_links(relative, code_free_lines, note_names, note_paths):
    findings = []
    for line_number, line in enumerate(code_free_lines, start=1):
        for match in WIKILINK_PATTERN.finditer(line):
            target = link_target(match.group(1))
            if target == "":
                continue
            if "/" in target:
                path_target = target if target.endswith(".md") else target + ".md"
                if path_target in note_paths:
                    continue
            elif target in note_names:
                continue
            findings.append(Finding(relative, line_number, "broken-link", "[[" + target + "]] has no matching note"))
    return findings


def is_prose_checked(relative):
    posix = relative.as_posix()
    for prefix in PROSE_CHECKED_PREFIXES:
        if posix.startswith(prefix):
            return True
    return False


def check_prose(relative, code_free_lines):
    findings = []
    for line_number, line in enumerate(code_free_lines, start=1):
        for character, label in BANNED_CHARACTERS.items():
            if character in line:
                findings.append(Finding(relative, line_number, "prose", label + "; see [[Unslop]]"))

        lowered = line.lower()
        for word in BANNED_WORDS:
            if re.search(r"\b" + word + r"\b", lowered):
                findings.append(Finding(relative, line_number, "prose", "'" + word + "'; use a plainer word"))
    return findings


def is_allowed_match(label, matched_text):
    if label == "email address" and matched_text.endswith(ALLOWED_EMAIL_SUFFIX):
        return True
    return False


def check_private_data(relative, text):
    findings = []
    for line_number, line in enumerate(text.splitlines(), start=1):
        for label, pattern in PRIVATE_DATA_PATTERNS:
            match = pattern.search(line)
            if match is None:
                continue
            if is_allowed_match(label, match.group(0)):
                continue
            findings.append(Finding(relative, line_number, "private-data", label))
    return findings


def check_file_name(relative):
    for character in FORBIDDEN_FILE_NAME_CHARACTERS:
        if character in relative.name:
            return [Finding(relative, 1, "bad-file-name", "contains '" + character + "'")]
    return []


def frontmatter_value(text, key):
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    if end == -1:
        return None
    prefix = key + ":"
    for line in text[4:end].split("\n"):
        if line.startswith(prefix):
            return line[len(prefix):].strip()
    return None


def normalized_bullet(line):
    return " ".join(line[2:].strip().lower().split())


def check_memory_note(relative, text):
    if len(relative.parts) == 0 or relative.parts[0] != "Memory":
        return []
    if frontmatter_value(text, "type") not in {"memory", "index"}:
        return []

    findings = []
    lines = text.splitlines()
    expected_heading = "# " + relative.stem
    if expected_heading not in lines:
        findings.append(Finding(relative, 1, "memory-heading", "missing heading '" + expected_heading + "'"))

    body_lines = []
    related_lines = []
    in_related = False
    for line_number, line in enumerate(lines, start=1):
        if line.startswith("## "):
            in_related = line.strip() == "## Related"
            continue
        if in_related:
            related_lines.append((line_number, line))
        else:
            body_lines.append(line)

    if frontmatter_value(text, "type") != "index":
        bullet_count = 0
        for line in body_lines:
            if line.startswith("- "):
                bullet_count = bullet_count + 1
        if bullet_count > MEMORY_BULLET_LIMIT:
            findings.append(
                Finding(
                    relative,
                    1,
                    "memory-size",
                    str(bullet_count) + " bullets; split notes past " + str(MEMORY_BULLET_LIMIT),
                )
            )

    seen_bullets = {}
    for line_number, line in enumerate(lines, start=1):
        if not line.startswith("- ") or "[[" in line:
            continue
        normalized = normalized_bullet(line)
        if normalized in seen_bullets:
            findings.append(
                Finding(
                    relative,
                    line_number,
                    "duplicate-memory-rule",
                    "duplicates line " + str(seen_bullets[normalized]),
                )
            )
        else:
            seen_bullets[normalized] = line_number

    for line_number, line in related_lines:
        if line.startswith("- ") and "[[" not in line:
            findings.append(
                Finding(
                    relative,
                    line_number,
                    "related-links",
                    "Related bullets must link notes with [[wikilinks]]",
                )
            )
    return findings


def memory_link_name(raw_link):
    target = link_target(raw_link)
    target = target.split("/")[-1]
    if target.endswith(".md"):
        target = target[:-3]
    return target


def check_memory_reachability(vault_root, notes):
    memory_notes = []
    for relative in notes:
        if len(relative.parts) == 0 or relative.parts[0] != "Memory":
            continue
        text = (vault_root / relative).read_text(encoding="utf-8")
        if frontmatter_value(text, "type") in {"memory", "index"}:
            memory_notes.append(relative)

    names_to_notes = {}
    for relative in memory_notes:
        names_to_notes[relative.stem] = relative

    links_by_stem = {}
    for relative in memory_notes:
        text = (vault_root / relative).read_text(encoding="utf-8")
        linked = set()
        if frontmatter_value(text, "type") == "index":
            for match in WIKILINK_PATTERN.finditer(text):
                linked.add(memory_link_name(match.group(1)))
        links_by_stem[relative.stem] = linked

    reachable = set()
    pending = ["Memory Index"]
    while len(pending) > 0:
        stem = pending.pop()
        if stem in reachable or stem not in names_to_notes:
            continue
        reachable.add(stem)
        pending.extend(sorted(links_by_stem.get(stem, set())))

    findings = []
    for relative in memory_notes:
        if relative.stem == "Memory Index" or relative.stem in reachable:
            continue
        findings.append(Finding(relative, 1, "memory-index", "not linked from Memory Index or a reachable memory hub"))
    return findings


def check_skill_index(vault_root, notes):
    home_path = vault_root / "Home.md"
    if not home_path.is_file():
        return []
    home_text = home_path.read_text(encoding="utf-8")
    linked_names = set()
    for match in WIKILINK_PATTERN.finditer(home_text):
        linked_names.add(memory_link_name(match.group(1)))

    findings = []
    for relative in notes:
        if relative.parts[0] != "Skills":
            continue
        if relative.stem.startswith("_"):
            continue
        if relative.stem in linked_names:
            continue
        findings.append(Finding(relative, 1, "skill-index", "not linked from Home.md"))
    return findings


def lint_vault(vault_root):
    notes = collect_notes(vault_root)
    findings = []

    names_to_paths = {}
    for relative in notes:
        names_to_paths.setdefault(relative.stem, []).append(relative)
    for name, paths in names_to_paths.items():
        if len(paths) > 1:
            listed = ", ".join(path.as_posix() for path in paths)
            findings.append(Finding(paths[0], 1, "duplicate-name", "'" + name + "' is used by " + listed))

    note_names = set(names_to_paths.keys())
    note_paths = set(relative.as_posix() for relative in notes)

    for relative in notes:
        text = (vault_root / relative).read_text(encoding="utf-8")
        code_free_lines = strip_code(text)
        findings.extend(check_file_name(relative))
        findings.extend(check_frontmatter(relative, text))
        findings.extend(check_links(relative, code_free_lines, note_names, note_paths))
        findings.extend(check_private_data(relative, text))
        findings.extend(check_memory_note(relative, text))
        if is_prose_checked(relative):
            findings.extend(check_prose(relative, code_free_lines))

    findings.extend(check_memory_reachability(vault_root, notes))
    findings.extend(check_skill_index(vault_root, notes))
    return findings


def main():
    if len(sys.argv) > 1:
        vault_root = Path(sys.argv[1])
    else:
        vault_root = Path(__file__).resolve().parent.parent

    findings = lint_vault(vault_root)
    for finding in findings:
        print(finding)

    if len(findings) > 0:
        print(str(len(findings)) + " vault finding(s).")
        sys.exit(1)
    print("Vault is clean.")


if __name__ == "__main__":
    main()
