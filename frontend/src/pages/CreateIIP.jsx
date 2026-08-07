import { useState } from 'react';
import { generateIIP, downloadPDF } from '../api/client';
import { STANDARDS_DATA, DISABILITIES } from '../data/standards';
import IIPResult from '../components/IIPResult';

// ── ObjectiveRow Component ────────────────────────────────
function ObjectiveRow({ index, obj, onChange, onRemove }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3">
      <div className="flex items-start gap-2">
        <span className="w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">
          {index + 1}
        </span>
        <textarea
          className="flex-1 border-1.5 border-gray-300 rounded-lg p-2.5 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none resize-none w-full"
          rows={3}
          placeholder={`จุดประสงค์ข้อที่ ${index + 1} เช่น ภายในเดือนมิถุนายน 2569 เมื่อครูให้สัญญาณ...`}
          value={obj.text}
          onChange={e => onChange(index, 'text', e.target.value)}
        />
        {index > 0 && (
          <button onClick={() => onRemove(index)} className="text-red-400 hover:text-red-600 mt-1 flex-shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
      </div>
      {/* ช่วงเวลาของแต่ละจุดประสงค์ */}
      <div className="flex gap-3 ml-9">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-500 mb-1">📅 ช่วงเริ่มต้น</label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none"
            value={obj.startDate || ''}
            onChange={e => onChange(index, 'startDate', e.target.value)}
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-500 mb-1">📅 ช่วงสิ้นสุด</label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none"
            value={obj.endDate || ''}
            onChange={e => onChange(index, 'endDate', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// ── Main CreateIIP Page ───────────────────────────────────
export default function CreateIIP() {
  const today = new Date().toISOString().split('T')[0];
  const plus90 = new Date(Date.now() + 90 * 864e5).toISOString().split('T')[0];

  const [form, setForm] = useState({
    studentName: '', studentAge: '', studentGrade: '', teacherName: '',
    disability: '', additionalInfo: '',
    area: '', standardId: '', indicatorId: '',
    longTermGoal: '',
    startDate: today, endDate: plus90, duration: '60',
    langStyle: 'กึ่งทางการ',
    schoolName: localStorage.getItem('school_name') || 'ศูนย์การศึกษาพิเศษ ประจำจังหวัดลำพูน'
  });

  const [objectives, setObjectives] = useState([
    { text: '', startDate: today, endDate: plus90 }
  ]);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Dropdown cascades
  const standards = form.area ? STANDARDS_DATA[form.area] || [] : [];
  const indicators = form.standardId
    ? standards.find(s => s.id === Number(form.standardId))?.indicators || []
    : [];

  const updateForm = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const updateObjective = (idx, key, val) => {
    setObjectives(prev => prev.map((o, i) => i === idx ? { ...o, [key]: val } : o));
  };

  const addObjective = () => setObjectives(prev => [...prev, { text: '', startDate: today, endDate: plus90 }]);
  const removeObjective = (idx) => setObjectives(prev => prev.filter((_, i) => i !== idx));

  const handleGenerate = async () => {
    if (!form.studentName || !form.disability || !form.area || !form.standardId || !form.indicatorId || !form.longTermGoal) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วน'); return;
    }
    if (!localStorage.getItem('groq_api_key')) {
      setError('กรุณาตั้งค่า Groq API Key ในหน้าตั้งค่า'); return;
    }
    const validObjs = objectives.filter(o => o.text.trim());
    if (!validObjs.length) { setError('กรุณากรอกจุดประสงค์อย่างน้อย 1 ข้อ'); return; }

    setLoading(true); setError(''); setResult(null);
    try {
      const std = standards.find(s => s.id === Number(form.standardId));
      const ind = indicators.find(i => i.id === form.indicatorId);
      const planData = {
        ...form,
        standardName: std?.name || '',
        indicatorName: ind?.name || '',
        objectives: validObjs
      };
      const res = await generateIIP(planData);
      setResult({ ...planData, id: res.data.planId, aiResult: res.data.aiResult });
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => result && downloadPDF(result);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">สร้างแผน IIP ใหม่</h1>
          <p className="text-gray-500 text-sm mt-1">ขับเคลื่อนด้วย <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">⚡ Groq AI</span></p>
        </div>
        <button onClick={() => { setForm(f => ({...f, studentName:'',disability:'',area:'',standardId:'',indicatorId:'',longTermGoal:''})); setObjectives([{text:'',startDate:today,endDate:plus90}]); setResult(null); setError(''); }}
          className="flex items-center gap-2 text-orange-600 border-2 border-orange-400 px-4 py-2 rounded-lg hover:bg-orange-50 font-semibold text-sm">
          ↺ ล้างข้อมูล
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── LEFT: Form ── */}
        <div className="space-y-4">
          {/* ข้อมูลผู้เรียน */}
          <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-orange-400">
            <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
              ข้อมูลผู้เรียน
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">ชื่อ-นามสกุล *</label>
                <input className="input" placeholder="เช่น เด็กชายอภิรักษ์ แซ่ลี่" value={form.studentName} onChange={e => updateForm('studentName', e.target.value)} /></div>
                <div><label className="label">อายุ (ปี)</label>
                <input className="input" type="number" min="1" max="25" placeholder="อายุ" value={form.studentAge} onChange={e => updateForm('studentAge', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">ระดับชั้น</label>
                <input className="input" placeholder="เช่น ป.1" value={form.studentGrade} onChange={e => updateForm('studentGrade', e.target.value)} /></div>
                <div><label className="label">ครูประจำชั้น</label>
                <input className="input" placeholder="ชื่อครู" value={form.teacherName} onChange={e => updateForm('teacherName', e.target.value)} /></div>
              </div>
              <div><label className="label">ประเภทความพิการ *</label>
              <select className="select" value={form.disability} onChange={e => updateForm('disability', e.target.value)}>
                <option value="">-- เลือกประเภทความพิการ --</option>
                {DISABILITIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select></div>
              <div><label className="label">ข้อมูลเพิ่มเติม</label>
              <textarea className="input" rows={2} placeholder="ความสามารถพิเศษ, ความสนใจ, ข้อจำกัด ฯลฯ" value={form.additionalInfo} onChange={e => updateForm('additionalInfo', e.target.value)} /></div>
            </div>
          </div>

          {/* มาตรฐาน */}
          <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-purple-400">
            <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
              พัฒนาการ & มาตรฐาน
            </h2>
            <div className="space-y-3">
              <div><label className="label">ด้านพัฒนาการ *</label>
              <select className="select" value={form.area} onChange={e => updateForm('area', e.target.value)}>
                <option value="">-- เลือก --</option>
                {Object.keys(STANDARDS_DATA).map(a => <option key={a} value={a}>{a}</option>)}
              </select></div>
              <div><label className="label">มาตรฐาน *</label>
              <select className="select" value={form.standardId} onChange={e => updateForm('standardId', e.target.value)} disabled={!form.area}>
                <option value="">-- เลือกด้านพัฒนาการก่อน --</option>
                {standards.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></div>
              <div><label className="label">ตัวบ่งชี้ *</label>
              <select className="select" value={form.indicatorId} onChange={e => updateForm('indicatorId', e.target.value)} disabled={!form.standardId}>
                <option value="">-- เลือกมาตรฐานก่อน --</option>
                {indicators.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select></div>
            </div>
          </div>

          {/* เป้าหมาย & จุดประสงค์ */}
          <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-green-400">
            <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
              เป้าหมายและจุดประสงค์
            </h2>
            <div className="space-y-4">
              <div><label className="label">เป้าหมายระยะยาว 1 ปี *</label>
              <textarea className="input" rows={3} placeholder="เช่น ภายในวันที่ 31 มีนาคม 2570 เด็กชาย... สามารถ...ได้" value={form.longTermGoal} onChange={e => updateForm('longTermGoal', e.target.value)} /></div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="label mb-0">จุดประสงค์เชิงพฤติกรรม * <span className="text-xs text-gray-400">(กำหนดช่วงเวลาต่อข้อได้)</span></label>
                  <button onClick={addObjective} className="text-sm text-orange-600 font-semibold flex items-center gap-1 hover:text-orange-800">
                    <span className="text-lg leading-none">+</span> เพิ่มข้อ
                  </button>
                </div>
                <div className="space-y-3">
                  {objectives.map((obj, idx) => (
                    <ObjectiveRow key={idx} index={idx} obj={obj} onChange={updateObjective} onRemove={removeObjective} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ช่วงเวลาแผนรวม */}
          <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-yellow-400">
            <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 bg-yellow-500 text-white rounded-full flex items-center justify-center text-xs font-bold">4</span>
              ช่วงเวลาใช้แผน (รวม)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">เริ่มต้น *</label>
              <input type="date" className="input" value={form.startDate} onChange={e => updateForm('startDate', e.target.value)} /></div>
              <div><label className="label">สิ้นสุด *</label>
              <input type="date" className="input" value={form.endDate} onChange={e => updateForm('endDate', e.target.value)} /></div>
            </div>
            <div className="mt-3"><label className="label">ระยะเวลาต่อคาบ</label>
            <select className="select" value={form.duration} onChange={e => updateForm('duration', e.target.value)}>
              <option value="30">30 นาที</option>
              <option value="45">45 นาที</option>
              <option value="60">60 นาที</option>
              <option value="90">90 นาที</option>
            </select></div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
              ⚠️ {error}
            </div>
          )}

          {/* Generate Button */}
          <button onClick={handleGenerate} disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? (
              <><svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Groq AI กำลังสร้างแผน...</>
            ) : (
              <><span>⚡</span> ให้ Groq AI สร้างแผน IIP</>
            )}
          </button>
        </div>

        {/* ── RIGHT: Result ── */}
        <div>
          {loading ? (
            <div className="bg-white rounded-xl p-10 text-center shadow-sm flex flex-col items-center justify-center min-h-64">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <span className="text-white text-2xl">⚡</span>
              </div>
              <p className="text-lg font-semibold text-gray-600">Groq AI กำลังสร้างแผน IIP...</p>
              <p className="text-sm text-gray-400 mt-1">ใช้เวลาเพียงไม่กี่วินาที</p>
            </div>
          ) : result ? (
            <IIPResult plan={result} onDownloadPDF={handleDownloadPDF} />
          ) : (
            <div className="bg-white rounded-xl p-10 text-center shadow-sm flex flex-col items-center justify-center min-h-64 text-gray-400">
              <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4">
                <span className="text-4xl">⚡</span>
              </div>
              <p className="font-semibold text-gray-500">รอข้อมูลจากคุณ</p>
              <p className="text-sm mt-1">กรอกข้อมูลและกดปุ่มสร้างแผน</p>
            </div>
          )}
        </div>
      </div>

      {/* Tailwind utility classes */}
      <style>{`
        .label { display: block; font-size: 0.875rem; font-weight: 600; color: #4b5563; margin-bottom: 0.25rem; }
        .input { width: 100%; border: 1.5px solid #d1d5db; border-radius: 0.5rem; padding: 0.625rem 0.875rem; font-size: 0.875rem; outline: none; font-family: inherit; box-sizing: border-box; }
        .input:focus { border-color: #f97316; box-shadow: 0 0 0 3px rgba(249,115,22,0.1); }
        .select { width: 100%; border: 1.5px solid #d1d5db; border-radius: 0.5rem; padding: 0.625rem 0.875rem; font-size: 0.875rem; background: white; outline: none; font-family: inherit; }
        .select:focus { border-color: #f97316; }
        .select:disabled { background: #f9fafb; color: #9ca3af; }
      `}</style>
    </div>
  );
}
