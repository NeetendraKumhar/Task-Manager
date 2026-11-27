import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import env from './config/env.js';

async function start() {
  try {
    await connectDB(env.mongoUri);
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    console.error('Check MONGO_URI in backend/.env (see docs/MONGODB.md).');
    process.exit(1);
  }

  const PORT = process.env.PORT || 8000

  const server = app.listen(PORT, (error) => {
    if (error) {
      console.error(`Could not start the server: ${error.message}`);
      process.exit(1);
    }
    console.log(`API running on http://localhost:${PORT} (${env.nodeEnv})`);
  });

  const shutdown = () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
