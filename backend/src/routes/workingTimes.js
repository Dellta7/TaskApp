import express from 'express';
import pool from '../db/pool.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
  const { userId, from, to } = req.query;

  const where = [];
  const params = [];

  if (userId) {
    where.push('userId = ?');
    params.push(Number(userId));
  }
  if (from) {
    where.push('startTime >= ?');
    params.push(from);
  }
  if (to) {
    where.push('endTime <= ?');
    params.push(to);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT id, userId, taskId, startTime, endTime, note, createdAt, updatedAt
     FROM working_times
     ${whereSql}
     ORDER BY startTime ASC`,
    params
  );

  res.json({ data: rows });
  })
);

export default router;
