# Lab 5 Homework – Project Rules & Engineering Standards

## 1. State architecture (React 19)
- One pure `appReducer(state, action)` – no `fetch`, no DOM access, no `Date.now()`, no mutation inside the reducer.
- State and dispatch are exposed through **two** contexts: `AppStateContext` and `AppDispatchContext`. Components that only dispatch use `useAppDispatch()` and never subscribe to state.
- DOM synchronisation (e.g. `document.documentElement.dataset.theme`) lives in a single `useEffect([state.theme])`.

## 2. Derived state – zero redundant `useEffect`
- Filtering, pagination, totals and badge states are computed during render (pure functions / `useMemo`).
- Never copy props/state into another `useState` through a `useEffect`.
- Lists are keyed by `item._id`, never by array index.
- Every `fetch()` started in an effect takes an `AbortController` signal and is aborted in cleanup.

## 3. Reels & media
- Feed container: `height: 100dvh; scroll-snap-type: y mandatory`. Video: `object-fit: cover`.
- Autoplay via `IntersectionObserver({ threshold: 0.75 })`, `video.play().catch()`, pause off-screen, `observer.disconnect()` on unmount.
- Ticker = CSS `@keyframes` + `translate3d()`; disabled under `prefers-reduced-motion: reduce`.
- Forbidden: `react-ticker`, `@material-ui/*`, `styled-components`, `phosphor-react`, Firebase v8 namespaces.

## 4. Backend (Express 5 + Mongoose 8)
- Async handlers rely on Express 5 promise rejection handling + one central error middleware.
- No Mongoose callbacks, no `useNewUrlParser` / `useUnifiedTopology`.
- Counters change only through `findByIdAndUpdate(id, { $inc: … }, { new: true, runValidators: true })`. Read-modify-write is forbidden.
- Idempotency through the compound unique index `{ reelId: 1, voterHash: 1 }`; `E11000` → HTTP 409.

## 5. Real-time
- `useEffect` subscribing to a channel depends on `[roomId, dispatch]` only – never on the messages array.
- Cleanup always runs `channel.unbind_all()`, `unsubscribe()`, `disconnect()`.
- Exactly **1** WebSocket per open page. Server broadcasts come from Change Streams (insert/update), not from route handlers.

## 6. Security
- Secrets only in `.env` (gitignored). Client keys use the `VITE_*` prefix and are treated as public.
- Mutating chat/appeal routes are protected by `verifyFirebaseToken` (HTTP 401 on missing/invalid token).
- All user/agent text is sanitised (control chars, zero-width chars, HTML tags stripped; length capped) and screened for prompt-injection markers.

## 7. Agentic web (WebMCP)
- Feature-detect `modelContext` before registering. Register in `useEffect`, `unregisterTool()` in cleanup.
- Read tools: `readOnlyHint: true`. Every mutating tool validates input with Zod **and** awaits `client.requestUserInteraction()` before any network write. No silent mutations.
- `public/llms.txt` documents endpoints & policies; `public/robots.txt` sets crawler permissions.

## 8. Accessibility (WCAG 2.2 AA)
- Native `<button>`s, `aria-pressed` on toggles, `aria-expanded` + `aria-controls` on the drawer, `aria-live="polite"` on the chat log.
- Touch targets ≥ 44×44 px, text contrast ≥ 4.5:1, visible `:focus-visible` outline.

## 9. Commit hygiene
- Atomic conventional commits: `chore(lab05-hw):`, `feat(lab05-hw):`, `test(lab05-hw):`, `docs(lab05-hw):`.
