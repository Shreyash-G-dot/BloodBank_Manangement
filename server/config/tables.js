export const TABLE_CONFIGS = {
  donor: {
    table: 'donor',
    primaryKey: 'donor_id',
    autoIncrement: false,
    columns: ['donor_id', 'name', 'age', 'blood_group', 'phone', 'city', 'email'],
    editableColumns: ['name', 'age', 'blood_group', 'phone', 'city', 'email'],
    selectQuery: 'SELECT * FROM donor ORDER BY donor_id DESC',
  },
  hospital: {
    table: 'hospital',
    primaryKey: 'hospital_id',
    autoIncrement: false,
    columns: ['hospital_id', 'Address', 'city', 'phone', 'register_number', 'contact_persson'],
    editableColumns: ['Address', 'city', 'phone', 'register_number', 'contact_persson'],
    selectQuery: 'SELECT * FROM hospital ORDER BY hospital_id DESC',
  },
  recipient: {
    table: 'recipient',
    primaryKey: 'recipient_id',
    autoIncrement: false,
    columns: ['recipient_id', 'hospital_id', 'name', 'age', 'blood_group', 'phone', 'city', 'gender'],
    editableColumns: ['hospital_id', 'name', 'age', 'blood_group', 'phone', 'city', 'gender'],
    selectQuery: `
      SELECT r.*, h.Address AS hospital_address, h.city AS hospital_city
      FROM recipient r
      LEFT JOIN hospital h ON r.hospital_id = h.hospital_id
      ORDER BY r.recipient_id DESC
    `,
  },
  blood_bank: {
    table: 'blood_bank',
    primaryKey: 'bank_id',
    autoIncrement: true,
    columns: ['bank_id', 'bank_name', 'address', 'city', 'state', 'phone', 'email'],
    editableColumns: ['bank_name', 'address', 'city', 'state', 'phone', 'email'],
    selectQuery: 'SELECT * FROM blood_bank ORDER BY bank_id DESC',
  },
  blood_stock: {
    table: 'blood_stock',
    primaryKey: 'stock_id',
    autoIncrement: true,
    columns: [
      'stock_id',
      'bank_id',
      'blood_group',
      'component_type',
      'units_available',
      'collection_date',
      'expiry_date',
    ],
    editableColumns: [
      'bank_id',
      'blood_group',
      'component_type',
      'units_available',
      'collection_date',
      'expiry_date',
    ],
    selectQuery: `
      SELECT s.*, b.bank_name, b.city AS bank_city,
             DATEDIFF(s.expiry_date, CURDATE()) AS days_to_expiry
      FROM blood_stock s
      LEFT JOIN blood_bank b ON s.bank_id = b.bank_id
      ORDER BY s.stock_id DESC
    `,
  },
  blood_donation: {
    table: 'blood_donation',
    primaryKey: 'donation_id',
    autoIncrement: true,
    columns: [
      'donation_id',
      'donor_id',
      'bank_id',
      'donation_date',
      'blood_group',
      'quantity',
      'hemoglobin_level',
      'donation_status',
    ],
    editableColumns: [
      'donor_id',
      'bank_id',
      'donation_date',
      'blood_group',
      'quantity',
      'hemoglobin_level',
      'donation_status',
    ],
    selectQuery: `
      SELECT bd.*, d.name AS donor_name, b.bank_name
      FROM blood_donation bd
      LEFT JOIN donor d ON bd.donor_id = d.donor_id
      LEFT JOIN blood_bank b ON bd.bank_id = b.bank_id
      ORDER BY bd.donation_id DESC
    `,
  },
  blood_request: {
    table: 'blood_request',
    primaryKey: 'request_id',
    autoIncrement: true,
    columns: [
      'request_id',
      'recipient_id',
      'hospital_id',
      'blood_group',
      'request_date',
      'priority',
      'request_status',
    ],
    editableColumns: [
      'recipient_id',
      'hospital_id',
      'blood_group',
      'request_date',
      'priority',
      'request_status',
    ],
    selectQuery: `
      SELECT br.*, r.name AS recipient_name, h.Address AS hospital_address, h.city AS hospital_city
      FROM blood_request br
      LEFT JOIN recipient r ON br.recipient_id = r.recipient_id
      LEFT JOIN hospital h ON br.hospital_id = h.hospital_id
      ORDER BY br.request_id DESC
    `,
  },
  blood_transaction: {
    table: 'blood_transaction',
    primaryKey: 'transaction_id',
    autoIncrement: true,
    columns: [
      'transaction_id',
      'request_id',
      'stock_id',
      'transaction_date',
      'units_issued',
      'transaction_type',
      'status',
    ],
    editableColumns: [
      'request_id',
      'stock_id',
      'transaction_date',
      'units_issued',
      'transaction_type',
      'status',
    ],
    selectQuery: `
      SELECT bt.*, br.blood_group AS request_blood_group, bs.component_type, bb.bank_name
      FROM blood_transaction bt
      LEFT JOIN blood_request br ON bt.request_id = br.request_id
      LEFT JOIN blood_stock bs ON bt.stock_id = bs.stock_id
      LEFT JOIN blood_bank bb ON bs.bank_id = bb.bank_id
      ORDER BY bt.transaction_id DESC
    `,
  },
  doctor: {
    table: 'doctor',
    primaryKey: 'doctor_id',
    autoIncrement: true,
    columns: [
      'doctor_id',
      'doctor_name',
      'specilization',
      'hospital_id',
      'phone',
      'email',
      'experience',
      'licence_number',
    ],
    editableColumns: [
      'doctor_name',
      'specilization',
      'hospital_id',
      'phone',
      'email',
      'experience',
      'licence_number',
    ],
    selectQuery: `
      SELECT doc.*, h.Address AS hospital_address, h.city AS hospital_city
      FROM doctor doc
      LEFT JOIN hospital h ON doc.hospital_id = h.hospital_id
      ORDER BY doc.doctor_id DESC
    `,
  },
  staff: {
    table: 'staff',
    primaryKey: 'staff_id',
    autoIncrement: true,
    columns: ['staff_id', 'staff_name', 'gender', 'phone', 'email', 'address', 'role', 'salary'],
    editableColumns: ['staff_name', 'gender', 'phone', 'email', 'address', 'role', 'salary'],
    selectQuery: 'SELECT * FROM staff ORDER BY staff_id DESC',
  },
  blood_test: {
    table: 'blood_test',
    primaryKey: 'test_id',
    autoIncrement: true,
    columns: [
      'test_id',
      'donation_id',
      'donor_id',
      'blood_group',
      'HIV_result',
      'Hepatitis_result',
      'malaria_result',
      'test_date',
    ],
    editableColumns: [
      'donation_id',
      'donor_id',
      'blood_group',
      'HIV_result',
      'Hepatitis_result',
      'malaria_result',
      'test_date',
    ],
    selectQuery: `
      SELECT bt.*, d.name AS donor_name, bd.donation_date
      FROM blood_test bt
      LEFT JOIN donor d ON bt.donor_id = d.donor_id
      LEFT JOIN blood_donation bd ON bt.donation_id = bd.donation_id
      ORDER BY bt.test_id DESC
    `,
  },
  appointment: {
    table: 'appointment',
    primaryKey: 'appointment_id',
    autoIncrement: true,
    columns: [
      'appointment_id',
      'donor_id',
      'bank_id',
      'appointment_date',
      'appointment_time',
      'purpose',
      'appointment_status',
      'remarks',
    ],
    editableColumns: [
      'donor_id',
      'bank_id',
      'appointment_date',
      'appointment_time',
      'purpose',
      'appointment_status',
      'remarks',
    ],
    selectQuery: `
      SELECT a.*, d.name AS donor_name, b.bank_name
      FROM appointment a
      LEFT JOIN donor d ON a.donor_id = d.donor_id
      LEFT JOIN blood_bank b ON a.bank_id = b.bank_id
      ORDER BY a.appointment_id DESC
    `,
  },
};
