import jwt from 'jsonwebtoken';
import env from '../config/env.js';

// The token only stores the user's id (in the standard "sub" claim).
export default function generateToken(userId) {
  return jwt.sign({}, env.jwtSecret, {
    subject: String(userId),
    expiresIn: env.jwtExpiresIn,
    algorithm: 'HS256',
  });
}
