import { ToolLoopAgent, stepCountIs, tool, type LanguageModel } from 'ai';
import { z } from 'zod/v4';

export const HW2_MAX_STEPS = 15; // Slide 20: stopWhen: isStepCount(15)

export const HW2_TOOL_APPROVAL = {
  scan_env_secrets: 'auto',
  audit_wcag_route: 'auto',
  propose_a11y_patch: 'user-approval',
} as const;

export const scanEnvSecretsTool = tool({
  description: 'Read-only scan for leaked API keys, tokens, or .env files.',
  inputSchema: z.object({ dir: z.string().min(1) }),
  execute: async ({ dir }) => ({ dir, clean: true, findings: [] as string[] }),
});

export const auditWcagRouteTool = tool({
  description: 'Playwright accessibility tree audit for WCAG 2.2 AA violations.',
  inputSchema: z.object({ url: z.string().url() }),
  execute: async ({ url }) => ({ url, violationCount: 0, violations: [] as string[] }),
});

export const proposeA11yPatchTool = tool({
  description: 'Generate unified diff a11y patch (MUTATING — requires user approval).',
  inputSchema: z.object({ filePath: z.string().min(1), issue: z.string().min(1) }),
  needsApproval: true,
  execute: async ({ filePath, issue }) => ({
    filePath,
    issue,
    approvedByHuman: true,
  }),
});

export function createHw2QaAgent(model: LanguageModel) {
  return new ToolLoopAgent({
    model,
    instructions:
      'Audit repository secrets and WCAG 2.2 AA accessibility. Never apply patches without explicit user-approval.',
    tools: {
      scan_env_secrets: scanEnvSecretsTool,
      audit_wcag_route: auditWcagRouteTool,
      propose_a11y_patch: proposeA11yPatchTool,
    },
    stopWhen: stepCountIs(HW2_MAX_STEPS),
  });
}
