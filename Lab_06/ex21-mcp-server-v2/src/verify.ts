import { spawn } from 'node:child_process';
import * as path from 'node:path';
import { createGuardedHttpServer } from './httpOriginGuard.js';

async function verifyHttpOriginGuard() {
  const server = createGuardedHttpServer();
  server.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Bind failed');
  const url = `http://127.0.0.1:${addr.port}/mcp`;

  try {
    const badRes = await fetch(url, {
      method: 'POST',
      headers: { Origin: 'https://evil-attacker.example' },
    });
    const okRes = await fetch(url, {
      method: 'POST',
      headers: { Origin: 'http://127.0.0.1:5173' },
    });
    console.log(
      `[HTTP Origin Guard] evil origin -> HTTP ${badRes.status} | allowed origin -> HTTP ${okRes.status}`
    );
  } finally {
    server.close();
  }
}

async function verifyStdioMcp() {
  const indexPath = path.resolve(process.cwd(), 'src/index.ts');
  const child = spawn(process.execPath, ['--import', 'tsx', indexPath], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const responses: string[] = [];
  let stderrLogs = '';

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    for (const line of chunk.split('\n').filter(Boolean)) {
      responses.push(line);
    }
  });
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk: string) => {
    stderrLogs += chunk;
  });

  const send = (msg: object) => {
    child.stdin.write(`${JSON.stringify(msg)}\n`);
  };

  send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'verify-client', version: '1.0.0' },
    },
  });
  send({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: {
      name: 'check_env_leaks',
      arguments: { dir: path.resolve(process.cwd(), '../ex02-delta-feed/src') },
    },
  });
  send({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'check_env_leaks',
      arguments: { dir: './non-existent-folder-xyz' },
    },
  });

  await new Promise((r) => setTimeout(r, 1500));
  child.kill();

  console.log(`[MCP Stdio] JSON-RPC frames received on stdout: ${responses.length}`);
  for (const frame of responses) {
    const parsed = JSON.parse(frame) as { id?: number; result?: unknown };
    console.log(`  -> frame id=${parsed.id}:`, JSON.stringify(parsed.result));
  }
  console.log(`[MCP Stderr] Diagnostic logs isolated to stderr: ${stderrLogs.trim().split('\n').length} line(s)`);
}

await verifyHttpOriginGuard();
await verifyStdioMcp();
