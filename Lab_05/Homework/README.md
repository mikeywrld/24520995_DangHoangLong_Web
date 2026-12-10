# Lab 5 Homework – Pure Reducer, 60fps Telemetry Reels, Real-Time Streams & Agentic WebMCP

**Student:** Dang Hoang Long (Đặng Hoàng Long) · **Student ID:** 24520995  
**Course:** Web Development – UIT S3T (University of Information Technology, VNUHCM)  
**Repository:** [mikeywrld/24520995_DangHoangLong_Web](https://github.com/mikeywrld/24520995_DangHoangLong_Web)

## Lab 5 – Homework Report
📄 [Download Homework Report (Word `.docx`)](report/24520995_DangHoangLong_Lab05_Homework_Report.docx)

All three Lab 5 Homeworks are integrated into one full-stack monorepo (`Lab_05/Homework/`) that runs **out of the box in Local Mock Mode** (no external MongoDB Atlas, Pusher, or Firebase accounts required) and switches seamlessly to real MongoDB Atlas / Pusher / Firebase when keys are added to `.env`.

| Homework | Slide Ref. | Highlights |
|---|---|---|
| **HW1 · `#JusticeForHimassTanVuu` Telemetry Reels** | Slides 19, 24–25, 30 | `100dvh` scroll-snap vertical feed, `IntersectionObserver` (0.75) autoplay + teardown, GPU `@keyframes marquee` + `RecoilTelemetryHud` (`NOMINAL`/`MARGINAL`/`DESYNC`), zero-effect derived filtering/pagination, Mongoose 8 compound unique index + idempotent atomic `$inc` (`HTTP 409` on `E11000`) |
| **HW2 · Agentic WebMCP Evidence & Chat Copilot** | Slides 20, 27, 31 | Typed `navigator.modelContext` tools (`queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`, `sendSupportMessage`), Zod validation, mandatory `client.requestUserInteraction()` native `<dialog>` consent gate, `unregisterTool()` cleanup, `/public/llms.txt`, `/public/robots.txt`, server prompt-injection defense (`HTTP 422`) |
| **HW3 · Multi-Room Real-Time Chat & Auth Guard** | Slides 21, 26, 32 | Dual rooms (`Community Appeal Hub` & `Hen Ho Nhung Khong Yeu`), MongoDB Change Streams → Pusher/WebSocket fanout, leak-free `useRealtimeRoom` (`[roomId, dispatch]`, `1` socket across `20+` messages), Firebase v10+ Modular SDK + Express 5 `verifyFirebaseToken` (`HTTP 401`), `@container` 600px drawer (`aria-expanded`), WCAG 2.2 AA (`>= 44×44px`, `15.6:1` bubble contrast) |

---

## Directory Structure
```text
Lab_05/Homework/
├── .env.example
├── .gitignore
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── AI_FAILURE_AUDIT.md
├── README.md
├── client/                        # React 19 + Vite 6 + React Router v7 + Vitest
│   ├── public/
│   │   ├── llms.txt               # Machine-readable agent directory & safety policy
│   │   └── robots.txt             # Crawler directives
│   └── src/
│       ├── agent/webmcpRuntime.js # W3C WebMCP shim + consent bridge
│       ├── components/            # EvidenceReelsPage, ReelCard, RecoilTelemetryHud, WebMcpCopilotPage, ChatWorkspacePage, ConsentModal, ThemeToggle, Header
│       ├── context/               # appReducer.js, AppProvider.jsx (Split Context)
│       ├── hooks/                 # useRealtimeRoom.js, useWebMcpTools.js
│       ├── lib/                   # api.js, firebase.js, realtimeClient.js, telemetry.js
│       ├── styles/                # global.css, Reels.css, ChatWorkspace.css
│       └── contracts.test.jsx     # 5 Vitest engineering contract tests
└── server/                        # Express 5 + Mongoose 8 + WebSocket/Pusher
    ├── src/
    │   ├── auth/tokenVerifier.js
    │   ├── data/seed.js
    │   ├── lib/                   # sanitize.js, telemetry.js
    │   ├── middleware/            # verifyFirebaseToken.js, rateLimit.js
    │   ├── models/                # EvidenceReel.js, AppealSignature.js, Message.js, AppealDraft.js
    │   ├── realtime/              # broadcaster.js, localHub.js
    │   ├── routes/                # reels.js, rooms.js, appeals.js, auth.js
    │   ├── store/                 # memoryStore.js, mongoStore.js
    │   ├── app.js
    │   ├── changeStream.js
    │   ├── config.js
    │   └── index.js
    └── test/api.test.js           # 13 Node integration & concurrency tests
```

---

## Quick Start (Local Mock Mode – Zero Accounts Needed)

```bash
# Terminal 1 – Express 5 backend (http://localhost:3005 + ws://localhost:3005/realtime)
cd Lab_05/Homework/server
npm install
npm test        # 13/13 passing
npm run dev

# Terminal 2 – React 19 + Vite 6 frontend (http://localhost:5175)
cd Lab_05/Homework/client
npm install
npm test        # 5/5 passing
npm run build
npm run dev
```

Open `http://localhost:5175` in your browser:
1. Click **Dev Sign-In** in the top bar (issues an HMAC-SHA256 Bearer token verified by `verifyFirebaseToken`).
2. Test **HW1 Reels**: filter by `Himass`/`TanVuu`, scroll vertically, click **Endorse** (first click → `200`, second click from same voter → `409 Conflict`).
3. Test **HW2 WebMCP**: run `queryEvidenceTelemetry` / `compareBanTimeline` autonomously, then run `draftCommunityAppeal` or `sendSupportMessage` to see the **Human-in-the-Loop Consent Modal** (`<dialog>`), and test **Prompt Injection Defense** (`HTTP 422`).
4. Test **HW3 Chat**: switch between **Community Appeal Hub** and **Hen Ho Nhung Khong Yeu**, send messages, click **Check WebSockets** (verifies `1` active socket), and resize the viewport below `600px` to test the `@container` drawer (`aria-expanded`).

> **Using real cloud services:** Copy `.env.example` to `server/.env` and `client/.env.local`, set `USE_MEMORY_STORE=false`, and fill in `MONGODB_URI`, `PUSHER_*`, and `FIREBASE_*`. Never commit `.env` files.

> **Data disclaimer:** All telemetry numbers (FPS, vertical recoil degrees, sync offsets) in `server/src/data/seed.js` are synthetic lab fixtures anchored to the Sept 23, 2026 ban timeline from the Lab 5 brief.

---

## Verification Summary
- **Server (`node --test`):** `13/13` passed — health, numeric endorsements, 25× concurrent single-voter idempotency (`1×200`, `24×409`), 30× concurrent distinct voters (`+30` atomic `$inc`), Change Stream fanout on `room-telemetry`, `401` token guard, 20-message single-WebSocket hygiene (`activeSockets === 1`), per-room scoping, prompt-injection `422`, and Express 5 central error handling.
- **Client (`vitest run`):** `5/5` passed — pure reducer & `_id` dedupe, Split Context (`ThemeToggle` `1` render across page/filter/message updates), zero-effect derived pagination & HUD badges, single-socket `useRealtimeRoom` across 20 messages + teardown, and WebMCP registration / consent rejection / unmount cleanup.
- **Production build (`vite build`):** Passed in `2.35s` with dedicated `firebase` and `pusher` chunks.

---
*"Generate with AI. Verify with Engineering."* – UIT S3T
