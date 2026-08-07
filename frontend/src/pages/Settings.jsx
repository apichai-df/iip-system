import { useState, useEffect } from 'react';
import axios from 'axios';

const MODELS = [
  { value: 'llama-3.3-70b-versatile', label: '⭐ Llama 3.3 70B Versatile (แนะนำ — ฉลาดที่สุด)' },
  { value: 'llama-3.1-8b-instant', label: '⚡ Llama 3.1 8B Instant (เร็วที่สุด — ประหยัด quota)' },
  { value: 'meta-llama/llama-4-scout-17b-16e-instruct', label: '🦙 Llama 4 Scout 17B (ใหม่ล่าสุด)' },
  { value: 'openai/gpt-oss-120b', label: '🧠 GPT-OSS 120B (ฉลาดมาก)' },
  { value: 'openai/gpt-oss-20b', label: '💡 GPT-OSS 20B (สมดุล)' },
];

export default function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('llama-3.3-70b-versatile');
  const [school, setSchool] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setApiKey(localStorage.getItem('groq_api_key') || '');
    setModel(localStorage.getItem('groq_model') || 'llama-3.3-70b-versatile');
    setSchool(localStorage.getItem('school_name') || '');
  }, []);

  const save = () => {
    if (!apiKey) { setStatus({ type: 'error', msg: 'กรุณากรอก API Key' }); return; }
    localStorage.setItem('groq_api_key', apiKey);
    localStorage.setItem('groq_model', model);
    localStorage.setItem('school_name', school);
    setStatus({ type: 'success', msg: '✅ บันทึกการตั้งค่าเรียบร้อยแล้ว' });
    setTimeout(() => setStatus(null), 3000);
  };

  const testAPI = async () => {
    if (!apiKey) { setStatus({ type: 'error', msg: 'กรุณากรอก API Key ก่อน' }); return; }
    setTesting(true);
    setStatus({ type: 'info', msg: `กำลังทดสอบ ${model}...` });
    try {
      const res = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        model,
        messages: [{ role: 'user', content: 'ตอบสั้นๆ ว่า พร้อมใช้งาน' }],
        max_tokens: 20
      }, { headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' } });
      const reply = res.data?.choices?.[0]?.message?.content || 'ok';
      setStatus({ type: 'success', msg: `✅ ${model} ทำงานได้ปกติ! ตอบว่า: "${reply}"` });
    } catch (e) {
      setStatus({ type: 'error', msg: `❌ ${e.response?.data?.error?.message || e.message}` });
    } finally { setTesting(false); }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">⚙️ ตั้งค่าระบบ AI</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
        <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
          <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">⚡</span>
          ตั้งค่า Groq API Key
        </h2>

        {/* How to */}
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-5">
          <p className="font-bold text-orange-800 mb-2">🔑 วิธีรับ Groq API Key (ฟรี ไม่ต้องใช้บัตรเครดิต)</p>
          <ol className="list-decimal list-inside space-y-1 text-sm text-orange-700">
            <li>ไปที่ <a href="https://console.groq.com/keys" target="_blank" className="underline font-bold">console.groq.com/keys</a></li>
            <li>สมัครสมาชิกด้วย Email หรือ Google</li>
            <li>กด <strong>"Create API Key"</strong></li>
            <li>คัดลอก Key ที่ขึ้นต้นด้วย <code className="bg-orange-100 px-1 rounded">gsk_...</code></li>
          </ol>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">Groq API Key *</label>
            <div className="flex gap-2">
              <input type={showKey ? 'text' : 'password'} className="flex-1 border-1.5 border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                placeholder="gsk_..." value={apiKey} onChange={e => setApiKey(e.target.value)} />
              <button onClick={() => setShowKey(!showKey)} className="px-3 py-2.5 border-2 border-orange-400 text-orange-600 rounded-lg hover:bg-orange-50 text-sm font-semibold">
                {showKey ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">โมเดล AI</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400" value={model} onChange={e => setModel(e.target.value)}>
              {MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <p className="text-xs text-gray-400 mt-1">ระบบจะลองโมเดลอื่นอัตโนมัติหากโมเดลที่เลือกไม่พร้อม</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">ชื่อโรงเรียน/ศูนย์</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400"
              placeholder="เช่น ศูนย์การศึกษาพิเศษ ประจำจังหวัดลำพูน" value={school} onChange={e => setSchool(e.target.value)} />
          </div>

          {status && (
            <div className={`p-3 rounded-lg text-sm ${status.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : status.type === 'error' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-blue-50 border border-blue-200 text-blue-700'}`}>
              {status.msg}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={save} className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 hover:shadow-md">
              💾 บันทึกการตั้งค่า
            </button>
            <button onClick={testAPI} disabled={testing} className="flex-1 border-2 border-orange-400 text-orange-600 py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-orange-50 disabled:opacity-60">
              {testing ? '⏳ กำลังทดสอบ...' : '🧪 ทดสอบ API'}
            </button>
          </div>
        </div>
      </div>

      {/* Quota Info */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="font-bold text-gray-700 mb-3">📊 Groq Free Tier Limits</h2>
        <div className="space-y-2">
          {[
            ['Llama 3.3 70B Versatile', '30 req/min | 1,000 req/day'],
            ['Llama 3.1 8B Instant', '30 req/min | 14,400 req/day'],
            ['Llama 4 Scout 17B', '30 req/min | 1,000 req/day'],
          ].map(([m, l]) => (
            <div key={m} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
              <span className="font-medium text-gray-700">{m}</span>
              <span className="text-gray-500">{l}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">อ้างอิงจาก console.groq.com — ฟรี ไม่ต้องใช้บัตรเครดิต</p>
      </div>
    </div>
  );
}
