---
trigger: always_on
---
# Repository Security & Supply-Chain Protection Rule

All agents working on `sakthiagriclinic` MUST enforce these six security controls at all times:

1. **Branch Protection (`main` & `master`)**
   - Keep `main` (production) and `master` (final preview) protected via Pull Requests with required status checks and zero direct pushes (see `.agents/rules/git-branch-workflow.md`).

2. **Secret Scanning & Credential Hygiene**
   - NEVER write, log, echo, or commit `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `AUTH_SECRET`, `CRON_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `SARVAM_API_KEY`, `.env`, or service-account keys.
   - Keep `.env*` ignored in `.gitignore` (`!.env.example` only with blank placeholder strings).

3. **Dependabot & Dependency Updates**
   - Maintain `.github/dependabot.yml` for `npm` and `github-actions` ecosystems and review/merge security PRs promptly.

4. **CodeQL Static Analysis**
   - Keep GitHub Code Scanning (CodeQL) enabled via Default Setup (`gh secure --yes` / `javascript-typescript`) so pushes (`development`, `master`, `main`) and PRs are scanned automatically; resolve any high/critical alerts before merging to `master` or `main`.

5. **Private Vulnerability Reporting**
   - Maintain `SECURITY.md` with clear disclosure instructions and keep GitHub Private Vulnerability Reporting enabled so researchers never file public exploit issues.

6. **Supply-Chain Attack Prevention**
   - Commit `package-lock.json` on every dependency change; never use unpinned floating remote scripts in production builds.
   - In GitHub Actions, set minimal `permissions` (`contents: read` by default), pin third-party actions cleanly, and keep `.github/workflows/dependency-review.yml` active on Pull Requests.
   - Never add unvetted `postinstall` scripts or bypass integrity verification (`npm audit` / lockfile checks).
