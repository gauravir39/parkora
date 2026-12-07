import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import Database from 'better-sqlite3';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_CLIENT = process.env.DB_CLIENT || (process.env.DB_HOST ? 'mysql' : 'sqlite');
let pool = null;
let sqliteDb = null;
let activeEngine = 'sqlite';

/**
 * Initialize SQLite Database Schema and Seed Data
 */
function initSqliteDatabase() {
  const dbPath = path.resolve(__dirname, 'parkora.db');
  sqliteDb = new Database(dbPath);
  sqliteDb.pragma('journal_mode = WAL');
  sqliteDb.pragma('foreign_keys = ON');

  // Create tables if not exist
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'car_owner',
      avatar_url TEXT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS parking_spaces (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      address TEXT NOT NULL,
      locality TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT DEFAULT '560001',
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      space_type TEXT NOT NULL DEFAULT 'covered',
      car_size_suitability TEXT NOT NULL DEFAULT 'all',
      facilities TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      verified INTEGER NOT NULL DEFAULT 1,
      permission_declared INTEGER NOT NULL DEFAULT 1,
      image_urls TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS parking_rates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parking_space_id INTEGER NOT NULL UNIQUE,
      hourly_rate REAL NOT NULL DEFAULT 50.00,
      daily_rate REAL NOT NULL DEFAULT 350.00,
      weekly_rate REAL NOT NULL DEFAULT 2100.00,
      monthly_rate REAL NOT NULL DEFAULT 7500.00,
      currency TEXT NOT NULL DEFAULT 'INR',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parking_space_id) REFERENCES parking_spaces(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS parking_availability (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parking_space_id INTEGER NOT NULL,
      day_of_week INTEGER NULL,
      start_time TEXT NOT NULL DEFAULT '00:00:00',
      end_time TEXT NOT NULL DEFAULT '23:59:59',
      is_blocked INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parking_space_id) REFERENCES parking_spaces(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT NOT NULL UNIQUE,
      parking_space_id INTEGER NOT NULL,
      car_owner_id INTEGER NOT NULL,
      car_reg_number TEXT NOT NULL,
      car_model TEXT NOT NULL,
      driving_license_ref TEXT NOT NULL,
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      duration_type TEXT NOT NULL DEFAULT 'hourly',
      duration_value INTEGER NOT NULL DEFAULT 1,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      additional_instructions TEXT,
      rejection_reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parking_space_id) REFERENCES parking_spaces(id),
      FOREIGN KEY (car_owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_ref TEXT NOT NULL UNIQUE,
      booking_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'success',
      payment_details TEXT,
      receipt_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL DEFAULT 'general',
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default data if users table is empty
  const countRow = sqliteDb.prepare('SELECT COUNT(*) as count FROM users').get();
  if (countRow.count === 0) {
    console.log('[Database] Seeding default records into SQLite database...');
    // Seed password: 'password123'
    const passwordHash = '$2a$10$F7nJSSvgVtX0OaJ1NrWZ7eek.662gYVLajmPV7xzUeOkpPzDjwAKu';

    const insertUser = sqliteDb.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(1, 'Priya Sundaram', 'spaceowner@parkora.com', '+91 98765 12345', passwordHash, 'space_owner');
    insertUser.run(2, 'Arjun Verma', 'carowner@parkora.com', '+91 98765 43210', passwordHash, 'car_owner');
    insertUser.run(3, 'Vikramaditya Singhania', 'vikram@parkora.com', '+91 98200 11223', passwordHash, 'space_owner');
    insertUser.run(4, 'Ananya Deshmukh', 'ananya@parkora.com', '+91 99300 44556', passwordHash, 'car_owner');

    const insertSpace = sqliteDb.prepare(`
      INSERT INTO parking_spaces (id, owner_id, title, description, address, locality, city, postal_code, latitude, longitude, space_type, car_size_suitability, facilities, is_active, verified, permission_declared, image_urls)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertSpace.run(
      1, 1, 'Prestige Ozone Underground Bay B-12',
      'Secured basement parking with 24/7 security guard, CCTV coverage, automated boom barrier entry, and high ceilings suitable for premium sedans and SUVs.',
      'Prestige Ozone, Varthur Road, Whitefield', 'Whitefield', 'Bengaluru', '560066',
      12.9698000, 77.7499000, 'basement', 'all',
      JSON.stringify(["24/7 Security", "CCTV Surveillance", "Automated Boom Barrier", "Covered", "EV Fast Charging"]),
      1, 1, 1,
      JSON.stringify(["/images/parking/prestige_ozone_bay.jpg", "/images/parking/bandra_west_basement.jpg"])
    );

    insertSpace.run(
      2, 1, 'Indiranagar 100ft Road Covered Slot P-4',
      'Reserved covered stilt parking located just 150m off 100ft road. Private gated residential compound with keycard access.',
      'Defence Colony, 100 Feet Road, Indiranagar', 'Indiranagar', 'Bengaluru', '560038',
      12.9784000, 77.6408000, 'covered', 'all',
      JSON.stringify(["Covered", "24/7 Security", "CCTV Surveillance", "Wheelchair Accessible"]),
      1, 1, 1,
      JSON.stringify(["/images/parking/indiranagar_covered.jpg", "/images/parking/bkc_signature_covered.jpg"])
    );

    insertSpace.run(
      3, 3, 'Bandra West Horizon Heights Bay 03',
      'Prime residential parking in sea-facing apartment tower with biometric access, high-speed EV wallbox charger and wide vehicle clearance.',
      'Perry Cross Road, Bandra West', 'Bandra West', 'Mumbai', '400050',
      19.0596000, 72.8295000, 'basement', 'sedan',
      JSON.stringify(["EV Fast Charging", "Biometric Access", "24/7 Security", "CCTV Surveillance", "Valet Assist"]),
      1, 1, 1,
      JSON.stringify(["/images/parking/bandra_west_basement.jpg", "/images/parking/bkc_signature_covered.jpg"])
    );

    insertSpace.run(
      4, 3, 'Koramangala 4th Block Stilt Slot S-09',
      'Quiet cul-de-sac residential stilt parking with wide ramp, motion-sensor LED lighting, and direct street egress.',
      '17th Main, 4th Block, Koramangala', 'Koramangala', 'Bengaluru', '560034',
      12.9345000, 77.6265000, 'stilt', 'all',
      JSON.stringify(["Covered", "CCTV Surveillance", "24/7 Security"]),
      1, 1, 1,
      JSON.stringify(["/images/parking/koramangala_stilt.jpg", "/images/parking/indiranagar_covered.jpg"])
    );

    insertSpace.run(
      5, 1, 'HSR Layout Sector 2 Open Paved Lot',
      'Dedicated secure paved driveway spot with automated sensor gate and perimeter CCTV. Perfect for compact cars and executive sedans.',
      '27th Main, Sector 2, HSR Layout', 'HSR Layout', 'Bengaluru', '560102',
      12.9116000, 77.6389000, 'open', 'all',
      JSON.stringify(["CCTV Surveillance", "Sensor Gate", "Well Lit"]),
      1, 1, 1,
      JSON.stringify(["/images/parking/hsr_layout_driveway.jpg", "/images/parking/hsr_layout_open.jpg"])
    );

    insertSpace.run(
      6, 3, 'BKC Signature Enclave Executive Spot E-1',
      'Premium covered parking next to BKC commercial hub. 24/7 manned security, wide bays, clean epoxy flooring, and EV charging station.',
      'Near Diamond Bourse, Bandra Kurla Complex', 'BKC', 'Mumbai', '400051',
      19.0667000, 72.8683000, 'covered', 'all',
      JSON.stringify(["24/7 Security", "EV Fast Charging", "CCTV Surveillance", "Automated Boom Barrier"]),
      1, 1, 1,
      JSON.stringify(["/images/parking/bkc_signature_covered.jpg", "/images/parking/indiranagar_covered.jpg"])
    );

    const insertRate = sqliteDb.prepare(`
      INSERT INTO parking_rates (parking_space_id, hourly_rate, daily_rate, weekly_rate, monthly_rate, currency)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertRate.run(1, 60.0, 420.0, 2400.0, 8500.0, 'INR');
    insertRate.run(2, 75.0, 500.0, 2800.0, 9500.0, 'INR');
    insertRate.run(3, 120.0, 800.0, 4500.0, 16000.0, 'INR');
    insertRate.run(4, 55.0, 380.0, 2200.0, 7800.0, 'INR');
    insertRate.run(5, 40.0, 280.0, 1600.0, 5500.0, 'INR');
    insertRate.run(6, 110.0, 750.0, 4200.0, 14500.0, 'INR');

    const insertBooking = sqliteDb.prepare(`
      INSERT INTO bookings (id, booking_ref, parking_space_id, car_owner_id, car_reg_number, car_model, driving_license_ref, start_time, end_time, duration_type, duration_value, total_amount, status, additional_instructions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBooking.run(1, 'PRK-2026-8841', 1, 2, 'KA-01-MJ-4491', 'BMW 3 Series Gran Limousine (Silver)', 'DL-0420110055231', '2026-11-29 10:00:00', '2026-11-29 18:00:00', 'hourly', 8, 480.00, 'approved', 'Please inform the security guard at the gate for bay B-12 access.');
    insertBooking.run(2, 'PRK-2026-7210', 2, 2, 'KA-01-MJ-4491', 'BMW 3 Series Gran Limousine (Silver)', 'DL-0420110055231', '2026-11-25 09:00:00', '2026-11-25 17:00:00', 'hourly', 8, 600.00, 'completed', 'Parked smoothly. Clean garage.');
    insertBooking.run(3, 'PRK-2026-3392', 1, 4, 'MH-02-CB-1902', 'Mercedes C-Class (Grey)', 'DL-1420160098412', '2026-12-01 08:00:00', '2026-12-03 20:00:00', 'daily', 3, 1260.00, 'pending', 'Need overnight charging for 2 days.');

    const insertTxn = sqliteDb.prepare(`
      INSERT INTO transactions (id, transaction_ref, booking_id, user_id, amount, payment_method, payment_status, payment_details)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTxn.run(1, 'TXN-PRK-892173491', 2, 2, 600.00, 'demo_upi', 'success', JSON.stringify({ vpa: 'arjun@okaxis', provider: 'Demo UPI Gateway', ref: 'UPI-77182901' }));

    const insertNotification = sqliteDb.prepare(`
      INSERT INTO notifications (id, user_id, type, title, message, link, is_read)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertNotification.run(1, 1, 'booking_request', 'New Booking Request', 'Ananya Deshmukh requested 3 days parking at Prestige Ozone Underground Bay B-12.', '/dashboard/owner', 0);
    insertNotification.run(2, 2, 'booking_approved', 'Booking Approved!', 'Priya Sundaram approved your booking for Prestige Ozone Bay B-12. Proceed to Demo Payment.', '/checkout/1', 0);

    const insertEnquiry = sqliteDb.prepare(`
      INSERT INTO enquiries (id, category, name, email, phone, subject, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertEnquiry.run(1, 'apartment_owner', 'Rajesh Kulkarni', 'rajesh@example.com', '+91 98450 11223', 'Listing 3 basement slots in apartment society', 'Hello, our RWA has approved renting out 3 visitor slots for verified neighbours. How does verification work?', 'new');
    insertEnquiry.run(2, 'car_owner', 'Sneha Rao', 'sneha@example.com', '+91 98451 99887', 'Monthly EV charging pass question', 'Do all basement slots listed with EV charging include electricity in the hourly rate?', 'new');

    console.log('[Database] Seed data successfully populated.');
  }
}

/**
 * Initialize Database Connection
 */
export async function initDatabase() {
  if (DB_CLIENT === 'mysql') {
    try {
      pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'parkora_db',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        decimalNumbers: true
      });

      // Test connection
      const connection = await pool.getConnection();
      console.log('[Database] Connected successfully to MySQL database:', process.env.DB_NAME || 'parkora_db');
      connection.release();
      activeEngine = 'mysql';
      return;
    } catch (err) {
      console.warn('[Database] MySQL connection failed. Falling back to embedded SQLite database.', err.message);
    }
  }

  // Fallback to SQLite
  activeEngine = 'sqlite';
  initSqliteDatabase();
  console.log('[Database] Active database engine: SQLite (Embedded Parkora DB at backend/database/parkora.db)');
}

/**
 * Normalise field parser for JSON fields
 */
function normalizeRow(row) {
  if (!row) return row;
  const clone = { ...row };
  ['facilities', 'image_urls', 'payment_details'].forEach((key) => {
    if (clone[key] && typeof clone[key] === 'string') {
      try {
        clone[key] = JSON.parse(clone[key]);
      } catch (e) {
        // keep as is if not valid JSON
      }
    }
  });
  return clone;
}

/**
 * Unified SQL Query Runner
 * Returns: Array of row objects
 */
export async function query(sql, params = []) {
  if (activeEngine === 'mysql' && pool) {
    const [rows] = await pool.query(sql, params);
    if (Array.isArray(rows)) {
      return rows.map(normalizeRow);
    }
    return rows;
  }

  // SQLite execution
  // Convert standard '?' positional placeholders for SQLite if needed (SQLite supports '?' natively)
  const isSelect = /^\s*(SELECT|PRAGMA)/i.test(sql);
  if (isSelect) {
    const stmt = sqliteDb.prepare(sql);
    const rows = stmt.all(...params);
    return rows.map(normalizeRow);
  } else {
    const stmt = sqliteDb.prepare(sql);
    const info = stmt.run(...params);
    return info;
  }
}

/**
 * Unified SQL Single-Row Query Runner
 */
export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  if (Array.isArray(rows)) {
    return rows.length > 0 ? rows[0] : null;
  }
  return rows || null;
}

/**
 * Unified SQL Execution (INSERT, UPDATE, DELETE)
 * Returns: { insertId, affectedRows }
 */
export async function execute(sql, params = []) {
  if (activeEngine === 'mysql' && pool) {
    const [result] = await pool.execute(sql, params);
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows
    };
  }

  // SQLite execution
  const stmt = sqliteDb.prepare(sql);
  const info = stmt.run(...params);
  return {
    insertId: Number(info.lastInsertRowid),
    affectedRows: info.changes
  };
}

export { activeEngine };
