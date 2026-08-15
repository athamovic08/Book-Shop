import mongoose from 'mongoose';

/**
 * Connects to MongoDB.
 * - If MONGO_URI is set (e.g. Atlas or local mongod), connects to it.
 * - Otherwise spins up an in-memory MongoDB so the app runs with zero setup.
 */
export async function connectDB() {
  let uri = process.env.MONGO_URI;

  if (!uri) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mem = await MongoMemoryServer.create();
      uri = mem.getUri();
      console.log('🧪  No MONGO_URI — started in-memory MongoDB (data resets on restart).');
    } catch (err) {
      console.error('\n❌  No MONGO_URI set and mongodb-memory-server is unavailable.');
      console.error('    Set MONGO_URI in backend/.env (MongoDB Atlas is free) and restart.\n');
      throw err;
    }
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`✅  MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}
