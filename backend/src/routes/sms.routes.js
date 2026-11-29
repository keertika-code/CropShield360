import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sendSms } from '../controllers/sms.controller.js';

const router = Router();
router.post('/send', requireAuth, sendSms);
export default router;
