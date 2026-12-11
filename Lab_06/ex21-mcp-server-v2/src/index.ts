import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as z from 'zod/v4';

const SECRET_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: 'Hardcoded Google/Firebase API Key', regex: /AIza[0-9A-Za-z_-]{35}/ },
  { label: 'Hardcoded Secret/Token', regex: /(sk-[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16})/ },
  { label: 'Dead Heroku Endpoint', regex: /https?:\/\/[a-z0-9-]+\.herokuapp\.com/i },
];

async function collectFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(full)));
    } else if (/\.(ts|tsx|js|jsx|env)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

export function createAuditMcpServer(): McpServer {
  const server = new McpServer({
    name: 'mcp-audit-server',
    version: '2.0.0',
  });

  // Tool 1: check_env_leaks (v2 server.registerTool with inputSchema & outputSchema)
  server.registerTool(
    'check_env_leaks',
    {
      description:
        'Scans project source files for hardcoded API keys, secrets, or dead Heroku URLs.',
      inputSchema: z.object({
        dir: z.string().min(1).describe('Absolute or relative directory path to scan'),
      }),
      outputSchema: z.object({
        clean: z.boolean(),
        scannedFiles: z.number(),
        findings: z.array(
          z.object({
            file: z.string(),
            issue: z.string(),
          })
        ),
      }),
    },
    async ({ dir }) => {
      // Stdio discipline: ALL diagnostics go to stderr, NEVER stdout!
      console.error(`[INFO] check_env_leaks scanning: ${dir}`);
      try {
        const files = await collectFiles(dir);
        const findings: Array<{ file: string; issue: string }> = [];

        for (const file of files) {
          if (path.basename(file) === '.env') {
            findings.push({ file, issue: 'Unprotected .env file detected in directory' });
            continue;
          }
          const content = await fs.readFile(file, 'utf8');
          for (const { label, regex } of SECRET_PATTERNS) {
            if (regex.test(content)) {
              findings.push({ file, issue: label });
            }
          }
        }

        const payload = {
          clean: findings.length === 0,
          scannedFiles: files.length,
          findings,
        };

        return {
          content: [
            {
              type: 'text',
              text: payload.clean
                ? `Clean: scanned ${files.length} files, 0 leaked credentials.`
                : `Found ${findings.length} leak(s): ${JSON.stringify(findings)}`,
            },
          ],
          structuredContent: payload,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        // Error Frame Protocol: return isError: true rather than crashing the process
        return {
          isError: true,
          content: [{ type: 'text', text: `Scan failed: ${msg}` }],
        };
      }
    }
  );

  // Tool 2: audit_wcag_buttons
  server.registerTool(
    'audit_wcag_buttons',
    {
      description:
        'Scans JSX/TSX components for clickable <div> anti-patterns or obsolete <center> tags.',
      inputSchema: z.object({
        dir: z.string().min(1),
      }),
      outputSchema: z.object({
        compliant: z.boolean(),
        violations: z.array(z.string()),
      }),
    },
    async ({ dir }) => {
      console.error(`[INFO] audit_wcag_buttons scanning: ${dir}`);
      try {
        const files = (await collectFiles(dir)).filter((f) => /\.(tsx|jsx)$/.test(f));
        const violations: string[] = [];

        for (const file of files) {
          const content = await fs.readFile(file, 'utf8');
          if (/<div[^>]*onClick=/i.test(content)) {
            violations.push(`${file}: clickable <div> found (use semantic <button>)`);
          }
          if (/<center[\s>]/i.test(content)) {
            violations.push(`${file}: obsolete HTML4 <center> tag found`);
          }
        }

        const payload = { compliant: violations.length === 0, violations };
        return {
          content: [
            {
              type: 'text',
              text: payload.compliant
                ? `WCAG clean across ${files.length} JSX/TSX file(s).`
                : `WCAG violations (${violations.length}): ${violations.join('; ')}`,
            },
          ],
          structuredContent: payload,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          isError: true,
          content: [{ type: 'text', text: `WCAG audit failed: ${msg}` }],
        };
      }
    }
  );

  return server;
}

// Run stdio transport when executed directly
if (process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js')) {
  const server = createAuditMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[INFO] mcp-audit-server v2.0.0 ready on stdio');
}
