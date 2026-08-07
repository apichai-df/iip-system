const PDFDocument = require('pdfkit');

/**
 * สร้าง PDF จริง (ไม่ใช่ print to PDF) จากแผน IIP
 * ใช้ pdfkit — ไม่ต้อง browser, ทำงานบน server
 */
function generateIIPPdf(plan) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      info: {
        Title: `แผน IIP — ${plan.studentName}`,
        Author: plan.schoolName || 'ศูนย์การศึกษาพิเศษ',
        Subject: 'Individual Intervention Plan'
      }
    });

    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // ── Font path (ใช้ built-in Helvetica เพราะ pdfkit ไม่มีฟอนต์ไทย built-in)
    // Production: ลง sarabun font แล้ว register ด้านล่าง
    // doc.registerFont('Sarabun', './fonts/Sarabun-Regular.ttf');
    // doc.registerFont('Sarabun-Bold', './fonts/Sarabun-Bold.ttf');

    const ai = plan.aiResult || {};
    const fd = d => { try { return new Date(d).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }); } catch(e) { return d || ''; } };

    const colors = {
      primary: '#f97316',
      dark: '#1a1a2e',
      gray: '#6b7280',
      lightGray: '#f3f4f6',
      border: '#e5e7eb'
    };

    const pageWidth = doc.page.width - 100; // margin both sides

    // ── HEADER ────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 80).fill(colors.dark);
    doc.fillColor('white').fontSize(18).font('Helvetica-Bold')
      .text('Individual Intervention Plan (IIP)', 50, 20);
    doc.fontSize(11).font('Helvetica')
      .text(plan.schoolName || 'Special Education Center', 50, 45);
    doc.fillColor(colors.primary).fontSize(10)
      .text(`Generated: ${new Date().toLocaleDateString('en-GB')}`, 50, 62);

    doc.moveDown(3);

    // ── INFO BOX ──────────────────────────────────────────────
    const infoY = 100;
    doc.rect(50, infoY, pageWidth, 110).fill(colors.lightGray).stroke(colors.border);

    const infoData = [
      ['Student / นักเรียน', plan.studentName],
      ['Disability / ความพิการ', plan.disability],
      ['Development Area / ด้านพัฒนาการ', plan.area],
      ['Period / ช่วงเวลา', `${fd(plan.startDate)} — ${fd(plan.endDate)}`],
      ['Standard / มาตรฐาน', plan.standardName],
      ['Indicator / ตัวบ่งชี้', plan.indicatorName]
    ];

    let infoRowY = infoY + 8;
    infoData.forEach(([label, value]) => {
      doc.fillColor(colors.gray).fontSize(9).font('Helvetica-Bold')
        .text(label + ':', 58, infoRowY);
      doc.fillColor(colors.dark).fontSize(9).font('Helvetica')
        .text(value || '-', 200, infoRowY, { width: pageWidth - 155 });
      infoRowY += 16;
    });

    doc.y = infoY + 120;

    // ── SECTION HELPER ────────────────────────────────────────
    function sectionTitle(title) {
      doc.moveDown(0.5);
      if (doc.y > 700) doc.addPage();
      doc.rect(50, doc.y, pageWidth, 22).fill(colors.primary);
      doc.fillColor('white').fontSize(11).font('Helvetica-Bold')
        .text(title, 58, doc.y - 18);
      doc.moveDown(0.8);
      doc.fillColor(colors.dark).font('Helvetica').fontSize(10);
    }

    function bodyText(text) {
      if (!text) return;
      doc.fillColor(colors.dark).fontSize(10).font('Helvetica')
        .text(text, 50, doc.y, { width: pageWidth, lineGap: 3 });
      doc.moveDown(0.3);
    }

    function numberedList(items) {
      (items || []).forEach((item, i) => {
        if (doc.y > 720) doc.addPage();
        doc.fillColor(colors.primary).fontSize(10).font('Helvetica-Bold')
          .text(`${i + 1}.`, 50, doc.y, { continued: true, width: 20 });
        doc.fillColor(colors.dark).font('Helvetica')
          .text(` ${item}`, { width: pageWidth - 20, lineGap: 2 });
        doc.moveDown(0.3);
      });
    }

    function bulletList(items) {
      (items || []).forEach(item => {
        if (doc.y > 720) doc.addPage();
        doc.fillColor(colors.primary).text('•', 50, doc.y, { continued: true, width: 15 });
        doc.fillColor(colors.dark).font('Helvetica').fontSize(10)
          .text(` ${item}`, { width: pageWidth - 15, lineGap: 2 });
        doc.moveDown(0.2);
      });
    }

    // ── LONG-TERM GOAL ────────────────────────────────────────
    sectionTitle('Long-Term Goal / เป้าหมายระยะยาว 1 ปี');
    bodyText(plan.longTermGoal);

    // ── OBJECTIVES (with date range per objective) ────────────
    sectionTitle('Behavioral Objectives / จุดประสงค์เชิงพฤติกรรม');
    (plan.objectives || []).forEach((obj, i) => {
      if (doc.y > 710) doc.addPage();
      const hasDate = obj.startDate && obj.endDate;
      doc.fillColor(colors.primary).fontSize(10).font('Helvetica-Bold')
        .text(`${i + 1}.`, 50, doc.y, { continued: true });
      doc.fillColor(colors.dark).font('Helvetica')
        .text(` ${obj.text || obj}`, { width: pageWidth - 20, lineGap: 2 });
      if (hasDate) {
        doc.fillColor(colors.gray).fontSize(9)
          .text(`   📅 ${fd(obj.startDate)} — ${fd(obj.endDate)}`, 60, doc.y, { width: pageWidth });
      }
      doc.moveDown(0.4);
    });

    // ── CONTENT ───────────────────────────────────────────────
    sectionTitle('Content / เนื้อหา');
    bodyText(ai.content);

    // ── ACTIVITIES ────────────────────────────────────────────
    sectionTitle('Teaching Activities / กิจกรรมการสอน');

    doc.fillColor(colors.gray).fontSize(10).font('Helvetica-Bold').text('ขั้นนำ (Introduction)');
    doc.moveDown(0.2);
    numberedList(ai.intro_activities);

    doc.moveDown(0.3);
    doc.fillColor(colors.gray).fontSize(10).font('Helvetica-Bold').text('ขั้นสอน (Teaching)');
    doc.moveDown(0.2);
    numberedList(ai.teaching_activities);

    doc.moveDown(0.3);
    doc.fillColor(colors.gray).fontSize(10).font('Helvetica-Bold').text('ขั้นสรุป (Conclusion)');
    doc.moveDown(0.2);
    bodyText(ai.conclusion_activities);

    // ── TEACHING METHODS ──────────────────────────────────────
    sectionTitle('Teaching Methods / เทคนิค/วิธีการสอน');
    bulletList(ai.teaching_methods);

    // ── MATERIALS ─────────────────────────────────────────────
    sectionTitle('Materials / สื่อ อุปกรณ์ สิ่งอำนวยความสะดวก');
    bulletList(ai.materials);

    // ── ASSESSMENT ────────────────────────────────────────────
    sectionTitle('Assessment / การวัดและประเมินผล');
    bodyText(ai.assessment);

    // ── NOTES ─────────────────────────────────────────────────
    if (ai.notes) {
      sectionTitle('Special Notes / คำแนะนำพิเศษสำหรับครู');
      bodyText(ai.notes);
    }

    // ── SIGNATURES ────────────────────────────────────────────
    doc.addPage();
    doc.moveDown(2);
    sectionTitle('Signatures / ลายมือชื่อ');
    doc.moveDown(1);

    const sigY = doc.y;
    const sigW = (pageWidth - 40) / 3;

    ['ครูผู้สอน', 'ผู้ปกครอง', 'ผู้อำนวยการ'].forEach((role, i) => {
      const x = 50 + i * (sigW + 20);
      doc.rect(x, sigY, sigW, 60).stroke(colors.border);
      doc.fillColor(colors.gray).fontSize(9).text(role, x, sigY + 65, { width: sigW, align: 'center' });
      doc.text('(..................................)', x, sigY + 78, { width: sigW, align: 'center' });
    });

    // ── FOOTER ────────────────────────────────────────────────
    const footerY = doc.page.height - 40;
    doc.rect(0, footerY - 10, doc.page.width, 50).fill(colors.lightGray);
    doc.fillColor(colors.gray).fontSize(8).font('Helvetica')
      .text(
        `${plan.schoolName || 'Special Education Center'} | IIP Plan ID: ${plan.id?.slice(-8) || 'N/A'} | Created: ${new Date().toLocaleDateString('en-GB')}`,
        50, footerY, { width: pageWidth, align: 'center' }
      );

    doc.end();
  });
}

module.exports = { generateIIPPdf };
