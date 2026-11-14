-- ไม่จำเป็นต้อง import เอง: เซิร์ฟเวอร์จะสร้างฐานข้อมูล/ตาราง/แอดมินให้อัตโนมัติตอน npm run serve
-- ไฟล์นี้ไว้สำหรับอ้างอิงหรือ import ผ่าน phpMyAdmin
CREATE DATABASE IF NOT EXISTS leave_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE leave_system;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  employee_name VARCHAR(120) NOT NULL,
  employee_code VARCHAR(30) NOT NULL,
  department VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  leave_type VARCHAR(30) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days INT NOT NULL,
  reason TEXT NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  admin_note TEXT NULL,
  reviewed_by VARCHAR(100) NULL,
  reviewed_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
