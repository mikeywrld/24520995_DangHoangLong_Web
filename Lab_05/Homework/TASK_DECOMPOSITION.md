# Lab 5 Homework – Task Decomposition (WBS)

**Student:** Dang Hoang Long (24520995)  
**Scope:** Unified `Lab_05/Homework/` monorepo covering HW1, HW2, and HW3 (Slides 19–21 & 30–32).

## Workstream 0: Governance, Split Context & Environment Security
- [x] Create `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example`, `.gitignore`.
- [x] Implement pure `appReducer.js` and Split Context `AppProvider.jsx` (`AppStateContext` + `AppDispatchContext`).
- [x] Implement memoized dispatch-only `ThemeToggle.jsx` and `useEffect([state.theme])` `dataset.theme` DOM sync.

## Workstream 1: Homework 1 – `#JusticeForHimassTanVuu` Telemetry Reels Platform
- [x] Build vertical `100dvh` scroll-snap feed (`Reels.css`, `EvidenceReelsPage.jsx`) with zero-effect derived filtering (`useMemo`) across player (`Himass` / `TanVuu`) and tournament stages, plus `AbortController` fetch cleanup.
- [x] Build `ReelCard.jsx` with `IntersectionObserver({ threshold: 0.75 })`, guarded `video.play().catch()`, offscreen `pause()`, `observer.disconnect()`, and semantic `<button aria-pressed>` controls.
- [x] Build `RecoilTelemetryHud.jsx` with derived `NOMINAL` / `MARGINAL` / `DESYNC` badges, regional recoil variance (`SEA`/`APAC`/`KR`/`EU`), and GPU-accelerated CSS `@keyframes marquee` honoring `prefers-reduced-motion`.
- [x] Build Express 5 + Mongoose 8 backend (`EvidenceReel`, `AppealSignature` with compound unique index `{ reelId: 1, voterHash: 1 }`) and idempotent atomic `$inc` `PATCH /api/v2/reels/:id/endorse` (returning HTTP `409` on `E11000`).

## Workstream 2: Homework 2 – Agentic WebMCP Evidence & Chat Copilot
- [x] Register typed W3C WebMCP tools on `navigator.modelContext` in `useWebMcpTools.js` with `unregisterTool()` cleanup:
  - `queryEvidenceTelemetry` (`readOnlyHint: true`)
  - `compareBanTimeline` (`readOnlyHint: true`)
  - `draftCommunityAppeal` (`readOnlyHint: false`, Zod validation + `client.requestUserInteraction()`)
  - `sendSupportMessage` (`readOnlyHint: false`, Zod validation + `client.requestUserInteraction()`)
- [x] Build native HTML5 `<dialog>` `ConsentModal.jsx` and `webmcpRuntime.js` shim for live browser testing.
- [x] Deploy `client/public/llms.txt` and `client/public/robots.txt`, plus server-side input sanitization & prompt-injection detection (`HTTP 422`).

## Workstream 3: Homework 3 – Multi-Room Real-Time Chat & Auth Guard
- [x] Implement dual rooms: **Community Appeal Hub** (`appeal-hub`) and **Hen Ho Nhung Khong Yeu** (`hen-ho`).
- [x] Wire MongoDB Change Streams (`server/src/changeStream.js`) with error recovery to broadcast inserts/updates to Pusher (or local Pusher-compatible WebSocket hub at `/realtime`).
- [x] Build leak-free `useRealtimeRoom.js` with strict `[roomId, dispatch]` dependencies and `unbind_all()` / `unsubscribe()` / `disconnect()` cleanup.
- [x] Implement Firebase v10+ Modular SDK (`client/src/lib/firebase.js`) + Express 5 `verifyFirebaseToken` Bearer guard (`HTTP 401` on invalid/missing token), with automatic local dev-auth fallback when keys are omitted.
- [x] Style responsive `@container chatWorkspace (max-width: 600px)` drawer with `aria-expanded`, `aria-live="polite"`, `>= 44×44px` touch targets, and `#F8FAFC` on `#161F30` contrast (`15.6:1`).

## Workstream 4: Verification & Git Hygiene
- [x] Run `server` test suite (`13/13` passing, including 25× idempotency concurrency test, 30× distinct atomic `$inc` test, and 20-message single-socket test).
- [x] Run `client` Vitest suite (`5/5` passing) and Vite production build.
- [ ] Commit cleanly with atomic conventional commits (`chore/feat/test/docs(lab05-hw)`).
