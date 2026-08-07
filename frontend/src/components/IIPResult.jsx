/**
 * IIPResult — แสดงผลแผน IIP ที่ AI สร้างให้
 * - ตัดส่วน "จุดประสงค์เชิงพฤติกรรม (AI)" ออก
 * - เนื้อหา: เกี่ยวกับทักษะในจุดประสงค์
 * - ขั้นนำ/สอน/สรุป: มีรายละเอียด 1-2 บรรทัด
 * - เทคนิค: กระชับ
 */
export default function IIPResult({ plan, onDownloadPDF, compact = false }) {
  if (!plan?.aiResult) return null;
  const ai = plan.aiResult;
  const fd = d => { try { return new Date(d).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }); } catch(e) { return d || ''; } };

  const Section = ({ title, icon, color = 'orange', children }) => (
    <div className={`rounded-xl p-4 mb-3 bg-gradient-to-br ${color === 'orange' ? 'from-orange-50 to-amber-50 border border-orange-200' : color === 'green' ? 'from-green-50 to-emerald-50 border border-green-200' : color === 'purple' ? 'from-purple-50 to-violet-50 border border-purple-200' : color === 'blue' ? 'from-blue-50 to-sky-50 border border-blue-200' : 'from-gray-50 to-slate-50 border border-gray-200'}`}>
      <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 text-sm">
        <span>{icon}</span>{title}
      </h4>
      {children}
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <h3 className="font-bold text-lg">แผนการสอนเฉพาะบุคคล (IIP)</h3>
          </div>
          <div className="flex gap-2">
            {onDownloadPDF && (
              <button onClick={onDownloadPDF}
                className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1">
                📄 Export PDF
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-y-1 text-sm">
          <div><span className="opacity-80">นักเรียน:</span> <strong>{plan.studentName}</strong></div>
          <div><span className="opacity-80">ประเภท:</span> <strong>{plan.disability}</strong></div>
          <div><span className="opacity-80">ด้านพัฒนาการ:</span> <strong>{plan.area}</strong></div>
          <div><span className="opacity-80">ช่วงเวลา:</span> <strong>{fd(plan.startDate)} — {fd(plan.endDate)}</strong></div>
          <div className="col-span-2 text-xs opacity-80 mt-1">{plan.standardName} | {plan.indicatorName}</div>
        </div>
      </div>

      {/* เป้าหมายระยะยาว */}
      <Section title="เป้าหมายระยะยาว 1 ปี" icon="🎯" color="green">
        <p className="text-sm text-gray-700 leading-relaxed">{plan.longTermGoal}</p>
      </Section>

      {/* จุดประสงค์เชิงพฤติกรรม (จากที่ครูกรอก พร้อมช่วงเวลา) */}
      <Section title="จุดประสงค์เชิงพฤติกรรม" icon="📌" color="purple">
        <div className="space-y-2">
          {(plan.objectives || []).map((obj, i) => {
            const text = typeof obj === 'string' ? obj : obj.text;
            const sd = typeof obj === 'object' ? obj.startDate : null;
            const ed = typeof obj === 'object' ? obj.endDate : null;
            return (
              <div key={i} className="bg-white rounded-lg p-3 border border-purple-100">
                <div className="flex gap-2">
                  <span className="w-5 h-5 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i+1}</span>
                  <p className="text-sm text-gray-700 flex-1">{text}</p>
                </div>
                {sd && ed && (
                  <p className="text-xs text-purple-600 mt-1 ml-7">📅 {fd(sd)} — {fd(ed)}</p>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* เนื้อหา — วิเคราะห์จากจุดประสงค์ */}
      <Section title="เนื้อหา" icon="📖" color="blue">
        <p className="text-sm text-gray-700 leading-relaxed">{ai.content || '-'}</p>
      </Section>

      {/* กิจกรรมการสอน */}
      <Section title="กิจกรรมการสอน" icon="🏫" color="orange">
        <div className="space-y-3">
          <div>
            <p className="font-semibold text-xs text-orange-700 mb-2 uppercase tracking-wide">▶ ขั้นนำ</p>
            <ol className="space-y-2">
              {(ai.intro_activities || []).map((a, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="font-bold text-orange-500 flex-shrink-0">{i+1}.</span>
                  <span>{a}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="border-t border-orange-200 pt-3">
            <p className="font-semibold text-xs text-orange-700 mb-2 uppercase tracking-wide">⚙️ ขั้นสอน</p>
            <ol className="space-y-2">
              {(ai.teaching_activities || []).map((a, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="font-bold text-orange-500 flex-shrink-0">{i+1}.</span>
                  <span>{a}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="border-t border-orange-200 pt-3">
            <p className="font-semibold text-xs text-orange-700 mb-2 uppercase tracking-wide">🏁 ขั้นสรุป</p>
            <p className="text-sm text-gray-700">{ai.conclusion_activities || '-'}</p>
          </div>
        </div>
      </Section>

      {/* เทคนิค + สื่อ */}
      {!compact && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Section title="เทคนิค/วิธีการสอน" icon="🔧" color="gray">
            <ul className="space-y-1">
              {(ai.teaching_methods || []).map((m, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-orange-500">•</span>{m}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="สื่อ/อุปกรณ์/สิ่งอำนวยความสะดวก" icon="📦" color="gray">
            <ul className="space-y-1">
              {(ai.materials || []).map((m, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-teal-500">▪</span>{m}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      )}

      {/* การวัดผล */}
      <Section title="การวัดและประเมินผล" icon="📊" color="blue">
        <p className="text-sm text-gray-700">{ai.assessment || '-'}</p>
      </Section>

      {/* คำแนะนำพิเศษ */}
      {ai.notes && (
        <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border border-yellow-300 rounded-xl p-4">
          <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 text-sm">
            <span>💡</span>คำแนะนำพิเศษสำหรับครู
          </h4>
          <p className="text-sm text-gray-700">{ai.notes}</p>
        </div>
      )}
    </div>
  );
}
