const mysql = require('mysql2/promise')
const bcrypt = require('bcryptjs')
const config = require('./config')

let poolPromise = null

async function init() {
  const { database, ...conn } = config.db
  const c = await mysql.createConnection(conn)
  await c.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await c.end()

  const pool = mysql.createPool({ ...config.db, waitForConnections: true, connectionLimit: 10, dateStrings: true })

  await pool.query(`CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`)
  await pool.query(`CREATE TABLE IF NOT EXISTS leave_requests (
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
  )`)

  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM admins')
  if (rows[0].n === 0) {
    const a = config.defaultAdmin
    await pool.query('INSERT INTO admins (username, password_hash, name) VALUES (?,?,?)',
      [a.username, bcrypt.hashSync(a.password, 10), a.name])
    console.log(`[db] สร้างแอดมินเริ่มต้น: ${a.username} / ${a.password}`)
  }
  return pool
}

function getPool() {
  if (!poolPromise) poolPromise = init().catch(e => { poolPromise = null; throw e })
  return poolPromise
}

// เริ่มเชื่อมต่อทันทีเพื่อให้เห็นสถานะใน terminal
getPool()
  .then(() => console.log('[db] เชื่อมต่อ MySQL สำเร็จ'))
  .catch(e => console.error('[db] เชื่อมต่อ MySQL ไม่ได้ — เปิด MySQL ใน XAMPP แล้วหรือยัง?\n    ', e.message))

module.exports = { getPool }
