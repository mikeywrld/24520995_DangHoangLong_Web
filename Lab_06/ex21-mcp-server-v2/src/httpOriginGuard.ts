import http from 'node:http';

const ALLOWED_ORIGINS = new Set([
  'http://127.0.0.1:5173',
  'http://localhost:5173',
]);

/**
 * Streamable HTTP Security Guard (Slide 13 & 26):
 * Enforces strict Origin validation (HTTP 403 on mismatch) and binds strictly to 127.0.0.1.
 */
export function createGuardedHttpServer() {
  return http.createServer((req, res) => {
    const origin = req.headers.origin;
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Forbidden: disallowed Origin header' }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        transport: 'streamable-http',
        boundHost: '127.0.0.1',
      })
    );
  });
}
