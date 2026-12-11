# AGENTS.md — Linux Foundation AAIF Standard Configuration (UIT-S3T Lab 6)

## Approved Technology Stack
- **Frontend**: React 19 (`createRoot`), TypeScript Strict Mode (`strict: true`, `noUncheckedIndexedAccess: true`), Vite 6, Zod runtime validation, WCAG 2.2 AA semantic HTML (`<dialog>`, `<button>`, `useId()`).
- **Backend**: Express 5 (native `async/await` error forwarding), Mongoose 8 (`timestamps: true`, `{ createdAt: -1 }` indexes), Cloudflare R2 / AWS S3 Presigned PUT (`expiresIn <= 300s`), Multer `>= 2.3.0` with binary magic-byte verification.
- **AI Agents**: Custom MCP Server v2 (`@modelcontextprotocol/server` + `zod/v4`, `server.registerTool`), `ToolLoopAgent` with `stopWhen: stepCountIs(20)` and human-in-the-loop `needsApproval: true` on mutating tools.

## Mandatory Verification Pipeline
Run all checks before opening or merging any pull request:
1. `npm run typecheck --workspaces` (`tsc --noEmit` — must exit with 0 errors)
2. `npm run lint` (ESLint — zero warnings/errors)
3. `npm run test` (Vitest unit & bug-reproduction tests)
4. `npx playwright test` (Playwright headless E2E & WCAG 2.2 AA accessibility suite)

## Strictly Forbidden Patterns
- **DO NOT** import `gridfs-stream` or `multer-gridfs-storage`.
- **DO NOT** invoke legacy `ReactDOM.render(...)` or import Node.js `form-data` in browser bundles.
- **DO NOT** use Firebase v8 namespaced API (`firebase.auth()`) or put `[user, username]` in `onAuthStateChanged` `useEffect` dependencies.
- **DO NOT** use legacy MCP v1 `@modelcontextprotocol/sdk` (`server.tool()`, `SSEServerTransport`) or log to `stdout` in stdio MCP servers.
- **DO NOT** configure unbounded agent loops (`maxSteps` without `stopWhen`) or allow unguarded mutating file writes.
- **DO NOT** commit `.env`, plaintext API keys, or dead `*.herokuapp.com` URLs.

## Pull Request Guidelines
- Keep commits atomic and scoped to a single exercise/feature.
- Every AI-generated defect caught during development must be logged in `AI_FAILURE_AUDIT.md` with the 4-part post-mortem.
