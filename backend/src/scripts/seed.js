import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

import { toMysqlDateTimeUtc } from '../utils/date.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function assertDbEnv() {
  const required = ['DB_HOST', 'DB_USER', 'DB_NAME'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing env vars: ${missing.join(', ')} (create backend/.env from .env.example)`);
  }
}

function sanitizeDbName(dbName) {
  if (typeof dbName !== 'string' || !/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error('DB_NAME must contain only letters, numbers, underscore');
  }
  return dbName;
}

async function runSchema(connection) {
  const schemaPath = path.resolve(__dirname, '../../db/schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');

  // Execute statements one by one (simple split)
  const statements = schemaSql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    await connection.execute(stmt);
  }
}

async function main() {
  assertDbEnv();

  const dbName = sanitizeDbName(process.env.DB_NAME);

  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: dbName,
    });
  } catch (err) {
    // Common: database doesn't exist yet
    if (err?.code === 'ER_BAD_DB_ERROR') {
      try {
        const bootstrap = await mysql.createConnection({
          host: process.env.DB_HOST,
          port: Number(process.env.DB_PORT || 3306),
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD || '',
        });
        await bootstrap.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        await bootstrap.end();

        connection = await mysql.createConnection({
          host: process.env.DB_HOST,
          port: Number(process.env.DB_PORT || 3306),
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD || '',
          database: dbName,
        });
      } catch (bootstrapErr) {
        console.error('Cannot create missing database. Check DB user privileges.');
        console.error(bootstrapErr?.message || bootstrapErr);
        process.exitCode = 1;
        return;
      }
    } else {
      console.error('Cannot connect to MySQL. Check backend/.env DB_* settings.');
      console.error(err?.message || err);
      process.exitCode = 1;
      return;
    }
  }

  try {
    await connection.beginTransaction();

    await runSchema(connection);

    // Reset demo data
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0');
    await connection.execute('TRUNCATE TABLE working_times');
    await connection.execute('TRUNCATE TABLE tasks');
    await connection.execute('TRUNCATE TABLE users');
    await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

    const seedPath = path.resolve(__dirname, '../../data/seed.json');
    const seedRaw = await fs.readFile(seedPath, 'utf8');
    const seed = JSON.parse(seedRaw);

    // Users
    for (const u of seed.users ?? []) {
      await connection.execute(
        'INSERT INTO users (id, name, role, email) VALUES (?, ?, ?, ?)',
        [u.id, u.name, u.role, u.email || null]
      );
    }

    // Tasks
    for (const t of seed.tasks ?? []) {
      await connection.execute(
        `INSERT INTO tasks (
          id, title, description, type, status, priority,
          createdByUserId, managerUserId, assigneeUserId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          t.id,
          t.title,
          t.description || null,
          t.type,
          t.status,
          t.priority,
          t.createdByUserId,
          t.managerUserId ?? null,
          t.assigneeUserId ?? null,
        ]
      );
    }

    // Working times
    for (const wt of seed.workingTimes ?? []) {
      const start = new Date(wt.startTime);
      const end = new Date(wt.endTime);

      await connection.execute(
        `INSERT INTO working_times (
          id, userId, taskId, startTime, endTime, note
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          wt.id,
          wt.userId,
          wt.taskId ?? null,
          toMysqlDateTimeUtc(start),
          toMysqlDateTimeUtc(end),
          wt.note || null,
        ]
      );
    }

    await connection.commit();
    console.log('Seed completed successfully.');
  } catch (err) {
    await connection.rollback();
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

main();
