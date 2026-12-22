import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;

  // Try connecting to configured MongoDB URI first if provided
  if (uri && uri !== 'inmemory') {
    try {
      console.log(`[Database] Attempting connection to MongoDB at: ${uri}`);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 1500,
      });
      console.log('[Database] Successfully connected to MongoDB.');
      return;
    } catch (err: any) {
      console.warn(
        `[Database] Could not connect to external MongoDB: ${err.message}. Initializing in-memory MongoDB server...`
      );
    }
  }

  // Graceful fallback to mongodb-memory-server
  try {
    mongoMemoryServer = await MongoMemoryServer.create();
    const memUri = mongoMemoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[Database] In-memory MongoDB started and connected successfully at: ${memUri}`);
  } catch (memErr: any) {
    console.error(`[Database] Failed to start in-memory MongoDB: ${memErr.message}`);
    process.exit(1);
  }
};

export const closeDB = async (): Promise<void> => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};
