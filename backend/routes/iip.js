const express = require('express');
const router = express.Router();
const { generateIIPPlan } = require('../services/groqService');
const supabase = require('../db/supabase');

/**
 * POST /api/iip/generate
 * Body: { planData, groqApiKey }
 */
router.post('/generate', async (req, res) => {
  try {
    const { planData, groqApiKey } = req.body;
    if (!planData || !groqApiKey) {
      return res.status(400).json({ error: 'planData and groqApiKey are required' });
    }
    if (!planData.studentName || !planData.disability || !planData.objectives?.length) {
      return res.status(400).json({ error: 'Missing required plan fields' });
    }

    const result = await generateIIPPlan(planData, groqApiKey);

    // Save to Supabase
    const planToSave = {
      student_name: planData.studentName,
      disability: planData.disability,
      area: planData.area,
      standard_name: planData.standardName,
      indicator_name: planData.indicatorName,
      long_term_goal: planData.longTermGoal,
      objectives: planData.objectives,
      start_date: planData.startDate,
      end_date: planData.endDate,
      duration: planData.duration,
      school_name: planData.schoolName,
      ai_result: result.data,
      ai_model: result.model,
      created_at: new Date().toISOString()
    };

    const { data: saved, error } = await supabase
      .from('iip_plans')
      .insert(planToSave)
      .select()
      .single();

    if (error) console.warn('Supabase save error (non-fatal):', error.message);

    res.json({
      success: true,
      planId: saved?.id || Date.now().toString(),
      aiResult: result.data,
      model: result.model
    });
  } catch (err) {
    console.error('Generate IIP error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/iip/generate-multi
 * สร้างหลายแผนสำหรับนักเรียน 1 คน หลายด้านพัฒนาการ
 * Body: { studentInfo, areas: [{area, standardName, ...}], groqApiKey }
 */
router.post('/generate-multi', async (req, res) => {
  try {
    const { studentInfo, areas, groqApiKey } = req.body;
    if (!studentInfo || !areas?.length || !groqApiKey) {
      return res.status(400).json({ error: 'studentInfo, areas, and groqApiKey are required' });
    }

    const results = [];
    for (const areaData of areas) {
      try {
        const planData = { ...studentInfo, ...areaData };
        const result = await generateIIPPlan(planData, groqApiKey);

        const planToSave = {
          student_name: studentInfo.studentName,
          disability: studentInfo.disability,
          area: areaData.area,
          standard_name: areaData.standardName,
          indicator_name: areaData.indicatorName,
          long_term_goal: areaData.longTermGoal,
          objectives: areaData.objectives,
          start_date: areaData.startDate || studentInfo.startDate,
          end_date: areaData.endDate || studentInfo.endDate,
          duration: studentInfo.duration,
          school_name: studentInfo.schoolName,
          ai_result: result.data,
          ai_model: result.model,
          created_at: new Date().toISOString()
        };

        const { data: saved } = await supabase.from('iip_plans').insert(planToSave).select().single();

        results.push({
          area: areaData.area,
          planId: saved?.id || Date.now().toString(),
          aiResult: result.data,
          model: result.model,
          success: true
        });

        // Rate limit protection
        await new Promise(r => setTimeout(r, 500));
      } catch (e) {
        results.push({ area: areaData.area, success: false, error: e.message });
      }
    }

    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
