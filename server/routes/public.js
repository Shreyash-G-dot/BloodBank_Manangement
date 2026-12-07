import { Router } from 'express';
import { ensureModeInitialized, isLocalMode, pool } from '../db.js';
import { localStore } from '../localStore.js';

const router = Router();
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

router.get('/overview', async (_req, res) => {
  await ensureModeInitialized();
  if (isLocalMode()) {
    return res.json(localStore.getPublicOverview());
  }

  try {
    const [[inventoryRows], [bankRows], [summaryRows]] = await Promise.all([
      pool.query(`
        SELECT blood_group, COALESCE(SUM(units_available), 0) AS total_units
        FROM blood_stock
        GROUP BY blood_group
      `),
      pool.query(`
        SELECT bank_id, bank_name, address, city, state, phone
        FROM blood_bank
        ORDER BY bank_name ASC
      `),
      pool.query(`
        SELECT
          (SELECT COALESCE(SUM(units_available), 0) FROM blood_stock) AS total_units,
          (SELECT COUNT(*) FROM blood_bank) AS total_banks,
          (SELECT COUNT(*) FROM hospital) AS total_hospitals,
          (SELECT COUNT(*) FROM donor) AS total_donors
      `),
    ]);

    const invMap = new Map(inventoryRows.map((row) => [row.blood_group, Number(row.total_units || 0)]));
    const bloodInventory = BLOOD_GROUPS.map((group) => ({
      blood_group: group,
      total_units: invMap.get(group) || 0,
    }));

    return res.json({
      fetchedAt: new Date().toISOString(),
      summary: summaryRows[0],
      bloodInventory,
      bloodBanks: bankRows,
    });
  } catch (error) {
    return res.status(500).json({ error: error?.sqlMessage || error?.message || 'Failed to load public overview' });
  }
});

export default router;
