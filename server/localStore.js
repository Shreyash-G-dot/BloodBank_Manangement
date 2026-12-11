import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'local-db.json');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const SEED_DATA = {
  donor: [
    { donor_id: 1, name: 'Rohi Sharma', age: 22, blood_group: 'A+', phone: '9876543210', city: 'Mumbai', email: 'rohi@gmail.com' },
    { donor_id: 2, name: 'Amit Patil', age: 25, blood_group: 'B+', phone: '9876543211', city: 'Thane', email: 'amit@gmail.com' },
    { donor_id: 3, name: 'Sneha More', age: 21, blood_group: 'O+', phone: '9876543212', city: 'Pune', email: 'sneha@gmail.com' },
    { donor_id: 4, name: 'Mahika Desai', age: 24, blood_group: 'AB+', phone: '9876543213', city: 'Dombivli', email: 'mahika@gmail.com' },
    { donor_id: 5, name: 'Priya Shah', age: 23, blood_group: 'A-', phone: '9876543214', city: 'Kalyan', email: 'priya@gmail.com' },
    { donor_id: 6, name: 'Akash Kulkarni', age: 26, blood_group: 'B-', phone: '9876543215', city: 'Nagpur', email: 'akash@gmail.com' },
    { donor_id: 7, name: 'Neha Joshi', age: 22, blood_group: 'O-', phone: '9876543216', city: 'Dombivli', email: 'neha@gmail.com' },
    { donor_id: 8, name: 'Vikas Singh', age: 27, blood_group: 'AB-', phone: '9876543217', city: 'Mumbai', email: 'vikas@gmail.com' },
    { donor_id: 9, name: 'Pooja Nair', age: 20, blood_group: 'A+', phone: '9876543218', city: 'Thane', email: 'pooja@gmail.com' },
    { donor_id: 10, name: 'Sagar Pawar', age: 28, blood_group: 'B+', phone: '9876543219', city: 'Pune', email: 'sagar@gmail.com' },
  ],
  hospital: [
    { hospital_id: 1, Address: 'Ab', city: 'Mumbai', phone: '111222233', register_number: 2, contact_persson: '79606905' },
    { hospital_id: 2, Address: 'baj', city: 'Navi_Mumbai', phone: '2221333', register_number: 1, contact_persson: '7506905' },
    { hospital_id: 3, Address: 'FADSF', city: 'Stara', phone: '555566', register_number: 6, contact_persson: '7960675' },
    { hospital_id: 4, Address: 'janta', city: 'Mumbai', phone: '77113345', register_number: 3, contact_persson: '7965905' },
    { hospital_id: 5, Address: 'darbar', city: 'Mumbai', phone: '997755', register_number: 4, contact_persson: '7606905' },
    { hospital_id: 6, Address: 'airoli', city: 'Newmumbai', phone: '1166334', register_number: 5, contact_persson: '796776905' },
    { hospital_id: 7, Address: 'fisol', city: 'Mumbai', phone: '883355', register_number: 4, contact_persson: '7960685' },
    { hospital_id: 8, Address: 'shad', city: 'Satra', phone: '12345767', register_number: 5, contact_persson: '79606985' },
    { hospital_id: 9, Address: 'bbda', city: 'Mumbai', phone: '876543', register_number: 7, contact_persson: '7966905' },
    { hospital_id: 10, Address: 'asd', city: 'Nashik', phone: '6628648', register_number: 8, contact_persson: '7946905' },
  ],
  recipient: [
    { recipient_id: 1, hospital_id: 1, name: 'Bhagyesh Bachhav', age: 19, blood_group: 'O+', phone: '8668962961', city: 'Ambernath', gender: 'Male' },
    { recipient_id: 2, hospital_id: 2, name: 'Anjali Verma', age: 30, blood_group: 'B+', phone: '9988776651', city: 'Thane', gender: 'Female' },
    { recipient_id: 3, hospital_id: 3, name: 'Manish Yadav', age: 45, blood_group: 'O+', phone: '9988776652', city: 'Pune', gender: 'Male' },
    { recipient_id: 4, hospital_id: 4, name: 'Kavita Rao', age: 35, blood_group: 'AB+', phone: '9988776653', city: 'Nashik', gender: 'Female' },
    { recipient_id: 5, hospital_id: 5, name: 'Ritesh Kumar', age: 28, blood_group: 'A-', phone: '9988776654', city: 'Kalyan', gender: 'Male' },
    { recipient_id: 6, hospital_id: 6, name: 'Swati Mishra', age: 40, blood_group: 'B-', phone: '9988776655', city: 'Nagpur', gender: 'Female' },
    { recipient_id: 7, hospital_id: 7, name: 'Arjun Sane', age: 32, blood_group: 'O-', phone: '9988776656', city: 'Dombivli', gender: 'Male' },
    { recipient_id: 8, hospital_id: 8, name: 'Meera Joshi', age: 29, blood_group: 'AB-', phone: '9988776657', city: 'Mumbai', gender: 'Female' },
    { recipient_id: 9, hospital_id: 9, name: 'Nikhil Pawar', age: 50, blood_group: 'A+', phone: '9988776658', city: 'Thane', gender: 'Male' },
    { recipient_id: 10, hospital_id: 10, name: 'Simran Kaur', age: 26, blood_group: 'B+', phone: '9988776659', city: 'Pune', gender: 'Female' },
  ],
  blood_bank: [
    { bank_id: 1, bank_name: 'Life Care Blood Bank', address: 'MG Road', city: 'Mumbai', state: 'Maharashtra', phone: '9876543210', email: 'lifecare@gmail.com' },
    { bank_id: 2, bank_name: 'Red Cross Blood Bank', address: 'FC Road', city: 'Pune', state: 'Maharashtra', phone: '9876543211', email: 'redcross@gmail.com' },
    { bank_id: 3, bank_name: 'City Blood Bank', address: 'Andheri', city: 'Mumbai', state: 'Maharashtra', phone: '9876543212', email: 'cityblood@gmail.com' },
    { bank_id: 4, bank_name: 'Hope Blood Bank', address: 'Baner Road', city: 'Pune', state: 'Maharashtra', phone: '9876543213', email: 'hope@gmail.com' },
    { bank_id: 5, bank_name: 'Care Blood Bank', address: 'Thane West', city: 'Thane', state: 'Maharashtra', phone: '9876543214', email: 'care@gmail.com' },
    { bank_id: 6, bank_name: 'National Blood Bank', address: 'Dadar', city: 'Mumbai', state: 'Maharashtra', phone: '9876543215', email: 'national@gmail.com' },
    { bank_id: 7, bank_name: 'Unity Blood Bank', address: 'Nashik Road', city: 'Nashik', state: 'Maharashtra', phone: '9876543216', email: 'unity@gmail.com' },
    { bank_id: 8, bank_name: 'Global Blood Bank', address: 'Camp Area', city: 'Pune', state: 'Maharashtra', phone: '9876543217', email: 'global@gmail.com' },
    { bank_id: 9, bank_name: 'Safe Life Blood Bank', address: 'Kolhapur Road', city: 'Kolhapur', state: 'Maharashtra', phone: '9876543218', email: 'safelife@gmail.com' },
    { bank_id: 10, bank_name: 'Sunrise Blood Bank', address: 'Nagpur Road', city: 'Nagpur', state: 'Maharashtra', phone: '9876543219', email: 'sunrise@gmail.com' },
  ],
  blood_stock: [
    { stock_id: 1, bank_id: 1, blood_group: 'A+', component_type: 'Whole Blood', units_available: 20, collection_date: '2026-11-01', expiry_date: '2026-12-13' },
    { stock_id: 2, bank_id: 2, blood_group: 'B+', component_type: 'Plasma', units_available: 15, collection_date: '2026-11-02', expiry_date: '2027-11-02' },
    { stock_id: 3, bank_id: 3, blood_group: 'O+', component_type: 'Platelets', units_available: 10, collection_date: '2026-11-03', expiry_date: '2026-11-08' },
    { stock_id: 4, bank_id: 4, blood_group: 'AB+', component_type: 'Whole Blood', units_available: 25, collection_date: '2026-11-04', expiry_date: '2026-12-16' },
    { stock_id: 5, bank_id: 5, blood_group: 'A-', component_type: 'Plasma', units_available: 12, collection_date: '2026-11-05', expiry_date: '2027-11-05' },
    { stock_id: 6, bank_id: 6, blood_group: 'B-', component_type: 'Platelets', units_available: 18, collection_date: '2026-11-06', expiry_date: '2026-11-11' },
    { stock_id: 7, bank_id: 7, blood_group: 'O-', component_type: 'Whole Blood', units_available: 30, collection_date: '2026-11-07', expiry_date: '2026-12-19' },
    { stock_id: 8, bank_id: 8, blood_group: 'AB-', component_type: 'Plasma', units_available: 14, collection_date: '2026-11-08', expiry_date: '2027-11-08' },
    { stock_id: 9, bank_id: 9, blood_group: 'A+', component_type: 'Platelets', units_available: 22, collection_date: '2026-11-09', expiry_date: '2026-11-14' },
    { stock_id: 10, bank_id: 10, blood_group: 'O+', component_type: 'Whole Blood', units_available: 16, collection_date: '2026-11-10', expiry_date: '2026-12-22' },
  ],
  blood_donation: [
    { donation_id: 1, donor_id: 1, bank_id: 1, donation_date: '2026-01-10', blood_group: 'A+', quantity: 250, hemoglobin_level: 14, donation_status: 'done' },
    { donation_id: 2, donor_id: 2, bank_id: 2, donation_date: '2026-01-12', blood_group: 'B+', quantity: 300, hemoglobin_level: 13, donation_status: 'done' },
    { donation_id: 3, donor_id: 3, bank_id: 1, donation_date: '2026-01-15', blood_group: 'O+', quantity: 200, hemoglobin_level: 15, donation_status: 'pending' },
    { donation_id: 4, donor_id: 4, bank_id: 3, donation_date: '2026-01-18', blood_group: 'AB+', quantity: 250, hemoglobin_level: 14, donation_status: 'done' },
    { donation_id: 5, donor_id: 5, bank_id: 2, donation_date: '2026-01-20', blood_group: 'A-', quantity: 300, hemoglobin_level: 12, donation_status: 'done' },
    { donation_id: 6, donor_id: 6, bank_id: 3, donation_date: '2026-01-22', blood_group: 'O-', quantity: 250, hemoglobin_level: 13, donation_status: 'pending' },
    { donation_id: 7, donor_id: 7, bank_id: 1, donation_date: '2026-01-25', blood_group: 'B-', quantity: 200, hemoglobin_level: 14, donation_status: 'done' },
    { donation_id: 8, donor_id: 8, bank_id: 2, donation_date: '2026-01-28', blood_group: 'AB+', quantity: 300, hemoglobin_level: 15, donation_status: 'done' },
    { donation_id: 9, donor_id: 9, bank_id: 3, donation_date: '2026-02-01', blood_group: 'A+', quantity: 250, hemoglobin_level: 13, donation_status: 'pending' },
    { donation_id: 10, donor_id: 10, bank_id: 1, donation_date: '2026-02-05', blood_group: 'O+', quantity: 200, hemoglobin_level: 14, donation_status: 'done' },
  ],
  blood_request: [
    { request_id: 1, recipient_id: 1, hospital_id: 1, blood_group: 'A+', request_date: '2026-02-01', priority: 'High', request_status: 'Pending' },
    { request_id: 2, recipient_id: 2, hospital_id: 2, blood_group: 'B+', request_date: '2026-02-02', priority: 'Low', request_status: 'Done' },
    { request_id: 3, recipient_id: 3, hospital_id: 3, blood_group: 'O+', request_date: '2026-02-03', priority: 'High', request_status: 'Done' },
    { request_id: 4, recipient_id: 4, hospital_id: 1, blood_group: 'AB+', request_date: '2026-02-04', priority: 'Low', request_status: 'Pending' },
    { request_id: 5, recipient_id: 5, hospital_id: 2, blood_group: 'A-', request_date: '2026-02-05', priority: 'High', request_status: 'Done' },
    { request_id: 6, recipient_id: 6, hospital_id: 3, blood_group: 'O-', request_date: '2026-02-06', priority: 'Low', request_status: 'Pending' },
    { request_id: 7, recipient_id: 7, hospital_id: 1, blood_group: 'B-', request_date: '2026-02-07', priority: 'High', request_status: 'Done' },
    { request_id: 8, recipient_id: 8, hospital_id: 2, blood_group: 'AB-', request_date: '2026-02-08', priority: 'Low', request_status: 'Pending' },
    { request_id: 9, recipient_id: 9, hospital_id: 3, blood_group: 'A+', request_date: '2026-02-09', priority: 'High', request_status: 'Done' },
    { request_id: 10, recipient_id: 10, hospital_id: 1, blood_group: 'O+', request_date: '2026-02-10', priority: 'Low', request_status: 'Pending' },
  ],
  blood_transaction: [
    { transaction_id: 1, request_id: 1, stock_id: 1, transaction_date: '2026-03-31', units_issued: 2, transaction_type: 'Donation', status: 'Completed' },
    { transaction_id: 2, request_id: 2, stock_id: 2, transaction_date: '2026-08-11', units_issued: 1, transaction_type: 'Donation', status: 'Completed' },
    { transaction_id: 3, request_id: 3, stock_id: 3, transaction_date: '2025-03-01', units_issued: 3, transaction_type: 'Issue', status: 'Pending' },
    { transaction_id: 4, request_id: 4, stock_id: 4, transaction_date: '2024-02-21', units_issued: 4, transaction_type: 'Return', status: 'Completed' },
    { transaction_id: 5, request_id: 5, stock_id: 5, transaction_date: '2023-07-31', units_issued: 5, transaction_type: 'Transfer', status: 'Pending' },
    { transaction_id: 6, request_id: 6, stock_id: 6, transaction_date: '2025-06-15', units_issued: 1, transaction_type: 'Return', status: 'Completed' },
    { transaction_id: 7, request_id: 7, stock_id: 7, transaction_date: '2022-09-16', units_issued: 2, transaction_type: 'Transfer', status: 'Completed' },
    { transaction_id: 8, request_id: 8, stock_id: 8, transaction_date: '2025-04-30', units_issued: 3, transaction_type: 'Issue', status: 'Pending' },
    { transaction_id: 9, request_id: 9, stock_id: 9, transaction_date: '2025-04-23', units_issued: 3, transaction_type: 'Donation', status: 'Completed' },
    { transaction_id: 10, request_id: 10, stock_id: 10, transaction_date: '2025-01-15', units_issued: 4, transaction_type: 'Discard', status: 'Pending' },
    { transaction_id: 11, request_id: 1, stock_id: 5, transaction_date: '2026-02-14', units_issued: 5, transaction_type: 'Issue', status: 'Completed' },
  ],
  doctor: [
    { doctor_id: 1, doctor_name: 'Dr. Rajesh Mehta', specilization: 'Cardiology', hospital_id: 1, phone: '9876501001', email: 'rajesh.mehta@example.com', experience: 15, licence_number: 'MH-LIC-1001' },
    { doctor_id: 2, doctor_name: 'Dr. Sneha Kulkarni', specilization: 'Pediatrics', hospital_id: 2, phone: '9876501002', email: 'sneha.kulkarni@example.com', experience: 8, licence_number: 'MH-LIC-1002' },
    { doctor_id: 3, doctor_name: 'Dr. Amit Deshmukh', specilization: 'Orthopedics', hospital_id: 3, phone: '9876501003', email: 'amit.deshmukh@example.com', experience: 12, licence_number: 'MH-LIC-1003' },
    { doctor_id: 4, doctor_name: 'Dr. Priya Nair', specilization: 'Neurology', hospital_id: 4, phone: '9876501004', email: 'priya.nair@example.com', experience: 10, licence_number: 'MH-LIC-1004' },
    { doctor_id: 5, doctor_name: 'Dr. Suresh Patil', specilization: 'General', hospital_id: 5, phone: '9876501005', email: 'suresh.patil@example.com', experience: 5, licence_number: 'MH-LIC-1005' },
    { doctor_id: 6, doctor_name: 'Dr. Anjali Sharma', specilization: 'Gynecology', hospital_id: 6, phone: '9876501006', email: 'anjali.sharma@example.com', experience: 14, licence_number: 'MH-LIC-1006' },
    { doctor_id: 7, doctor_name: 'Dr. Vikram Joshi', specilization: 'Dermatology', hospital_id: 7, phone: '9876501007', email: 'vikram.joshi@example.com', experience: 7, licence_number: 'MH-LIC-1007' },
    { doctor_id: 8, doctor_name: 'Dr. Kavita Rao', specilization: 'Hematology', hospital_id: 8, phone: '9876501008', email: 'kavita.rao@example.com', experience: 9, licence_number: 'MH-LIC-1008' },
    { doctor_id: 9, doctor_name: 'Dr. Rohan Gupta', specilization: 'ENT', hospital_id: 9, phone: '9876501009', email: 'rohan.gupta@example.com', experience: 6, licence_number: 'MH-LIC-1009' },
    { doctor_id: 10, doctor_name: 'Dr. Meera Iyer', specilization: 'Oncology', hospital_id: 10, phone: '9876501010', email: 'meera.iyer@example.com', experience: 18, licence_number: 'MH-LIC-1010' },
  ],
  staff: [
    { staff_id: 1, staff_name: 'Ramesh Yadav', gender: 'Male', phone: '9123401001', email: 'ramesh.yadav@example.com', address: 'Vashi, Navi Mumbai', role: 'Helper', salary: 15000.0 },
    { staff_id: 2, staff_name: 'Sunita Pawar', gender: 'Female', phone: '9123401002', email: 'sunita.pawar@example.com', address: 'Nerul, Navi Mumbai', role: 'Nurse', salary: 28000.0 },
    { staff_id: 3, staff_name: 'Mahesh Jadhav', gender: 'Male', phone: '9123401003', email: 'mahesh.jadhav@example.com', address: 'Kharghar, Navi Mumbai', role: 'Ward Boy', salary: 16000.0 },
    { staff_id: 4, staff_name: 'Pooja Singh', gender: 'Female', phone: '9123401004', email: 'pooja.singh@example.com', address: 'Belapur, Navi Mumbai', role: 'Receptionist', salary: 22000.0 },
    { staff_id: 5, staff_name: 'Anil Shinde', gender: 'Male', phone: '9123401005', email: 'anil.shinde@example.com', address: 'Panvel, Navi Mumbai', role: 'Technician', salary: 25000.0 },
    { staff_id: 6, staff_name: 'Rekha More', gender: 'Female', phone: '9123401006', email: 'rekha.more@example.com', address: 'Airoli, Navi Mumbai', role: 'Nurse', salary: 27000.0 },
    { staff_id: 7, staff_name: 'Deepak Chavan', gender: 'Male', phone: '9123401007', email: 'deepak.chavan@example.com', address: 'Sanpada, Navi Mumbai', role: 'Security', salary: 18000.0 },
    { staff_id: 8, staff_name: 'Nisha Verma', gender: 'Female', phone: '9123401008', email: 'nisha.verma@example.com', address: 'Ghansoli, Navi Mumbai', role: 'Lab Assistant', salary: 24000.0 },
    { staff_id: 9, staff_name: 'Sanjay Kamble', gender: 'Male', phone: '9123401009', email: 'sanjay.kamble@example.com', address: 'Turbhe, Navi Mumbai', role: 'Driver', salary: 20000.0 },
    { staff_id: 10, staff_name: 'Lata Bhosale', gender: 'Female', phone: '9123401010', email: 'lata.bhosale@example.com', address: 'Koparkhairane, Navi Mumbai', role: 'Helper', salary: 15000.0 },
  ],
  blood_test: [
    { test_id: 1, donation_id: 1, donor_id: 1, blood_group: 'A+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-01' },
    { test_id: 2, donation_id: 2, donor_id: 2, blood_group: 'B+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-03' },
    { test_id: 3, donation_id: 3, donor_id: 3, blood_group: 'O+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-05' },
    { test_id: 4, donation_id: 4, donor_id: 4, blood_group: 'AB+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-07' },
    { test_id: 5, donation_id: 5, donor_id: 5, blood_group: 'A-', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-10' },
    { test_id: 6, donation_id: 6, donor_id: 6, blood_group: 'O-', HIV_result: 'Negative', Hepatitis_result: 'Positive', malaria_result: 'Negative', test_date: '2026-10-12' },
    { test_id: 7, donation_id: 7, donor_id: 7, blood_group: 'B-', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-15' },
    { test_id: 8, donation_id: 8, donor_id: 8, blood_group: 'AB+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Positive', test_date: '2026-10-18' },
    { test_id: 9, donation_id: 9, donor_id: 9, blood_group: 'A+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-20' },
    { test_id: 10, donation_id: 10, donor_id: 10, blood_group: 'O+', HIV_result: 'Negative', Hepatitis_result: 'Negative', malaria_result: 'Negative', test_date: '2026-10-25' },
  ],
  appointment: [
    { appointment_id: 1, donor_id: 1, bank_id: 1, appointment_date: '2026-12-01', appointment_time: '09:00:00', purpose: 'Blood Donation', appointment_status: 'Scheduled', remarks: 'First time donor' },
    { appointment_id: 2, donor_id: 2, bank_id: 2, appointment_date: '2026-12-02', appointment_time: '09:30:00', purpose: 'Blood Donation', appointment_status: 'Scheduled', remarks: null },
    { appointment_id: 3, donor_id: 3, bank_id: 3, appointment_date: '2026-12-03', appointment_time: '10:00:00', purpose: 'Health Checkup', appointment_status: 'Scheduled', remarks: 'Bring ID proof' },
    { appointment_id: 4, donor_id: 4, bank_id: 4, appointment_date: '2026-12-04', appointment_time: '10:30:00', purpose: 'Blood Donation', appointment_status: 'Completed', remarks: 'Donated 350 ml' },
    { appointment_id: 5, donor_id: 5, bank_id: 5, appointment_date: '2026-12-05', appointment_time: '11:00:00', purpose: 'Platelet Donation', appointment_status: 'Scheduled', remarks: null },
    { appointment_id: 6, donor_id: 6, bank_id: 6, appointment_date: '2026-12-06', appointment_time: '11:30:00', purpose: 'Blood Donation', appointment_status: 'Cancelled', remarks: 'Donor unwell' },
    { appointment_id: 7, donor_id: 7, bank_id: 7, appointment_date: '2026-12-07', appointment_time: '12:00:00', purpose: 'Plasma Donation', appointment_status: 'Scheduled', remarks: 'Fasting not required' },
    { appointment_id: 8, donor_id: 8, bank_id: 8, appointment_date: '2026-12-08', appointment_time: '14:00:00', purpose: 'Blood Donation', appointment_status: 'Scheduled', remarks: null },
    { appointment_id: 9, donor_id: 9, bank_id: 9, appointment_date: '2026-12-09', appointment_time: '15:00:00', purpose: 'Health Checkup', appointment_status: 'Completed', remarks: 'All vitals normal' },
    { appointment_id: 10, donor_id: 10, bank_id: 10, appointment_date: '2026-12-10', appointment_time: '16:00:00', purpose: 'Blood Donation', appointment_status: 'Scheduled', remarks: 'Regular donor' },
  ],
};

function loadDb() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch {
    // Fall back to fresh seed
  }
  const fresh = structuredClone(SEED_DATA);
  saveDb(fresh);
  return fresh;
}

function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function daysDiff(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function enrich(db, tableName, pk) {
  const rows = db[tableName] || [];
  const donorById = new Map(db.donor.map((d) => [d.donor_id, d]));
  const hospitalById = new Map(db.hospital.map((h) => [h.hospital_id, h]));
  const recipientById = new Map(db.recipient.map((r) => [r.recipient_id, r]));
  const bankById = new Map(db.blood_bank.map((b) => [b.bank_id, b]));
  const stockById = new Map(db.blood_stock.map((s) => [s.stock_id, s]));
  const reqById = new Map(db.blood_request.map((r) => [r.request_id, r]));
  const donById = new Map(db.blood_donation.map((d) => [d.donation_id, d]));

  return rows
    .map((row) => {
      if (tableName === 'recipient') {
        const h = hospitalById.get(row.hospital_id);
        return { ...row, hospital_address: h?.Address, hospital_city: h?.city };
      }
      if (tableName === 'blood_stock') {
        const b = bankById.get(row.bank_id);
        return {
          ...row,
          bank_name: b?.bank_name,
          bank_city: b?.city,
          days_to_expiry: daysDiff(row.expiry_date),
        };
      }
      if (tableName === 'blood_donation') {
        return {
          ...row,
          donor_name: donorById.get(row.donor_id)?.name,
          bank_name: bankById.get(row.bank_id)?.bank_name,
        };
      }
      if (tableName === 'blood_request') {
        const h = hospitalById.get(row.hospital_id);
        return {
          ...row,
          recipient_name: recipientById.get(row.recipient_id)?.name,
          hospital_address: h?.Address,
          hospital_city: h?.city,
        };
      }
      if (tableName === 'blood_transaction') {
        const req = reqById.get(row.request_id);
        const st = stockById.get(row.stock_id);
        const bank = st ? bankById.get(st.bank_id) : null;
        return {
          ...row,
          request_blood_group: req?.blood_group,
          component_type: st?.component_type,
          bank_name: bank?.bank_name,
        };
      }
      if (tableName === 'doctor') {
        const h = hospitalById.get(row.hospital_id);
        return { ...row, hospital_address: h?.Address, hospital_city: h?.city };
      }
      if (tableName === 'blood_test') {
        return {
          ...row,
          donor_name: donorById.get(row.donor_id)?.name,
          donation_date: donById.get(row.donation_id)?.donation_date,
        };
      }
      if (tableName === 'appointment') {
        return {
          ...row,
          donor_name: donorById.get(row.donor_id)?.name,
          bank_name: bankById.get(row.bank_id)?.bank_name,
        };
      }
      return { ...row };
    })
    .sort((a, b) => Number(b[pk]) - Number(a[pk]));
}

function validateRecord(tableName, row) {
  if (tableName === 'donor' && row.age !== undefined && Number(row.age) < 18) {
    return 'Validation constraint failed: donor age must be >= 18.';
  }
  if (tableName === 'blood_donation' && row.quantity !== undefined && Number(row.quantity) >= 350) {
    return 'Validation constraint failed: donation quantity must be < 350 ml.';
  }
  if ((tableName === 'doctor' || tableName === 'staff') && row.phone !== undefined && String(row.phone).length !== 10) {
    return 'Validation constraint failed: phone must be exactly 10 characters.';
  }
  if (tableName === 'staff' && row.salary !== undefined && Number(row.salary) <= 0) {
    return 'Validation constraint failed: salary must be > 0.';
  }
  return null;
}

export const localStore = {
  getRows(tableName, pk) {
    const db = loadDb();
    return enrich(db, tableName, pk);
  },

  createRow(tableName, pk, payload) {
    const db = loadDb();
    const err = validateRecord(tableName, payload);
    if (err) {
      const error = new Error(err);
      error.status = 400;
      throw error;
    }
    const rows = db[tableName];
    const nextId =
      payload[pk] !== undefined && payload[pk] !== null
        ? Number(payload[pk])
        : rows.reduce((max, r) => Math.max(max, Number(r[pk] || 0)), 0) + 1;
    rows.push({ ...payload, [pk]: nextId });
    saveDb(db);
    return {
      id: nextId,
      row: enrich(db, tableName, pk).find((r) => Number(r[pk]) === nextId) || null,
    };
  },

  updateRow(tableName, pk, id, payload) {
    const db = loadDb();
    const err = validateRecord(tableName, payload);
    if (err) {
      const error = new Error(err);
      error.status = 400;
      throw error;
    }
    const idx = db[tableName].findIndex((r) => String(r[pk]) === String(id));
    if (idx === -1) {
      const error = new Error('Record not found.');
      error.status = 404;
      throw error;
    }
    db[tableName][idx] = { ...db[tableName][idx], ...payload };
    saveDb(db);
    return {
      row: enrich(db, tableName, pk).find((r) => String(r[pk]) === String(id)) || null,
    };
  },

  deleteRow(tableName, pk, id) {
    const db = loadDb();
    const before = db[tableName].length;
    db[tableName] = db[tableName].filter((r) => String(r[pk]) !== String(id));
    if (db[tableName].length === before) {
      const error = new Error('Record not found.');
      error.status = 404;
      throw error;
    }
    saveDb(db);
    return { deleted: true, id };
  },

  getPublicOverview() {
    const db = loadDb();
    const bankById = new Map(db.blood_bank.map((b) => [b.bank_id, b]));
    const bloodInventory = BLOOD_GROUPS.map((group) => {
      const matchingStocks = db.blood_stock.filter(
        (s) => s.blood_group === group && Number(s.units_available || 0) > 0
      );
      const banks = matchingStocks.map((s) => {
        const b = bankById.get(s.bank_id);
        return {
          bank_id: s.bank_id,
          bank_name: b?.bank_name || `Center #${s.bank_id}`,
          city: b?.city || '',
          component_type: s.component_type || 'Whole Blood',
          units_available: Number(s.units_available || 0),
        };
      });
      return {
        blood_group: group,
        total_units: db.blood_stock
          .filter((s) => s.blood_group === group)
          .reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        bank_count: new Set(banks.map((b) => b.bank_id)).size,
        banks,
      };
    });

    return {
      fetchedAt: new Date().toISOString(),
      summary: {
        total_units: db.blood_stock.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        total_banks: db.blood_bank.length,
        total_hospitals: db.hospital.length,
        total_donors: db.donor.length,
        fulfilled_requests: db.blood_request.filter((r) => r.request_status === 'Done').length,
        pending_requests: db.blood_request.filter((r) => r.request_status === 'Pending').length,
      },
      bloodInventory,
      bloodBanks: [...db.blood_bank]
        .sort((a, b) => String(a.bank_name).localeCompare(String(b.bank_name)))
        .map(({ bank_id, bank_name, address, city, state, phone }) => {
          const bankStocks = db.blood_stock.filter(
            (s) => s.bank_id === bank_id && Number(s.units_available || 0) > 0
          );
          return {
            bank_id,
            bank_name,
            address,
            city,
            state,
            phone,
            available_groups: Array.from(new Set(bankStocks.map((s) => s.blood_group))),
            total_units: bankStocks.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
          };
        }),
    };
  },

  getDashboard() {
    const db = loadDb();
    const stocks = enrich(db, 'blood_stock', 'stock_id');
    const requests = enrich(db, 'blood_request', 'request_id');
    const transactions = enrich(db, 'blood_transaction', 'transaction_id');
    const appointments = enrich(db, 'appointment', 'appointment_id');
    const tests = enrich(db, 'blood_test', 'test_id');

    const bloodInventory = BLOOD_GROUPS.map((group) => {
      const matching = stocks.filter((s) => s.blood_group === group);
      return {
        blood_group: group,
        total_units: matching.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        batch_count: matching.length,
      };
    });

    const compMap = new Map();
    for (const s of stocks) {
      const key = s.component_type || 'Unspecified';
      compMap.set(key, (compMap.get(key) || 0) + Number(s.units_available || 0));
    }

    const flaggedTests = tests.filter(
      (t) =>
        t.HIV_result !== 'Negative' ||
        t.Hepatitis_result !== 'Negative' ||
        t.malaria_result !== 'Negative'
    );

    return {
      fetchedAt: new Date().toISOString(),
      counts: {
        donors: db.donor.length,
        hospitals: db.hospital.length,
        recipients: db.recipient.length,
        blood_banks: db.blood_bank.length,
        total_units: stocks.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        stock_batches: stocks.length,
        donations: db.blood_donation.length,
        pending_donations: db.blood_donation.filter((d) => String(d.donation_status).includes('pending')).length,
        requests: requests.length,
        pending_requests: requests.filter((r) => r.request_status === 'Pending').length,
        high_priority_pending: requests.filter((r) => r.request_status === 'Pending' && r.priority === 'High').length,
        transactions: transactions.length,
        doctors: db.doctor.length,
        staff: db.staff.length,
        blood_tests: tests.length,
        flagged_tests: flaggedTests.length,
        appointments: appointments.length,
        scheduled_appointments: appointments.filter((a) => a.appointment_status === 'Scheduled').length,
      },
      bloodInventory,
      componentBreakdown: Array.from(compMap.entries())
        .map(([component_type, total_units]) => ({ component_type, total_units }))
        .sort((a, b) => b.total_units - a.total_units),
      expiringStock: [...stocks]
        .sort((a, b) => String(a.expiry_date).localeCompare(String(b.expiry_date)))
        .slice(0, 8),
      urgentRequests: [...requests]
        .sort((a, b) => {
          if (a.request_status !== b.request_status) return a.request_status === 'Pending' ? -1 : 1;
          if (a.priority !== b.priority) return a.priority === 'High' ? -1 : 1;
          return String(b.request_date).localeCompare(String(a.request_date));
        })
        .slice(0, 8),
      recentTransactions: transactions.slice(0, 8),
      upcomingAppointments: appointments.slice(0, 6),
      flaggedTests,
    };
  },
};
