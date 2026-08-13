const express = require('express');
const router = express.Router();
const supabase = require('../db/supabase');

function toClient(row) {
  return {
    id: row.id,
    studentName: row.student_name,
    disability: row.disability,
    area: row.area,
    standardName: row.standard_name,
    indicatorName: row.indicator_name,
    longTermGoal: row.long_term_goal,
    objectives: row.objectives || [],
    startDate: row.start_date,
    endDate: row.end_date,
    duration: row.duration,
    schoolName: row.school_name,
    aiResult: row.ai_result || {},
    aiModel: row.ai_model,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

router.get('/', async (req, res) => {
  try {
    const { search, disability, area, limit = 50, offset = 0 } = req.query;
    let query = supabase.from('iip_plans').select('*').order('created_at', { ascending: false });
    if (search) query = query.ilike('student_name', `%${search}%`);
    if (disability) query = query.eq('disability', disability);
    if (area) query = query.eq('area', area);
    query = query.range(Number(offset), Number(offset) + Number(limit) - 1);
    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: (data || []).map(toClient) });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase.from('iip_plans').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ error: error?.message || 'Plan not found' });
    res.json({ success: true, data: toClient(data) });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('iip_plans').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
