import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const ROOT = path.resolve(import.meta.dirname, '..');
const SCREENSHOTS = {
  ex01: 'C:/Users/dangh/.gemini/antigravity/brain/62e5f344-d4ab-4011-aa49-fb1732f32bc2/browser_evidence/c14059c0-a28b-4d6d-8456-07846e0b9087/final_step_12.png',
  ex02: 'C:/Users/dangh/.gemini/antigravity/brain/62e5f344-d4ab-4011-aa49-fb1732f32bc2/browser_evidence/4c9edf8c-a210-42f3-a0b6-575ed112ee27/final_step_8.png',
  ex11: 'C:/Users/dangh/.gemini/antigravity/brain/62e5f344-d4ab-4011-aa49-fb1732f32bc2/browser_evidence/de71c1a8-8005-4269-9f83-4dab42fd5241/final_step_6.png',
} as const;

function getPngDimensions(buf: Buffer): { width: number; height: number } {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

async function createImageBlock(imgPath: string, caption: string): Promise<Paragraph[]> {
  const data = await fs.readFile(imgPath);
  const { width, height } = getPngDimensions(data);
  const maxWidth = 540;
  const scale = width > maxWidth ? maxWidth / width : 1;
  const targetW = Math.round(width * scale);
  const targetH = Math.round(height * scale);

  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [
        new ImageRun({
          type: 'png',
          data,
          transformation: { width: targetW, height: targetH },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [
        new TextRun({
          text: caption,
          italics: true,
          size: 18,
          color: '475569',
        }),
      ],
    }),
  ];
}

function heading1(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 120 },
  });
}

function heading2(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 80 },
  });
}

function bullet(label: string, text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [
      new TextRun({ text: `${label}: `, bold: true }),
      new TextRun({ text }),
    ],
  });
}

function codeBox(title: string, content: string): Paragraph[] {
  const lines = content.trim().split('\n');
  return [
    new Paragraph({
      spacing: { before: 100, after: 40 },
      children: [new TextRun({ text: title, bold: true, color: '0F172A' })],
    }),
    new Paragraph({
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F1F5F9' },
      border: {
        left: { style: BorderStyle.SINGLE, size: 12, color: '0284C7' },
        top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
        right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      },
      spacing: { before: 40, after: 140 },
      children: lines.flatMap((line, i) => [
        new TextRun({
          text: line,
          font: 'Consolas',
          size: 18,
          color: '0F172A',
        }),
        ...(i < lines.length - 1 ? [new TextRun({ break: 1 })] : []),
      ]),
    }),
  ];
}

function createSummaryTable(): Table {
  const headers = ['Exercise', 'Topic (Lab 6 Slide)', 'Key Files / Artifacts', 'Verification'];
  const rows: string[][] = [
    ['0.1', 'React 19 createRoot, TS Strict & Auth Hygiene (Slide 7)', 'ex01-react19-auth/src/*', 'PASS (0 TS errors, UI screenshot)'],
    ['0.2', 'Native FormData, Stable Keys & Delta Sync (Slide 8)', 'ex02-delta-feed/src/*', 'PASS (0 refetches, UI screenshot)'],
    ['1.1', 'Presigned Direct Storage — Zero GridFS (Slide 10)', 'ex11-presigned-upload/src/*', 'PASS (3-step 100%, UI screenshot)'],
    ['1.2', 'Express 5 Signing API & Multer v2.5 Security (Slide 11)', 'ex12-express5-media-api/src/*', 'PASS (401/400/200 + magic bytes)'],
    ['2.1', 'Custom MCP Server v2 SDK (Slide 13)', 'ex21-mcp-server-v2/src/*', 'PASS (3 JSON-RPC frames + 403)'],
    ['2.2', 'ToolLoopAgent, Playwright & DevTools MCP (Slide 14)', 'ex22-agentic-qa-loop/*', 'PASS (stepCountIs(20) + HITL)'],
    ['3.1', 'AGENTS.md Standard & CI Quality Gates (Slide 15)', 'AGENTS.md, .github/workflows/ci.yml', 'PASS (AAIF + 5-gate CI)'],
    ['3.2', '2026 Career Skills & AI_FAILURE_AUDIT.md (Slides 16, 18)', 'AI_FAILURE_AUDIT.md', 'PASS (4-part post-mortems)'],
  ];

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h) =>
        new TableCell({
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: '0F172A' },
          children: [
            new Paragraph({
              children: [new TextRun({ text: h, bold: true, color: 'FFFFFF', size: 19 })],
            }),
          ],
        })
    ),
  });

  const dataRows = rows.map(
    (r, idx) =>
      new TableRow({
        children: r.map(
          (cell) =>
            new TableCell({
              shading: {
                type: ShadingType.CLEAR,
                color: 'auto',
                fill: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC',
              },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cell, size: 18 })],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
  });
}

