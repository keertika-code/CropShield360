import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!url || !key) {
  throw new Error(
    'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env, then restart Vite.'
  );
}

let parsedUrl;
try {
  parsedUrl = new URL(url);
} catch {
  throw new Error('VITE_SUPABASE_URL must be a valid Supabase project URL.');
}
if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
  throw new Error('VITE_SUPABASE_URL must use HTTPS (or HTTP for local development).');
}

// Supabase JS also supplies this header internally. Setting it explicitly keeps
// the publishable/anon key attached to every PostgREST, Auth and Storage request.
export const supabase = createClient(url.replace(/\/+$/, ''), key, {
  global: { headers: { apikey: key } },
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
