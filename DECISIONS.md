# Modernization decisions

## 2026-11-29 · Characterize the auth v2 response contract first

Use Node's built-in test runner for the first unit suite. The existing response handler uses built-in modules and can be tested without network access, live credentials, or test dependencies. The suite protects observable HTTP status, response shape, pagination, and empty-body behavior. A shared runner for frontend, integration, and coverage needs remains open.

## 2026-11-29 · Preserve package boundaries pending lockfile verification

Use the existing root pnpm lockfile for the current membership. Some packages and container paths have independent lockfiles. Consolidation requires checking each actual install entry point, including `Evolve-Test`, the grading service, and `shared`. Make each membership change with reproducible build evidence.

## 2026-11-29 · Require independent exam isolation review before deployment

The current execution service handles untrusted workloads and uses host process execution. Prioritize a defensive design review that covers isolation, network access, credentials, resource limits, and cleanup. Deployment requires explicit approval after review. See P0-005.
