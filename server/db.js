import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Blood_Bank_Management_System',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  decimalNumbers: true,
  connectTimeout: 3000,
  allowPublicKeyRetrieval: true,
};

export const pool = mysql.createPool(dbConfig);

let activeMode = process.env.DB_MODE === 'local' ? 'local' : 'mysql';
let lastMysqlError = null;
let checkedOnce = false;

export async function checkMysqlConnection() {
  if (process.env.DB_MODE === 'local') {
    activeMode = 'local';
    lastMysqlError = 'Configured with DB_MODE=local';
    checkedOnce = true;
    return { mysqlConnected: false, mode: activeMode, error: lastMysqlError };
  }

  try {
    await pool.query('SELECT 1 AS ok');
    activeMode = 'mysql';
    lastMysqlError = null;
    checkedOnce = true;
    return { mysqlConnected: true, mode: activeMode, error: null };
  } catch (error) {
    lastMysqlError = error?.sqlMessage || error?.message || 'Cannot connect to MySQL';
    activeMode = process.env.DB_MODE === 'mysql' ? 'mysql' : 'local';
    checkedOnce = true;
    return { mysqlConnected: false, mode: activeMode, error: lastMysqlError, code: error?.code };
  }
}

export async function ensureModeInitialized() {
  if (!checkedOnce) {
    await checkMysqlConnection();
  }
  return activeMode;
}

export function isLocalMode() {
  return activeMode === 'local';
}

export function getDbStatus() {
  return {
    mode: activeMode,
    mysqlConnected: activeMode === 'mysql' && !lastMysqlError,
    mysqlError: lastMysqlError,
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    database: dbConfig.database,
  };
}
