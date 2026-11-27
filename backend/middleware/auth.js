import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

// Verifies the Bearer token and attaches the logged-in user to req.user.
export default async function protect(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Not authorised. Please log in.');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid token. Please log in again.';
    throw new ApiError(401, message);
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'This account no longer exists.');
  }

  req.user = user;
  next();
}
