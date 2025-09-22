import { Router } from 'express';
import { 
  sessionKeyParamSchema, 
  createSessionSchema,
  joinSessionSchema 
} from '@geoguesscolab/shared';
import { validateBody, validateParams } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';
import { SessionService } from '../services/SessionService';
import { createNotFoundError, createConflictError } from '../middleware/errorHandler';

const router = Router();
const sessionService = new SessionService();

// GET /api/sessions/:key
router.get('/:key', validateParams(sessionKeyParamSchema), async (req, res, next) => {
  try {
    const { key } = req.params;
    const session = await sessionService.getSessionByKey(key);
    
    if (!session) {
      return next(createNotFoundError('Session not found'));
    }
    
    res.json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/sessions (admin only)
router.post('/', authMiddleware, validateBody(createSessionSchema), async (req, res, next) => {
  try {
    const { key, settings } = req.body;
    const session = await sessionService.createOrJoinSession(key, settings);
    
    res.json({
      success: true,
      data: session,
      message: 'Session created successfully',
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/sessions/:key/join
router.post('/:key/join', validateParams(sessionKeyParamSchema), validateBody(joinSessionSchema), async (req, res, next) => {
  try {
    const { key } = req.params;
    const { nickname } = req.body;
    
    const result = await sessionService.joinSession(key, nickname);
    
    res.json({
      success: true,
      data: result,
      message: 'Joined session successfully',
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/sessions/:key/leaderboard
router.get('/:key/leaderboard', validateParams(sessionKeyParamSchema), async (req, res, next) => {
  try {
    const { key } = req.params;
    const leaderboard = await sessionService.getLeaderboard(key);
    
    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/sessions/:key/settings (admin only)
router.put('/:key/settings', authMiddleware, validateParams(sessionKeyParamSchema), async (req, res, next) => {
  try {
    const { key } = req.params;
    const { settings } = req.body;
    
    const updatedSession = await sessionService.updateSessionSettings(key, settings);
    
    res.json({
      success: true,
      data: updatedSession,
      message: 'Settings updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
