# Lab 5 Homework – AI Failure Audit (`AI_FAILURE_AUDIT.md`)

**Student:** Dang Hoang Long (24520995)  
**Scope:** Real defects encountered during Lab 5 implementation and verification across HW1 (Telemetry Reels), HW2 (WebMCP Copilot), and HW3 (Multi-Room Real-Time Chat), plus legacy anti-patterns audited against UIT-S3T Lab 5 rules.

---

## Failure Case 1: `structuredClone()` Stripped Mongoose `ObjectId` Prototype in Local Mock Store *(Real Runtime Failure)*
- **Where encountered:** `server/src/store/memoryStore.js` during the first run of `npm test` (`6/13` tests failed).
- **What went wrong:** `materialise()` called `instance.toObject({ versionKey: false })`, which left `_id` as a Mongoose `ObjectId` instance. Passing that object through `structuredClone()` serialized the internal `Buffer` instead of preserving `ObjectId.prototype.toString()`, turning `_id` into `"[object Object]"` when converted with `String(doc._id)` and causing `400 Invalid reel id` / broken change-stream keys.
- **Root cause:** `structuredClone` only clones plain data properties, not custom class prototypes like BSON `ObjectId`.
- **Verified manual fix:** Changed `instance.toObject({ versionKey: false })` to `instance.toObject({ versionKey: false, flattenObjectIds: true })` so every `_id` is normalized to a 24-character hex string before cloning.
- **Verification:** Re-ran `server` `npm test` → all `13/13` tests passed (including concurrency, broadcast, and draft validation tests).

## Failure Case 2: Falsy `PORT=0` Fallback in Server Config *(Real Config Bug)*
- **Where encountered:** `server/src/config.js` when preparing ephemeral port binding (`PORT: '0'`) for isolated integration tests.
- **What went wrong:** `Number(env.PORT) || 3005` evaluated `0 || 3005` as `3005`, making `PORT=0` silently bind to port `3005` instead of letting the OS assign a free port.
- **Root cause:** Using logical OR (`||`) treats valid numeric `0` as falsy.
- **Verified manual fix:** Replaced with an explicit presence check: `env.PORT !== undefined && env.PORT !== '' ? Number(env.PORT) : 3005`.
- **Verification:** Integration tests bind reliably to ephemeral ports with zero `EADDRINUSE` collisions against a running dev server.

## Failure Case 3: Reactive WebSocket Reconnect Loop (`[messages]` in `useEffect`)
- **Where encountered:** Auditing legacy Slide 16 real-time chat pattern while designing `client/src/hooks/useRealtimeRoom.js`.
- **AI-generated / legacy flaw:** Placing `messages` in `useEffect(..., [roomId, messages])` or omitting `channel.unbind_all()` / `pusher.disconnect()` in the cleanup function destroys and recreates the WebSocket on every incoming message.
- **Root cause:** Subscribing to a state array that the effect itself updates creates a reconnect cascade and leaks open sockets.
- **Verified manual fix:** Restricted dependencies strictly to `[roomId, dispatch, factory]`, dispatched pure `{ type: 'APPEND_MESSAGE', payload: data }` actions, and enforced full teardown (`channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()`).
- **Verification:** Verified in both `client/src/contracts.test.jsx` (`createdCount === 1` across 20 messages + teardown assertions) and `server/test/api.test.js` (`activeSockets === 1` across 20 messages).

## Failure Case 4: Deprecated Firebase v8 Namespaces & Hardcoded Client Keys
- **Where encountered:** Legacy Slide 27 Firebase auth snippet (`firebase.initializeApp(...)`, `firebase.auth().currentUser`).
- **Why it fails:** Firebase v10/v11 removed v8 compat namespaces from the default entry point and hardcoding API keys/secrets violates the Lab 5 `-20 pts` security guardrail.
- **Verified manual fix:** Used tree-shakeable Firebase v11 modular imports (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`) in `client/src/lib/firebase.js`, sourcing config strictly from `import.meta.env.VITE_FIREBASE_*` with an explicit local dev-auth fallback when unset.
- **Verification:** `vite build` tree-shook Firebase into a dedicated chunk with zero committed credentials (`.env` / `.env.local` gitignored).

## Failure Case 5: Unguarded Autonomous WebMCP Mutation (Zero-Consent Risk)
- **Where encountered:** Designing `draftCommunityAppeal` and `sendSupportMessage` in `client/src/hooks/useWebMcpTools.js`.
- **AI-generated / legacy flaw:** Calling `api.postMessage()` or `api.stageAppealDraft()` directly inside `execute()` without checking `client.requestUserInteraction()` allows a prompt-injected agent to mutate backend state silently.
- **Verified manual fix:** Added strict Zod schema validation, an explicit `if (!client?.requestUserInteraction)` guard, mandatory `await client.requestUserInteraction({ type: 'confirm', reason })` modal confirmation (`ConsentModal.jsx`), and server-side prompt-injection screening (`HTTP 422`).
- **Verification:** Confirmed in `client/src/contracts.test.jsx` (declining consent throws `Action canceled by user` with zero network calls) and `server/test/api.test.js` (prompt-injection payloads return `HTTP 422`).
