// ค่าเริ่มต้นของ XAMPP: user = root, password ว่าง, port 3306
module.exports = {
  db: {
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: '',
    database: 'leave_system'
  },
  jwtSecret: 'change-this-secret-before-production',
  // แอดมินเริ่มต้น (สร้างอัตโนมัติถ้ายังไม่มีแอดมินในระบบ)
  defaultAdmin: { username: 'admin', password: 'admin1234', name: 'ผู้ดูแลระบบ' }
}
