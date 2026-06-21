// Sidebar.jsx
import React from 'react';
import { LayoutDashboard, Compass, MapPin, PenTool, Database, FileCode, BarChart3, CheckCircle2 } from 'lucide-react';

export default function Sidebar({ currentScreen, setScreen }) {
  const getButtonClass = (screenId) => {
    const base = "w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ";
    if (currentScreen === screenId) {
      return base + "bg-navy-800 text-white shadow-sm";
    }
    return base + "text-slate-600 hover:text-slate-900 hover:bg-slate-100";
  };

  const handleReset = () => {
    if (window.confirm('Reset local state/database to seed data? This clears all updates.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] flex flex-col justify-between py-6 shrink-0">
      <div className="space-y-6 px-4">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-4 mb-2">Driver Flow</p>
          <nav className="space-y-1">
            <button onClick={() => setScreen('dashboard')} className={getButtonClass('dashboard')}>
              <LayoutDashboard className="h-4 w-4" />
              <span>Driver Dashboard</span>
            </button>
            <button onClick={() => setScreen('optimize')} className={getButtonClass('optimize')}>
              <Compass className="h-4 w-4" />
              <span>US21 Route Optimizer</span>
            </button>
            <button onClick={() => setScreen('gps')} className={getButtonClass('gps')}>
              <MapPin className="h-4 w-4" />
              <span>US01 GPS Arrival</span>
            </button>
            <button onClick={() => setScreen('pod')} className={getButtonClass('pod')}>
              <PenTool className="h-4 w-4" />
              <span>US03 Digital POD</span>
            </button>
            <button onClick={() => setScreen('summary')} className={getButtonClass('summary')}>
              <CheckCircle2 className="h-4 w-4" />
              <span>Delivery Summary</span>
            </button>
          </nav>
        </div>

        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-4 mb-2">Management</p>
          <nav className="space-y-1">
            <button onClick={() => setScreen('manager')} className={getButtonClass('manager')}>
              <BarChart3 className="h-4 w-4" />
              <span>Manager Overview</span>
            </button>
            <button onClick={() => setScreen('data')} className={getButtonClass('data')}>
              <Database className="h-4 w-4" />
              <span>Data Verification</span>
            </button>
          </nav>
        </div>

        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-4 mb-2">Classroom Presentation</p>
          <nav className="space-y-1">
            <button onClick={() => setScreen('mapping')} className={getButtonClass('mapping')}>
              <FileCode className="h-4 w-4" />
              <span className="font-semibold text-brand-700">Code ↔ Sequence</span>
            </button>
          </nav>
        </div>
      </div>

      <div className="px-4 mt-auto">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
          <p className="text-[11px] font-semibold text-slate-700">Rahiti HaCity Logistics</p>
          <p className="text-[10px] text-slate-400 mt-1">IS Design Project - Part C</p>
          <button 
            onClick={handleReset}
            className="w-full text-center mt-2 bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded px-2 py-1 text-[10px] font-semibold transition-colors"
          >
            Reset Database State
          </button>
        </div>
      </div>
    </aside>
  );
}
