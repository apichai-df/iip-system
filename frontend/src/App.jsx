import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Dashboard from './pages/Dashboard';
import CreateIIP from './pages/CreateIIP';
import MultiStudentIIP from './pages/MultiStudentIIP';
import History from './pages/History';
import Settings from './pages/Settings';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊', exact: true },
  { to: '/create', label: 'สร้างแผน IIP', icon: '✨' },
  { to: '/multi', label: 'หลายแผนพร้อมกัน', icon: '📚' },
  { to: '/history', label: 'คลังแผน IIP', icon: '🗂️' },
  { to: '/settings', label: 'ตั้งค่า AI', icon: '⚙️' },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Overlay mobile */}
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white flex flex-col z-40 transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:h-auto`}>
        {/* Logo */}
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-xl">⚡</div>
            <div>
              <p className="font-bold text-sm">AI IIP Generator</p>
              <span className="text-xs bg-gradient-to-r from-orange-500 to-red-500 px-2 py-0.5 rounded-full">Groq AI</span>
            </div>
          </div>
        </div>
        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-orange-500 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
              }
              onClick={onClose}>
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700 text-gray-500 text-xs text-center">
          ศูนย์การศึกษาพิเศษ ประจำจังหวัดลำพูน © 2569
        </div>
      </aside>
    </>
  );
}

function Header({ onMenuClick }) {
  const loc = useLocation();
  const current = navItems.find(n => n.to === loc.pathname);
  const apiKey = localStorage.getItem('groq_api_key');
  return (
    <header className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-20 shadow-lg">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="p-2 rounded-lg hover:bg-gray-800 lg:hidden">☰</button>
        <h1 className="font-bold text-base">{current?.label || 'IIP Generator'}</h1>
      </div>
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${apiKey ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
          {apiKey ? '⚡ Groq พร้อมใช้งาน' : 'ยังไม่ได้ตั้งค่า'}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-gray-50 font-sarabun">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/create" element={<CreateIIP />} />
              <Route path="/multi" element={<MultiStudentIIP />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
