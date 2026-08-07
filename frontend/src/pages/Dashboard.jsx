import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlans } from '../api/client';

export default function Dashboard() {
  const nav = useNavigate();
  const [stats, setStats] = useState({ total: 0, students: 0, today: 0 });
  const [recent, setRecent] = useState([]);
  const apiKey = localStorage.getItem('groq_api_key');

  useEffect(() => {
    getPlans({ limit: 5 }).then(res => {
      const plans = res.data.data || [];
      const today = new Date().toDateString();
      setStats({ total: plans.length, students: new Set(plans.map(p => p.student_name)).size, today: plans.filter(p => new Date(p.created_at).toDateString() === today).length });
      setRecent(plans);
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'แผน IIP ทั้งหมด', value: stats.total, color: 'orange', icon: '📋' },
    { label: 'นักเรียนที่มีแผน', value: stats.students, color: 'green', icon: '👥' },
    { label: 'แผนสร้างวันนี้', value: stats.today, color: 'purple', icon: '✨' },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {!apiKey && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 flex items-center justify-between">
          <p className="text-orange-700 font-medium">⚠️ ยังไม่ได้ตั้งค่า Groq API Key</p>
          <button onClick={() => nav('/settings')} className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-600">ตั้งค่าเลย</button>
        </div>
      )}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm">
            <p className="text-gray-500 text-sm">{c.icon} {c.label}</p>
            <p className="text-3xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[{ to: '/create', icon: '✨', label: 'สร้างแผน IIP', sub: 'ด้วย Groq AI', color: 'from-orange-500 to-red-500' }, { to: '/multi', icon: '📚', label: 'สร้างหลายแผน', sub: 'หลายด้านพัฒนาการ', color: 'from-green-600 to-green-700' }, { to: '/history', icon: '🗂️', label: 'คลังแผน IIP', sub: 'ค้นหาและจัดการ', color: 'from-purple-600 to-purple-700' }].map(b => (
          <button key={b.to} onClick={() => nav(b.to)} className={`bg-gradient-to-br ${b.color} text-white rounded-xl p-5 text-left hover:shadow-lg transition-all`}>
            <div className="text-2xl mb-2">{b.icon}</div>
            <p className="font-bold">{b.label}</p>
            <p className="text-sm opacity-80">{b.sub}</p>
          </button>
        ))}
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">แผน IIP ล่าสุด</h2>
          <button onClick={() => nav('/history')} className="text-orange-600 text-sm hover:underline">ดูทั้งหมด →</button>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p className="text-4xl mb-2">📋</p>
            <p>ยังไม่มีแผน IIP</p>
            <button onClick={() => nav('/create')} className="mt-3 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-semibold">สร้างแผน IIP แรก</button>
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-orange-50 transition-colors cursor-pointer">
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{p.student_name}</p>
                  <p className="text-xs text-gray-500">{p.disability} • {p.area}</p>
                </div>
                <span className="text-xs text-gray-400">{new Date(p.created_at).toLocaleDateString('th-TH')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
