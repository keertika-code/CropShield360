import { z } from 'zod';
import { env } from '../config/env.js';

const bodySchema = z.object({ phone: z.string().regex(/^[0-9+\s-]{10,16}$/), message: z.string().min(5).max(480) });

// POST /api/sms/send — real SMS via Fast2SMS (signed-in users)
export async function sendSms(req, res, next) {
  try {
    const data = bodySchema.parse(req.body);
    if (!env.FAST2SMS_API_KEY) return res.json({ configured: false, sent: false });
    const digits = data.phone.replace(/\D/g, '').slice(-10);
    try {
      const r = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: { authorization: env.FAST2SMS_API_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ route: 'q', message: data.message, language: 'unicode', numbers: digits }),
      });
      const json = await r.json().catch(() => ({}));
      if (!r.ok || json.return !== true) return res.json({ configured: true, sent: false, error: 'SMS provider rejected the message' });
      res.json({ configured: true, sent: true });
    } catch (err) {
      console.error('sms send failed', err);
      res.json({ configured: true, sent: false, error: 'SMS could not be sent right now' });
    }
  } catch (err) { next(err); }
}
