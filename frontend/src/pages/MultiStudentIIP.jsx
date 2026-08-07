import { useState } from 'react';
import { generateMultiIIP, downloadPDF } from '../api/client';
import { STANDARDS_DATA, DISABILITIES } from '../data/standards';
import IIPResult from '../components/IIPResult';

// ── AreaBlock: 1 ด้านพัฒนาการ ─────────────────────────────
function AreaBlock({ index, area, onChange, onRemove }) {
  const standards = area.area ? STANDARDS_DATA[area.area] || [] : [];
  const indicators = area.standardId
    ? standards.find(s => s.id === Number(area.standardId))?.indicators || []
    : [];

  const today = new Date().toISOString().split('T')[0];
  const plus90 = new Date(Date.now() + 90 * 864e5).toISOString().split('T')[0];

  return (
    <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-5 border border-orange-200 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-orange-800 flex items-center gap-2">
          <span className="w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">{index + 1}</span>
          ด้านพัฒนาการที่ {index + 1}
          {area.area && <span className="text-sm bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{area.area}</span>}
        </h3>
        {index > 0 && (
          <button onClick={onRemove} className="text-red-400 hover:text-red-600 text-sm flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            ลบด้านนี้
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="label2">ด้านพัฒนาการ *</label>
          <select className="sel2" value={area.area} onChange={e => onChange(index, 'area', e.target.value)}>
            <option value="">-- เลือก --</option>
            {Object.keys(STANDARDS_DATA).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label className="label2">มาตรฐาน *</label>
          <select className="sel2" value={area.standardId} onChange={e => onChange(index, 'standardId', e.target.value)} disabled={!area.area}>
            <option value="">-- เลือก --</option>
            {standards.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label2">ตัวบ่งชี้ *</label>
          <select className="sel2" value={area.indicatorId} onChange={e => onChange(index, 'indicatorId', e.target.value)} disabled={!area.standardId}>
            <option value="">-- เลือก --</option>
            {indicators.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label2">เป้าหมายระยะยาว 1 ปี *</label>
        <textarea className="inp2" rows={2} placeholder="เช่น ภายในวันที่ 31 มีนาคม 2570..." value={area.longTermGoal || ''} onChange={e => onChange(index, 'longTermGoal', e.target.value)} />
      </div>

      {/* จุดประสงค์ของด้านนี้ พร้อมช่วงเวลา */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label2 mb-0">จุดประสงค์เชิงพฤติกรรม *</label>
          <button onClick={() => onChange(index, 'addObjective', null)} className="text-xs text-orange-600 font-semibold hover:text-orange-800">+ เพิ่มข้อ</button>
        </div>
        {(area.objectives || [{ text: '', startDate: today, endDate: plus90 }]).map((obj, oi) => (
          <div key={oi} className="bg-white rounded-lg p-3 mb-2 border border-orange-100 space-y-2">
            <div className="flex gap-2">
              <span className="text-xs font-bold text-orange-500 mt-2 w-5 flex-shrink-0">{oi + 1}.</span>
              <textarea className="inp2 flex-1 mb-0" rows={2} placeholder={`จุดประสงค์ข้อที่ ${oi + 1}...`} value={obj.text}
                onChange={e => onChange(index, 'updateObjective', { oi, key: 'text', val: e.target.value })} />
              {oi > 0 && <button onClick={() => onChange(index, 'removeObjective', oi)} className="text-red-400 hover:text-red-600">✕</button>}
            </div>
            <div className="grid grid-cols-2 gap-2 ml-7">
              <div>
                <label className="text-xs text-gray-500 font-semibold">📅 ช่วงเริ่มต้น</label>
                <input type="date" className="inp2" value={obj.startDate || today}
                  onChange={e => onChange(index, 'updateObjective', { oi, key: 'startDate', val: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-semibold">📅 ช่วงสิ้นสุด</label>
                <input type="date" className="inp2" value={obj.endDate || plus90}
                  onChange={e => onChange(index, 'updateObjective', { oi, key: 'endDate', val: e.target.value })} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main MultiStudentIIP Page ─────────────────────────────
export default function MultiStudentIIP() {
  const today = new Date().toISOString().split('T')[0];
  const plus90 = new Date(Date.now() + 90 * 864e5).toISOString().split('T')[0];

  const [studentInfo, setStudentInfo] = useState({
    studentName: '', disability: '', studentAge: '', studentGrade: '',
    duration: '60', schoolName: localStorage.getItem('school_name') || 'ศูนย์การศึกษาพิเศษ ประจำจังหวัดลำพูน'
  });

  const [areas, setAreas] = useState([
    { area: '', standardId: '', indicatorId: '', longTermGoal: '', objectives: [{ text: '', startDate: today, endDate: plus90 }] }
  ]);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const addArea = () => setAreas(prev => [...prev, {
    area: '', standardId: '', indicatorId: '', longTermGoal: '',
    objectives: [{ text: '', startDate: today, endDate: plus90 }]
  }]);

  const removeArea = (idx) => setAreas(prev => prev.filter((_, i) => i !== idx));

  const updateArea = (idx, key, val) => {
    setAreas(prev => prev.map((a, i) => {
      if (i !== idx) return a;
      if (key === 'addObjective') {
        return { ...a, objectives: [...(a.objectives || []), { text: '', startDate: today, endDate: plus90 }] };
      }
      if (key === 'removeObjective') {
        return { ...a, objectives: (a.objectives || []).filter((_, oi) => oi !== val) };
      }
      if (key === 'updateObjective') {
        const { oi, key: oKey, val: oVal } = val;
        return { ...a, objectives: (a.objectives || []).map((o, j) => j === oi ? { ...o, [oKey]: oVal } : o) };
      }
      // Reset cascades
      if (key === 'area') return { ...a, area: val, standardId: '', indicatorId: '' };
      if (key === 'standardId') return { ...a, standardId: val, indicatorId: '' };
      return { ...a, [key]: val };
    }));
  };

  const handleGenerate = async () => {
    if (!studentInfo.studentName || !studentInfo.disability) {
      setError('กรุณากรอกชื่อนักเรียนและประเภทความพิการ'); return;
    }
    if (!localStorage.getItem('groq_api_key')) {
      setError('กรุณาตั้งค่า Groq API Key'); return;
    }
    const validAreas = areas.filter(a => a.area && a.standardId && a.indicatorId && a.longTermGoal);
    if (!validAreas.length) { setError('กรุณากรอกข้อมูลด้านพัฒนาการอย่างน้อย 1 ด้าน'); return; }

    setLoading(true); setError(''); setResults([]);
    try {
      const areasWithNames = validAreas.map(a => {
        const stds = STANDARDS_DATA[a.area] || [];
        const std = stds.find(s => s.id === Number(a.standardId));
        const ind = (std?.indicators || []).find(i => i.id === a.indicatorId);
        return {
          ...a,
          standardName: std?.name || '',
          indicatorName: ind?.name || '',
          objectives: (a.objectives || []).filter(o => o.text.trim())
        };
      });
      const res = await generateMultiIIP(studentInfo, areasWithNames);
      const mapped = res.data.results.map((r, i) => ({
        ...studentInfo,
        ...areasWithNames[i],
        id: r.planId,
        aiResult: r.aiResult,
        success: r.success,
        error: r.error
      }));
      setResults(mapped);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">สร้างหลายแผนพร้อมกัน</h1>
        <p className="text-gray-500 text-sm mt-1">นักเรียน 1 คน — กำหนดได้หลายด้านพัฒนาการ สร้างแผน IIP แยกต่างหากต่อ 1 ด้าน</p>
      </div>

      {/* ข้อมูลนักเรียน */}
      <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-orange-400 mb-5">
        <h2 className="font-bold text-gray-700 mb-4">👤 ข้อมูลนักเรียน</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div><label className="label2">ชื่อ-นามสกุล *</label>
          <input className="inp2" placeholder="ชื่อ-นามสกุล" value={studentInfo.studentName} onChange={e => setStudentInfo(p => ({...p, studentName: e.target.value}))} /></div>
          <div><label className="label2">ประเภทความพิการ *</label>
          <select className="sel2" value={studentInfo.disability} onChange={e => setStudentInfo(p => ({...p, disability: e.target.value}))}>
            <option value="">-- เลือก --</option>
            {DISABILITIES.map(d => <option key={d} value={d}>{d}</option>)}
          </select></div>
          <div><label className="label2">ระยะเวลาต่อคาบ</label>
          <select className="sel2" value={studentInfo.duration} onChange={e => setStudentInfo(p => ({...p, duration: e.target.value}))}>
            <option value="30">30 นาที</option><option value="45">45 นาที</option>
            <option value="60">60 นาที</option><option value="90">90 นาที</option>
          </select></div>
        </div>
      </div>

      {/* ด้านพัฒนาการ */}
      <div className="space-y-4 mb-5">
        {areas.map((a, i) => (
          <AreaBlock key={i} index={i} area={a} onChange={updateArea} onRemove={() => removeArea(i)} />
        ))}
      </div>

      <button onClick={addArea}
        className="w-full border-2 border-dashed border-orange-300 text-orange-600 py-3 rounded-xl font-semibold hover:bg-orange-50 flex items-center justify-center gap-2 mb-5">
        <span className="text-xl">+</span> เพิ่มด้านพัฒนาการ
      </button>

      {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm mb-4">⚠️ {error}</div>}

      <button onClick={handleGenerate} disabled={loading}
        className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-60">
        {loading ? (
          <><svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Groq AI กำลังสร้างแผน {areas.length} ด้าน...</>
        ) : (
          <><span>⚡</span> สร้างแผน IIP ทั้ง {areas.length} ด้านพัฒนาการ</>
        )}
      </button>

      {/* Results — แยกตามด้านพัฒนาการ */}
      {results.length > 0 && (
        <div className="mt-8 space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="font-bold text-green-700">✅ สร้างแผนเสร็จแล้ว {results.filter(r => r.success !== false).length}/{results.length} ด้าน</p>
          </div>
          {results.map((r, i) => (
            <div key={i}>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">{i + 1}</span>
                <h3 className="font-bold text-lg text-gray-800">แผน IIP — ด้าน{r.area}</h3>
                {r.success === false
                  ? <span className="text-red-600 text-sm">❌ {r.error}</span>
                  : <button onClick={() => downloadPDF(r)} className="ml-auto text-sm text-orange-600 border border-orange-300 px-3 py-1 rounded-lg hover:bg-orange-50 flex items-center gap-1">📄 Export PDF</button>
                }
              </div>
              {r.success !== false && <IIPResult plan={r} onDownloadPDF={() => downloadPDF(r)} compact />}
            </div>
          ))}
        </div>
      )}

      <style>{`
        .label2 { display: block; font-size: 0.8rem; font-weight: 600; color: #4b5563; margin-bottom: 0.2rem; }
        .inp2 { width: 100%; border: 1.5px solid #d1d5db; border-radius: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.875rem; outline: none; font-family: inherit; box-sizing: border-box; }
        .inp2:focus { border-color: #f97316; }
        .sel2 { width: 100%; border: 1.5px solid #d1d5db; border-radius: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.875rem; background: white; outline: none; font-family: inherit; }
        .sel2:disabled { background: #f9fafb; color: #9ca3af; }
      `}</style>
    </div>
  );
}
