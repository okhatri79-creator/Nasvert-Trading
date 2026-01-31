import React, { useState } from 'react';
import { UserRole } from '../types';
import { useNavigate } from 'react-router-dom';

interface AdminLoginProps {
  login: (role: UserRole) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ login }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      login(UserRole.ADMIN);
      navigate('/admin');
    } else {
      setError('Access Denied. Invalid administrative password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#050510] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#0f0f25] border border-gray-800 rounded-3xl p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#8b5cf6]/5 rounded-full blur-3xl"></div>
        
        <div className="text-center mb-10 relative z-10">
          <div className="w-20 h-20 bg-gray-900 border border-gray-800 rounded-3xl flex items-center justify-center font-bold text-[#8b5cf6] text-4xl mx-auto mb-6 shadow-2xl">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Ops Control Center</h1>
          <p className="text-gray-500 text-sm mt-3 font-medium uppercase tracking-wider">Internal Authentication Required</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-8 relative z-10">
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-3 tracking-[0.2em] ml-1">Master Key Entry</label>
            <input 
              type="password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
              className="w-full bg-[#050510] border border-gray-700 rounded-2xl px-6 py-5 text-lg focus:outline-none focus:border-[#8b5cf6] transition-all text-center tracking-[0.5em] text-[#8b5cf6] placeholder-gray-800 shadow-inner"
            />
          </div>

          {error && <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold text-center">{error}</div>}

          <button 
            type="submit"
            className="w-full py-5 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-2xl hover:shadow-xl hover:shadow-purple-500/20 transition-all transform active:scale-[0.98] shadow-lg uppercase tracking-widest text-sm"
          >
            Authenticate Identity
          </button>
        </form>

        <div className="mt-12 text-center relative z-10">
          <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Nasvert Operations &bull; Restricted Access</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;