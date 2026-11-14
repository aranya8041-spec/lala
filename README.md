# ระบบใบลาออนไลน์ (Vue 3 + Bootstrap 5 + MySQL XAMPP)

## วิธีรัน
1. เปิด **XAMPP Control Panel** แล้วกด Start ที่ **MySQL**
2. เปิด terminal ในโฟลเดอร์โปรเจกต์
   ```
   npm install
   npm run serve
   ```
3. เปิด http://localhost:8080

ตอนรันครั้งแรก ระบบจะสร้างฐานข้อมูล `leave_system`, ตาราง และแอดมินเริ่มต้นให้อัตโนมัติ
(ดู `database.sql` ถ้าต้องการ import เอง)

## หน้าเว็บ
- `/` ยื่นใบลา (ผู้ใช้ทั่วไป ไม่ต้อง login)
- `/track` ตรวจสอบสถานะด้วยเลขที่ใบลา
- `/admin/login` เข้าสู่ระบบแอดมิน → `/admin` จัดการ/อนุมัติใบลา

## แอดมินเริ่มต้น
- username: `admin`
- password: `admin1234`

## ตั้งค่า
แก้ที่ `server/config.js` (host/user/password ของ MySQL, JWT secret, แอดมินเริ่มต้น)
เปลี่ยนรหัสผ่านแอดมินก่อนใช้งานจริง

> API (Express) ถูกฝังใน dev server ของ vue.config.js จึงใช้กับ `npm run serve` เท่านั้น
