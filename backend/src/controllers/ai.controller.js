import { generateObject, generateText } from 'ai';
import { getModel, friendlyAiError } from '../services/aiProvider.js';
import {
  diagnosisSchema, damageSchema,
  DIAGNOSE_INSTRUCTIONS, COPILOT_INSTRUCTIONS, DAMAGE_INSTRUCTIONS, GUIDE_INSTRUCTIONS,
} from '../services/prompts.js';

const IMAGE_RE = /^data:image\/(png|jpe?g|webp);base64,/;
const pct = (v) => Math.max(0, Math.min(100, Math.round(v <= 1 && v > 0 ? v * 100 : v)));

function checkImage(imageDataUrl) {
  if (typeof imageDataUrl !== 'string' || !IMAGE_RE.test(imageDataUrl)) throw new Error('Please upload a JPG, PNG or WEBP photo');
  if (imageDataUrl.length > 6_000_000) throw new Error('Photo is too large — please use a smaller image');
}

function cleanMessages(list, max) {
  const messages = (Array.isArray(list) ? list : [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-max)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') throw new Error('Ask a question first');
  return messages;
}

// POST /api/ai/diagnose — crop disease from a leaf photo
export async function diagnose(req, res, next) {
  try {
    const { imageDataUrl, cropHint = '', lang } = req.body || {};
    checkImage(imageDataUrl);
    const hint = String(cropHint).slice(0, 60);
    try {
      const { object } = await generateObject({
        model: getModel(),
        schema: diagnosisSchema,
        system: DIAGNOSE_INSTRUCTIONS + (lang === 'hi' ? '\nWrite symptoms, cause, treatment, organicOption, prevention and sprayWarning in simple Hindi (Devanagari).' : ''),
        messages: [{ role: 'user', content: [
          { type: 'text', text: `Diagnose this crop photo.${hint ? ` Farmer says the crop is: ${hint}.` : ''}` },
          { type: 'image', image: imageDataUrl },
        ] }],
      });
      res.json({ ok: true, diagnosis: { ...object, confidence: pct(object.confidence) } });
    } catch (err) {
      res.json({ ok: false, error: friendlyAiError(err) });
    }
  } catch (err) { next(err); }
}

// POST /api/ai/copilot — voice copilot (signed-in users)
export async function copilot(req, res, next) {
  try {
    const messages = cleanMessages(req.body?.messages, 10);
    const context = String(req.body?.context || '').slice(0, 3000);
    const lang = req.body?.lang === 'hi' ? 'Hindi' : 'English';
    try {
      const { text } = await generateText({
        model: getModel(),
        system: `${COPILOT_INSTRUCTIONS}\nPreferred UI language: ${lang}.\n\nFARM CONTEXT:\n${context}`,
        messages,
      });
      const reply = text.trim();
      res.json(reply ? { ok: true, reply } : { ok: false, error: 'AI gave an empty answer. Please ask again.' });
    } catch (err) {
      res.json({ ok: false, error: friendlyAiError(err) });
    }
  } catch (err) { next(err); }
}

// POST /api/ai/damage — field damage estimate from a photo (signed-in users)
export async function damage(req, res, next) {
  try {
    const { imageDataUrl } = req.body || {};
    checkImage(imageDataUrl);
    try {
      const { object } = await generateObject({
        model: getModel(),
        schema: damageSchema,
        system: DAMAGE_INSTRUCTIONS,
        messages: [{ role: 'user', content: [
          { type: 'text', text: 'Estimate the crop damage in this field photo.' },
          { type: 'image', image: imageDataUrl },
        ] }],
      });
      res.json({ ok: true, estimate: { ...object, damagePercent: pct(object.damagePercent), confidence: pct(object.confidence) } });
    } catch (err) {
      res.json({ ok: false, error: friendlyAiError(err) });
    }
  } catch (err) { next(err); }
}

// POST /api/ai/saathi — in-app help chat
export async function saathi(req, res, next) {
  try {
    const messages = cleanMessages(req.body?.messages, 12);
    try {
      const { text } = await generateText({ model: getModel(), system: GUIDE_INSTRUCTIONS, messages });
      const reply = text.trim();
      res.json(reply ? { ok: true, reply } : { ok: false, error: 'AI gave an empty answer. Please ask again.' });
    } catch (err) {
      console.error("SAATHI AI ERROR:", err);
  res.json({ ok: false, error: friendlyAiError(err) });
    }
  } catch (err) { next(err); }
}
