import { HttpError } from '../utils/HttpError.js';

export function validate(schema) {
  return function validateRequest(request, response, next) {
    const result = schema.safeParse({
      body: request.body,
      params: request.params,
      query: request.query,
    });

    if (!result.success) {
      return next(new HttpError(400, 'VALIDATION_ERROR', 'Request validation failed.', result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }))));
    }

    request.validated = result.data;
    return next();
  };
}