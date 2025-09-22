import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '@geoguesscolab/shared';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: any;
}

export function errorHandler(
  err: AppError | ZodError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let code = 'INTERNAL_ERROR';
  let details: any = undefined;

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    code = 'VALIDATION_ERROR';
    details = err.errors.map(error => ({
      field: error.path.join('.'),
      message: error.message,
      code: error.code,
    }));
  }
  // Handle custom API errors
  else if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code || 'API_ERROR';
    details = err.details;
  }
  // Handle known error types
  else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    code = 'VALIDATION_ERROR';
  }
  else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
    code = 'UNAUTHORIZED';
  }
  else if (err.name === 'ForbiddenError') {
    statusCode = 403;
    message = 'Forbidden';
    code = 'FORBIDDEN';
  }
  else if (err.name === 'NotFoundError') {
    statusCode = 404;
    message = 'Not Found';
    code = 'NOT_FOUND';
  }
  else if (err.name === 'ConflictError') {
    statusCode = 409;
    message = 'Conflict';
    code = 'CONFLICT';
  }

  // Log error details in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error details:', {
      name: err.name,
      message: err.message,
      stack: err.stack,
      statusCode,
      code,
      details,
    });
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: message,
    code,
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

export function createError(
  message: string,
  statusCode: number = 500,
  code: string = 'API_ERROR',
  details?: any
): AppError {
  const error = new Error(message) as AppError;
  error.statusCode = statusCode;
  error.code = code;
  error.details = details;
  return error;
}

export function createValidationError(
  message: string,
  field?: string
): AppError {
  return createError(message, 400, 'VALIDATION_ERROR', { field });
}

export function createUnauthorizedError(message: string = 'Unauthorized'): AppError {
  return createError(message, 401, 'UNAUTHORIZED');
}

export function createForbiddenError(message: string = 'Forbidden'): AppError {
  return createError(message, 403, 'FORBIDDEN');
}

export function createNotFoundError(message: string = 'Not Found'): AppError {
  return createError(message, 404, 'NOT_FOUND');
}

export function createConflictError(message: string = 'Conflict'): AppError {
  return createError(message, 409, 'CONFLICT');
}
