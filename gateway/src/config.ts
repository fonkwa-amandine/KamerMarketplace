import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const config = {
  port: parseInt(process.env.PORT ?? '4000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',

  // Spring Boot service base URL (internal Docker network)
  springBootUrl: process.env.SPRING_BOOT_URL ?? 'http://backend:8080',

  // Secret used to sign inter-service requests (gateway → Spring Boot)
  interServiceSecret: required('INTER_SERVICE_SECRET'),

  // Cloudinary
  cloudinary: {
    cloudName: required('CLOUDINARY_CLOUD_NAME'),
    apiKey: required('CLOUDINARY_API_KEY'),
    apiSecret: required('CLOUDINARY_API_SECRET'),
  },

  // Allowed origins for CORS
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000').split(','),

  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
  },
};
