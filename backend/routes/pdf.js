const express = require('express');
const router = express.Router();
const { generateIIPPdf } = require('../services/pdfService');
const supabase = require('../db/supabase');

/**
 * POST /api/pdf/generate
 * Body: { planId } หรือ { plan } (plan object โดยตรง)
 * Response: PDF binary
 */
router.post('/generate', async (req, res) => {
  try {
    let plan = req.body.plan;

    // ถ้าส่ง planId มา ให้ดึงจาก DB
    if (!plan && req.body.planId) {
      const { data, error } = await supabase
        .from('iip_plans')
        .select('*')
        .eq('id', req.body.planId)
        .single();
      if (error || !data) return res.status(404).json({ error: 'Plan not found' });
      plan = {
        id: data.id,
        studentName: data.student_name,
        disability: data.disability,
        area: data.area,
        standardName: data.standard_name,
        indicatorName: data.indicator_name,
        longTermGoal: data.long_term_goal,
        objectives: data.objectives,
        startDate: data.start_date,
        endDate: data.end_date,
        schoolName: data.school_name,
        aiResult: data.ai_result
      };
    }

    if (!plan) return res.status(400).json({ error: 'plan or planId is required' });

    const pdfBuffer = await generateIIPPdf(plan);
    const filename = `IIP_${plan.studentName || 'plan'}_${new Date().toISOString().split('T')[0]}.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
      'Content-Length': pdfBuffer.length
    });
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
