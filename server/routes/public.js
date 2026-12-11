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
    const [[inventoryRows], [bankRows], [stockDetailRows], [summaryRows]] = await Promise.all([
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
        SELECT s.bank_id, s.blood_group, s.component_type, s.units_available, b.bank_name, b.city
        FROM blood_stock s
        JOIN blood_bank b ON b.bank_id = s.bank_id
        WHERE s.units_available > 0
      `),
      pool.query(`
        SELECT
          (SELECT COALESCE(SUM(units_available), 0) FROM blood_stock) AS total_units,
          (SELECT COUNT(*) FROM blood_bank) AS total_banks,
          (SELECT COUNT(*) FROM hospital) AS total_hospitals,
          (SELECT COUNT(*) FROM donor) AS total_donors,
          (SELECT COUNT(*) FROM blood_request WHERE request_status = 'Done') AS fulfilled_requests,
          (SELECT COUNT(*) FROM blood_request WHERE request_status = 'Pending') AS pending_requests
      `),
    ]);

    const invMap = new Map(inventoryRows.map((row) => [row.blood_group, Number(row.total_units || 0)]));
    const banksByGroup = new Map();
    const groupsByBank = new Map();
    const unitsByBank = new Map();

    for (const row of stockDetailRows) {
      const units = Number(row.units_available || 0);
      if (!banksByGroup.has(row.blood_group)) banksByGroup.set(row.blood_group, []);
      banksByGroup.get(row.blood_group).push({
        bank_id: row.bank_id,
        bank_name: row.bank_name,
        city: row.city,
        component_type: row.component_type,
        units_available: units,
      });

      if (!groupsByBank.has(row.bank_id)) groupsByBank.set(row.bank_id, new Set());
      groupsByBank.get(row.bank_id).add(row.blood_group);
      unitsByBank.set(row.bank_id, (unitsByBank.get(row.bank_id) || 0) + units);
    }

    const bloodInventory = BLOOD_GROUPS.map((group) => {
      const banks = banksByGroup.get(group) || [];
      return {
        blood_group: group,
        total_units: invMap.get(group) || 0,
        bank_count: new Set(banks.map((b) => b.bank_id)).size,
        banks,
      };
    });

    const enrichedBanks = bankRows.map((bank) => ({
      ...bank,
      available_groups: Array.from(groupsByBank.get(bank.bank_id) || []),
      total_units: unitsByBank.get(bank.bank_id) || 0,
    }));

    return res.json({
      fetchedAt: new Date().toISOString(),
      summary: summaryRows[0],
      bloodInventory,
      bloodBanks: enrichedBanks,
    });
  } catch (error) {
    return res.status(500).json({ error: error?.sqlMessage || error?.message || 'Failed to load public overview' });
  }
});

export default router;
