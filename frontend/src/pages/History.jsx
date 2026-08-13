import { useEffect, useState } from 'react';
import { getPlans, getPlan, deletePlan, downloadPDF } from '../api/client';
import IIPResult from '../components/IIPResult';

export default function History() {
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const response = await getPlans({ search, limit: 100 });
      setPlans(response.data.data || []);
    } catch (e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { const timer=setTimeout(load,250); return()=>clearTimeout(timer); }, [search]);

  const openPlan = async plan => {
    setDetailLoading(true); setError('');
    try {
      const response = await getPlan(plan.id);
      setSelected(response.data.data);
    } catch (e) { setError(`เปิดดูแผนไม่ได้: ${e.response?.data?.error || e.message}`); }
    finally { setDetailLoading(false); }
  };

  const remove = async (plan, event) => {
    event.stopPropagation();
    if (!window.confirm(`ลบแผนของ ${plan.studentName} หรือไม่?`)) return;
    await deletePlan(plan.id);
    if (selected?.id === plan.id) setSelected(null);
    load();
  };

  const formatDate = value => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('th-TH', { year:'numeric', month:'short', day:'numeric' });
  };

  return <div className="p-6 max-w-7xl mx-auto">
    <div className="flex justify-between items-center mb-6"><h1 className="text-2xl font-bold text-gray-800">คลังแผน IIP</h1><span className="text-sm text-gray-500">{plans.length} แผน</span></div>
    <div className="bg-white rounded-xl p-4 shadow-sm mb-4"><input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400" placeholder="ค้นหาชื่อ-นามสกุลผู้เรียน" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    {error&&<div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm">{error}</div>}
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 space-y-3">
        {loading?<div className="bg-white rounded-xl p-10 text-center text-gray-400">กำลังโหลด...</div>:plans.length===0?<div className="bg-white rounded-xl p-10 text-center text-gray-400">ไม่พบแผน IIP</div>:plans.map(plan=><div key={plan.id} onClick={()=>openPlan(plan)} className={`bg-white rounded-xl p-4 shadow-sm border-2 cursor-pointer hover:border-orange-300 ${selected?.id===plan.id?'border-orange-500':'border-transparent'}`}>
          <div className="flex justify-between gap-3"><div className="min-w-0"><p className="font-bold text-gray-800">{plan.studentName}</p><div className="flex gap-2 flex-wrap mt-1"><span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{plan.disability}</span><span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">{plan.area}</span></div><p className="text-xs text-gray-500 mt-2 truncate">{plan.standardName}</p><p className="text-xs text-gray-400 mt-1">{formatDate(plan.startDate)} ถึง {formatDate(plan.endDate)}</p></div><div className="flex flex-col gap-2 flex-shrink-0"><button onClick={e=>{e.stopPropagation();openPlan(plan)}} className="text-xs border border-blue-300 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50">ดูแผน</button><button onClick={e=>remove(plan,e)} className="text-xs border border-red-300 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50">ลบ</button></div></div>
        </div>)}
      </div>
      <div className="lg:col-span-3 lg:sticky lg:top-20 lg:self-start">
        {detailLoading?<div className="bg-white rounded-xl p-10 text-center">กำลังเปิดแผน...</div>:selected?<IIPResult plan={selected} onDownloadPDF={()=>downloadPDF(selected)}/>:<div className="bg-white rounded-xl p-10 text-center text-gray-400"><p className="text-4xl mb-2">📋</p><p>เลือกแผนด้านซ้าย หรือกดปุ่ม “ดูแผน”</p></div>}
      </div>
    </div>
  </div>;
}
