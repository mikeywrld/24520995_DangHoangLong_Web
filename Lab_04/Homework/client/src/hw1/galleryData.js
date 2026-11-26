function makeEvidenceSvg({ title, code, category, primary, secondary, accent, metricA, metricB }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${primary}"/>
        <stop offset="100%" stop-color="${secondary}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#bg)"/>
    <g opacity="0.14" stroke="#ffffff" stroke-width="1">
      <line x1="0" y1="80" x2="640" y2="80"/>
      <line x1="0" y1="160" x2="640" y2="160"/>
      <line x1="0" y1="240" x2="640" y2="240"/>
      <line x1="0" y1="320" x2="640" y2="320"/>
      <line x1="160" y1="0" x2="160" y2="400"/>
      <line x1="320" y1="0" x2="320" y2="400"/>
      <line x1="480" y1="0" x2="480" y2="400"/>
    </g>
    <rect x="36" y="34" width="170" height="30" rx="6" fill="${accent}" opacity="0.95"/>
    <text x="50" y="54" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.2">${category.toUpperCase()} · ${code}</text>
    <circle cx="545" cy="110" r="64" fill="#ffffff" opacity="0.09"/>
    <circle cx="545" cy="110" r="40" fill="${accent}" opacity="0.28"/>
    <path d="M522 110 L539 127 L570 93" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="36" y="195" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">${title}</text>
    <rect x="36" y="245" width="265" height="105" rx="10" fill="#ffffff" opacity="0.12"/>
    <text x="54" y="278" fill="#cbd5e1" font-family="Consolas, monospace" font-size="13">PRIMARY TELEMETRY</text>
    <text x="54" y="318" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">${metricA}</text>
    <rect x="325" y="245" width="279" height="105" rx="10" fill="#ffffff" opacity="0.12"/>
    <text x="343" y="278" fill="#cbd5e1" font-family="Consolas, monospace" font-size="13">VERIFICATION STATUS</text>
    <text x="343" y="318" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">${metricB}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const GALLERY_CATEGORIES = [
  { id: 'all', label: 'All Evidence' },
  { id: 'architecture', label: 'SPA Architecture' },
  { id: 'telemetry', label: 'Match Telemetry' },
  { id: 'tribunal', label: 'Tribunal Exhibits' },
];

export const GALLERY_ITEMS = [
  {
    id: 'ev-01',
    code: 'EXH-01',
    category: 'architecture',
    title: 'React Router v7 Nested Outlet Tree',
    capturedAt: '2026-11-26 19:10 UTC+7',
    photographer: 'UIT S3T Lab Verification',
    summary: 'Declarative <Routes> hierarchy with lazy-loaded route chunks and dimension-matched Suspense skeleton boundary.',
    dimensions: '640 × 400 (CLS 0.00)',
    src: makeEvidenceSvg({
      title: 'React Router v7 Outlet Tree',
      code: 'EXH-01',
      category: 'architecture',
      primary: '#0f172a',
      secondary: '#134e4a',
      accent: '#0f766e',
      metricA: '3 Lazy Chunks',
      metricB: 'CLS = 0.000',
    }),
  },
  {
    id: 'ev-02',
    code: 'EXH-02',
    category: 'tribunal',
    title: 'Himass Replay Frame 04:12',
    capturedAt: '2026-11-26 19:24 UTC+7',
    photographer: 'Fair-Play Review Desk',
    summary: 'Synchronized replay audit frame showing clean line-of-sight acquisition with 14 ms server tick consistency.',
    dimensions: '640 × 400 (WCAG AA)',
    src: makeEvidenceSvg({
      title: 'Himass Replay Frame 04:12',
      code: 'EXH-02',
      category: 'tribunal',
      primary: '#1e1b4b',
      secondary: '#312e81',
      accent: '#4f46e5',
      metricA: 'Tick Delta: 14ms',
      metricB: 'Exhibit Verified',
    }),
  },
  {
    id: 'ev-03',
    code: 'EXH-03',
    category: 'telemetry',
    title: 'AbortController Slow-3G Trace',
    capturedAt: '2026-11-26 19:38 UTC+7',
    photographer: 'Network Hygiene Audit',
    summary: 'Rapid route and channel transitions cleanly abort superseded fetch calls without stale state updates.',
    dimensions: '640 × 400 (Zero Leak)',
    src: makeEvidenceSvg({
      title: 'AbortController 3G Trace',
      code: 'EXH-03',
      category: 'telemetry',
      primary: '#0c4a6e',
      secondary: '#1e3a8a',
      accent: '#0284c7',
      metricA: '0 Race Conditions',
      metricB: 'signal.aborted OK',
    }),
  },
  {
    id: 'ev-04',
    code: 'EXH-04',
    category: 'tribunal',
    title: 'TanVuu Comms Timestamp Log',
    capturedAt: '2026-11-26 19:52 UTC+7',
    photographer: 'Fair-Play Review Desk',
    summary: 'Cross-referenced voice channel log demonstrating procedural warning without prior written strike notice.',
    dimensions: '640 × 400 (Signed)',
    src: makeEvidenceSvg({
      title: 'TanVuu Comms Audit Log',
      code: 'EXH-04',
      category: 'tribunal',
      primary: '#4c1d95',
      secondary: '#581c87',
      accent: '#9333ea',
      metricA: 'Ratio: 2.40x',
      metricB: 'Appeal Eligible',
    }),
  },
  {
    id: 'ev-05',
    code: 'EXH-05',
    category: 'architecture',
    title: 'Synchronous Context Validation Pass',
    capturedAt: '2026-11-26 20:05 UTC+7',
    photographer: 'Render Profiler',
    summary: 'Single-pass render validation eliminating 5-layer useEffect waterfalls while maintaining live ARIA bindings.',
    dimensions: '640 × 400 (1 Pass)',
    src: makeEvidenceSvg({
      title: 'Zero-Effect Form Engine',
      code: 'EXH-05',
      category: 'architecture',
      primary: '#064e3b',
      secondary: '#0f766e',
      accent: '#059669',
      metricA: '1 Render / Key',
      metricB: 'WCAG 2.2 AA Pass',
    }),
  },
  {
    id: 'ev-06',
    code: 'EXH-06',
    category: 'telemetry',
    title: 'Mongoose 8 Lean Query Profile',
    capturedAt: '2026-11-26 20:18 UTC+7',
    photographer: 'Backend Benchmark',
    summary: 'Modern async/await Express endpoints using .lean() projections and crypto.randomUUID() record identifiers.',
    dimensions: '640 × 400 (REST 201)',
    src: makeEvidenceSvg({
      title: 'Mongoose 8 Lean Query',
      code: 'EXH-06',
      category: 'telemetry',
      primary: '#7c2d12',
      secondary: '#9a3412',
      accent: '#d97706',
      metricA: '0 Legacy Flags',
      metricB: 'POST 201 / 400',
    }),
  },
];
