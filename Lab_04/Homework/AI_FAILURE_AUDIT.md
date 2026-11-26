# Lab 4 Homework – AI Failure Audit (`AI_FAILURE_AUDIT.md`)

**Student:** Dang Hoang Long (24520995)  
**Scope:** Engineering verification of AI-assisted patterns across HW1 (Photo & Evidence Gallery), HW2 (Card-Swipe Deck), and HW3 (Esports Fair-Play Appeal Tribunal).

---

## Failure Case 1: React Router v5 `<Switch>` & `activeClassName` Hallucination
- **Where encountered:** Initial router scaffolding for nested `/appeal/dossier/:playerID` and `/gallery` routes.
- **AI-generated flaw:** Suggested importing `<Switch>`, `<Redirect>`, `component={DossierView}`, and `<NavLink activeClassName="active">` from `react-router-dom` v5.
- **Why it fails:** React Router v7 removed `<Switch>`, `<Redirect>`, `component` prop, and `activeClassName`, throwing runtime/compile errors in Vite.
- **Manual engineering fix:** Replaced with `react-router` v7 `<Routes>`, `<Route element={<... />}>`, `<Outlet />`, `<Navigate replace />`, and `<NavLink className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>`.
- **Verification:** `npm run build` succeeded with separate lazy chunks and zero router warnings in Chromium.

## Failure Case 2: `useEffect` Validation Waterfall in Appeal Form Engine (HW3)
- **Where encountered:** Initial draft of `AppealFormContext.jsx` and `AppealInputField.jsx`.
- **AI-generated flaw:** Used 4 chained `useEffect` hooks (`syncValue`, `validateField`, `setErrors`, `setIsValid`) to track validation state.
- **Why it fails:** Triggers cascading re-renders per keystroke, risks stale closures / `Maximum update depth exceeded`, and violates Lab 4's synchronous validation contract.
- **Manual engineering fix:** Removed all validation `useEffect` hooks. Computed `errors` and `isValid` synchronously during render via `useMemo(() => validateAppeal(values), [values])` inside `AppealFormProvider`, with `useId()`, `aria-invalid`, and `aria-describedby` in `AppealInputField.jsx`.
- **Verification:** Confirmed single render pass on input change and verified DOM `aria-invalid` / `aria-describedby` transitions in Chromium.

## Failure Case 3: Hardcoded MongoDB URI & Removed Mongoose 5 Callbacks / Deprecated Flags (HW2 & HW3 Backend)
- **Where encountered:** Initial Express + Mongoose server boilerplate (`server/server.js`).
- **AI-generated flaw:** Embedded `mongodb+srv://admin:password123@...` directly in code, passed `{ useNewUrlParser: true, useUnifiedTopology: true }` to `mongoose.connect()`, and called `Profile.find({}, (err, docs) => ...)`.
- **Why it fails:** Leaks credentials into Git history, emits deprecation warnings / errors under Mongoose 8, and throws `MongooseError: Model.prototype.find() no longer accepts a callback`.
- **Manual engineering fix:** Enforced `process.env.MONGODB_URI` guard, switched to `await mongoose.connect(process.env.MONGODB_URI)` with zero deprecated options, and rewrote all queries with `async/await`, `.lean()`, and `try/catch` error handling.
- **Verification:** Inspected `server/server.js` and tested `GET /api/profiles`, `POST /api/swipe`, and `POST /api/appeals` with valid and invalid payloads (`201` / `400`).

## Failure Case 4: Unlabelled Icon Buttons & Non-Native Modal Div in Photo Lightbox (HW1)
- **Where encountered:** `PhotoGalleryLayout.jsx` lightbox controls and `SwipeDeck.jsx` action buttons.
- **AI-generated flaw:** Rendered a `<div className="modal-overlay">` without focus trapping or `Escape` handling, and emitted `<button>✕</button>` / `<button>←</button>` without `aria-label`.
- **Why it fails:** Fails WCAG 2.2 AA (4.1.2 Name, Role, Value; 2.1.2 Keyboard/Focus management) and desynchronizes modal state from URL query params on `Escape`.
- **Manual engineering fix:** Replaced with native HTML5 `<dialog ref={dialogRef} onClose={handleClose}>` opened via `showModal()`, synchronized strictly to `searchParams.get('photoId')`, and added descriptive `aria-label` attributes on every icon/control button.
- **Verification:** Verified `Escape` key closes the native `<dialog>` and clears `?photoId` from the URL bar while preserving `?category`.

## Failure Case 5: Drifting `setInterval` Countdown in `useAppealSlaTimer` (HW3)
- **Where encountered:** Appeal SLA countdown timer for Himass & TanVuu cases.
- **AI-generated flaw:** Decremented a `secondsLeft` state counter via `setInterval(() => setSecondsLeft(s => s - 1), 1000)`.
- **Why it fails:** Browser background tab throttling pauses or slows `setInterval`, causing minutes of clock drift when a user switches tabs.
- **Manual engineering fix:** Rewrote `useAppealSlaTimer(deadlineMs)` to derive `remainingMs = Math.max(0, deadlineMs - Date.now())` against absolute system timestamps and registered a `document` `visibilitychange` listener to resynchronize immediately when returning to the tab.
- **Verification:** Confirmed zero-drift recalculation against `Date.now()` and verified `visibilitychange` listener cleanup on unmount.
