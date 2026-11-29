
import 'dotenv/config';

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
