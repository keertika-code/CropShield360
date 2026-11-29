import express from 'express';
import cors from 'cors';
import { env } from './src/config/env.js';
import aiRoutes from './src/routes/ai.routes.js';
import mandiRoutes from './src/routes/mandi.routes.js';
import smsRoutes from './src/routes/sms.routes.js';

const app = express();

app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: '8mb' })); // photos are sent as base64

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/ai', aiRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/sms', smsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ ok: false, error: err.message || 'Something went wrong' });
});

app.listen(env.PORT, () => console.log(`CropShield backend running on http://localhost:${env.PORT}`));
