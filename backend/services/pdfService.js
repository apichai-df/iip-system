const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

/**
 * สร้าง PDF รองรับภาษาไทย
 * วิธีแก้ภาษาต่างดาว: ใช้ฟอนต์ Sarabun TTF
 * ดาวน์โหลดฟอนต์ก่อน: ใส่ไว้ใน backend/fonts/
 */
function generateIIPPdf(plan) {
  return new Promise((resolve, reject) => {
    const chunks = [];

    // ── หาฟอนต์ภาษาไทย ──────────────────────────────────────
    // วิธีที่ 1: ใช้ฟอนต์จาก fonts/ folder
    const fontDir = path.join(__dirname, '..', 'fonts');
    const regularFont = path.join(fontDir, 'Sarabun-Regular.ttf');
    const boldFont = path.join(fontDir, 'Sarabun-Bold.ttf');
    const hasThaiFonts = fs.existsSync(regularFont) && fs.existsSync(boldFont);

    // วิธีที่ 2: ใช้ฟอนต์จากระบบ Linux (Render server)
    const systemFonts = [
      '/usr/share/fonts/truetype/tlwg/Sarabun.ttf',
      '/usr/share/fonts/truetype/noto/NotoSansThai-Regular.ttf',
      '/usr/share/fonts/truetype/thai/Loma.ttf'
    ];
    const systemFont = systemFonts.find(f => fs.existsSync(f));

    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      info: {
        Title: `IIP — ${plan.studentName}`,
        Author: plan.schoolName || 'Special Education Center',
      }
    });

    // Register ฟอนต์ภาษาไทย
    if (hasThaiFonts) {
      doc.registerFont('Thai', regularFont);
      doc.registerFont('Thai-Bold', boldFont);
    } else if (systemFont) {
      doc.registerFont('Thai', systemFont);
      doc.registerFont('Thai-Bold', systemFont);
    }

    const useThaiFont = hasThaiFonts || !!systemFont;
    const FONT_NORMAL = useThaiFont ? 'Thai' : 'Helvetica';
    const FONT_BOLD = useThaiFont ? 'Thai-Bold' : 'Helvetica-Bold';

    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const ai = plan.aiResult || {};
    const fd = d => {
      if (!d) return '-';
      try {
        const date = new Date(d);
        if (isNaN(date.getTime())) return d;
        return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
      } catch(e) { return d; }
    };

    const pageWidth = doc.page.width - 100;
    const colors = {
      primary: '#f97316',
      dark: '#1a1a2e',
      gray: '#6b7280',
      light: '#f9fafb',
      border: '#e5e7eb'
    };

    // ── HEADER ──────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 85).fill(colors.dark);
    doc.fillColor('white').fontSize(20).font(FONT_BOLD)
      .text('Individual Intervention Plan (IIP)', 50, 18);
    doc.fontSize(12).font(FONT_NORMAL)
      .text(plan.schoolName || 'Special Education Center', 50, 46);
    doc.fillColor(colors.primary).fontSize(10)
      .text(`Generated: ${new Date().toLocaleDateString('th-TH')}`, 50, 64);

    // ── INFO TABLE ──────────────────────────────────────────
    const infoY = 100;
    doc.rect(50, infoY, pageWidth, 120).fill(colors.light).stroke(colors.border);

    const rows = [
      ['นักเรียน', plan.studentName],
      ['ประเภทความพิการ', plan.disability],
      ['ด้านพัฒนาการ', plan.area],
      ['ช่วงเวลา', `${fd(plan.startDate)} — ${fd(plan.endDate)}`],
      ['มาตรฐาน', plan.standardName],
      ['ตัวบ่งชี้', plan.indicatorName]
    ];

    let ry = infoY + 8;
    rows.forEach(([label, value]) => {
      doc.fillColor(colors.gray).fontSize(9).font(FONT_BOLD)
        .text(`${label}:`, 58, ry);
      doc.fillColor(colors.dark).fontSize(9).font(FONT_NORMAL)
        .text(value || '-', 190, ry, { width: pageWidth - 145 });
      ry += 18;
    });

    doc.y = infoY + 130;

    // ── SECTION HELPER ──────────────────────────────────────
    const section = (title) => {
      doc.moveDown(0.5);
      if (doc.y > 700) doc.addPage();
      const sy = doc.y;
      doc.rect(50, sy, pageWidth, 24).fill(colors.primary);
      doc.fillColor('white').fontSize(11).font(FONT_BOLD)
        .text(title, 58, sy + 6);
      doc.y = sy + 30;
      doc.fillColor(colors.dark).font(FONT_NORMAL).fontSize(10);
    };

    const body = (text) => {
      if (!text) return;
      if (doc.y > 720) doc.addPage();
      doc.fillColor(colors.dark).fontSize(10).font(FONT_NORMAL)
        .text(text, 50, doc.y, { width: pageWidth, lineGap: 4 });
      doc.moveDown(0.3);
    };

    const numbered = (items) => {
      (items || []).forEach((item, i) => {
        if (doc.y > 720) doc.addPage();
        doc.fillColor(colors.primary).font(FONT_BOLD).fontSize(10)
          .text(`${i + 1}.`, 50, doc.y, { continued: true, width: 20 });
        doc.fillColor(colors.dark).font(FONT_NORMAL)
          .text(` ${item}`, { width: pageWidth - 20, lineGap: 3 });
        doc.moveDown(0.2);
      });
    };

    const bullets = (items) => {
      (items || []).forEach(item => {
        if (doc.y > 720) doc.addPage();
        doc.fillColor(colors.primary).font(FONT_BOLD)
          .text('• ', 50, doc.y, { continued: true, width: 15 });
        doc.fillColor(colors.dark).font(FONT_NORMAL).fontSize(10)
          .text(item, { width: pageWidth - 15, lineGap: 3 });
        doc.moveDown(0.2);
      });
    };

    // ── CONTENT ─────────────────────────────────────────────
    section('เป้าหมายระยะยาว 1 ปี');
    body(plan.longTermGoal);

    section('จุดประสงค์เชิงพฤติกรรม');
    (plan.objectives || []).forEach((obj, i) => {
      if (doc.y > 710) doc.addPage();
      const text = typeof obj === 'string' ? obj : obj.text;
      const sd = typeof obj === 'object' ? obj.startDate : null;
      const ed = typeof obj === 'object' ? obj.endDate : null;
      doc.fillColor(colors.primary).font(FONT_BOLD).fontSize(10)
        .text(`${i + 1}.`, 50, doc.y, { continued: true });
      doc.fillColor(colors.dark).font(FONT_NORMAL)
        .text(` ${text}`, { width: pageWidth - 20, lineGap: 3 });
      if (sd && ed) {
        doc.fillColor(colors.gray).fontSize(9)
          .text(`   ช่วงเวลา: ${fd(sd)} — ${fd(ed)}`, 60, doc.y);
      }
      doc.moveDown(0.3);
    });

    section('เนื้อหา');
    body(ai.content);

    section('กิจกรรมการสอน');
    doc.fillColor(colors.gray).font(FONT_BOLD).fontSize(10).text('ขั้นนำ');
    doc.moveDown(0.2);
    numbered(ai.intro_activities);
    doc.moveDown(0.3);
    doc.fillColor(colors.gray).font(FONT_BOLD).fontSize(10).text('ขั้นสอน');
    doc.moveDown(0.2);
    numbered(ai.teaching_activities);
    doc.moveDown(0.3);
    doc.fillColor(colors.gray).font(FONT_BOLD).fontSize(10).text('ขั้นสรุป');
    doc.moveDown(0.2);
    body(ai.conclusion_activities);

    section('เทคนิค/วิธีการสอน');
    bullets(ai.teaching_methods);

    section('สื่อ/อุปกรณ์/สิ่งอำนวยความสะดวก');
    bullets(ai.materials);

    section('การวัดและประเมินผล');
    body(ai.assessment);

    if (ai.notes) {
      section('คำแนะนำพิเศษสำหรับครู');
      body(ai.notes);
    }

    // ── SIGNATURES ──────────────────────────────────────────
    if (doc.y > 650) doc.addPage();
    doc.moveDown(2);
    section('ลายมือชื่อ');
    doc.moveDown(1);

    const sigY = doc.y;
    const sigW = (pageWidth - 40) / 3;
    ['ครูผู้สอน', 'ผู้ปกครอง', 'ผู้อำนวยการ'].forEach((role, i) => {
      const x = 50 + i * (sigW + 20);
      doc.rect(x, sigY, sigW, 55).stroke(colors.border);
      doc.fillColor(colors.gray).font(FONT_NORMAL).fontSize(9)
        .text(role, x, sigY + 58, { width: sigW, align: 'center' });
      doc.text('(................................)', x, sigY + 72, { width: sigW, align: 'center' });
    });

    // ── FOOTER ──────────────────────────────────────────────
    const footerY = doc.page.height - 35;
    doc.rect(0, footerY - 8, doc.page.width, 43).fill(colors.light);
    doc.fillColor(colors.gray).font(FONT_NORMAL).fontSize(8)
      .text(
        `${plan.schoolName || 'Special Education Center'} | Plan ID: ${(plan.id || '').toString().slice(-8) || 'N/A'}`,
        50, footerY, { width: pageWidth, align: 'center' }
      );

    doc.end();
  });
}

module.exports = { generateIIPPdf };
