// Header.jsx
import React, { useState, useEffect } from 'react';
import { repository } from '../data/repositories';
import { Bell, Truck } from 'lucide-react';

export default function Header({ onLogout }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(repository.getCurrentUser());
    const handleUpdate = () => setUser(repository.getCurrentUser());
    window.addEventListener('database-updated', handleUpdate);
    return () => window.removeEventListener('database-updated', handleUpdate);
  }, []);

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center space-x-3">
        {/* Simple truck/furniture logistics logo mark */}
        <div className="bg-slate-900 p-2 rounded-lg text-white flex items-center justify-center">
          <Truck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center">
            City Logistics
            <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-gray-200">
              Rahiti HaCity
            </span>
          </h1>
          <p className="text-[10px] text-slate-400">Furniture Delivery Operations</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-50 transition-colors">
          <Bell className="h-4 w-4" />
        </button>
        
        {user ? (
          <div className="flex items-center space-x-3 border-l border-slate-200 pl-4">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-800">{user.name}</p>
              <p className="text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-200 px-1.5 py-0.2 rounded inline-block">
                {user.role}
              </p>
            </div>
            <div className="h-8 w-8 bg-brand-100 border border-brand-200 rounded-full flex items-center justify-center text-brand-700 text-xs font-bold">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <button
              onClick={onLogout}
              className="text-xs text-red-600 hover:underline hover:text-red-700 ml-2"
            >
              Sign out
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-400">Not Authenticated</p>
        )}
      </div>
    </header>
  );
}
