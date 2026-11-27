import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load backend/.env regardless of the folder the server is started from.
// Variables already set by the hosting platform take precedence.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing environment variable(s): ${missing.join(', ')}`);
  console.error('Run "npm run setup" in the backend folder, then check backend/.env.');
  process.exit(1);
}

if (process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace_with')) {
  console.error('JWT_SECRET must be a random string of at least 32 characters.');
  console.error(
    "Generate one with: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
  );
  process.exit(1);
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
};

export default env;
