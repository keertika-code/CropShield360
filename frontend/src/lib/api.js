/**
 * API client — talks to the Express backend (backend/server.js).
 * Every function is called as fn({ data }) and returns the JSON response.
 */
import { supabase } from './supabase';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

async function request(method, path, data) {
  const { data: s } = await supabase.auth.getSession();
  const headers = { 'Content-Type': 'application/json' };
  if (s?.session?.access_token) headers.Authorization = `Bearer ${s.session.access_token}`;

  let url = `${API_URL}${path}`;
  const opts = { method, headers };
  if (method === 'GET' && data) url += '?' + new URLSearchParams(Object.entries(data).filter(([, v]) => v != null && v !== ''));
  else if (data) opts.body = JSON.stringify(data);

  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));
  if (!res.ok && json.ok === undefined && json.configured === undefined) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

// AI
export const diagnoseCropPhoto  = ({ data }) => request('POST', '/api/ai/diagnose', data);
export const askKrishiCopilot   = ({ data }) => request('POST', '/api/ai/copilot', data);
export const estimateCropDamage = ({ data }) => request('POST', '/api/ai/damage', data);
export const askKisanSaathi     = ({ data }) => request('POST', '/api/ai/saathi', data);

// Integrations
export const getLiveMandiPrices = ({ data } = {}) => request('GET', '/api/mandi/prices', data);
export const sendSmsAlert       = ({ data }) => request('POST', '/api/sms/send', data);
