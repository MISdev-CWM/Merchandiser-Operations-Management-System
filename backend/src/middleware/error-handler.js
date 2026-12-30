import mongoose from 'mongoose';
import { HttpError } from '../utils/HttpError.js';

export function notFound(request, response, next) {
  next(new HttpError(404, 'NOT_FOUND', 'The requested API resource was not found.'));
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error);

  let normalized = error;
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    normalized = new HttpError(400, 'DATABASE_VALIDATION_ERROR', 'The supplied data is invalid.');
  } else if (error?.type === 'entity.parse.failed') {
    normalized = new HttpError(400, 'INVALID_JSON', 'The request body must contain valid JSON.');
  } else if (error?.type === 'entity.too.large') {
    normalized = new HttpError(413, 'REQUEST_TOO_LARGE', 'The request body exceeds the allowed size.');
  } else if (error?.code === 11000) {
    normalized = new HttpError(409, 'DUPLICATE_VALUE', 'A user or resource with that unique value already exists.');
  }

  if (!(normalized instanceof HttpError)) {
    console.error(error);
    normalized = new HttpError(500, 'INTERNAL_ERROR', 'An unexpected error occurred.');
  }

  return response.status(normalized.status).json({
    error: {
      code: normalized.code,
      message: normalized.message,
      ...(normalized.details ? { details: normalized.details } : {}),
    },
    requestId: request.id,
  });
}