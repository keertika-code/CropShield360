// Simple in-memory per-IP limiter for AI calls guests can use.
const hits = new Map();

export function rateLimit(bucket, max = 20, windowMs = 10 * 60_000) {
  return (req, res, next) => {
    const key = `${bucket}:${req.ip}`;
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ ok: false, error: 'Too many requests right now — please wait a few minutes.' });
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) hits.clear();
    next();
  };
}
