const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const config = require('./config')
const { getPool } = require('./db')

const router = express.Router()
router.use(express.json())

const LEAVE_TYPES = ['sick', 'personal', 'vacation', 'maternity', 'other']
const STATUSES = ['pending', 'approved', 'rejected']

const wrap = fn => (req, res) =>
  Promise.resolve(fn(req, res)).catch(err => {
    console.error('[api]', err.message)
    res.status(500).json({ message: 'เชื่อมต่อฐานข้อมูลไม่ได้ กรุณาตรวจสอบว่าเปิด MySQL ใน XAMPP แล้ว' })
  })

const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s))
const str = v => (typeof v === 'string' ? v.trim() : '')

function genCode() {
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  return `LV${ymd}${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  try {
    req.admin = jwt.verify(token, config.jwtSecret)
    next()
  } catch (e) {
    res.status(401).json({ message: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' })
  }
}

/* ---------- Public ---------- */
router.post('/leaves', wrap(async (req, res) => {
  const b = req.body || {}
  const data = {
    employee_name: str(b.employee_name), employee_code: str(b.employee_code),
    department: str(b.department), phone: str(b.phone),
    leave_type: str(b.leave_type), start_date: str(b.start_date),
    end_date: str(b.end_date), reason: str(b.reason)
  }
  if (Object.values(data).some(v => !v)) return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' })
  if (!LEAVE_TYPES.includes(data.leave_type)) return res.status(400).json({ message: 'ประเภทการลาไม่ถูกต้อง' })
  if (!isDate(data.start_date) || !isDate(data.end_date)) return res.status(400).json({ message: 'รูปแบบวันที่ไม่ถูกต้อง' })
  const days = Math.round((new Date(data.end_date) - new Date(data.start_date)) / 86400000) + 1
  if (days < 1) return res.status(400).json({ message: 'วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่มลา' })

  const pool = await getPool()
  for (let i = 0; i < 5; i++) {
    const code = genCode()
    try {
      await pool.query(
        `INSERT INTO leave_requests (code, employee_name, employee_code, department, phone, leave_type, start_date, end_date, days, reason)
         VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [code, data.employee_name, data.employee_code, data.department, data.phone, data.leave_type,
          data.start_date, data.end_date, days, data.reason])
      return res.json({ code, days })
    } catch (e) {
      if (e.code !== 'ER_DUP_ENTRY') throw e
    }
  }
  res.status(500).json({ message: 'ไม่สามารถสร้างเลขที่ใบลาได้ กรุณาลองใหม่' })
}))

router.get('/leaves/track/:code', wrap(async (req, res) => {
  const pool = await getPool()
  const [rows] = await pool.query(
    `SELECT code, employee_name, department, leave_type, start_date, end_date, days, reason,
            status, admin_note, reviewed_at, created_at FROM leave_requests WHERE code = ?`,
    [str(req.params.code).toUpperCase()])
  if (!rows.length) return res.status(404).json({ message: 'ไม่พบเลขที่ใบลานี้' })
  res.json(rows[0])
}))

/* ---------- Admin ---------- */
router.post('/admin/login', wrap(async (req, res) => {
  const username = str(req.body && req.body.username)
  const password = (req.body && req.body.password) || ''
  const pool = await getPool()
  const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [username])
  if (!rows.length || !bcrypt.compareSync(password, rows[0].password_hash)) {
    return res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' })
  }
  const a = rows[0]
  const token = jwt.sign({ id: a.id, name: a.name }, config.jwtSecret, { expiresIn: '8h' })
  res.json({ token, name: a.name })
}))

router.get('/admin/stats', auth, wrap(async (req, res) => {
  const pool = await getPool()
  const [rows] = await pool.query('SELECT status, COUNT(*) AS n FROM leave_requests GROUP BY status')
  const stats = { total: 0, pending: 0, approved: 0, rejected: 0 }
  rows.forEach(r => { stats[r.status] = r.n; stats.total += r.n })
  res.json(stats)
}))

router.get('/admin/leaves', auth, wrap(async (req, res) => {
  const pool = await getPool()
  const where = []
  const params = []
  if (STATUSES.includes(req.query.status)) { where.push('status = ?'); params.push(req.query.status) }
  const q = str(req.query.q)
  if (q) {
    where.push('(employee_name LIKE ? OR code LIKE ? OR department LIKE ? OR employee_code LIKE ?)')
    params.push(...Array(4).fill(`%${q}%`))
  }
  const [rows] = await pool.query(
    `SELECT * FROM leave_requests ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC, id DESC`,
    params)
  res.json(rows)
}))

router.patch('/admin/leaves/:id', auth, wrap(async (req, res) => {
  const status = str(req.body && req.body.status)
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'สถานะไม่ถูกต้อง' })
  const pool = await getPool()
  const [r] = await pool.query(
    'UPDATE leave_requests SET status=?, admin_note=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?',
    [status, str(req.body.admin_note) || null, req.admin.name, req.params.id])
  if (!r.affectedRows) return res.status(404).json({ message: 'ไม่พบใบลา' })
  res.json({ ok: true })
}))

router.delete('/admin/leaves/:id', auth, wrap(async (req, res) => {
  const pool = await getPool()
  await pool.query('DELETE FROM leave_requests WHERE id = ?', [req.params.id])
  res.json({ ok: true })
}))

router.use((req, res) => res.status(404).json({ message: 'ไม่พบ API นี้' }))

module.exports = router
