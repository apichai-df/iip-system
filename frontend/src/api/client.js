import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000, // 60s for AI generation
  headers: { 'Content-Type': 'application/json' }
});

// ── IIP Generation ────────────────────────────────────────
export const generateIIP = (planData) =>
  api.post('/api/iip/generate', {
    planData,
    groqApiKey: localStorage.getItem('groq_api_key')
  });

export const generateMultiIIP = (studentInfo, areas) =>
  api.post('/api/iip/generate-multi', {
    studentInfo,
    areas,
    groqApiKey: localStorage.getItem('groq_api_key')
  });

// ── Plans CRUD ────────────────────────────────────────────
export const getPlans = (params = {}) =>
  api.get('/api/plans', { params });

export const getPlan = (id) =>
  api.get(`/api/plans/${id}`);

export const deletePlan = (id) =>
  api.delete(`/api/plans/${id}`);

// ── PDF Export ────────────────────────────────────────────
export const downloadPDF = async (plan) => {
  const res = await api.post('/api/pdf/generate', { plan }, { responseType: 'blob' });
  const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `IIP_${plan.studentName}_${new Date().toLocaleDateString('th-TH')}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
};

export default api;
