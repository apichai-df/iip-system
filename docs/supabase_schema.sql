-- ============================================================
-- Supabase Database Schema — IIP System
-- วิธีใช้: ไปที่ Supabase Dashboard → SQL Editor → วาง SQL นี้ → Run
-- ============================================================

-- สร้างตาราง iip_plans
CREATE TABLE IF NOT EXISTS iip_plans (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name  TEXT NOT NULL,
  disability    TEXT NOT NULL,
  area          TEXT NOT NULL,
  standard_name TEXT,
  indicator_name TEXT,
  long_term_goal TEXT,
  objectives    JSONB,       -- [{text, startDate, endDate}]
  start_date    DATE,
  end_date      DATE,
  duration      TEXT DEFAULT '60',
  school_name   TEXT,
  ai_result     JSONB,       -- {content, intro_activities, teaching_activities, ...}
  ai_model      TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Index สำหรับค้นหา
CREATE INDEX IF NOT EXISTS idx_iip_student ON iip_plans(student_name);
CREATE INDEX IF NOT EXISTS idx_iip_disability ON iip_plans(disability);
CREATE INDEX IF NOT EXISTS idx_iip_area ON iip_plans(area);
CREATE INDEX IF NOT EXISTS idx_iip_created ON iip_plans(created_at DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_iip_updated
  BEFORE UPDATE ON iip_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Row Level Security (RLS) — เปิดไว้สำหรับ anon key
ALTER TABLE iip_plans ENABLE ROW LEVEL SECURITY;

-- Policy: อนุญาตให้ anon key อ่าน/เขียน/ลบได้ทั้งหมด
-- (สำหรับ production ควรเพิ่ม Auth)
CREATE POLICY "allow_all" ON iip_plans
  FOR ALL USING (true) WITH CHECK (true);
