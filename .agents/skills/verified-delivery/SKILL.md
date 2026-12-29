---
name: verified-delivery
description: Runs multi-agent spec planning, spec review, developer approval gate, implementation review loop, and Playwright before/after screenshot verification.
---
# Orchestration Protocol (Do Not Execute Tasks Directly in Main Thread)

Follow these stages sequentially using `invoke_subagent`. Do not write application code in the primary orchestrator thread.

1. **Plan**: Invoke `spec-planner` to generate `artifacts/specs/<feature>-spec.md`.
2. **Audit Spec**: Invoke `spec-reviewer` on `artifacts/specs/<feature>-spec.md` and save findings to `artifacts/specs/<feature>-spec-review.md`.
   - If `SPEC_STATUS: CHANGES_REQUIRED`, send the findings back to `spec-planner` (max 2 iterations).
3. **Human Developer Gate**: Present a concise summary table of `REQ-IDs` and user flows to the user, and pause using `ask_question` for developer approval before coding.
4. **Implement**: Once approved, invoke `feature-developer` with the finalized spec path.
5. **Implementation Review Loop**: Invoke `impl-reviewer` and write output to `artifacts/reviews/<feature>-code-review.md`.
   - If `CODE_REVIEW_STATUS: FAIL`, send the review file back to `feature-developer` to patch, then re-run `impl-reviewer` (cap at 3 repair loops before escalating to the human developer).
6. **Visual User-Flow & Commit Diff**: When `CODE_REVIEW_STATUS: APPROVED`, run `bash .agents/skills/verified-delivery/scripts/capture-before-after.sh <feature>` (or invoke `playwright-verifier`) to capture Old vs. New screenshots and generate the visual comparison report.
