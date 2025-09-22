import { config as dotenvConfig } from 'dotenv';
import { z } from 'zod';
import { serverConfigSchema } from '@geoguesscolab/shared';

// Load environment variables
dotenvConfig();

// Validate configuration
const configSchema = serverConfigSchema.extend({
  // Add any server-specific config here
});

const rawConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  sessionKeyLength: parseInt(process.env.SESSION_KEY_LENGTH || '6', 10),
  databaseUrl: process.env.DATABASE_URL || 'file:./prisma/data/geoguesscolab.db',
  staticBaseUrl: process.env.STATIC_BASE_URL || 'http://localhost:3000',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || 'dev-session-secret-key-change-in-production',
  csrfSecret: process.env.CSRF_SECRET || 'dev-csrf-secret-key-change-in-production',
};

// Validate configuration
const configResult = configSchema.safeParse(rawConfig);

if (!configResult.success) {
  console.error('❌ Invalid configuration:');
  console.error(configResult.error.format());
  process.exit(1);
}

export const config = configResult.data;

// Ensure required directories exist
import { mkdirSync, existsSync } from 'fs';
import { dirname } from 'path';

const dataDir = './data';
const publicDir = './public/images';

if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

if (!existsSync(publicDir)) {
  mkdirSync(publicDir, { recursive: true });
}

// Log configuration (without secrets)
console.log('📋 Configuration loaded:');
console.log(`   Port: ${config.port}`);
console.log(`   Environment: ${config.nodeEnv}`);
console.log(`   Session Key Length: ${config.sessionKeyLength}`);
console.log(`   Database: ${config.databaseUrl}`);
console.log(`   Static Base URL: ${config.staticBaseUrl}`);
console.log(`   CORS Origin: ${config.corsOrigin}`);
console.log(`   Admin Password: ${config.adminPassword ? '***' : 'NOT SET'}`);
console.log(`   Session Secret: ${config.sessionSecret ? '***' : 'NOT SET'}`);
console.log(`   CSRF Secret: ${config.csrfSecret ? '***' : 'NOT SET'}`);
