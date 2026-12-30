import rateLimit from 'express-rate-limit';

/**
 * Global API limiter — protects against general abuse.
 */
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP. Please try again in a few minutes.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Strict AI generation rate limiter — 10 requests per hour per authenticated user.
 */
export const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: {
    error: 'AI generation limit reached (10 requests per hour per user). Please wait before generating again.',
    code: 'AI_RATE_LIMIT_EXCEEDED',
  },
});
