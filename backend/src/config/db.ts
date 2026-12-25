import mongoose from 'mongoose';
import { env } from './env';

let usingMemoryFallback = false;

export function isMemoryMode() {
  return usingMemoryFallback;
}

export async function connectDatabase(): Promise<'mongodb' | 'memory'> {
  if (!env.mongodbUri) {
    if (env.useMemoryFallback) {
      usingMemoryFallback = true;
      console.log('ℹ️  MONGODB_URI not set — running with built-in bilingual in-memory seed store.');
      return 'memory';
    }
    throw new Error('MONGODB_URI is required when USE_MEMORY_FALLBACK=false');
  }

  try {
    await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 5000 });
    usingMemoryFallback = false;
    console.log('✅ Connected to MongoDB Atlas successfully.');
    return 'mongodb';
  } catch (err) {
    if (env.useMemoryFallback) {
      usingMemoryFallback = true;
      console.warn('⚠️  Could not reach MongoDB Atlas; falling back to in-memory seed store:', (err as Error).message);
      return 'memory';
    }
    throw err;
  }
}
