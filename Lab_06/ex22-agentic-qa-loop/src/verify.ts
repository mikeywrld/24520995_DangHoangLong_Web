import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { applyPatchTool, auditWcagTool, scanSecretsTool } from './mcpTools.js';
import { MAX_QA_STEPS, QA_TOOL_APPROVAL_POLICY } from './qaAgent.js';

async function main() {
  const mcpConfigRaw = await fs.readFile(
    path.resolve(process.cwd(), 'mcp-servers.json'),
    'utf8'
  );
  const mcpConfig = JSON.parse(mcpConfigRaw) as {
    mcpServers: Record<string, { command: string; args: string[] }>;
  };

  console.log('[Exercise 2.2 QA Agent Verification]');
  console.log('  1. Loop Containment (stopWhen): stepCountIs(' + MAX_QA_STEPS + ')');
  console.log('  2. Tool Approval Policy:', JSON.stringify(QA_TOOL_APPROVAL_POLICY));
  console.log('  3. applyPatchTool.needsApproval:', Boolean(applyPatchTool.needsApproval));
  console.log('  4. Read-only tools registered:', Boolean(scanSecretsTool && auditWcagTool));
  console.log('  5. Configured QA MCP Servers:', Object.keys(mcpConfig.mcpServers).join(', '));
}

void main();
