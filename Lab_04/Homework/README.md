# Lab 4 Homework – Multi-Route SPA, Context Form Engine & Full-Stack React 19 Systems

**Student:** Dang Hoang Long (Đặng Hoàng Long) · **Student ID:** 24520995  
**Course:** Web Development – UIT S3T (University of Information Technology, VNUHCM)  
**Repository:** [mikeywrld/24520995_DangHoangLong_Web](https://github.com/mikeywrld/24520995_DangHoangLong_Web)

## Lab 4 – Homework Report
📄 [Download Homework Report (Word `.docx`)](report/24520995_DangHoangLong_Lab04_Homework_Report.docx)

| Homework | Slide Ref. | Highlights | Evidence |
|---|---|---|---|
| HW1 · Photo & Evidence Gallery SPA | Slides 18, 30 | `useSearchParams()` deep linking, native HTML5 `<dialog>` modal, WCAG 2.2 AA, CLS = 0 | Figures 1–2 |
| HW2 · Card-Swipe Deck ("Hẹn Hò Nhưng Không Yêu") | Slides 19, 31, 32 | Dual Keyboard/Pointer listeners, LIFO Undo Stack, pure derived asymmetric score, Express + Mongoose 8 | Figures 3–4 |
| HW3 · Esports Fair-Play Appeal Tribunal (Himass & TanVuu) | Slides 20, 24–25, 28, 33 | Nested `/appeal/dossier/:playerID`, `useMemo` Disproportionality Matrix, zero-drift `useAppealSlaTimer()`, synchronous Context Form Engine, `<ShowData />` | Figures 5–8 |

---

## Directory structure
```
Lab_04/Homework/
├── README.md
├── .gitignore
├── .env.example
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── AI_FAILURE_AUDIT.md
├── client/                   # React 19 + Vite 6 + React Router v7 + Vitest
├── server/                   # Express + CORS + Mongoose 8 REST API
└── report/
    ├── 24520995_DangHoangLong_Lab04_Homework_Report.docx
    ├── verification-results.json
    └── figures/              # fig1_hw1_gallery.png … fig8_hw3_404_boundary.png
```

## Getting started
```bash
# 1. Environment
cp .env.example .env

# 2. Server (set USE_MEMORY_STORE=true if running without a local MongoDB daemon)
cd server
npm install
npm run dev                   # http://localhost:3002

# 3. Client (in a second terminal)
cd client
npm install
npm test                      # 6/6 Vitest contract tests
npm run build                 # emits 5 separate lazy chunks
npm run dev                   # http://localhost:5174
```

## Verification summary
- **Vitest:** `6/6` contract tests passed (`contracts.test.js`).
- **Vite build:** Separate lazy chunks for `PhotoGalleryLayout`, `SwipeDeck`, `FairPlayAppealPortal`, `DossierView`, and `tribunalData` (`860 ms`).
- **Express REST API:** `GET /api/profiles` (`200` + CORS `http://localhost:5174`), `POST /api/swipe` (`201` valid UUID / `400` invalid), `POST /api/appeals` (`201` valid UUID / `400` invalid).
- **Edge Headless E2E:** `0` console warnings, `0` uncaught page errors across HW1, HW2, and HW3.

---
*"Generate with AI. Verify with Engineering."* – UIT S3T
