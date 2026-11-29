# Evolve AI repository guide

- Start with `PROJECT_CONTEXT.md`, `TODO.md`, and `PROGRESS.md`. Work on one to three related tasks and update the checkpoint before stopping.
- Preserve existing worktree changes, service contracts, data schemas, routes, and UI behavior. Characterize complex behavior with tests before refactoring.
- Use `pnpm install --frozen-lockfile` for the current workspace. Check the package manager and lockfile used by standalone apps and container builds before changing either.
- Run affected-package checks first. Use `pnpm test` and `pnpm -r --no-bail run build` for the current workspace gates. Record uncovered packages and failed checks in `PROGRESS.md`.
- Edit frontend tooling templates in `config/frontend`. Run `pnpm format` to format the shared tooling files and regenerate the app-local configs. CI checks formatting and generated-config drift.
- Keep validation local and isolated from production data and credentials. Never print secrets or commit local env files. Treat exam execution as an independent security boundary and require an isolation review before deployment.
- Get explicit authorization before committing, pushing, merging, deploying, publishing releases, or provisioning paid resources. Review the diff at each checkpoint.
- For the authorized modernization backlog, create and push a separate `chore/p<priority>-<task>-<description>` branch per task. Stack a branch on the task it depends on when that dependency has yet to merge.
