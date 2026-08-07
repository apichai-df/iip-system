const express = require('express');
const router = express.Router();
const supabase = require('../db/supabase');

// GET /api/plans — list all plans
router.get('/', async (req, res) => {
  try {
    const { search, disability, area, limit = 50, offset = 0 } = req.query;
    let query = supabase.from('iip_plans').select('*').order('created_at', { ascending: false });
    if (search) query = query.ilike('student_name', `%${search}%`);
    if (disability) query = query.eq('disability', disability);
    if (area) query = query.eq('area', area);
    query = query.range(Number(offset), Number(offset) + Number(limit) - 1);
    const { data, error, count } = await query;
    if (error) throw error;
    res.json({ success: true, data, count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/plans/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase.from('iip_plans').select('*').eq('id', req.params.id).single();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Plan not found' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/plans/:id
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('iip_plans').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
