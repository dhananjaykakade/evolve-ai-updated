# Modernization decisions

## 2026-11-29 · Characterize the auth v2 response contract first

Use Node's built-in test runner for the first unit suite. The existing response handler uses built-in modules and can be tested without network access, live credentials, or test dependencies. The suite protects observable HTTP status, response shape, pagination, and empty-body behavior. A shared runner for frontend, integration, and coverage needs remains open.

## 2026-11-29 · Preserve package boundaries pending lockfile verification

Use the existing root pnpm lockfile for the current membership. Some packages and container paths have independent lockfiles. Consolidation requires checking each actual install entry point, including `Evolve-Test`, the grading service, and `shared`. Make each membership change with reproducible build evidence.

## 2026-11-29 · Require independent exam isolation review before deployment

The current execution service handles untrusted workloads and uses host process execution. Prioritize a defensive design review that covers isolation, network access, credentials, resource limits, and cleanup. Deployment requires explicit approval after review. See P0-005.

### Static review findings and release criteria

| Boundary | Current evidence | Release criterion |
| --- | --- | --- |
| Host | The exam entry point mixes Docker workloads, host process execution, and file handling. | Run submissions on a dedicated worker boundary with no host execution fallback, privileged runtime socket, or broad host mounts exposed to submissions. |
| Network | Some container paths configure isolated networking. The HTTP service also handles proxying and browser preview traffic. | Deny workload egress by default and serve previews on a separate origin with no application cookies. Verify policy on every supported workload path. |
| Resources | Some execution paths set memory and time limits. Uniform limits and worker-level concurrency are unverified. | Enforce CPU, memory, process, storage, output, concurrency, and deadline limits across the worker lifecycle. |
| Credentials | The worker shares a service process with Docker control and host operations. | Supply per-job permissions only where required. Keep deployment and database credentials out of workload environments, files, and logs. |
| Cleanup | The service has cleanup and automatic removal logic on several paths. Runtime artifacts are present in version control. | Verify cleanup on success, timeout, cancellation, and restart. Set explicit retention for job data and previews. |

The entry point rejects production startup before Docker initialization. Retain the deployment restriction until an independent reviewer verifies the worker boundary and representative lifecycle checks in an isolated environment. Docker resource restrictions are part of that design. [Docker resource constraints](https://docs.docker.com/engine/containers/resource_constraints/)
