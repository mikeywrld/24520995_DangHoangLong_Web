# Lab 4 Homework – Project Rules & Engineering Standards

## 1. Architecture & Routing (React 19 + React Router v7)
- Use React Router v7 declarative `<Routes>`, `<Route element={...}>`, `<Outlet />`, `<NavLink className={({ isActive }) => ...}>`, `useParams()`, and `useSearchParams()`.
- Forbidden legacy APIs: `<Switch>`, `<Redirect>`, `exact`, `activeClassName`, `component={...}`, `Component.defaultProps`, `react-media`, `@material-ui/core`.
- Apply route-level code splitting with `React.lazy()` and `<Suspense>` using dimension-matched skeleton fallbacks (`aria-busy="true"`, `aria-live="polite"`) to prevent Cumulative Layout Shift (CLS = 0).

## 2. State Management & Synchronous Form Validation
- Never use `useEffect` to synchronize form values, compute validation errors, or derive form validity.
- Compute validation errors and derived metrics (asymmetric swipe score, disproportionality matrix) synchronously during render (`useMemo` or pure functions).
- Bind every form input to a unique `useId()` label, `aria-invalid`, `aria-describedby`, and `role="alert"` error container.

## 3. Async Side Effects & Timers
- Every `fetch()` inside `useEffect` must use `AbortController`, pass `{ signal: controller.signal }`, guard state updates with `if (!controller.signal.aborted)`, and abort in the cleanup function.
- Countdown timers (`useAppealSlaTimer`) must compute remaining time strictly from absolute system clock timestamps (`deadlineMs - Date.now()`) and resynchronize on `document` `visibilitychange` events.

## 4. Accessibility (WCAG 2.2 AA) & Semantic HTML
- Use native HTML5 `<dialog>` with `showModal()` / `close()` for modal lightboxes so focus management and Escape key dismissal conform to WCAG 2.2 AA.
- Use `<dl>`, `<dt>`, and `<dd>` for entity dossiers and `<ShowData />` inspectors.
- Every icon-only button must include an explicit `aria-label`.
- Maintain >= 4.5:1 text contrast and visible `:focus-visible` outlines.

## 5. Backend & Security (Express + Mongoose 8)
- Read `MONGODB_URI`, `PORT`, and `CLIENT_ORIGIN` exclusively from `process.env`; never commit secrets or `.env`.
- Use Mongoose 8 `async/await` queries with `.lean()` for read endpoints and zero deprecated connection flags (`useNewUrlParser`, `useUnifiedTopology`) or removed Mongoose 5 callbacks.
- Restrict CORS to `CLIENT_ORIGIN`, validate all `POST` payloads, and generate IDs with `crypto.randomUUID()`.

## 6. Commit Hygiene
- Use atomic conventional commits (`chore(lab04-hw):`, `feat(lab04-hw):`, `test(lab04-hw):`, `docs(lab04-hw):`).
