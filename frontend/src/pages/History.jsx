import { useState, useEffect } from 'react';
import { getPlans, deletePlan, downloadPDF } from '../api/client';

export default function History() {
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDis, setFilterDis] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getPlans({ search, disability: filterDis, limit: 100 });
      setPlans(res.data.data || []);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, filterDis]);

  const handleDelete = async (id) => {
    if (!confirm('ต้องการลบแผน IIP นี้หรือไม่?')) return;
    await deletePlan(id);
    load();
  };

  const handlePDF = (p) => {
    const plan = {
      id: p.id, studentName: p.student_name, disability: p.disability,
      area: p.area, standardName: p.standard_name, indicatorName: p.indicator_name,
      longTermGoal: p.long_term_goal, objectives: p.objectives,
      startDate: p.start_date, endDate: p.end_date, schoolName: p.school_name,
      aiResult: p.ai_result
    };
    downloadPDF(plan);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🗂️ คลังแผน IIP</h1>
      </div>
      <div className="bg-white rounded-xl p-4 shadow-sm mb-4 flex gap-3">
        <input className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400" placeholder="🔍 ค้นหาชื่อนักเรียน..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400" value={filterDis} onChange={e => setFilterDis(e.target.value)}>
          <option value="">ประเภทความพิการ (ทั้งหมด)</option>
          {['ออทิสติก','บกพร่องทางสติปัญญา','บกพร่องทางการได้ยิน','บกพร่องทางการเห็น','บกพร่องทางร่างกายหรือการเคลื่อนไหว','บกพร่องทางการเรียนรู้','บกพร่องทางการพูดและภาษา','ปัญหาทางพฤติกรรมหรืออารมณ์','พิการซ้อน'].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      {loading ? (
        <div className="text-center py-12 text-gray-400">⏳ กำลังโหลด...</div>
      ) : plans.length === 0 ? (
        <div className="text-center py-12 text-gray-400"><p className="text-4xl mb-2">🔍</p><p>ไม่พบแผน IIP</p></div>
      ) : (
        <div className="space-y-3">
          {plans.map(p => (
            <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:border-orange-200 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-gray-800">{p.student_name}</p>
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{p.disability}</span>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">{p.area}</span>
                  </div>
                  <p className="text-sm text-gray-500 truncate max-w-md">{p.standard_name}</p>
                  <p className="text-xs text-gray-400 mt-1">📅 {p.start_date} — {p.end_date} | สร้าง: {new Date(p.created_at).toLocaleDateString('th-TH')}</p>
                </div>
                <div className="flex gap-2 ml-3 flex-shrink-0">
                  <button onClick={() => handlePDF(p)} className="text-xs border border-orange-300 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-50 font-medium">📄 PDF</button>
                  <button onClick={() => handleDelete(p.id)} className="text-xs border border-red-300 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 font-medium">🗑️ ลบ</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
