import { Router } from 'express';
import { adminLoginSchema } from '@geoguesscolab/shared';
import { validateBody } from '../middleware/validation';
import { loginAdmin, logout, getCurrentUser } from '../middleware/auth';

const router = Router();

// POST /api/auth/admin/login
router.post('/admin/login', validateBody(adminLoginSchema), loginAdmin);

// POST /api/auth/logout
router.post('/logout', logout);

// GET /api/auth/me
router.get('/me', getCurrentUser);

export default router;