async function main() {
  const agentsMd = await fs.readFile(path.join(ROOT, 'AGENTS.md'), 'utf8');
  const ciYml = await fs.readFile(path.join(ROOT, '.github/workflows/ci.yml'), 'utf8');
  const auditMd = await fs.readFile(path.join(ROOT, 'AI_FAILURE_AUDIT.md'), 'utf8');

  const doc = new Document({
    title: 'Lab 6 Web — Complete Exercises Report (0.1 to 3.2)',
    creator: 'UIT-S3T Lab 6 Student Report',
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: 'UIT - VNUHCM • SMART SOFTWARE SYSTEM TEAM (S3T)',
                bold: true,
                size: 20,
                color: '0284C7',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: 'LAB 6 WEB — COMPLETE EXERCISES REPORT',
                bold: true,
                size: 36,
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: 'Exercises 0.1 – 3.2: React 19, Signed Direct Media, Express 5, MCP Server v2, ToolLoopAgent, CI Gates & AI Failure Audit',
                italics: true,
                size: 20,
                color: '475569',
              }),
            ],
          }),

          heading1('Overview & Verification Matrix'),
          createSummaryTable(),

          // EXERCISE 0.1
          heading1('Exercise 0.1 — React 19 createRoot, TS Strict & Auth Hygiene (Slide 7)'),
          bullet('Remediated Bugs', 'Purged ReactDOM.render → createRoot; fixed useEffect([user, username]) keystroke storm → useEffect(..., []); replaced HTML4 <center> & button onClick submit → native <dialog>, useId(), <label htmlFor>, and <form onSubmit>.'),
          bullet('Security & Typing', 'Firebase v10+ Modular SDK reading VITE_FIREBASE_* env vars (zero hardcoded secrets) + TypeScript Strict + Zod SignInSchema / SignUpSchema.'),
          bullet('Verification', 'tsc --noEmit: 0 errors | vite build: PASS | Browser E2E: 0 console errors, onAuthStateChanged Subscriptions = 1.'),
          ...(await createImageBlock(
            SCREENSHOTS.ex01,
            'Figure 1 — Exercise 0.1 UI: Native accessible <dialog> modal with live Zod runtime field validation.'
          )),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 0.1)',
            'Tạo app Vite + React 19 + TS Strict (`strict: true`, `noUncheckedIndexedAccess: true`) cho Exercise 0.1:\n- `main.tsx` dùng `createRoot` (cấm `ReactDOM.render`); `firebase.ts` dùng Firebase v10+ Modular SDK + `VITE_FIREBASE_*`.\n- `useAuth.ts` đặt `onAuthStateChanged` trong `useEffect(..., [])` + cleanup `unsubscribe()`.\n- `AuthDialog.tsx` dùng native `<dialog>`, `useId()` + `<label htmlFor>`, `<form onSubmit>` + Zod validation (`role="alert"`).'
          ),

          // EXERCISE 0.2
          heading1('Exercise 0.2 — Native FormData, Stable Keys & Delta Feed Sync (Slide 8)'),
          bullet('Remediated Bugs', 'Removed Node-only form-data import & manual multipart boundary headers; fixed postDat typo; added stable key={post._id}; replaced clickable <div onClick> with semantic <button aria-pressed>.'),
          bullet('Delta Sync & Teardown', 'useSocialFeed validates Pusher events with Zod PostSchema, merges delta with _id deduplication (0 full /posts refetches), and calls channel.unbind_all(), pusher.unsubscribe(), pusher.disconnect() on unmount.'),
          bullet('Verification', 'tsc --noEmit: 0 errors | vite build: PASS | Browser E2E: Full Refetches = 0, Deduplicated Deltas = 1, 0 console errors.'),
          ...(await createImageBlock(
            SCREENSHOTS.ex02,
            'Figure 2 — Exercise 0.2 UI: Native FormData composer, deduplicated delta feed, and WCAG <button aria-pressed>.'
          )),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 0.2)',
            'Viết app Vite + React 19 + TS Strict cho Exercise 0.2:\n- `useSocialFeed.ts`: validate payload Pusher bằng Zod `PostSchema`, merge delta theo `_id` (chống trùng, không refetch `/posts`), cleanup `channel.unbind_all()`, `pusher.unsubscribe("posts")`, `pusher.disconnect()`.\n- `App.tsx`: dùng native `FormData` (cấm `form-data` của Node), `key={post._id}`, nút Like bằng `<button aria-pressed>`.'
          ),

          // EXERCISE 1.1
          heading1('Exercise 1.1 — Replacing Legacy GridFS with Presigned Storage (Slide 10)'),
          bullet('Architecture', 'Eliminated sunset gridfs-stream & MongoDB 255KB BSON chunking in favor of 3-step direct-to-bucket upload: (1) POST /api/v2/media/sign → (2) Direct Binary PUT to R2/S3 (0 bytes in Node RAM) → (3) POST /api/v2/posts with CDN URL.'),
          bullet('Client Guard', 'Enforces JPEG/PNG/WebP MIME allowlist and 5MB size ceiling before requesting signature, with accessible progressbar.'),
          bullet('Verification', 'tsc --noEmit: 0 errors | vite build: PASS | Browser E2E: 3-step pipeline reached 100%, CDN Pointer Saved, 0 console errors.'),
          ...(await createImageBlock(
            SCREENSHOTS.ex11,
            'Figure 3 — Exercise 1.1 UI: 3-Step Presigned Direct Media Upload completed to 100% with immutable CDN URL.'
          )),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 1.1)',
            'Viết component React 19 + TS Strict `MediaUpload.tsx` (không GridFS, không `form-data`, không secret):\n- Guard client-side: chỉ nhận `image/jpeg`, `image/png`, `image/webp`, `<= 5MB`.\n- Luồng 3 bước + progress bar: POST `/api/v2/media/sign` (`expiresIn <= 300`) → PUT trực tiếp lên R2/S3 → POST `/api/v2/posts` lưu `publicUrl`.'
          ),

          // EXERCISE 1.2
          heading1('Exercise 1.2 — Express 5 Signing API & Multer v2.5 Security (Slide 11)'),
          bullet('Express 5 & Mongoose 8', 'Native Express 5 async/await error forwarding; Mongoose 8 Post schema with timestamps: true and descending index({ createdAt: -1 }) (zero legacy callbacks or deprecated flags).'),
          bullet('Security Guardrails', 'Firebase Bearer token guard (HTTP 401), Zod validation (HTTP 400), S3/R2 PutObjectCommand with bound ContentType & expiresIn: 120s, Multer >= 2.3.0 (GHSA-qvfw-j98x-7q72), and binary magic-byte sniffing (JPEG/PNG/WebP).'),
          ...codeBox(
            'Verified Terminal Output (ex12-express5-media-api — npm run verify)',
            '[1] Unauthenticated /sign -> HTTP 401\n[2] Oversized 6MB /sign -> HTTP 400\n[3] Valid /sign -> HTTP 200 | expiresIn: 120 | publicUrl: https://cdn.s3t-lab6.uit.edu.vn/evidence/student-01/1796975957810.webp\n[4] Spoofed EXE as PNG /avatar -> HTTP 400 {"error":"Rejected: binary magic bytes do not match JPEG, PNG, or WebP"}\n[5] Valid PNG magic bytes /avatar -> HTTP 200 {"ok":true,"bytes":12,"mimeType":"image/png","verifiedMagicBytes":true}'
          ),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 1.2)',
            'Viết backend Express 5 + Mongoose 8 + TS Strict cho Exercise 1.2:\n- `POST /api/v2/media/sign`: Firebase Bearer guard (401), Zod (`jpeg/png/webp`, `<= 5MB`), ký Presigned PUT S3/R2 ràng buộc `ContentType`, `expiresIn: 120`.\n- `POST /api/v2/media/avatar`: `multer >= 2.3.0` (`fileSize <= 5MB`) + kiểm tra magic bytes (`FF D8 FF`, `89 50 4E 47`, `RIFF...WEBP`).\n- Mongoose 8 `Post` schema có `timestamps: true` và index `{ createdAt: -1 }`.'
          ),

          // EXERCISE 2.1
          heading1('Exercise 2.1 — Building a Custom MCP Server v2 SDK (Slide 13)'),
          bullet('MCP 2026-07-28 Spec', 'Uses @modelcontextprotocol/server + @modelcontextprotocol/server/stdio + zod/v4 with server.registerTool() (inputSchema + outputSchema + structuredContent).'),
          bullet('Transport & Error Security', 'All diagnostics piped strictly to console.error (stderr) leaving stdout pure JSON-RPC; recoverable failures return { isError: true, content }; Streamable HTTP guard binds 127.0.0.1 and rejects invalid Origin with HTTP 403.'),
          ...codeBox(
            'Verified Terminal Output (ex21-mcp-server-v2 — npm run verify)',
            '[HTTP Origin Guard] evil origin -> HTTP 403 | allowed origin -> HTTP 200\n[MCP Stdio] JSON-RPC frames received on stdout: 3\n  -> frame id=1: {"protocolVersion":"2025-03-26","capabilities":{"tools":{"listChanged":true}},"serverInfo":{"name":"mcp-audit-server","version":"2.0.0"}}\n  -> frame id=2: {"content":[{"type":"text","text":"Clean: scanned 5 files, 0 leaked credentials."}],"structuredContent":{"clean":true,"scannedFiles":5,"findings":[]}}\n  -> frame id=3: {"content":[{"type":"text","text":"Scan failed: ENOENT: no such file or directory..."}],"isError":true}\n[MCP Stderr] Diagnostic logs isolated to stderr: 3 line(s)'
          ),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 2.1)',
            'Viết MCP Server v2 bằng `@modelcontextprotocol/server`, `@modelcontextprotocol/server/stdio` và `zod/v4` (cấm v1 `server.tool()`):\n- Đăng ký `check_env_leaks` và `audit_wcag_buttons` bằng `server.registerTool()` có `inputSchema`/`outputSchema`, trả `structuredContent` và `{ isError: true }` khi lỗi.\n- Log ra `console.error` (giữ sạch `stdout`); kèm Streamable HTTP Origin guard (127.0.0.1, trả 403 khi sai Origin).'
          ),

          // EXERCISE 2.2
          heading1('Exercise 2.2 — ToolLoopAgent, Playwright MCP & DevTools MCP (Slide 14)'),
          bullet('Bounded Agent Loop', 'ToolLoopAgent configured with mandatory stopWhen: stepCountIs(20) containment boundary and needsApproval: true human-in-the-loop gate on applyPatchTool.'),
          bullet('Browser QA MCP Servers', 'mcp-servers.json integrates @playwright/mcp (deterministic browser_snapshot accessibility tree) and chrome-devtools-mcp (LCP/INP/CORS telemetry).'),
          ...codeBox(
            'Verified Terminal Output (ex22-agentic-qa-loop — npm run verify)',
            '[Exercise 2.2 QA Agent Verification]\n  1. Loop Containment (stopWhen): stepCountIs(20)\n  2. Tool Approval Policy: {"scanSecrets":"auto","auditWcag":"auto","applyPatch":"user-approval"}\n  3. applyPatchTool.needsApproval: true\n  4. Read-only tools registered: true\n  5. Configured QA MCP Servers: playwright, chrome-devtools, s3t-audit-v2'
          ),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 2.2)',
            'Viết QA Agent bằng `ToolLoopAgent` và `stepCountIs(20)` từ `ai` SDK + TS Strict (cấm `maxSteps` cũ):\n- 3 tool (`scanSecrets`, `auditWcag`, `applyPatch`), trong đó `applyPatch` bắt buộc `needsApproval: true`.\n- Kèm `mcp-servers.json` cấu hình `@playwright/mcp` (`browser_snapshot`) và `chrome-devtools-mcp` (LCP/INP/CORS).'
          ),

          // EXERCISE 3.1
          heading1('Exercise 3.1 — AGENTS.md Standard & Verification CI Gates (Slide 15)'),
          bullet('AAIF Governance', 'Root AGENTS.md establishes deterministic stack rules, verification commands, and forbidden legacy patterns across coding agents.'),
          bullet('GitHub Actions CI', '.github/workflows/ci.yml enforces 5 automated quality gates (tsc --noEmit, ESLint, Vitest, Playwright browser install, Playwright E2E) to counter DORA Instability Tax.'),
          ...codeBox('AGENTS.md (Repository Root)', agentsMd),
          ...codeBox('.github/workflows/ci.yml', ciYml),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 3.1)',
            'Tạo `AGENTS.md` chuẩn Linux Foundation AAIF và `.github/workflows/ci.yml` cho monorepo Lab 6:\n- `AGENTS.md`: ghi rõ Approved Stack (React 19, TS Strict, Express 5, Mongoose 8, MCP v2), pipeline verify, và Strictly Forbidden Patterns (cấm `gridfs-stream`, `ReactDOM.render`, Firebase v8, secret).\n- `ci.yml`: chạy tuần tự `tsc --noEmit`, ESLint, Vitest, và `npx playwright test` trên mọi push/PR.'
          ),

          // EXERCISE 3.2
          heading1('Exercise 3.2 — 2026 Career Readiness & AI_FAILURE_AUDIT.md (Slides 16, 18, 29)'),
          heading2('6 Job-Winning Differentiators in 2026'),
          bullet('1. Strict Typing & Runtime Schemas', 'TypeScript Strict Mode + Zod runtime validation across every API & agent boundary.'),
          bullet('2. Modern Component Architectures', 'React 19 createRoot, Vite, semantic HTML5 (<dialog>, <button>), clean client/server boundaries.'),
          bullet('3. Robust Backend & Security', 'Presigned direct storage, Express 5 async safety, Firebase Bearer auth, magic-byte validation.'),
          bullet('4. Automated CI/CD & Observability', 'GitHub Actions quality gates (tsc, ESLint, Vitest, Playwright) + Sentry Core Web Vitals (LCP, INP, CLS).'),
          bullet('5. AI Verification Discipline', 'Treating AI as a non-deterministic generator; auditing hallucinations and writing bug-reproduction tests.'),
          bullet('6. MCP Tooling & WCAG 2.2 AA', 'Building custom MCP v2 dev-QA servers and enforcing WCAG 2.2 AA accessibility compliance.'),
          heading2('Mandatory AI_FAILURE_AUDIT.md (4-Part Post-Mortem — 15% Grade)'),
          ...codeBox('AI_FAILURE_AUDIT.md (Logged Real Failures & Fixes)', auditMd),
          ...codeBox(
            'Sample ChatGPT Prompt (Exercise 3.2)',
            'Viết `AI_FAILURE_AUDIT.md` theo đúng cấu trúc 4 phần bắt buộc của Lab 6 (Prompt issued, Faulty AI output, Architectural root-cause, Verified manual fix) cho 4 lỗi thực tế: import sai subpath MCP v2, sinh `gridfs-stream`, dùng `maxSteps` không có `needsApproval`, và thiếu `vite/client` types.'
          ),
        ],
      },
    ],
  });

  const outPath = path.join(ROOT, 'Lab6_Web_Exercises_Report.docx');
  const buffer = await Packer.toBuffer(doc);
  await fs.writeFile(outPath, buffer);
  console.log(`Generated ${outPath} (${buffer.length} bytes)`);
}

void main();
