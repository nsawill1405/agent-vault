# Shared settings and the Finding type for the style linter. See style_lint.py.

MAX_LINE_LENGTH = 120
# past the soft cap a file should split soon, past the hard cap it must
SOFT_FILE_LINES = 300
MAX_FILE_LINES = 500
MAX_CHAINED_CALLS = 3
MAX_BOOLEAN_OPERANDS = 4
IGNORE_MARKER = "style-lint: ignore"
IGNORE_FILE_MARKER = "style-lint: ignore-file"

PYTHON_SUFFIXES = {".py"}
C_STYLE_SUFFIXES = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".cs"}
LUAU_SUFFIXES = {".lua", ".luau"}

SKIPPED_FOLDERS = {
    ".git",
    "node_modules",
    "dist",
    "build",
    "out",
    "Library",
    "Packages",
    "__pycache__",
    ".venv",
    "venv",
    "vendor",
}


class Finding:
    def __init__(self, path, line, rule, message, warning=False):
        self.path = path
        self.line = line
        self.rule = rule
        self.message = message
        self.warning = warning

    def __str__(self):
        prefix = str(self.path) + ":" + str(self.line) + ": "
        if self.warning:
            prefix = prefix + "warning: "
        return prefix + self.rule + " " + self.message
