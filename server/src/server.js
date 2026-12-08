import { createApp } from './app.js';
import { closePool, pingDatabase } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();

const server = app.listen(env.port, async () => {
  console.log(`Student Management API listening on http://localhost:${env.port}`);
  try {
    await pingDatabase();
    console.log(`Connected to MySQL database "${env.db.database}" at ${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.warn(
      `Warning: MySQL connection check failed (${error.code || error.message}). ` +
        'Configure server/.env and run "npm run db:seed" once MySQL is running.'
    );
  }
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Closing HTTP server and MySQL pool...`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
