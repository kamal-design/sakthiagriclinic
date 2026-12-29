#!/usr/bin/env bash
set -euo pipefail

COMMIT_TAG="${1:-$(git rev-parse --short HEAD)}"
BASELINE_DIR="/tmp/agy-baseline-${COMMIT_TAG}"
OUT_BASE="artifacts/screenshots/${COMMIT_TAG}"
mkdir -p "${OUT_BASE}/old" "${OUT_BASE}/new"

# Ensure required tooling is available before spawning worktrees
if ! npx --no-install playwright --version >/dev/null 2>&1; then
  echo "Playwright is not installed locally yet. Install with: npm i -D @playwright/test wait-on && npx playwright install chromium"
  exit 1
fi

# 1. Mount previous commit (HEAD~1 if post-commit, HEAD if pre-commit) in isolated worktree
BASE_REF="${BASE_REF:-HEAD}"
if ! git rev-parse --verify "${BASE_REF}" >/dev/null 2>&1; then
  echo "Baseline ref '${BASE_REF}' does not exist; skipping old-vs-new screenshot capture."
  exit 0
fi

git worktree add --detach "${BASELINE_DIR}" "${BASE_REF}"

cleanup() {
  kill "${OLD_PID:-}" "${NEW_PID:-}" 2>/dev/null || true
  git worktree remove --force "${BASELINE_DIR}" 2>/dev/null || true
}
trap cleanup EXIT

# Share node_modules with baseline worktree if not present
if [ -d "node_modules" ] && [ ! -e "${BASELINE_DIR}/node_modules" ]; then
  ln -s "$(pwd)/node_modules" "${BASELINE_DIR}/node_modules"
fi

# 2. Boot OLD app on :3001 and NEW app on :3000
(cd "${BASELINE_DIR}" && PORT=3001 npm run dev >/dev/null 2>&1) &
OLD_PID=$!
(PORT=3000 npm run dev >/dev/null 2>&1) &
NEW_PID=$!

npx wait-on http://localhost:3001 http://localhost:3000 -t 30000

# 3. Run Playwright user flow against OLD and NEW
APP_URL="http://localhost:3001" SHOT_VARIANT="old" COMMIT_SHA="${COMMIT_TAG}" npx playwright test tests/visual-flow.spec.ts
APP_URL="http://localhost:3000" SHOT_VARIANT="new" COMMIT_SHA="${COMMIT_TAG}" npx playwright test tests/visual-flow.spec.ts

# 4. Generate side-by-side Markdown comparison report for developer review
REPORT="${OUT_BASE}/visual-diff-report.md"
{
  echo "# Visual User-Flow Diff (${COMMIT_TAG})"
  echo ""
  echo "| Flow Step | Old (${BASE_REF}) | New (Current) |"
  echo "| :--- | :---: | :---: |"
  for img in "${OUT_BASE}/new/"*.png; do
    step_name="$(basename "${img}")"
    echo "| \`${step_name}\` | ![Old](old/${step_name}) | ![New](new/${step_name}) |"
  done
} > "${REPORT}"

echo "Visual comparison saved to ${REPORT}"
