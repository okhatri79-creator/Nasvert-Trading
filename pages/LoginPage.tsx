
import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { useNavigate, useLocation } from 'react-router-dom';

interface LoginPageProps {
  login: (role: UserRole, data?: { name: string; email: string; phone?: string }) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ login }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'signup') {
      setIsSignUp(true);
    } else {
      setIsSignUp(false);
    }
  }, [location]);

  const handleGoogleLogin = () => {
    setIsGoogleLoading(true);
    setError('');
    
    setTimeout(() => {
      setIsGoogleLoading(false);
      login(UserRole.FREE, { 
        name: 'Google Trader', 
        email: 'google.user@gmail.com' 
      });
      navigate('/dashboard');
    }, 1500);
  };

  const handleDemoAdmin = () => {
    login(UserRole.ADMIN, { name: 'Demo Admin', email: 'admin@nasvert.com' });
    navigate('/admin');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const ADMIN_EMAIL = 'admin@nasvert.com';
    const ADMIN_PASSWORD = 'Admin@Nasvert2025';

    if (!isSignUp && email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
      login(UserRole.ADMIN, { name: 'Super Admin', email: ADMIN_EMAIL });
      navigate('/admin');
      return;
    }

    if (isSignUp) {
      if (!email || !password || !fullName || !phone) {
        setError('All fields are required.');
        return;
      }
      login(UserRole.FREE, { name: fullName, email, phone });
      navigate('/dashboard');
    } else {
      if (!email || !password) {
        setError('Please enter your credentials.');
        return;
      }
      login(UserRole.FREE, { name: 'Member', email });
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#0f0f25] border border-gray-800 rounded-3xl p-8 shadow-2xl transition-all duration-300">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] rounded-2xl flex items-center justify-center font-bold text-white text-3xl mx-auto mb-6 shadow-xl shadow-purple-500/10">N</div>
          <h1 className="text-3xl font-bold text-white">{isSignUp ? 'Create Account' : 'Welcome Back'}</h1>
          <p className="text-gray-500 text-sm mt-2">
            {isSignUp ? 'Join Nasvert professional network' : 'Log in to your Nasvert trading account'}
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <button 
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading}
            className="w-full flex items-center justify-center gap-3 py-3.5 bg-white text-black font-bold rounded-xl hover:bg-gray-100 transition-all transform active:scale-95 shadow-lg relative overflow-hidden"
          >
            {isGoogleLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                <span className="text-sm">Connecting...</span>
              </div>
            ) : (
              <span className="text-sm">Continue with Google</span>
            )}
          </button>
          
          {!isSignUp && (
            <button 
              onClick={handleDemoAdmin}
              className="w-full flex items-center justify-center gap-3 py-3 bg-[#8b5cf6]/10 text-[#8b5cf6] border border-[#8b5cf6]/20 font-bold rounded-xl hover:bg-[#8b5cf6] hover:text-white transition-all text-xs uppercase tracking-widest"
            >
              Demo Admin Access
            </button>
          )}
        </div>

        <div className="relative mb-8 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-800"></div>
          </div>
          <span className="relative bg-[#0f0f25] px-4 text-[10px] text-gray-600 font-bold uppercase tracking-widest">or with email</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold text-center">{error}</div>}
          <div className="space-y-4">
            {isSignUp && (
              <input 
                type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name"
                className="w-full bg-[#050510] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#8b5cf6] transition-all"
              />
            )}
            <input 
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address"
              className="w-full bg-[#050510] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#8b5cf6] transition-all"
            />
            {isSignUp && (
              <input 
                type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number"
                className="w-full bg-[#050510] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#8b5cf6] transition-all"
              />
            )}
            <input 
              type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password"
              className="w-full bg-[#050510] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#8b5cf6] transition-all"
            />
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-xl hover:shadow-xl hover:shadow-purple-500/10 transition-all transform active:scale-95 text-sm"
          >
            {isSignUp ? 'Register Account' : 'Log In'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-800 text-center">
          <p className="text-sm text-gray-400">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => setIsSignUp(!isSignUp)} className="text-[#8b5cf6] font-bold hover:underline">
              {isSignUp ? 'Log in here' : 'Get started free'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
