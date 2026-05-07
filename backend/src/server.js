import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import usersRouter from './routes/users.js';
import tasksRouter from './routes/tasks.js';
import workingTimesRouter from './routes/workingTimes.js';
import scheduleRouter from './routes/schedule.js';

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

app.use('/api/users', usersRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/working-times', workingTimesRouter);
app.use('/api/schedule', scheduleRouter);

// Basic error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err?.message || 'Unknown error',
    code: err?.code || null,
  });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, '0.0.0.0', () => {
  console.log(`TaskApp backend listening on http://localhost:${port}`);
});
