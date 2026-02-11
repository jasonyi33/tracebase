#!/bin/bash
# PostToolUse hook: auto-format files after Claude edits them.
# Receives JSON on stdin with tool_input.file_path.

set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ] || [ ! -f "$FILE_PATH" ]; then
  exit 0
fi

# Python files — run black + isort (backend only)
if [[ "$FILE_PATH" == *.py ]] && [[ "$FILE_PATH" == */backend/* || "$FILE_PATH" == backend/* ]]; then
  black --quiet "$FILE_PATH" 2>/dev/null || true
  isort --quiet "$FILE_PATH" 2>/dev/null || true
fi

# TypeScript/JavaScript files — run prettier
if [[ "$FILE_PATH" == *.ts || "$FILE_PATH" == *.tsx || "$FILE_PATH" == *.js || "$FILE_PATH" == *.jsx ]]; then
  npx prettier --write "$FILE_PATH" 2>/dev/null || true
fi

exit 0
