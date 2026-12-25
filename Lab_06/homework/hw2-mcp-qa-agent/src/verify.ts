import { spawn } from 'node:child_process';
import * as path from 'node:path';
import { HW2_MAX_STEPS, HW2_TOOL_APPROVAL, proposeA11yPatchTool } from './qaAgent.js';

async function main() {
  const serverPath = path.resolve(import.meta.dirname, 'mcpServer.ts');
  const child = spawn(process.execPath, ['--import', 'tsx', serverPath], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const frames: Array<{ id?: number; result?: unknown }> = [];
  let stderrLines = 0;

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    for (const line of chunk.split('\n').filter(Boolean)) {
      frames.push(JSON.parse(line) as { id?: number; result?: unknown });
    }
  });
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk: string) => {
    stderrLines += chunk.trim().split('\n').filter(Boolean).length;
  });

  const send = (msg: object) => child.stdin.write(`${JSON.stringify(msg)}\n`);

  send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'hw2-verifier', version: '1.0.0' },
    },
  });
  send({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: {
      name: 'scan_env_secrets',
      arguments: { dir: path.resolve(import.meta.dirname, '../../hw1-media-social/web/src') },
    },
  });
  send({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'audit_wcag_route',
      arguments: { htmlSample: '<div onclick="like()">Like</div><img src="x.png">' },
    },
  });
  send({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: {
      name: 'propose_a11y_patch',
      arguments: {
        filePath: 'src/components/Post.tsx',
        issue: 'Clickable <div> detected',
      },
    },
  });

  await new Promise((r) => setTimeout(r, 1500));
  child.kill();

  console.log('[HW2 MCP Server v2 Verification]');
  console.log(`  stdout JSON-RPC frames: ${frames.length} | stderr diagnostic lines: ${stderrLines}`);
  for (const f of frames) {
    console.log(`  -> id=${f.id}:`, JSON.stringify(f.result));
  }
  console.log('[HW2 ToolLoopAgent Governance]');
  console.log(`  stopWhen: stepCountIs(${HW2_MAX_STEPS}) | toolApproval:`, JSON.stringify(HW2_TOOL_APPROVAL));
  console.log(`  propose_a11y_patch.needsApproval:`, Boolean(proposeA11yPatchTool.needsApproval));
}

void main();
