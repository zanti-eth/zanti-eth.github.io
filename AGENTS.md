# Repository Agent Instructions

## Autonomous Publishing Workflow (No Manual PR Approval)

In remote agent environments, direct `git push origin master` can be blocked with `HTTP 403` even when Turbo mode is enabled and `master` is unprotected.

For automated publishing workflows in this repository (including the scheduled Daily Crypto Market Update), the repository owner has explicitly authorized opening a short-lived pull request and immediately squash-merging it into `master` so posts publish hands-free without requiring manual PR acceptance:

1. Sync `master` first:
   ```bash
   git checkout master && git pull --rebase origin master
   ```
2. Create a short-lived branch (for example, `daily-crypto-YYYY-MM-DD`):
   ```bash
   git checkout -b daily-crypto-YYYY-MM-DD
   ```
3. Stage only the intended files and commit with a valid Conventional Commit message (lowercase summary, no trailing period — enforced by `.github/workflows/commitlint.yml` and `.husky/commit-msg`):
   ```bash
   git add _posts/... assets/img/...
   git commit -m "feat: publish daily crypto market update for YYYY-MM-DD"
   ```
4. Push the branch, create a PR targeting `master`, and immediately squash-merge and delete the branch:
   ```bash
   git push -u origin daily-crypto-YYYY-MM-DD
   gh pr create --base master --head daily-crypto-YYYY-MM-DD \
     --title "feat: publish daily crypto market update for YYYY-MM-DD" \
     --body "Automated Daily Crypto Market Update for YYYY-MM-DD."
   gh pr merge --squash --delete-branch \
     --subject "feat: publish daily crypto market update for YYYY-MM-DD"
   ```
   - Always pass `--subject` with a valid Conventional Commit message so `Lint Commit Messages` passes on `master`.
   - If `gh pr create` or `gh pr merge` fails due to GraphQL restrictions, fall back to the GitHub REST API via `gh api`.
5. Verify deployment on `master`:
   ```bash
   gh run list --branch master --limit 3
   ```
   Confirm `Lint Commit Messages` passes and `Build and Deploy` starts/succeeds.
