import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkMysqlConnection, getDbStatus } from './db.js';
import authRouter, { requireAdmin } from './routes/auth.js';
import publicRouter from './routes/public.js';
import dashboardRouter from './routes/dashboard.js';
import crudRouter, { createTableCrudRouter } from './routes/crud.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT || 5000);

const RESOURCE_ROUTES = {
  '/api/donors': 'donor',
  '/api/hospitals': 'hospital',
  '/api/recipients': 'recipient',
  '/api/blood-banks': 'blood_bank',
  '/api/blood-stock': 'blood_stock',
  '/api/blood-donations': 'blood_donation',
  '/api/blood-requests': 'blood_request',
  '/api/blood-transactions': 'blood_transaction',
  '/api/doctors': 'doctor',
  '/api/staff': 'staff',
  '/api/blood-tests': 'blood_test',
  '/api/appointments': 'appointment',
};

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  await checkMysqlConnection();
  const status = getDbStatus();
  const ok = status.mode === 'local' || status.mysqlConnected;
  res.json({
    ok,
    error: ok ? null : status.mysqlError,
    ...status,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/endpoints', (_req, res) => {
  res.json({
    health: 'GET /api/health',
    auth: ['POST /api/auth/login', 'GET /api/auth/me', 'POST /api/auth/logout'],
    public: ['GET /api/public/overview'],
    dashboard: 'GET /api/dashboard (Admin)',
    genericCrud: [
      'GET /api/tables/:tableName (Admin)',
      'POST /api/tables/:tableName (Admin)',
      'PUT /api/tables/:tableName/:id (Admin)',
      'DELETE /api/tables/:tableName/:id (Admin)',
    ],
    resources: Object.entries(RESOURCE_ROUTES).map(([path, table]) => ({
      table,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      basePath: path,
      protected: 'Admin',
    })),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api/dashboard', requireAdmin, dashboardRouter);
app.use('/api/tables', requireAdmin, crudRouter);

for (const [path, tableName] of Object.entries(RESOURCE_ROUTES)) {
  app.use(path, requireAdmin, createTableCrudRouter(tableName));
}

app.listen(PORT, () => {
  console.log(`Blood Bank API listening on http://localhost:${PORT}`);
});
