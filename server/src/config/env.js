import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT ? Number(process.env.PORT) : 3001,
  databaseUrl: process.env.DATABASE_URL,
  mysqlHost: process.env.MYSQL_HOST || 'localhost',
  mysqlPort: process.env.MYSQL_PORT ? Number(process.env.MYSQL_PORT) : 3306,
  mysqlUser: process.env.MYSQL_USER || 'root',
  mysqlPassword: process.env.MYSQL_PASSWORD || '',
  mysqlDatabase: process.env.MYSQL_DATABASE || 'hegner_intranet',
  jwtSecret: process.env.JWT_SECRET,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  adminName: process.env.ADMIN_NAME || 'Admin',
  seedSampleData: process.env.SEED_SAMPLE_DATA === 'true'
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET is required');
}
