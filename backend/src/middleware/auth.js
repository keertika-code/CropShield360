import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

/** Verifies the Supabase access token sent as "Authorization: Bearer <token>". */
export async function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ ok: false, error: 'Please sign in first' });
  try {
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) return res.status(401).json({ ok: false, error: 'Session expired, please sign in again' });
    req.user = data.user;
    next();
  } catch (err) {
    next(err);
  }
}
