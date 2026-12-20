#!/usr/bin/env bash
# Runs every vault check in parallel and prints only failures.
set -u

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

LOG_DIR="$(mktemp -d)"
trap 'rm -rf "$LOG_DIR"' EXIT

ael --no-daemon check >"$LOG_DIR/ael.log" 2>&1 &
AEL_PID=$!
python3 tools/vault_lint.py >"$LOG_DIR/vault_lint.log" 2>&1 &
VAULT_LINT_PID=$!
python3 tools/sync_skills.py --check >"$LOG_DIR/sync_skills.log" 2>&1 &
SYNC_SKILLS_PID=$!
python3 tools/style_lint.py tools >"$LOG_DIR/style_lint.log" 2>&1 &
STYLE_LINT_PID=$!
python3 -m unittest discover -s tools/tests >"$LOG_DIR/tests.log" 2>&1 &
TESTS_PID=$!

FAILED=()
if wait "$AEL_PID"; then STATUS_AEL=ok; else STATUS_AEL=fail; FAILED+=(ael); fi
if wait "$VAULT_LINT_PID"; then STATUS_VAULT_LINT=ok; else STATUS_VAULT_LINT=fail; FAILED+=(vault_lint); fi
if wait "$SYNC_SKILLS_PID"; then STATUS_SYNC_SKILLS=ok; else STATUS_SYNC_SKILLS=fail; FAILED+=(sync_skills); fi
if wait "$STYLE_LINT_PID"; then STATUS_STYLE_LINT=ok; else STATUS_STYLE_LINT=fail; FAILED+=(style_lint); fi
if wait "$TESTS_PID"; then STATUS_TESTS=ok; else STATUS_TESTS=fail; FAILED+=(tests); fi

print_result() {
	local name="$1"
	local status="$2"
	if [ "$status" = "ok" ]; then
		echo "ok    $name"
	else
		echo "FAIL  $name"
		sed 's/^/      /' "$LOG_DIR/$name.log"
	fi
}

print_result ael "$STATUS_AEL"
print_result vault_lint "$STATUS_VAULT_LINT"
print_result sync_skills "$STATUS_SYNC_SKILLS"
print_result style_lint "$STATUS_STYLE_LINT"
print_result tests "$STATUS_TESTS"

if [ "${#FAILED[@]}" -gt 0 ]; then
	echo "Failed: ${FAILED[*]}"
	exit 1
fi
echo "All checks passed"
