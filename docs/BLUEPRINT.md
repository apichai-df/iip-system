# IIP System — Full Stack Blueprint
## ศูนย์การศึกษาพิเศษ ประจำจังหวัดลำพูน

---

## 🏗️ Architecture

```
Frontend (React + Vite)          Backend (Node.js + Express)       Database
──────────────────────           ──────────────────────────        ─────────
Vercel (Free)               ←→   Render (Free)                ←→   Supabase PostgreSQL (Free)
  - Static hosting                 - REST API                        - Plans storage
  - Auto deploy from Git           - Groq AI proxy                   - Students
  - Custom domain support          - PDF generation                  - Templates
                                   - Auth middleware
```

---

## 📁 Project Structure

```
iip-system/
├── frontend/          ← React + Vite + TailwindCSS
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateIIP.jsx       ← แก้ไข: เพิ่มช่วงเวลาต่อจุดประสงค์
│   │   │   ├── MultiStudentIIP.jsx ← ใหม่: 1 คน หลายด้านพัฒนาการ
│   │   │   └── History.jsx
│   │   ├── components/
│   │   │   ├── ObjectiveRow.jsx    ← จุดประสงค์ + ช่วงเวลาของแต่ละข้อ
│   │   │   ├── DevelopmentArea.jsx ← เลือกด้านพัฒนาการ
│   │   │   └── IIPCard.jsx
│   │   └── api/
│   │       └── client.js           ← Axios to backend
│   └── package.json
│
├── backend/           ← Node.js + Express
│   ├── routes/
│   │   ├── iip.js    ← POST /api/iip/generate, GET /api/iip/:id
│   │   ├── pdf.js    ← POST /api/pdf/generate (puppeteer/pdfkit)
│   │   └── plans.js  ← CRUD plans
│   ├── services/
│   │   ├── groqService.js   ← Groq API calls
│   │   └── pdfService.js    ← PDF generation
│   ├── db/
│   │   └── supabase.js      ← Supabase client
│   └── index.js
│
└── docs/
    └── BLUEPRINT.md
```

---

## 🔄 Changes from Current Version

### 1. จุดประสงค์เชิงพฤติกรรม + ช่วงเวลา (ต่อข้อ)
```
เดิม: [ textarea จุดประสงค์ ]
ใหม่: [ textarea จุดประสงค์ ] [ date เริ่ม ] [ date สิ้นสุด ]
```

### 2. หน้าสร้างหลายแผน — ออกแบบใหม่
```
นักเรียน 1 คน → เลือกหลายด้านพัฒนาการ
├── ด้านร่างกาย → มาตรฐาน → ตัวบ่งชี้ → เป้าหมาย → จุดประสงค์
├── ด้านสังคม   → มาตรฐาน → ตัวบ่งชี้ → เป้าหมาย → จุดประสงค์
└── ด้านสติปัญญา → ...
ผลลัพธ์: แผน IIP แยกต่างหากต่อ 1 ด้านพัฒนาการ
```

### 3. ลบหน้า Gap Analysis ออก

### 4. ปรับ AI Prompt
- เนื้อหา: วิเคราะห์จากจุดประสงค์เชิงพฤติกรรม → เขียนเรื่องที่เกี่ยวข้อง 1 ย่อหน้า
- ลบ: จุดประสงค์เชิงพฤติกรรม (AI) ออก
- ขั้นนำ/สอน/สรุป: เพิ่มรายละเอียด 1-2 บรรทัดต่อข้อ
- เทคนิคการสอน: กระชับ เข้าใจง่าย

### 5. Template ฟอร์ม IIP ทางการ + Export PDF จริง

---

## 🆓 Hosting Recommendation

| Layer | Platform | Free Tier | หมายเหตุ |
|-------|----------|-----------|---------|
| Frontend | **Vercel** | ✅ ฟรี Hobby | Auto-deploy จาก GitHub |
| Backend | **Render** | ✅ ฟรี (sleep 15 min) | หรือ Vercel Serverless |
| Database | **Supabase** | ✅ 500MB ฟรี | PostgreSQL เต็มรูปแบบ |
| PDF | **Backend** | - | pdfkit (ไม่ต้องจ่ายเพิ่ม) |

### แนะนำ Stack สำหรับ Production ฟรี
```
GitHub → Vercel (Frontend) + Render (Backend) + Supabase (DB)
```
