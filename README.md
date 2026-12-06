# Expense Tracker

ระบบบันทึกรายรับ-รายจ่าย สร้างด้วย Next.js, React และ TypeScript

## ความต้องการ
- Node.js 20.9.0 ขึ้นไป (แนะนำ Node.js LTS)
- npm (ติดตั้งมาพร้อม Node.js)

ตรวจสอบเวอร์ชัน: `node -v` และ `npm -v`

## ติดตั้งและเปิดใช้งานบน Windows

เปิด PowerShell หรือ Terminal ในโฟลเดอร์โปรเจกต์ แล้วใช้:

```powershell
npm.cmd install
npm.cmd run dev
```

จากนั้นเปิด http://localhost:3000

หาก PowerShell แจ้งว่า `npm.ps1` ถูกบล็อก ไม่จำเป็นต้องปิด Execution Policy ทั้งระบบ ให้ใช้ `npm.cmd` แทน

หากใช้ Command Prompt (CMD) ใช้ `npm install` และ `npm run dev` ได้ตามปกติ

## ตรวจสอบ TypeScript
```powershell
npm.cmd run typecheck
```

## Production Build
```powershell
npm.cmd run build
npm.cmd start
```

ข้อมูลรายการถูกเก็บใน LocalStorage ของเบราว์เซอร์เครื่องนั้น ไม่ได้ซิงก์ข้ามอุปกรณ์หรือเก็บบนเซิร์ฟเวอร์

## เชื่อม Supabase
1. สร้างโปรเจกต์ที่ supabase.com แล้วรัน `supabase/schema.sql` ใน SQL Editor
2. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ Project URL และ anon key (Project Settings → API)
3. `npm install` แล้ว `npm run dev`

> ตอนนี้ไม่มีระบบล็อกอิน ทุกคนที่เปิดเว็บเห็นและแก้ข้อมูลชุดเดียวกัน

## Deploy บน AWS Amplify
1. Push โค้ดขึ้น GitHub → AWS Amplify → New app → เลือก repo (ใช้ `amplify.yml` ที่ให้มา)
2. App settings → Environment variables: เพิ่ม `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy (Node ต้อง >= 20.9)
