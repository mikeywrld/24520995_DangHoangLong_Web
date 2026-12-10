/** Fixed-window per-IP rate limiter for autonomous read tools (llms.txt policy: 100 req/min). */
export function rateLimit({ limit = 100, windowMs = 60_000 } = {}) {
  const hits = new Map();
  const timer = setInterval(() => hits.clear(), windowMs);
  timer.unref?.();

  return function rateLimiter(req, res, next) {
    const key = req.ip;
    const count = (hits.get(key) ?? 0) + 1;
    hits.set(key, count);
    res.setHeader('RateLimit-Limit', String(limit));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - count)));
    if (count > limit) return res.status(429).json({ error: 'Rate limit exceeded (100 req/min)' });
    return next();
  };
}
