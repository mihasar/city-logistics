// Login.jsx
import React, { useState } from 'react';
import { repository } from '../data/repositories';
import { Truck, Lock, User as UserIcon } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Driver');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!userId || !password) {
      setError('Please enter user ID and password.');
      return;
    }

    const users = repository.getUsers();
    const matchedUser = users.find(
      (u) => u.userId.toLowerCase() === userId.toLowerCase() && 
             u.password === password && 
             u.role === role
    );

    if (matchedUser) {
      // Set active user
      repository.setCurrentUser(matchedUser);
      // Trigger log
      repository.addEvidenceLog('User login', `${matchedUser.name} logged in as ${matchedUser.role}.`);
      onLoginSuccess(matchedUser);
    } else {
      setError('Login failed. Check your details.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Simple Branding logo */}
        <div className="flex justify-center">
          <div className="bg-slate-900 p-3 rounded-xl text-white">
            <Truck className="h-10 w-10" />
          </div>
        </div>
        
        <h2 className="mt-4 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          City Logistics
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Driver Delivery Operations System & Manager Dashboard
        </p>
        <p className="text-center text-xs font-semibold text-brand-700 mt-1 bg-brand-50 inline-block px-2.5 py-0.5 rounded border border-brand-200 mx-auto w-fit">
          Rahiti HaCity
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm rounded-lg sm:px-10 border border-slate-200">
          <form className="space-y-6" onSubmit={handleLogin}>
            
            {error && (
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <p className="text-xs text-red-600 font-semibold">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="user-id" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                User ID / Email
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="h-4 w-4" />
                </div>
                <input
                  id="user-id"
                  name="userId"
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. david_cohen, lior_mizrahi"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="e.g. driver123, manager123"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Role Selection
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {['Driver', 'Logistics Manager', 'Admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 px-3 border rounded text-xs font-medium text-center transition-colors ${
                      role === r
                        ? 'bg-navy-800 border-navy-800 text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-brand hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
              >
                Login
              </button>
            </div>
          </form>

          {/* Classroom quick info credentials panel */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Classroom Demo Logins</h4>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-200">
              <div>
                <p className="font-semibold text-slate-700">Driver Account:</p>
                <p>ID: <span className="font-mono">david_cohen</span></p>
                <p>Pass: <span className="font-mono">driver123</span></p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Manager Account:</p>
                <p>ID: <span className="font-mono">lior_mizrahi</span></p>
                <p>Pass: <span className="font-mono">manager123</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
