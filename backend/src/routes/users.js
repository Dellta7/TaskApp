import express from 'express';
import pool from '../db/pool.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
  const [rows] = await pool.query(
    'SELECT id, name, role, email, createdAt, updatedAt FROM users ORDER BY id ASC'
  );
  res.json({ data: rows });
  })
);

export default router;
