-- ========================================================
-- PARKORA DATABASE SCHEMA
-- Full-Stack Parking Rental Marketplace
-- Dialect: MySQL 8.0+
-- ========================================================

CREATE DATABASE IF NOT EXISTS parkora_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parkora_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(25) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('car_owner', 'space_owner', 'admin') NOT NULL DEFAULT 'car_owner',
  avatar_url VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Parking Spaces Table
CREATE TABLE IF NOT EXISTS parking_spaces (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  address VARCHAR(255) NOT NULL,
  locality VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL,
  postal_code VARCHAR(20) DEFAULT '560001',
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  space_type ENUM('covered', 'basement', 'open', 'stilt') NOT NULL DEFAULT 'covered',
  car_size_suitability ENUM('hatchback', 'sedan', 'suv', 'all') NOT NULL DEFAULT 'all',
  facilities JSON,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  verified BOOLEAN NOT NULL DEFAULT 1,
  permission_declared BOOLEAN NOT NULL DEFAULT 1,
  image_urls JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_city_locality (city, locality),
  INDEX idx_owner (owner_id),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Parking Rates Table
CREATE TABLE IF NOT EXISTS parking_rates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parking_space_id INT NOT NULL UNIQUE,
  hourly_rate DECIMAL(8, 2) NOT NULL DEFAULT 50.00,
  daily_rate DECIMAL(8, 2) NOT NULL DEFAULT 350.00,
  weekly_rate DECIMAL(8, 2) NOT NULL DEFAULT 2100.00,
  monthly_rate DECIMAL(8, 2) NOT NULL DEFAULT 7500.00,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parking_space_id) REFERENCES parking_spaces(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Parking Availability Table
CREATE TABLE IF NOT EXISTS parking_availability (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parking_space_id INT NOT NULL,
  day_of_week TINYINT NULL COMMENT '0=Sunday to 6=Saturday, NULL for permanent',
  start_time TIME NOT NULL DEFAULT '00:00:00',
  end_time TIME NOT NULL DEFAULT '23:59:59',
  is_blocked BOOLEAN NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parking_space_id) REFERENCES parking_spaces(id) ON DELETE CASCADE,
  INDEX idx_space_avail (parking_space_id, is_blocked)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_ref VARCHAR(30) NOT NULL UNIQUE,
  parking_space_id INT NOT NULL,
  car_owner_id INT NOT NULL,
  car_reg_number VARCHAR(30) NOT NULL,
  car_model VARCHAR(100) NOT NULL,
  driving_license_ref VARCHAR(50) NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  duration_type ENUM('hourly', 'daily', 'weekly', 'monthly') NOT NULL DEFAULT 'hourly',
  duration_value INT NOT NULL DEFAULT 1,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'confirmed', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  additional_instructions TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parking_space_id) REFERENCES parking_spaces(id) ON DELETE RESTRICT,
  FOREIGN KEY (car_owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_space_time (parking_space_id, start_time, end_time),
  INDEX idx_car_owner (car_owner_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaction_ref VARCHAR(40) NOT NULL UNIQUE,
  booking_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('demo_upi', 'demo_card', 'demo_netbanking') NOT NULL,
  payment_status ENUM('success', 'failed', 'pending', 'refunded') NOT NULL DEFAULT 'success',
  payment_details JSON,
  receipt_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_booking_trans (booking_id),
  INDEX idx_user_trans (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(255),
  is_read BOOLEAN NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_read (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Enquiries Table
CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category ENUM('car_owner', 'apartment_owner', 'general') NOT NULL DEFAULT 'general',
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(25),
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'in_progress', 'resolved') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_cat_status (category, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
