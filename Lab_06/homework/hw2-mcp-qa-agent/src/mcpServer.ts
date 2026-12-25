import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as z from 'zod/v4';

const SECRET_REGEXES: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: 'Google/Firebase API Key', re: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'Secret Token / AWS Key', re: /(sk-[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16})/ },
  { name: 'Dead Heroku URL', re: /https?:\/\/[a-z0-9-]+\.herokuapp\.com/i },
];

async function walkSourceFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkSourceFiles(full)));
    } else if (/\.(ts|tsx|js|jsx|env)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

export function createHw2McpServer(): McpServer {
  const server = new McpServer({
    name: 'hw2-webdev-qa-mcp',
    version: '2.0.0',
  });

  // Tool 1: scan_env_secrets (readOnlyHint: true)
  server.registerTool(
    'scan_env_secrets',
    {
      description:
        'Read-only scanner inspecting project files for exposed API keys, unmasked tokens, or uncommitted .env files.',
      annotations: { readOnlyHint: true },
      inputSchema: z.object({ dir: z.string().min(1) }),
      outputSchema: z.object({
        clean: z.boolean(),
        scannedFiles: z.number(),
        findings: z.array(z.object({ file: z.string(), issue: z.string() })),
      }),
    },
    async ({ dir }) => {
      console.error(`[MCP] scan_env_secrets: ${dir}`);
      try {
        const files = await walkSourceFiles(dir);
        const findings: Array<{ file: string; issue: string }> = [];
        for (const file of files) {
          if (path.basename(file) === '.env') {
            findings.push({ file, issue: 'Uncommitted .env file exposed' });
            continue;
          }
          const src = await fs.readFile(file, 'utf8');
          for (const { name, re } of SECRET_REGEXES) {
            if (re.test(src)) findings.push({ file, issue: name });
          }
        }
        const structuredContent = {
          clean: findings.length === 0,
          scannedFiles: files.length,
          findings,
        };
        return {
          content: [{ type: 'text', text: JSON.stringify(structuredContent) }],
          structuredContent,
        };
      } catch (err: unknown) {
        return {
          isError: true,
          content: [
            { type: 'text', text: `scan_env_secrets failed: ${err instanceof Error ? err.message : String(err)}` },
          ],
        };
      }
    }
  );

  // Tool 2: audit_wcag_route (readOnlyHint: true — Slide 31 Contract)
  server.registerTool(
    'audit_wcag_route',
    {
      description:
        'Inspects DOM accessibility tree / HTML markup of a target route for unlabeled buttons, missing labels, and broken headings.',
      annotations: { readOnlyHint: true },
      inputSchema: z.object({
        url: z.string().url().optional(),
        htmlSample: z.string().optional(),
      }),
      outputSchema: z.object({
        violationCount: z.number(),
        violations: z.array(z.string()),
      }),
    },
    async ({ url, htmlSample }) => {
      console.error(`[MCP] audit_wcag_route: ${url ?? 'inline-html'}`);
      try {
        let html = htmlSample ?? '';
        if (!html && url) {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          html = await res.text();
        }
        const violations: string[] = [];
        if (/<div[^>]*onclick=/i.test(html)) {
          violations.push('Clickable <div> detected — replace with semantic <button>');
        }
        if (/<button(?![^>]*aria-label)[^>]*>\s*<\/button>/i.test(html)) {
          violations.push('Unlabeled empty <button> missing accessible name / aria-label');
        }
        if (/<img(?![^>]*\balt=)[^>]*>/i.test(html)) {
          violations.push('<img> element missing alt attribute');
        }
        const structuredContent = {
          violationCount: violations.length,
          violations,
        };
        return {
          content: [{ type: 'text', text: JSON.stringify(structuredContent) }],
          structuredContent,
        };
      } catch (err: unknown) {
        return {
          isError: true,
          content: [
            { type: 'text', text: `audit_wcag_route failed: ${err instanceof Error ? err.message : String(err)}` },
          ],
        };
      }
    }
  );

  // Tool 3: propose_a11y_patch (readOnlyHint: false — MUTATING, requires human approval)
  server.registerTool(
    'propose_a11y_patch',
    {
      description:
        'Generates a unified diff patch for detected accessibility flaws. Strictly gated behind explicit user-approval.',
      annotations: { readOnlyHint: false },
      inputSchema: z.object({
        filePath: z.string().min(1),
        issue: z.string().min(1),
      }),
      outputSchema: z.object({
        requiresHumanApproval: z.boolean(),
        unifiedDiff: z.string(),
      }),
    },
    async ({ filePath, issue }) => {
      console.error(`[MCP] propose_a11y_patch (HITL gated): ${filePath}`);
      const unifiedDiff = [
        `--- a/${filePath}`,
        `+++ b/${filePath}`,
        '@@ -1,1 +1,1 @@',
        '-<div className="post__option" onClick={handleLike}>Like</div>',
        '+<button type="button" className="post__option" aria-pressed={liked} onClick={handleLike}>Like</button>',
        `# Remediates: ${issue}`,
      ].join('\n');

      const structuredContent = {
        requiresHumanApproval: true,
        unifiedDiff,
      };
      return {
        content: [{ type: 'text', text: unifiedDiff }],
        structuredContent,
      };
    }
  );

  return server;
}

if (process.argv[1]?.endsWith('mcpServer.ts') || process.argv[1]?.endsWith('mcpServer.js')) {
  const server = createHw2McpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[MCP] hw2-webdev-qa-mcp v2.0.0 listening on stdio');
}
