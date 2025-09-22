import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { 
  questionIdParamSchema,
  createQuestionSchema,
  updateQuestionSchema,
  questionQuerySchema 
} from '@geoguesscolab/shared';
import { validateParams, validateBody, validateQuery } from '../middleware/validation';
import { QuestionService } from '../services/QuestionService';
import { createNotFoundError } from '../middleware/errorHandler';

const router = Router();
const questionService = new QuestionService();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `question-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// GET /api/questions
router.get('/', validateQuery(questionQuerySchema), async (req, res, next) => {
  try {
    const { page, limit, active, search } = req.query;
    const questions = await questionService.getQuestions({
      page: page as number,
      limit: limit as number,
      active: active as boolean,
      search: search as string,
    });
    
    res.json({
      success: true,
      data: questions.data,
      pagination: questions.pagination,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/questions/:id
router.get('/:id', validateParams(questionIdParamSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await questionService.getQuestionById(id);
    
    if (!question) {
      return next(createNotFoundError('Question not found'));
    }
    
    res.json({
      success: true,
      data: question,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/questions (with file upload)
router.post('/', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new Error('Image file is required'));
    }
    
    const questionData = {
      ...req.body,
      imageUrl: `/images/${req.file.filename}`,
      answerLat: parseFloat(req.body.answerLat),
      answerLng: parseFloat(req.body.answerLng),
    };
    
    const question = await questionService.createQuestion(questionData);
    
    res.json({
      success: true,
      data: question,
      message: 'Question created successfully',
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/questions/:id
router.put('/:id', validateParams(questionIdParamSchema), validateBody(updateQuestionSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await questionService.updateQuestion(id, req.body);
    
    if (!question) {
      return next(createNotFoundError('Question not found'));
    }
    
    res.json({
      success: true,
      data: question,
      message: 'Question updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/questions/:id
router.delete('/:id', validateParams(questionIdParamSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await questionService.deleteQuestion(id);
    
    if (!deleted) {
      return next(createNotFoundError('Question not found'));
    }
    
    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/questions/:id/image (update image)
router.post('/:id/image', validateParams(questionIdParamSchema), upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new Error('Image file is required'));
    }
    
    const { id } = req.params;
    const imageUrl = `/images/${req.file.filename}`;
    
    const question = await questionService.updateQuestionImage(id, imageUrl);
    
    if (!question) {
      return next(createNotFoundError('Question not found'));
    }
    
    res.json({
      success: true,
      data: question,
      message: 'Question image updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
