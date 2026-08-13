const textOf = item => typeof item === 'string' ? item : item?.description || '';
const titleOf = (item, fallback) => typeof item === 'string' ? fallback : item?.title || fallback;

export default function IIPResult({ plan, onDownloadPDF, compact = false }) {
  if (!plan?.aiResult) return null;
  const ai = plan.aiResult;
  const conclusion = ai.conclusion_activity || ai.conclusion_activities;
  const formatDate = value => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  const Section = ({ title, icon, children, tone = 'orange' }) => {
    const tones = { orange:'from-orange-50 to-amber-50 border-orange-200', green:'from-green-50 to-emerald-50 border-green-200', purple:'from-purple-50 to-violet-50 border-purple-200', blue:'from-blue-50 to-sky-50 border-blue-200', gray:'from-gray-50 to-slate-50 border-gray-200' };
    return <section className={`rounded-xl p-4 border bg-gradient-to-br ${tones[tone]} mb-3`}><h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><span>{icon}</span>{title}</h4>{children}</section>;
  };
  const ActivityList = ({ items = [], showDuration = false }) => <ol className="space-y-3">{items.map((item,index)=><li key={index} className="bg-white border border-orange-100 rounded-lg p-3"><div className="flex gap-2 items-start"><span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{index+1}</span><div className="min-w-0 flex-1"><div className="flex gap-2 items-center flex-wrap"><p className="font-semibold text-sm text-gray-800">{titleOf(item,`กิจกรรมที่ ${index+1}`)}</p>{showDuration&&item?.duration&&<span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{item.duration}</span>}</div><p className="text-sm text-gray-700 leading-relaxed mt-1">{textOf(item)}</p></div></div></li>)}</ol>;
  const DetailList = ({ items=[], bullet='•' }) => <ul className="space-y-2">{items.map((item,index)=><li key={index} className="flex gap-2 text-sm text-gray-700"><span className="text-orange-500 font-bold">{bullet}</span><span><strong>{titleOf(item,`รายการที่ ${index+1}`)}:</strong> {textOf(item)}</span></li>)}</ul>;
  return <div className="space-y-3">
    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl p-5"><div className="flex justify-between gap-3 mb-3"><h3 className="font-bold text-lg">แผนการจัดการเรียนรู้เฉพาะบุคคล (IIP)</h3>{onDownloadPDF&&<button onClick={onDownloadPDF} className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-sm font-semibold">PDF</button>}</div><div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm"><div>นักเรียน: <strong>{plan.studentName}</strong></div><div>ประเภทความพิการ: <strong>{plan.disability}</strong></div><div>ด้านพัฒนาการ: <strong>{plan.area}</strong></div><div>ช่วงเวลา: <strong>{formatDate(plan.startDate)} ถึง {formatDate(plan.endDate)}</strong></div></div></div>
    <Section title="มาตรฐานและตัวบ่งชี้" icon="📌" tone="gray"><p className="text-sm text-gray-700"><strong>มาตรฐาน:</strong> {plan.standardName}</p><p className="text-sm text-gray-700 mt-1"><strong>ตัวบ่งชี้:</strong> {plan.indicatorName}</p></Section>
    <Section title="เป้าหมายระยะยาว 1 ปี" icon="🎯" tone="green"><p className="text-sm text-gray-700 leading-relaxed">{plan.longTermGoal}</p></Section>
    <Section title="จุดประสงค์เชิงพฤติกรรม" icon="✅" tone="purple"><div className="space-y-2">{(plan.objectives||[]).map((obj,index)=>{const value=typeof obj==='string'?{text:obj}:obj;return <div key={index} className="bg-white rounded-lg border border-purple-100 p-3"><p className="text-sm text-gray-700"><strong>{index+1}.</strong> {value.text}</p>{value.startDate&&value.endDate&&<p className="text-xs text-purple-600 mt-1 ml-4">ช่วงเวลา {formatDate(value.startDate)} ถึง {formatDate(value.endDate)}</p>}</div>})}</div></Section>
    <Section title="เนื้อหา" icon="📖" tone="blue"><p className="text-sm text-gray-700 leading-relaxed">{ai.content||'-'}</p></Section>
    <Section title="กิจกรรมการสอน" icon="🏫"><div className="space-y-5"><div><h5 className="font-bold text-orange-700 mb-2">ขั้นนำ</h5><ActivityList items={ai.intro_activities||[]}/></div><div className="border-t border-orange-200 pt-4"><h5 className="font-bold text-orange-700 mb-2">ขั้นสอน</h5><ActivityList items={ai.teaching_activities||[]} showDuration/></div><div className="border-t border-orange-200 pt-4"><h5 className="font-bold text-orange-700 mb-2">ขั้นสรุป</h5>{typeof conclusion==='string'?<p className="text-sm text-gray-700 leading-relaxed">{conclusion}</p>:<div className="bg-white rounded-lg border border-orange-100 p-3"><div className="flex gap-2 items-center flex-wrap"><p className="font-semibold text-sm text-gray-800">{conclusion?.title||'ทบทวนและให้กำลังใจ'}</p>{conclusion?.duration&&<span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{conclusion.duration}</span>}</div><p className="text-sm text-gray-700 leading-relaxed mt-1">{conclusion?.description||'-'}</p></div>}</div></div></Section>
    {!compact&&<div className="grid grid-cols-1 md:grid-cols-2 gap-3"><Section title="เทคนิค/วิธีการสอน" icon="🔧" tone="gray"><DetailList items={ai.teaching_methods||[]}/></Section><Section title="สื่อ/อุปกรณ์/สิ่งอำนวยความสะดวก/บริการ" icon="📦" tone="gray"><DetailList items={ai.materials||[]} bullet="▪"/></Section></div>}
    <Section title="การวัดและประเมินผล" icon="📊" tone="blue"><p className="text-sm text-gray-700 leading-relaxed">{ai.assessment||'-'}</p></Section>
    {ai.notes&&<div className="rounded-xl p-4 bg-yellow-50 border border-yellow-300"><h4 className="font-bold text-gray-800 mb-2">คำแนะนำพิเศษสำหรับครู</h4><p className="text-sm text-gray-700 leading-relaxed">{ai.notes}</p></div>}
  </div>;
}
