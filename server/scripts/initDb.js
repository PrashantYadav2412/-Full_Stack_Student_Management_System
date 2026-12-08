import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../src/config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

const shouldSeed = process.argv.includes('--seed') || process.argv.includes('--force');
const forceReset = process.argv.includes('--force');

async function main() {
  const schemaPath = path.join(projectRoot, 'database', 'schema.sql');
  const seedPath = path.join(projectRoot, 'database', 'seed.sql');

  const schemaSql = await fs.readFile(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    console.log(`Connecting to MySQL at ${env.db.host}:${env.db.port} as "${env.db.user}"...`);
    await connection.query(schemaSql);
    console.log(`Schema ensured for database "${env.db.database}".`);

    if (shouldSeed) {
      await connection.query(`USE \`${env.db.database}\``);
      const [[countRow]] = await connection.query('SELECT COUNT(*) AS total FROM students');

      if (forceReset) {
        await connection.query('TRUNCATE TABLE students');
      }

      if (forceReset || countRow.total === 0) {
        const seedSql = await fs.readFile(seedPath, 'utf8');
        await connection.query(seedSql);
        const [[afterRow]] = await connection.query('SELECT COUNT(*) AS total FROM students');
        console.log(`Seeded ${afterRow.total} student records.`);
      } else {
        console.log(`Skipped seeding: students table already has ${countRow.total} records (pass --force to reset).`);
      }
    }
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('Database initialization failed:', error.message);
  process.exitCode = 1;
});
