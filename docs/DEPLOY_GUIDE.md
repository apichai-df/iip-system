# 🚀 คู่มือ Deploy IIP System — ฟรี 100%
## Vercel (Frontend) + Render (Backend) + Supabase (Database)

---

## ขั้นตอนที่ 1: ตั้งค่า Supabase (Database)

1. ไปที่ **https://supabase.com** → Sign Up ฟรี
2. กด **"New Project"** → ตั้งชื่อ `iip-system` → เลือก Region ใกล้ไทย (`ap-southeast-1`)
3. ไปที่ **SQL Editor** → วาง SQL จากไฟล์ `docs/supabase_schema.sql` → กด Run
4. ไปที่ **Settings → API** → คัดลอก:
   - `Project URL` → ใส่ใน `SUPABASE_URL`
   - `anon public key` → ใส่ใน `SUPABASE_ANON_KEY`

---

## ขั้นตอนที่ 2: Deploy Backend บน Render

1. Push โค้ดขึ้น **GitHub** (สร้าง repo ใหม่ก่อน)
   ```bash
   cd iip-system
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/iip-system.git
   git push -u origin main
   ```

2. ไปที่ **https://render.com** → Sign Up → **New → Web Service**
3. Connect GitHub repo → เลือก repo ที่สร้าง
4. ตั้งค่า:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Instance Type:** Free
5. เพิ่ม **Environment Variables:**
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_ANON_KEY=eyJhbGc...
   PORT=3001
   FRONTEND_URL=https://your-app.vercel.app
   ```
6. กด **Deploy** → รอ 2-3 นาที
7. คัดลอก URL เช่น `https://iip-backend.onrender.com`

---

## ขั้นตอนที่ 3: Deploy Frontend บน Vercel

1. ไปที่ **https://vercel.com** → Sign Up → **New Project**
2. Import GitHub repo เดิม
3. ตั้งค่า:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. เพิ่ม **Environment Variables:**
   ```
   VITE_API_URL=https://iip-backend.onrender.com
   ```
5. กด **Deploy** → รอ 1-2 นาที
6. ได้ URL เช่น `https://iip-system.vercel.app`

---

## ขั้นตอนที่ 4: อัปเดต CORS บน Backend

แก้ไข `backend/.env` บน Render:
```
FRONTEND_URL=https://iip-system.vercel.app
```

---

## ✅ Test Checklist

- [ ] เปิด `https://iip-system.vercel.app`
- [ ] ไปที่ ⚙️ ตั้งค่า → ใส่ Groq API Key → กด "ทดสอบ API"
- [ ] สร้างแผน IIP ทดสอบ 1 ฉบับ
- [ ] Export PDF
- [ ] ตรวจสอบ Supabase Dashboard → Table iip_plans มีข้อมูล

---

## ⚠️ ข้อควรระวัง

| Platform | ข้อจำกัด Free Tier |
|---|---|
| **Render** | หยุดทำงานหลัง 15 นาทีไม่มีคนใช้ (cold start ~1 นาที) |
| **Supabase** | 500MB DB, หยุดหลัง 7 วันไม่มีกิจกรรม |
| **Vercel** | 100GB bandwidth/เดือน |

**แก้ปัญหา Render Sleep:** ใช้ Uptime Robot (ฟรี) ping ทุก 14 นาที
- ไปที่ https://uptimerobot.com → Add Monitor → URL = `https://iip-backend.onrender.com/health`

---

## 💰 ต้องการ Upgrade เมื่อไร?

- ผู้ใช้มากกว่า 50 คน/วัน → Render Starter ($7/เดือน)
- ข้อมูล > 500MB → Supabase Pro ($25/เดือน)
- ต้องการ Custom Domain → ทั้ง Vercel และ Render รองรับในแผนฟรี
