import rateLimit from 'express-rate-limit';

// Slows down password guessing: only failed attempts count towards the limit.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many failed attempts. Please try again in 15 minutes.',
  },
});
