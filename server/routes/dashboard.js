import { Router } from 'express';
import { ensureModeInitialized, isLocalMode, pool } from '../db.js';
import { localStore } from '../localStore.js';

const router = Router();
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

router.get('/', async (_req, res) => {
  await ensureModeInitialized();
  if (isLocalMode()) {
    return res.json(localStore.getDashboard());
  }

  try {
    const [
      [inventoryRows],
      [componentRows],
      [countRows],
      [expiringStock],
      [urgentRequests],
      [recentTransactions],
      [upcomingAppointments],
      [flaggedTests],
    ] = await Promise.all([
      pool.query(`
        SELECT blood_group,
               COALESCE(SUM(units_available), 0) AS total_units,
               COUNT(*) AS batch_count
        FROM blood_stock
        GROUP BY blood_group
      `),
      pool.query(`
        SELECT COALESCE(component_type, 'Unspecified') AS component_type,
               COALESCE(SUM(units_available), 0) AS total_units
        FROM blood_stock
        GROUP BY component_type
        ORDER BY total_units DESC
      `),
      pool.query(`
        SELECT
          (SELECT COUNT(*) FROM donor) AS donors,
          (SELECT COUNT(*) FROM hospital) AS hospitals,
          (SELECT COUNT(*) FROM recipient) AS recipients,
          (SELECT COUNT(*) FROM blood_bank) AS blood_banks,
          (SELECT COALESCE(SUM(units_available), 0) FROM blood_stock) AS total_units,
          (SELECT COUNT(*) FROM blood_stock) AS stock_batches,
          (SELECT COUNT(*) FROM blood_donation) AS donations,
          (SELECT COUNT(*) FROM blood_donation WHERE FIND_IN_SET('pending', donation_status) > 0) AS pending_donations,
          (SELECT COUNT(*) FROM blood_request) AS requests,
          (SELECT COUNT(*) FROM blood_request WHERE request_status = 'Pending') AS pending_requests,
          (SELECT COUNT(*) FROM blood_request WHERE request_status = 'Pending' AND priority = 'High') AS high_priority_pending,
          (SELECT COUNT(*) FROM blood_transaction) AS transactions,
          (SELECT COUNT(*) FROM doctor) AS doctors,
          (SELECT COUNT(*) FROM staff) AS staff,
          (SELECT COUNT(*) FROM blood_test) AS blood_tests,
          (SELECT COUNT(*) FROM blood_test WHERE HIV_result <> 'Negative' OR Hepatitis_result <> 'Negative' OR malaria_result <> 'Negative') AS flagged_tests,
          (SELECT COUNT(*) FROM appointment) AS appointments,
          (SELECT COUNT(*) FROM appointment WHERE appointment_status = 'Scheduled') AS scheduled_appointments
      `),
      pool.query(`
        SELECT s.*, b.bank_name, b.city AS bank_city,
               DATEDIFF(s.expiry_date, CURDATE()) AS days_to_expiry
        FROM blood_stock s
        LEFT JOIN blood_bank b ON s.bank_id = b.bank_id
        ORDER BY s.expiry_date ASC
        LIMIT 8
      `),
      pool.query(`
        SELECT br.*, r.name AS recipient_name, h.Address AS hospital_address, h.city AS hospital_city
        FROM blood_request br
        LEFT JOIN recipient r ON br.recipient_id = r.recipient_id
        LEFT JOIN hospital h ON br.hospital_id = h.hospital_id
        ORDER BY (br.request_status = 'Pending') DESC, (br.priority = 'High') DESC, br.request_date DESC
        LIMIT 8
      `),
      pool.query(`
        SELECT bt.*, br.blood_group AS request_blood_group, bs.component_type, bb.bank_name
        FROM blood_transaction bt
        LEFT JOIN blood_request br ON bt.request_id = br.request_id
        LEFT JOIN blood_stock bs ON bt.stock_id = bs.stock_id
        LEFT JOIN blood_bank bb ON bs.bank_id = bb.bank_id
        ORDER BY bt.transaction_date DESC, bt.transaction_id DESC
        LIMIT 8
      `),
      pool.query(`
        SELECT a.*, d.name AS donor_name, b.bank_name
        FROM appointment a
        LEFT JOIN donor d ON a.donor_id = d.donor_id
        LEFT JOIN blood_bank b ON a.bank_id = b.bank_id
        ORDER BY (a.appointment_status = 'Scheduled') DESC, a.appointment_date ASC, a.appointment_time ASC
        LIMIT 6
      `),
      pool.query(`
        SELECT bt.*, d.name AS donor_name
        FROM blood_test bt
        LEFT JOIN donor d ON bt.donor_id = d.donor_id
        WHERE bt.HIV_result <> 'Negative'
           OR bt.Hepatitis_result <> 'Negative'
           OR bt.malaria_result <> 'Negative'
        ORDER BY bt.test_date DESC
      `),
    ]);

    const invMap = new Map(inventoryRows.map((row) => [row.blood_group, row]));
    const bloodInventory = BLOOD_GROUPS.map((group) => {
      const match = invMap.get(group);
      return {
        blood_group: group,
        total_units: Number(match?.total_units || 0),
        batch_count: Number(match?.batch_count || 0),
      };
    });

    res.json({
      fetchedAt: new Date().toISOString(),
      counts: countRows[0],
      bloodInventory,
      componentBreakdown: componentRows,
      expiringStock,
      urgentRequests,
      recentTransactions,
      upcomingAppointments,
      flaggedTests,
    });
  } catch (error) {
    res.status(500).json({ error: error?.sqlMessage || error?.message || 'Failed to load dashboard' });
  }
});

export default router;
