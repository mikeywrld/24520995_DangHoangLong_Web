# Lab 4 Homework – Task Decomposition (WBS)

## Workstream 0: Governance & Scaffolding
- [x] Define `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example`, `.gitignore`.
- [x] Initialize `client/` (React 19, Vite 6, React Router v7) and `server/` (Express, CORS, Mongoose 8).
- [x] Configure lazy-loaded route shell (`Layout.jsx`, `RouteSkeleton.jsx`).

## Workstream 1: Homework 1 – Production Multi-Route Photo & Evidence Gallery SPA
- [x] Implement `PhotoGalleryLayout.jsx` with `useSearchParams()` synchronizing `?category=...` and `?photoId=...`.
- [x] Implement native HTML5 `<dialog>` modal lightbox with `showModal()`, `close()`, `onClose` URL sync, and keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`).
- [x] Serve lightweight dimension-locked SVG evidence assets (`width`/`height` attributes, `alt` text) for CLS = 0 and WCAG 2.2 AA compliance.

## Workstream 2: Homework 2 – Full-Stack Interactive Card-Swipe Deck ('Hen Ho Nhung Khong Yeu' Edition)
- [x] Implement `SwipeDeck.jsx` with dual Keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `Backspace`) and Pointer (`onPointerDown`, `onPointerUp`) event handlers.
- [x] Implement LIFO Undo Stack (`history` state + `undoLastSwipe`) restoring cards in exact reverse order.
- [x] Compute asymmetric score (`LIKE: +10`, `SUPER: +25`, `PASS: -5`) as pure derived state during render.
- [x] Build Express + Mongoose 8 backend (`Profile`, `Swipe` models, `GET /api/profiles`, `POST /api/swipe`) and `useSwipeApi.js` hook with `AbortController`.

## Workstream 3: Homework 3 – Full-Stack Esports Fair-Play Appeal Tribunal (Himass & TanVuu)
- [x] Build nested multi-route dossiers (`/appeal/dossier/:playerID`) for `himass` and `tanvuu`, with explicit in-app 404 boundary for unknown IDs.
- [x] Render semantic `<dl>/<dt>/<dd>` dossier records and `useMemo` Disproportionality Derived Matrix.
- [x] Implement `useAppealSlaTimer.js` zero-drift countdown synced to absolute clock delta and `visibilitychange` Page Visibility API.
- [x] Implement synchronous Context Form Engine (`AppealFormContext.jsx`, `AppealInputField.jsx`, `ShowData.jsx`) with zero `useEffect` validation waterfalls, `useId()`, `aria-invalid`, `aria-describedby`, and `POST /api/appeals` persistence.

## Workstream 4: Verification, Screenshots & Word Report
- [x] Run Vite production build (verify separate lazy chunks), automated contract verification, and live Express + Chromium checks.
- [x] Capture high-resolution screenshots of HW1, HW2, HW3, and API/build verification.
- [x] Compile `report/24520995_DangHoangLong_Lab04_Homework_Report.docx` and push atomic commits to GitHub.
