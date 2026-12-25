import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://localhost:8081,http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  useMemoryFallback: process.env.USE_MEMORY_FALLBACK !== 'false',
  jwtSecret: process.env.JWT_SECRET || 'satapara-parivar-dev-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  otpMode: (process.env.OTP_MODE || 'dev') as 'dev' | 'production',
  otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES || 10),
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
};
