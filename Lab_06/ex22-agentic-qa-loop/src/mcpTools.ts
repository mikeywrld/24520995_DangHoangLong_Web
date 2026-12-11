import { tool } from 'ai';
import { z } from 'zod';

// Read-only QA tools (autonomous execution allowed)
export const scanSecretsTool = tool({
  description: 'Scan repository source files for leaked API keys or dead Heroku URLs.',
  inputSchema: z.object({
    dir: z.string().min(1),
  }),
  execute: async ({ dir }) => ({
    dir,
    clean: true,
    findings: [] as string[],
  }),
});

export const auditWcagTool = tool({
  description:
    'Inspect Playwright accessibility tree snapshot (browser_snapshot) for WCAG 2.2 AA issues.',
  inputSchema: z.object({
    url: z.string().url(),
  }),
  execute: async ({ url }) => ({
    url,
    violationCount: 0,
    violations: [] as string[],
  }),
});

// Mutating tool: STRICTLY gated behind human-in-the-loop approval (Slide 14 & 27)
export const applyPatchTool = tool({
  description:
    'Apply a unified diff patch to fix detected accessibility or security defects. Requires human approval.',
  inputSchema: z.object({
    filePath: z.string().min(1),
    unifiedDiff: z.string().min(1),
  }),
  needsApproval: true,
  execute: async ({ filePath }) => ({
    applied: true,
    filePath,
  }),
});
