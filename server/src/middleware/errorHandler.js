/**
 * Zod validation middleware factory.
 * Safely returns structured validation errors without leaking internals.
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return res.status(400).json({
        error: 'Validation failed. Please review your input.',
        code: 'VALIDATION_ERROR',
        details: issues,
      });
    }
    req.validatedBody = result.data;
    return next();
  };
}

/**
 * Safe global JSON error handler.
 */
export function errorHandler(err, _req, res, _next) {
  const status = Number(err?.statusCode || err?.status) || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    console.error('[PitchCraft Server Error]', err);
  }

  // Never leak stack traces or internal API keys
  const safeMessage =
    status >= 500 && isProd
      ? 'An unexpected server error occurred. Please try again.'
      : err?.message || 'Request failed.';

  res.status(status).json({
    error: safeMessage,
    code: err?.code || (status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR'),
  });
}

export function notFoundHandler(_req, res) {
  res.status(404).json({
    error: 'API route not found.',
    code: 'NOT_FOUND',
  });
}
