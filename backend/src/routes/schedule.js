import express from 'express';
import pool from '../db/pool.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  endOfDayUtc,
  parseDateOrNull,
  startOfDayUtc,
  toMysqlDateTimeUtc,
} from '../utils/date.js';

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
  const userId = Number(req.query.userId);
  if (!userId || Number.isNaN(userId)) {
    return res.status(400).json({ error: 'userId is required and must be a number' });
  }

  const fromDate = parseDateOrNull(req.query.from) || new Date();
  const toDate = parseDateOrNull(req.query.to) || fromDate;

  const fromUtc = startOfDayUtc(fromDate);
  const toUtc = endOfDayUtc(toDate);

  const fromStr = toMysqlDateTimeUtc(fromUtc);
  const toStr = toMysqlDateTimeUtc(toUtc);

  const [rows] = await pool.query(
    `SELECT
        wt.id AS workingTimeId,
        wt.startTime AS startTime,
        wt.endTime AS endTime,
        wt.note AS note,

        u.id AS userId,
        u.name AS userName,
        u.role AS userRole,

        t.id AS taskId,
        t.title AS taskTitle,
        t.description AS taskDescription,
        t.type AS eventType,
        t.status AS taskStatus,
        t.priority AS taskPriority,

        mgr.id AS managerId,
        mgr.name AS managerName,

        asg.id AS assigneeId,
        asg.name AS assigneeName
      FROM working_times wt
      JOIN users u ON u.id = wt.userId
      LEFT JOIN tasks t ON t.id = wt.taskId
      LEFT JOIN users mgr ON mgr.id = t.managerUserId
      LEFT JOIN users asg ON asg.id = t.assigneeUserId
      WHERE wt.userId = ?
        AND wt.startTime >= ?
        AND wt.endTime <= ?
      ORDER BY wt.startTime ASC`,
    [userId, fromStr, toStr]
  );

  const data = rows.map((r) => ({
    workingTime: {
      id: r.workingTimeId,
      startTime: r.startTime,
      endTime: r.endTime,
      note: r.note,
    },
    user: {
      id: r.userId,
      name: r.userName,
      role: r.userRole,
    },
    task: r.taskId
      ? {
          id: r.taskId,
          title: r.taskTitle,
          description: r.taskDescription,
          type: r.eventType,
          status: r.taskStatus,
          priority: r.taskPriority,
        }
      : null,
    manager: r.managerId ? { id: r.managerId, name: r.managerName } : null,
    assignee: r.assigneeId ? { id: r.assigneeId, name: r.assigneeName } : null,
  }));

  return res.json({
    meta: {
      userId,
      from: fromStr,
      to: toStr,
      count: data.length,
    },
    data,
  });
  })
);

export default router;
