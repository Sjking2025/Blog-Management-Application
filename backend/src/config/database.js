import mysql from 'mysql2/promise';
import { env } from './env.js';

/**
 * Creates a reusable MySQL connection pool.
 * dateStrings: ['DATE'] prevents timezone shifts when reading SQL DATE columns.
 */
export function createDatabasePool(dbConfig = env.db) {
  return mysql.createPool({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: ['DATE'],
  });
}

/**
 * Verifies that MySQL is reachable and credentials are valid on startup.
 */
export async function testDatabaseConnection(pool) {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}
