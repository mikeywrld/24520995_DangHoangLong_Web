import { ToolLoopAgent, stepCountIs, type LanguageModel } from 'ai';
import {
  applyPatchTool,
  auditWcagTool,
  scanSecretsTool,
} from './mcpTools.js';

export const MAX_QA_STEPS = 20;

export const QA_TOOL_APPROVAL_POLICY = {
  scanSecrets: 'auto',
  auditWcag: 'auto',
  applyPatch: 'user-approval',
} as const;

export function createQaAgent(model: LanguageModel) {
  return new ToolLoopAgent({
    model,
    instructions:
      'Autonomously audit web app routes for WCAG 2.2 AA accessibility violations (via Playwright MCP), ' +
      'LCP/INP/CORS regressions (via Chrome DevTools MCP), and secret leaks. ' +
      'Never apply file patches without explicit human developer approval.',
    tools: {
      scanSecrets: scanSecretsTool,
      auditWcag: auditWcagTool,
      applyPatch: applyPatchTool,
    },
    // Mandatory loop containment boundary (Slide 14: stopWhen <= 20 steps)
    stopWhen: stepCountIs(MAX_QA_STEPS),
  });
}
