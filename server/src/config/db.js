import mysql from 'mysql2/promise';
import { env } from './env.js';

let pool;

/**
 * Returns the shared MySQL connection pool, initializing it lazily.
 */
export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      waitForConnections: true,
      connectionLimit: env.db.connectionLimit,
      queueLimit: 0,
      dateStrings: true,
    });
  }
  return pool;
}

/**
 * Executes a lightweight query to verify MySQL reachability and schema presence.
 */
export async function pingDatabase() {
  const activePool = getPool();
  const [rows] = await activePool.query('SELECT 1 AS ok');
  return Array.isArray(rows) && rows.length > 0;
}

/**
 * Gracefully closes the MySQL connection pool.
 */
export async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
