# Evolve AI project context

The root workspace uses pnpm 10.12.3. Baseline checks used Node.js 22.12.0 on Windows. The participating frontends declare React 18.3, Vite 5.4, and TypeScript 5.5. The Node services declare Express 4.21. Auth uses Prisma 6.5. Student and teacher declare Prisma 6.5 and Mongoose 8.13. The Python AI service declares FastAPI 0.115.12 and Uvicorn 0.34.0.

| Location | Responsibility and visible contracts | Workspace |
| --- | --- | --- |
| `Evolve-main`, `Evolve-Student`, `Evolve-Teacher`, `Evolve-Exam` | Main, student, teacher, and exam frontends | Yes |
| `Evolve-Test` | Vite test frontend | Yes |
| `backend-service/api-gateway` | Express proxy for auth, teacher, student, and notification. `index.improved.js` is the active package entry point. Default port 9000 | Yes |
| `backend-service/auth-service` | Account and role routes under `/admin`, `/teacher`, `/students` and `/v2/*`. JWT handling and Prisma/PostgreSQL. Default port 9001 | Yes |
| `backend-service/student-service` | `/submissions`, `/tests`, and AI routes. MongoDB and Prisma references. Default port 9002 | Yes |
| `backend-service/teacher-service` | `/assignments`, `/tests`, `/questions`, and `/coding`. MongoDB and Prisma references. Default port 9003 | Yes |
| `backend-service/notification-service` | Notification logs, MongoDB, and health/readiness. Default port 9020 | Yes |
| `backend-service/exam-service` | Exam code execution coordination, file handling, and web previews. Port 9005 | Yes |
| `backend-service/grading-service` | Express entry point with health/readiness. Default port 9006 | Outside |
| `backend-service/AI-service` | FastAPI routes for assignment checking, content, and feedback. Gemini integration | Outside |
| `shared` | JavaScript service registry, HTTP/cache utilities, and middleware. Imported via relative paths in parts of the repository | Outside |

Other integrations observed include Redis, SMTP, Cloudinary, and Gemini usage in student flows. Preserve route prefixes, response formats, database compatibility, and role behavior. The route table is an entry-point inventory and full OpenAPI contracts remain pending.

Configuration names observed in source and local configuration include `PORT`, `NODE_ENV`, `ALLOWED_ORIGINS`, `RATE_LIMIT_MAX`, `DATABASE_URL`, `MONGO_URI`, `JWT_SECRET`, `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `AUTH_SERVICE_URL`, `STUDENT_SERVICE_URL`, `TEACHER_SERVICE_URL`, `NOTIFICATION_SERVICE_URL`, `EXAM_SERVICE_URL`, `GRADING_SERVICE_URL`, `GEMINI_API_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Frontend configuration includes `VITE_API_URL`, `VITE_BACKEND_URL`, `VITE_API_GATEWAY_URL`, `VITE_AUTH_BASE_URL`, `VITE_TEACHER_BASE_URL`, `VITE_STUDENT_BASE_URL`, `VITE_NOTIFICATION_BASE_URL`, `VITE_CLOUDINARY_CLOUD_NAME`, and `VITE_CLOUDINARY_UPLOAD_PRESET`. Treat every `VITE_*` setting as public. `Evolve-Test` uses `VITE_BACKEND_URL` to configure its endpoint. Review P0-004 before releasing it against a custom upstream.

- Install workspace dependencies with `pnpm install --frozen-lockfile`.
- Use `pnpm --filter <service> dev` for an individual configured service, or run `pnpm dev` within the chosen frontend. Review local environment files before starting any service. Root `pnpm dev` runs a port cleanup first and only starts a subset of apps and services.
- Run `pnpm build` for the five workspace frontend build scripts and `pnpm test` for the auth and component suites.
- CI runs `pnpm typecheck` for all five frontend apps. Use `pnpm lint` to inspect the remaining lint diagnostics. Use `pnpm format` and `pnpm format:check` for the shared tooling files. `pnpm tooling:check` verifies that the app-local TypeScript and ESLint configs match the templates in `config/frontend`.
- For Chromium tests, run `pnpm exec playwright install chromium --only-shell`, `pnpm --filter ./Evolve-main build`, then `pnpm test:browser`. Playwright serves the built app on `127.0.0.1:4173` and blocks external browser requests. CI installs Chromium and its OS dependencies before running the tests.
- See [the baseline audit](docs/modernization/BASELINE_AUDIT.md) for verification limits and [progress](PROGRESS.md) for exact results.
