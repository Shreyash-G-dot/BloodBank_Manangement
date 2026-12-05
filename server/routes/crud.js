import { Router } from 'express';
import { ensureModeInitialized, isLocalMode, pool } from '../db.js';
import { TABLE_CONFIGS } from '../config/tables.js';
import { localStore } from '../localStore.js';

const router = Router();

function formatMysqlError(error) {
  if (error?.code === 'ER_DUP_ENTRY') {
    return { status: 409, message: `Duplicate entry: ${error.sqlMessage || error.message}` };
  }
  if (error?.code === 'ER_ROW_IS_REFERENCED_2') {
    return {
      status: 409,
      message: 'Cannot delete this record because it is referenced by related records in another table.',
    };
  }
  if (error?.code === 'ER_NO_REFERENCED_ROW_2') {
    return {
      status: 400,
      message: 'Referenced ID does not exist in the parent table. Please pick a valid related record.',
    };
  }
  if (error?.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return { status: 400, message: `Validation constraint failed: ${error.sqlMessage || error.message}` };
  }
  if (error?.code === 'ER_BAD_NULL_ERROR' || error?.code === 'WARN_DATA_TRUNCATED') {
    return { status: 400, message: error.sqlMessage || error.message };
  }
  return { status: 500, message: error?.sqlMessage || error?.message || 'Database error' };
}

function getConfig(tableName) {
  return TABLE_CONFIGS[tableName] || null;
}

function sanitizePayload(body, allowedColumns) {
  const payload = {};
  for (const col of allowedColumns) {
    if (Object.prototype.hasOwnProperty.call(body, col)) {
      const value = body[col];
      payload[col] = value === '' ? null : value;
    }
  }
  return payload;
}

router.get('/:tableName', async (req, res) => {
  const config = getConfig(req.params.tableName);
  if (!config) {
    return res.status(404).json({ error: `Unknown table: ${req.params.tableName}` });
  }

  await ensureModeInitialized();
  if (isLocalMode()) {
    return res.json({
      table: config.table,
      primaryKey: config.primaryKey,
      rows: localStore.getRows(config.table, config.primaryKey),
    });
  }

  try {
    const [rows] = await pool.query(config.selectQuery);
    res.json({ table: config.table, primaryKey: config.primaryKey, rows });
  } catch (error) {
    const formatted = formatMysqlError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.post('/:tableName', async (req, res) => {
  const config = getConfig(req.params.tableName);
  if (!config) {
    return res.status(404).json({ error: `Unknown table: ${req.params.tableName}` });
  }

  const allowed = config.autoIncrement ? config.editableColumns : config.columns;
  const payload = sanitizePayload(req.body || {}, allowed);

  await ensureModeInitialized();
  if (isLocalMode()) {
    try {
      const created = localStore.createRow(config.table, config.primaryKey, payload);
      return res.status(201).json(created);
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message });
    }
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    if (!config.autoIncrement && (payload[config.primaryKey] === undefined || payload[config.primaryKey] === null)) {
      const [[maxRow]] = await connection.query(
        `SELECT COALESCE(MAX(\`${config.primaryKey}\`), 0) + 1 AS nextId FROM \`${config.table}\` FOR UPDATE`
      );
      payload[config.primaryKey] = maxRow.nextId;
    }

    const keys = Object.keys(payload);
    if (keys.length === 0) {
      await connection.rollback();
      return res.status(400).json({ error: 'No valid columns provided for insert.' });
    }

    const columnsSql = keys.map((k) => `\`${k}\``).join(', ');
    const placeholdersSql = keys.map(() => '?').join(', ');
    const values = keys.map((k) => payload[k]);

    const [result] = await connection.query(
      `INSERT INTO \`${config.table}\` (${columnsSql}) VALUES (${placeholdersSql})`,
      values
    );

    const insertedId = config.autoIncrement ? result.insertId : payload[config.primaryKey];
    await connection.commit();

    const [rows] = await pool.query(config.selectQuery);
    const created = rows.find((r) => String(r[config.primaryKey]) === String(insertedId)) || null;

    res.status(201).json({ id: insertedId, row: created });
  } catch (error) {
    await connection.rollback();
    const formatted = formatMysqlError(error);
    res.status(formatted.status).json({ error: formatted.message });
  } finally {
    connection.release();
  }
});

router.put('/:tableName/:id', async (req, res) => {
  const config = getConfig(req.params.tableName);
  if (!config) {
    return res.status(404).json({ error: `Unknown table: ${req.params.tableName}` });
  }

  const payload = sanitizePayload(req.body || {}, config.editableColumns);
  const keys = Object.keys(payload);
  if (keys.length === 0) {
    return res.status(400).json({ error: 'No editable fields provided for update.' });
  }

  await ensureModeInitialized();
  if (isLocalMode()) {
    try {
      return res.json(localStore.updateRow(config.table, config.primaryKey, req.params.id, payload));
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message });
    }
  }

  try {
    const setSql = keys.map((k) => `\`${k}\` = ?`).join(', ');
    const values = [...keys.map((k) => payload[k]), req.params.id];

    const [result] = await pool.query(
      `UPDATE \`${config.table}\` SET ${setSql} WHERE \`${config.primaryKey}\` = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    const [rows] = await pool.query(config.selectQuery);
    const updated = rows.find((r) => String(r[config.primaryKey]) === String(req.params.id)) || null;
    res.json({ row: updated });
  } catch (error) {
    const formatted = formatMysqlError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

router.delete('/:tableName/:id', async (req, res) => {
  const config = getConfig(req.params.tableName);
  if (!config) {
    return res.status(404).json({ error: `Unknown table: ${req.params.tableName}` });
  }

  await ensureModeInitialized();
  if (isLocalMode()) {
    try {
      return res.json(localStore.deleteRow(config.table, config.primaryKey, req.params.id));
    } catch (error) {
      return res.status(error.status || 400).json({ error: error.message });
    }
  }

  try {
    const [result] = await pool.query(
      `DELETE FROM \`${config.table}\` WHERE \`${config.primaryKey}\` = ?`,
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found.' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (error) {
    const formatted = formatMysqlError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

export function createTableCrudRouter(fixedTableName) {
  const subRouter = Router();

  subRouter.get('/', (req, res, next) => {
    req.url = `/${fixedTableName}`;
    router.handle(req, res, next);
  });

  subRouter.post('/', (req, res, next) => {
    req.url = `/${fixedTableName}`;
    router.handle(req, res, next);
  });

  subRouter.put('/:id', (req, res, next) => {
    req.url = `/${fixedTableName}/${req.params.id}`;
    router.handle(req, res, next);
  });

  subRouter.delete('/:id', (req, res, next) => {
    req.url = `/${fixedTableName}/${req.params.id}`;
    router.handle(req, res, next);
  });

  return subRouter;
}

export default router;
