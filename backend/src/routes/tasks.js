import express from 'express';
import pool from '../db/pool.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
  const { assigneeUserId, managerUserId, createdByUserId } = req.query;

  const where = [];
  const params = [];
  if (assigneeUserId) {
    where.push('assigneeUserId = ?');
    params.push(Number(assigneeUserId));
  }
  if (managerUserId) {
    where.push('managerUserId = ?');
    params.push(Number(managerUserId));
  }
  if (createdByUserId) {
    where.push('createdByUserId = ?');
    params.push(Number(createdByUserId));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT id, title, description, type, status, priority, createdByUserId, managerUserId, assigneeUserId, createdAt, updatedAt
     FROM tasks
     ${whereSql}
     ORDER BY id ASC`,
    params
  );

  res.json({ data: rows });
  })
);

export default router;
