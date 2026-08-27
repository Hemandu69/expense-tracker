import dotenv from 'dotenv'
dotenv.config()

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/expense_tracker',
  jwtSecret: process.env.JWT_SECRET || 'fallback_jwt_secret_must_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
}

// Fail-safe security assertion for production deployments
if (config.nodeEnv === 'production') {
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET === 'fallback_jwt_secret_must_change_in_production' ||
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      'FATAL SECURITY CONFIGURATION: JWT_SECRET must be explicitly set to a high-entropy secret of at least 32 characters in production environments.'
    )
  }
}