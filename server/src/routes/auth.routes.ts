import { Router } from 'express';
import { register, me } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Registration syncs Firebase user with our MongoDB
router.post('/register', authenticate, register);
router.get('/me', authenticate, me);

export default router;
