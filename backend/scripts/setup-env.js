// Creates backend/.env from .env.example with a freshly generated JWT secret.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
const examplePath = fileURLToPath(new URL('../.env.example', import.meta.url));

if (existsSync(envPath)) {
  console.log('backend/.env already exists. Nothing was changed.');
} else {
  const secret = randomBytes(48).toString('hex');
  const contents = readFileSync(examplePath, 'utf8').replace(
    /^JWT_SECRET=.*$/m,
    `JWT_SECRET=${secret}`
  );
  writeFileSync(envPath, contents, { flag: 'wx' });
  console.log('Created backend/.env with a new random JWT secret.');
  console.log('Next: check MONGO_URI in that file (see docs/MONGODB.md).');
}
