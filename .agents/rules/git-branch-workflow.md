---
trigger: always_on
---
# Git Branch & Pull Request Workflow Rule

All agents MUST follow this strict three-branch promotion policy for `sakthiagriclinic`:

1. **`development` — Active Development (Only Direct-Push Branch)**
   - Perform all new feature development, bug fixes, refactors, and commits on `development` (or short-lived feature branches merged into `development`).
   - Direct `git push origin development` is permitted after build/tests pass.

2. **`master` — Final Preview (PR Only, No Development Here)**
   - Never write new features or commit directly on `master`.
   - Never run `git push origin master` directly.
   - Once changes on `development` are complete and verified, promote them to `master` **only via a Pull Request** (`development` → `master`, e.g., `gh pr create --base master --head development`) for final preview.

3. **`main` — Production (Protected, PR Only)**
   - **NEVER run `git push origin main` or commit directly on `main`.**
   - Production releases on `main` are allowed **only via Pull Request** (`master` → `main`) after final preview approval on `master`.
