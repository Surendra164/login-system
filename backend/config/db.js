
import 'dotenv/config';
import mongoose from 'mongoose';

let cachedPromise = null;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing from environment variables.');
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(mongoUri)
      .then(() => {
        console.log('MongoDB connected successfully');
      })
      .catch((error) => {
        cachedPromise = null;
        throw error;
      });
  }

  await cachedPromise;
}

export default connectDB;
