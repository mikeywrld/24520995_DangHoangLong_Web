# AI_FAILURE_AUDIT.md — Lab 6 AI Hallucination & Remediation Journal

> Mandatory 4-part post-mortem journal (15% of overall Lab 6 rubric — Slide 18 & Slide 29).

---

## Audit Entry #1 — Deprecated MCP v2 Subpath Import Hallucination
- **(1) Prompt issued:** "Create a custom MCP Server v2 in TypeScript using `@modelcontextprotocol/server` with `StdioServerTransport`."
- **(2) Faulty AI output:**
  ```ts
  import { McpServer, StdioServerTransport } from '@modelcontextprotocol/server';
  ```
- **(3) Architectural root-cause explanation:** In `@modelcontextprotocol/server@2.5.0` (split v2 SDK for MCP Spec 2026-07-28), transports are separated into dedicated subpath exports (`@modelcontextprotocol/server/stdio`) to prevent Node-only stdio dependencies from leaking into browser/Edge bundles. Importing `StdioServerTransport` from the root barrel triggers `TS2305`.
- **(4) Verified manual fix applied:** Updated `ex21-mcp-server-v2/src/index.ts` to import `StdioServerTransport` from `@modelcontextprotocol/server/stdio`. Verified with `tsc --noEmit` (0 errors) and `npm run verify` (3 valid JSON-RPC frames on `stdout`, 3 diagnostic lines isolated to `stderr`).

---

## Audit Entry #2 — Legacy Storage Architecture (`gridfs-stream`)
- **(1) Prompt issued:** "Add an Express image upload endpoint backed by MongoDB."
- **(2) Faulty AI output:**
  ```ts
  import Grid from 'gridfs-stream';
  import { GridFsStorage } from 'multer-gridfs-storage';
  ```
- **(3) Architectural root-cause explanation:** Training data bias toward older MERN tutorials causes LLMs to emit `gridfs-stream`, which is sunset and incompatible with MongoDB Driver v6+ / Mongoose 8, saturates DB connection pools with 255KB BSON chunks, and cannot be cached on Edge CDNs.
- **(4) Verified manual fix applied:** Replaced GridFS completely with short-lived S3/R2 Presigned PUT URLs (`expiresIn: 120`, bound `ContentType`) in `ex12-express5-media-api/src/routes/media.ts` and direct browser PUT in `ex11-presigned-upload/src/components/MediaUpload.tsx`. Verified via `ex12` `npm run verify` (`HTTP 401`, `HTTP 400`, `HTTP 200`).

---

## Audit Entry #3 — Unbounded Agent Loop & Missing Approval Gate
- **(1) Prompt issued:** "Build a QA agent with Vercel AI SDK `ToolLoopAgent` that audits accessibility and patches files."
- **(2) Faulty AI output:**
  ```ts
  const agent = new ToolLoopAgent({ model, tools, maxSteps: 50 }); // no approval gate on applyPatch
  ```
- **(3) Architectural root-cause explanation:** `maxSteps` is deprecated in AI SDK v6/v7 `ToolLoopAgent` in favor of explicit `stopWhen: stepCountIs(N)` predicates, and omitting `needsApproval: true` on mutating disk tools allows runaway autonomous code edits without human review.
- **(4) Verified manual fix applied:** Configured `stopWhen: stepCountIs(20)` in `ex22-agentic-qa-loop/src/qaAgent.ts` and enforced `needsApproval: true` on `applyPatchTool` in `ex22-agentic-qa-loop/src/mcpTools.ts`. Verified via `tsc --noEmit` and `npm run verify`.

---

## Audit Entry #4 — Missing Vite `ImportMetaEnv` Type Reference in TS Strict Mode
- **(1) Prompt issued:** "Read `import.meta.env.VITE_PUSHER_KEY` inside a React 19 TypeScript hook."
- **(2) Faulty AI output:** Generated `useSocialFeed.ts` referencing `import.meta.env.VITE_PUSHER_KEY` without declaring `/// <reference types="vite/client" />`.
- **(3) Architectural root-cause explanation:** Under strict TypeScript (`tsc --noEmit`), `ImportMeta` does not include Vite's `env` property unless `vite/client` ambient types are referenced, resulting in `TS2339`.
- **(4) Verified manual fix applied:** Added `ex02-delta-feed/src/vite-env.d.ts` (`/// <reference types="vite/client" />`) and `ex01-react19-auth/src/vite-env.d.ts`. Verified `tsc --noEmit` exits with 0 errors across all workspaces.
