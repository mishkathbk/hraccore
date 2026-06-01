import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

/**
 * SQL Server connection configuration.
 * Values are read from environment variables (see .env file).
 */
const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT !== 'false', // true by default for local dev
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 30000,
  requestTimeout: 30000,
};

let pool = null;

/**
 * Returns a singleton SQL connection pool.
 * Creates one if it doesn't exist yet.
 */
export const getPool = async () => {
  if (!pool) {
    pool = await sql.connect(dbConfig);
    console.log(`[DB] Connected to SQL Server → ${process.env.DB_SERVER}/${process.env.DB_NAME}`);
  }
  return pool;
};

export default sql;
