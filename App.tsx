
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { User, UserRole, Signal, SignalStatus } from './types';
import { INITIAL_SIGNALS } from './constants';
import { fetchLivePrices } from './services/marketService';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import AdminPanel from './pages/AdminPanel';
import Pricing from './pages/Pricing';
import AdminLogin from './pages/AdminLogin';
import LoginPage from './pages/LoginPage';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [signals, setSignals] = useState<Signal[]>(INITIAL_SIGNALS);
  const [notifications, setNotifications] = useState<number>(0);
  const [marketConnected, setMarketConnected] = useState(false);
  
  const signalsRef = useRef<Signal[]>(signals);

  useEffect(() => {
    signalsRef.current = signals;
  }, [signals]);

  useEffect(() => {
    setMarketConnected(true);
    const interval = setInterval(async () => {
      try {
        const updated = await fetchLivePrices(signalsRef.current);
        setSignals(updated);
      } catch (err) {
        console.error("Market loop error:", err);
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const login = (role: UserRole, userData?: { name: string; email: string; phone?: string }) => {
    setUser({
      id: 'user_' + Math.random().toString(36).substr(2, 5),
      name: userData?.name || (role === UserRole.ADMIN ? 'Admin User' : role === UserRole.PREMIUM ? 'Premium Trader' : 'Free Member'),
      role,
      email: userData?.email || (role === UserRole.ADMIN ? 'admin@nasvert.com' : 'user@nasvert.com'),
      joinedDate: new Date().toISOString().split('T')[0]
    });
  };

  const logout = () => {
    setUser(null);
  };

  const addSignal = (newSignal: Signal) => {
    setSignals(prev => [newSignal, ...prev]);
    setNotifications(prev => prev + 1);
  };

  const updateSignalStatus = (id: string, status: SignalStatus) => {
    setSignals(prev => prev.map(s => s.id === id ? { ...s, status } : s));
  };

  const deleteSignal = (id: string) => {
    setSignals(prev => prev.filter(s => s.id !== id));
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar 
          user={user} 
          logout={logout} 
          notifications={notifications} 
          clearNotifications={() => setNotifications(0)} 
          marketConnected={marketConnected}
        />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<LoginPage login={login} />} />
            
            <Route 
              path="/dashboard" 
              element={user ? <Dashboard signals={signals} user={user} /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/history" 
              element={user ? <History signals={signals} user={user} /> : <Navigate to="/login" replace />} 
            />
            
            <Route path="/pricing" element={<Pricing user={user} onUpgrade={() => login(UserRole.PREMIUM)} />} />
            <Route path="/ops-portal-login" element={<AdminLogin login={login} />} />
            
            <Route path="/admin" element={
              user?.role === UserRole.ADMIN 
                ? <AdminPanel signals={signals} onAdd={addSignal} onUpdateStatus={updateSignalStatus} onDelete={deleteSignal} /> 
                : <Navigate to={user ? "/dashboard" : "/login"} replace />
            } />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

interface NavbarProps {
  user: User | null;
  logout: () => void;
  notifications: number;
  clearNotifications: () => void;
  marketConnected: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ user, logout, notifications, clearNotifications, marketConnected }) => {
  const location = useLocation();

  return (
    <nav className="border-b border-gray-800 bg-[#0a0a20] px-4 md:px-8 py-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] rounded flex items-center justify-center font-bold text-white transition-transform group-hover:scale-110 shadow-lg shadow-purple-500/20">N</div>
            <span className="text-xl font-bold tracking-tight text-white">NASVERT</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6">
            <Link to="/dashboard" className={`text-sm font-medium transition-colors ${location.pathname === '/dashboard' ? 'text-[#8b5cf6]' : 'text-gray-400 hover:text-white'}`}>Dashboard</Link>
            <Link to="/history" className={`text-sm font-medium transition-colors ${location.pathname === '/history' ? 'text-[#8b5cf6]' : 'text-gray-400 hover:text-white'}`}>History</Link>
            <Link to="/pricing" className={`text-sm font-medium transition-colors ${location.pathname === '/pricing' ? 'text-[#8b5cf6]' : 'text-gray-400 hover:text-white'}`}>Pricing</Link>
            {user?.role === UserRole.ADMIN && (
              <Link to="/admin" className={`text-sm font-medium transition-colors ${location.pathname === '/admin' ? 'text-[#8b5cf6]' : 'text-gray-400 hover:text-white'}`}>Admin Panel</Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 mr-4 px-3 py-1 bg-black/20 rounded-full border border-gray-800">
            <div className={`w-1.5 h-1.5 rounded-full ${marketConnected ? 'bg-[#3b82f6] animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{marketConnected ? 'Market Live' : 'Connecting...'}</span>
          </div>

          {user ? (
            <div className="flex items-center gap-4">
              <button onClick={clearNotifications} className="relative p-2 text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                {notifications > 0 && <span className="absolute top-1 right-1 w-4 h-4 bg-purple-500 rounded-full text-[10px] flex items-center justify-center text-white border-2 border-[#161a1e]">{notifications}</span>}
              </button>
              <div className="flex items-center gap-3 bg-gray-800/50 rounded-full pl-3 pr-1 py-1 border border-gray-700">
                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold text-white leading-none">{user.name}</span>
                  <span className="text-[10px] text-[#8b5cf6] uppercase font-bold tracking-wider">{user.role}</span>
                </div>
                <button onClick={logout} className="p-2 rounded-full hover:bg-gray-700 text-gray-400 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="px-4 py-2 text-sm text-gray-400 hover:text-white font-medium transition-colors">Log In</Link>
              <Link to="/login?mode=signup" className="px-4 py-2 text-sm bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white rounded font-bold hover:shadow-lg hover:shadow-purple-500/20 transition-all">Join Now</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const Footer: React.FC = () => (
  <footer className="bg-[#0a0a20] border-t border-gray-800 py-12 px-4 mt-auto">
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] rounded flex items-center justify-center font-bold text-white">N</div>
            <span className="text-xl font-bold tracking-tight text-white">NASVERT</span>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed">
            Nasvert delivers high-precision trading signals for the modern investor. Our platform leverages institutional data and AI analysis to give you the competitive edge.
          </p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Platform</h4>
          <ul className="space-y-3">
            <li><Link to="/dashboard" className="text-gray-500 hover:text-white text-sm transition-colors">Dashboard</Link></li>
            <li><Link to="/history" className="text-gray-500 hover:text-white text-sm transition-colors">Signal History</Link></li>
            <li><Link to="/pricing" className="text-gray-500 hover:text-white text-sm transition-colors">Pricing Plans</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Resources</h4>
          <ul className="space-y-3">
            <li><Link to="/ops-portal-login" className="text-gray-500 hover:text-[#8b5cf6] text-sm transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              Staff Portal
            </Link></li>
            <li><a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Risk Disclosure</a></li>
            <li><a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">API Docs</a></li>
          </ul>
        </div>
      </div>
      
      <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-gray-600">© 2024 Nasvert Intelligence. All rights reserved. High-risk investment warning.</p>
        <div className="flex gap-6">
          <a href="#" className="text-gray-600 hover:text-white text-xs transition-colors">Privacy Policy</a>
          <a href="#" className="text-gray-600 hover:text-white text-xs transition-colors">Terms of Service</a>
        </div>
      </div>
    </div>
  </footer>
);

export default App;
