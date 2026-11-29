import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { diagnose, copilot, damage, saathi } from '../controllers/ai.controller.js';

const router = Router();

router.post('/diagnose', rateLimit('scan', 15), diagnose);
router.post('/copilot', requireAuth, rateLimit('saathi', 30), copilot);
router.post('/damage', requireAuth, damage);
router.post('/saathi', rateLimit('saathi', 30), saathi);

export default router;
