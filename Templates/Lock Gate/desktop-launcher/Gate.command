#!/bin/bash
set -uo pipefail
cd "$(dirname "$0")"
ARCH="$(uname -m)"
BIN=""
if [ "$ARCH" = "arm64" ] && [ -x "./keygate-darwin-arm64" ]; then
  BIN="./keygate-darwin-arm64"
elif [ -x "./keygate-darwin-amd64" ]; then
  BIN="./keygate-darwin-amd64"
elif [ -x "./keygate-darwin-arm64" ]; then
  BIN="./keygate-darwin-arm64"
else
  echo "Key Gate binary not found."
  exit 1
fi

CHILD_PID=""
forward_sig() {
  if [ -n "$CHILD_PID" ]; then
    kill -TERM "$CHILD_PID" 2>/dev/null || true
    wait "$CHILD_PID" 2>/dev/null || true
  fi
}
trap forward_sig HUP INT TERM

"$BIN" "$@" <&0 &
CHILD_PID=$!
wait "$CHILD_PID"
EXIT_CODE=$?
CHILD_PID=""

if [ -t 0 ]; then
  MY_TTY="$(tty 2>/dev/null || true)"
  IS_APPLE_TERMINAL="${TERM_PROGRAM:-}"
  if [ -n "$MY_TTY" ] && [ "$MY_TTY" != "not a tty" ]; then
    nohup /bin/sh -c '
      target_tty="$1"
      term_prog="$2"
      sleep 0.25
      closed=0
      if command -v osascript >/dev/null 2>&1; then
        if osascript -e "on run argv" \
          -e "set targetTty to item 1 of argv" \
          -e "tell application \"Terminal\"" \
          -e "  repeat with w in windows" \
          -e "    repeat with t in tabs of w" \
          -e "      if tty of t is targetTty then" \
          -e "        if (count of tabs of w) is 1 then" \
          -e "          close w saving no" \
          -e "        end if" \
          -e "        if (count of windows) is 0 then" \
          -e "          quit" \
          -e "        end if" \
          -e "        return" \
          -e "      end if" \
          -e "    end repeat" \
          -e "  end repeat" \
          -e "end tell" \
          -e "end run" "$target_tty" >/dev/null 2>&1; then
          closed=1
        fi
      fi
      if [ "$closed" -eq 0 ] && [ "$term_prog" = "Apple_Terminal" ]; then
        term_pid="$(pgrep -x Terminal 2>/dev/null | head -n 1 || true)"
        if [ -n "$term_pid" ]; then
          active_shells="$(pgrep -P "$term_pid" 2>/dev/null | wc -l | tr -d " ")"
          if [ "${active_shells:-0}" -le 1 ]; then
            kill -TERM "$term_pid" 2>/dev/null || true
          fi
        fi
      fi
    ' _ "$MY_TTY" "$IS_APPLE_TERMINAL" </dev/null >/dev/null 2>&1 &
    disown 2>/dev/null || true
  fi
fi

exit "$EXIT_CODE"
