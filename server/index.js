import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkMysqlConnection, getDbStatus } from './db.js';
import dashboardRouter from './routes/dashboard.js';
import crudRouter, { createTableCrudRouter } from './routes/crud.js';

dotenv.config();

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
  res.json({
    ok: true,
    ...status,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/endpoints', (_req, res) => {
  res.json({
    health: 'GET /api/health',
    dashboard: 'GET /api/dashboard',
    genericCrud: [
      'GET /api/tables/:tableName',
      'POST /api/tables/:tableName',
      'PUT /api/tables/:tableName/:id',
      'DELETE /api/tables/:tableName/:id',
    ],
    resources: Object.entries(RESOURCE_ROUTES).map(([path, table]) => ({
      table,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      basePath: path,
    })),
  });
});

app.use('/api/dashboard', dashboardRouter);
app.use('/api/tables', crudRouter);

for (const [path, tableName] of Object.entries(RESOURCE_ROUTES)) {
  app.use(path, createTableCrudRouter(tableName));
}

app.listen(PORT, () => {
  console.log(`Blood Bank API listening on http://localhost:${PORT}`);
});
