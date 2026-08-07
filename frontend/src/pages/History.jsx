import { useState, useEffect } from 'react';
import { getPlans, deletePlan, downloadPDF } from '../api/client';
import IIPResult from '../components/IIPResult';

export default function History() {
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDis, setFilterDis] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getPlans({ search, disability: filterDis, limit: 100 });
      setPlans(res.data.data || []);
    } catch(e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, filterDis]);

  const handleView = async (p) => {
    setLoadingPlan(true);
    setSelectedPlan(null);
    try {
      // แปลงข้อมูลจาก DB format → plan format
      const plan = {
        id: p.id,
        studentName: p.student_name,
        disability: p.disability,
        area: p.area,
        standardName: p.standard_name,
        indicatorName: p.indicator_name,
        longTermGoal: p.long_term_goal,
        objectives: p.objectives || [],
        startDate: p.start_date,
        endDate: p.end_date,
        schoolName: p.school_name,
        aiResult: p.ai_result
      };
      setSelectedPlan(plan);
    } catch(e) {
      console.error(e);
    }
    setLoadingPlan(false);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('ต้องการลบแผน IIP นี้หรือไม่?')) return;
    await deletePlan(id);
    if (selectedPlan?.id === id) setSelectedPlan(null);
    load();
  };

  const handlePDF = (p, e) => {
    e?.stopPropagation();
    const plan = {
      id: p.id,
      studentName: p.student_name,
      disability: p.disability,
      area: p.area,
      standardName: p.standard_name,
      indicatorName: p.indicator_name,
      longTermGoal: p.long_term_goal,
      objectives: p.objectives || [],
      startDate: p.start_date,
      endDate: p.end_date,
      schoolName: p.school_name,
      aiResult: p.ai_result
    };
    downloadPDF(plan);
  };

  const fd = d => {
    if (!d) return '-';
    try {
      const date = new Date(d);
      if (isNaN(date.getTime())) return d;
      return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch(e) { return d; }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🗂️ คลังแผน IIP</h1>
        <span className="text-sm text-gray-500">{plans.length} แผน</span>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white rounded-xl p-4 shadow-sm mb-4 flex gap-3 flex-wrap">
        <input
          className="flex-1 min-w-48 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400"
          placeholder="🔍 ค้นหาชื่อนักเรียน..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400"
          value={filterDis}
          onChange={e => setFilterDis(e.target.value)}
        >
          <option value="">ประเภทความพิการ (ทั้งหมด)</option>
          {['ออทิสติก','บกพร่องทางสติปัญญา','บกพร่องทางการได้ยิน','บกพร่องทางการเห็น',
            'บกพร่องทางร่างกายหรือการเคลื่อนไหว','บกพร่องทางการเรียนรู้',
            'บกพร่องทางการพูดและภาษา','ปัญหาทางพฤติกรรมหรืออารมณ์','พิการซ้อน'
          ].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Plan List ── */}
        <div>
          {loading ? (
            <div className="text-center py-12 text-gray-400">
              <div className="animate-spin text-4xl mb-3">⏳</div>
              <p>กำลังโหลด...</p>
            </div>
          ) : plans.length === 0 ? (
            <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">
              <p className="text-4xl mb-2">🔍</p>
              <p>ไม่พบแผน IIP</p>
            </div>
          ) : (
            <div className="space-y-3">
              {plans.map(p => (
                <div
                  key={p.id}
                  onClick={() => handleView(p)}
                  className={`bg-white rounded-xl p-4 shadow-sm border-2 cursor-pointer transition-all hover:border-orange-300 hover:shadow-md ${selectedPlan?.id === p.id ? 'border-orange-400 bg-orange-50' : 'border-transparent'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-bold text-gray-800">{p.student_name}</p>
                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full whitespace-nowrap">{p.disability}</span>
                      </div>
                      <p className="text-xs text-purple-600 font-medium">{p.area}</p>
                      <p className="text-xs text-gray-400 mt-1 truncate">{p.standard_name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        📅 {fd(p.start_date)} — {fd(p.end_date)}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-2 flex-shrink-0">
                      <button
                        onClick={(e) => handlePDF(p, e)}
                        className="text-xs border border-orange-300 text-orange-600 px-2 py-1 rounded-lg hover:bg-orange-50 font-medium"
                      >
                        📄 PDF
                      </button>
                      <button
                        onClick={(e) => handleDelete(p.id, e)}
                        className="text-xs border border-red-300 text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 font-medium"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-300 mt-2 text-right">
                    สร้าง: {fd(p.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Plan Detail ── */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          {loadingPlan ? (
            <div className="bg-white rounded-xl p-10 text-center shadow-sm">
              <div className="animate-spin text-4xl mb-3">⏳</div>
              <p className="text-gray-500">กำลังโหลดแผน...</p>
            </div>
          ) : selectedPlan ? (
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-bold text-gray-700">📋 รายละเอียดแผน IIP</h2>
                <button
                  onClick={() => downloadPDF(selectedPlan)}
                  className="flex items-center gap-1 bg-orange-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-orange-600"
                >
                  📄 Export PDF
                </button>
              </div>
              <div className="overflow-y-auto max-h-screen">
                <IIPResult plan={selectedPlan} onDownloadPDF={() => downloadPDF(selectedPlan)} />
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-10 text-center shadow-sm text-gray-400 flex flex-col items-center justify-center min-h-64">
              <p className="text-5xl mb-3">👈</p>
              <p className="font-semibold text-gray-500">เลือกแผน IIP เพื่อดูรายละเอียด</p>
              <p className="text-sm mt-1">กดที่การ์ดด้านซ้ายได้เลย</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
