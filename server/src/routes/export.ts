import { Router } from 'express';
import { sessionKeyParamSchema } from '@geoguesscolab/shared';
import { validateParams } from '../middleware/validation';
import { ExportService } from '../services/ExportService';
import { createNotFoundError } from '../middleware/errorHandler';

const router = Router();
const exportService = new ExportService();

// GET /api/export/:key/csv
router.get('/:key/csv', validateParams(sessionKeyParamSchema), async (req, res, next) => {
  try {
    const { key } = req.params;
    const csvData = await exportService.exportSessionToCSV(key);
    
    if (!csvData) {
      return next(createNotFoundError('Session not found or no data to export'));
    }
    
    // Set headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="geoguesscolab-session-${key}.csv"`);
    
    res.send(csvData);
  } catch (error) {
    next(error);
  }
});

// GET /api/export/:key/json
router.get('/:key/json', validateParams(sessionKeyParamSchema), async (req, res, next) => {
  try {
    const { key } = req.params;
    const jsonData = await exportService.exportSessionToJSON(key);
    
    if (!jsonData) {
      return next(createNotFoundError('Session not found or no data to export'));
    }
    
    res.json({
      success: true,
      data: jsonData,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
