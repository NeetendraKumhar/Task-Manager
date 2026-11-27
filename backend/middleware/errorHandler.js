import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Central error handler: every error leaves the API in the same JSON shape.
// Express recognises it as an error handler because it has four parameters.
export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message;
  let errors = error.errors;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(error.errors).map((e) => ({ field: e.path, message: e.message }));
    message = errors[0]?.message || 'Invalid data';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${error.path}`;
    errors = undefined;
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'An account with this email already exists';
    errors = [{ field: 'email', message }];
  } else if (error.type === 'entity.parse.failed') {
    message = 'Request body is not valid JSON';
  }

  if (statusCode >= 500) {
    console.error(error);
    // Do not leak internal details to clients in production
    if (env.nodeEnv === 'production') {
      message = 'Something went wrong on our side. Please try again.';
      errors = undefined;
    }
  }

  res.status(statusCode).json({ success: false, message, errors });
}
