import { Router } from 'express';
import {
  getAuthStatus,
  getMe,
  loginAdmin,
  logoutAdmin,
  refreshSession,
  setupAdmin,
} from '../controllers/authController.ts';
import { requireAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/status', getAuthStatus);
router.post('/setup', setupAdmin);
router.post('/login', loginAdmin);
router.get('/me', requireAdmin, getMe);
router.post('/refresh', requireAdmin, refreshSession);
router.post('/logout', logoutAdmin);

export default router;
