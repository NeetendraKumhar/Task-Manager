import mongoose from 'mongoose';

// Strip operators such as { $ne: null } from query filters built from user input.
mongoose.set('sanitizeFilter', true);

export async function connectDB(uri) {
  const connection = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

  // Wait for indexes (including the unique email index) before serving requests.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
