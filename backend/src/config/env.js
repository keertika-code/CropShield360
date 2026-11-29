import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// The documented location is backend/.env. Also support the legacy
// backend/src/.env location used by earlier project copies.
const rootEnvPath = fileURLToPath(new URL('../../.env', import.meta.url));
const legacyEnvPath = fileURLToPath(new URL('../.env', import.meta.url));
const rootResult = dotenv.config({ path: rootEnvPath });
if (rootResult.error) dotenv.config({ path: legacyEnvPath });

export const env = {
  PORT: process.env.PORT || 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  AI_MODEL: process.env.AI_MODEL || 'gemini-3.5-flash-lite',
  DATA_GOV_IN_API_KEY: process.env.DATA_GOV_IN_API_KEY,
  FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY,
};
