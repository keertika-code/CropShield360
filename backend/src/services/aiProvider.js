
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { env } from '../config/env.js';

export function getModel() {
  if (!env.GEMINI_API_KEY) {
    throw new Error('AI is not configured (set GEMINI_API_KEY)');
  }

  const google = createGoogleGenerativeAI({
    apiKey: env.GEMINI_API_KEY,
  });

  return google(env.AI_MODEL || 'gemini-3.5-flash-lite');
}

export function friendlyAiError(err) {
  const msg = String(err?.message || err);

  console.error('AI ERROR:', msg);

  if (/429|rate/i.test(msg)) {
    return 'AI is busy right now — please try again in a minute.';
  }

  if (/401|403|api key|configured/i.test(msg)) {
    return 'Gemini API key is invalid or not configured.';
  }

  return 'Gemini AI could not answer right now. Please try again.';
}
