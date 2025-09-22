import { z } from 'zod';

// Base schemas
export const coordinateSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const nicknameSchema = z
  .string()
  .min(2, 'Nickname must be at least 2 characters')
  .max(20, 'Nickname must be at most 20 characters')
  .regex(/^[a-zA-Z0-9\s_]+$/, 'Nickname can only contain letters, numbers, spaces, and underscores');

export const sessionKeySchema = z
  .string()
  .min(4, 'Session key must be at least 4 characters')
  .max(10, 'Session key must be at most 10 characters')
  .regex(/^[A-Z0-9]+$/, 'Session key must be uppercase alphanumeric only');

// Game settings validation
export const gameSettingsSchema = z.object({
  roundsTotal: z.number().int().min(1).max(50),
  roundDurationSec: z.number().int().min(10).max(600), // 10 seconds to 10 minutes
  selectionMode: z.enum(['ordered', 'random']),
  allowReguess: z.boolean(),
});

// Session schemas
export const createSessionSchema = z.object({
  key: sessionKeySchema.optional(),
  settings: gameSettingsSchema.optional(),
});

export const joinSessionSchema = z.object({
  key: sessionKeySchema,
  nickname: nicknameSchema,
});

// Admin schemas
export const adminLoginSchema = z.object({
  adminPassword: z.string().min(1, 'Admin password is required'),
});

// Question schemas
export const questionSchema = z.object({
  imageUrl: z.string().url('Invalid image URL'),
  answerLat: z.number().min(-90).max(90),
  answerLng: z.number().min(-180).max(180),
  title: z.string().max(100).optional(),
  hint: z.string().max(500).optional(),
  active: z.boolean().default(true),
  orderIndex: z.number().int().min(0).optional(),
});

export const createQuestionSchema = questionSchema.omit({});

export const updateQuestionSchema = questionSchema.partial();

// Guess schemas
export const guessSubmitSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

// Socket event schemas
export const sessionJoinEventSchema = joinSessionSchema;

export const adminLoginEventSchema = adminLoginSchema;

export const adminSessionCreateOrJoinEventSchema = z.object({
  key: sessionKeySchema.optional(),
});

export const adminSettingsUpdateEventSchema = z.object({
  settings: gameSettingsSchema.partial(),
});

export const adminRoundStartEventSchema = z.object({});

export const adminRoundForceEndEventSchema = z.object({});

export const guessSubmitEventSchema = guessSubmitSchema;

// API request schemas
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export const questionQuerySchema = paginationSchema.extend({
  active: z.boolean().optional(),
  search: z.string().optional(),
});

// File upload schemas
export const fileUploadSchema = z.object({
  fieldname: z.string(),
  originalname: z.string(),
  encoding: z.string(),
  mimetype: z.string().regex(/^image\//, 'File must be an image'),
  size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'), // 10MB max
});

export const questionUploadSchema = z.object({
  image: fileUploadSchema,
  title: z.string().max(100).optional(),
  hint: z.string().max(500).optional(),
  answerLat: z.number().min(-90).max(90),
  answerLng: z.number().min(-180).max(180),
});

// Configuration validation
export const serverConfigSchema = z.object({
  port: z.number().int().min(1).max(65535),
  nodeEnv: z.enum(['development', 'production', 'test']),
  adminPassword: z.string().min(8, 'Admin password must be at least 8 characters'),
  sessionKeyLength: z.number().int().min(4).max(10),
  databaseUrl: z.string().min(1),
  staticBaseUrl: z.string().url(),
  corsOrigin: z.string().url(),
  sessionSecret: z.string().min(32, 'Session secret must be at least 32 characters'),
  csrfSecret: z.string().min(32, 'CSRF secret must be at least 32 characters'),
});

// Export validation schemas
export const sessionKeyParamSchema = z.object({
  key: sessionKeySchema,
});

export const questionIdParamSchema = z.object({
  id: z.string().uuid('Invalid question ID'),
});

// Error response schemas
export const validationErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
  code: z.string(),
});

export const apiErrorSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  code: z.string(),
  details: z.any().optional(),
});

// Success response schemas
export const apiSuccessSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    message: z.string().optional(),
  });

export const paginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    success: z.literal(true),
    data: z.array(itemSchema),
    pagination: z.object({
      page: z.number().int(),
      limit: z.number().int(),
      total: z.number().int(),
      totalPages: z.number().int(),
    }),
  });
