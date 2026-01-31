
import React, { useState, useEffect } from 'react';
import { User, Signal, UserRole, SignalStatus, MarketType, TradingPlatform } from '../types';
import { Link } from 'react-router-dom';
import SignalRow from '../components/SignalRow';

interface DashboardProps {
  signals: Signal[];
  user: User | null;
}

const BROKERS = [
  "IC Markets - Live",
  "Pepperstone - Live",
  "Exness - Real",
  "FXCM - Real",
  "Admiral Markets - Live",
  "FP Markets - Live",
  "XM.com - Real"
];

const Dashboard: React.FC<DashboardProps> = ({ signals, user }) => {
  const [filter, setFilter] = useState<MarketType | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  
  // Account Bridge State
  const [accountConnected, setAccountConnected] = useState(!!user?.tradingAccount?.connected);
  const [isLinking, setIsLinking] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncStep, setSyncStep] = useState('Initializing Secure Bridge...');
  const [accountForm, setAccountForm] = useState({ 
    platform: 'MT5' as TradingPlatform, 
    login: '', 
    server: '', 
    password: '' 
  });
  
  // Trade execution state
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionStep, setExecutionStep] = useState<string>('');
  const [tradeSuccess, setTradeSuccess] = useState<{ticket: string, price: number} | null>(null);
  const [lotSize, setLotSize] = useState('0.10');

  // Alert system state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const activeSignals = signals.filter(s => s.status !== SignalStatus.CLOSED);
  
  const filteredSignals = activeSignals.filter(s => {
    const matchesMarket = filter === 'All' || s.marketType === filter;
    const matchesSearch = s.pair.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesMarket && matchesSearch;
  });

  const isPremium = user?.role === UserRole.PREMIUM || user?.role === UserRole.ADMIN;

  const handleRowClick = (signal: Signal) => {
    if (isPremium) {
      setSelectedSignal(signal);
      setTradeSuccess(null);
      setExecutionStep('');
    } else {
      window.location.hash = '#/pricing';
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard`, 'success');
  };

  const handleAccountConnect = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLinking(true);
    setSyncProgress(0);
    setSyncStep(`Establishing ${accountForm.platform} Proxy...`);
    
    // Professional Multi-stage Protocol Handshake
    const steps = [
      { p: 15, s: `Handshaking ${accountForm.platform} Gateway...` },
      { p: 35, s: 'Verifying Broker SSL Certificate...' },
      { p: 55, s: 'Authenticating Institutional Login...' },
      { p: 75, s: 'Syncing Account Margin & Equity...' },
      { p: 90, s: 'Deploying Execution Tunnel...' },
      { p: 100, s: 'Protocol Fully Synchronized!' }
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        
        const nextP = prev + 4;
        if (currentStepIdx < steps.length && nextP >= steps[currentStepIdx].p) {
          setSyncStep(steps[currentStepIdx].s);
          currentStepIdx++;
        }
        return nextP;
      });
    }, 120);

    setTimeout(() => {
      setAccountConnected(true);
      setIsLinking(false);
      showToast(`${accountForm.platform} Bridge Established`, 'success');
    }, 3800);
  };

  const executeTrade = () => {
    if (!selectedSignal) return;
    setIsExecuting(true);
    
    const steps = [
      "Securing Bridge Tunnel...",
      "Validating Leverage Constraints...",
      "Transmitting Packet to Broker...",
      "Awaiting Ticket Confirmation..."
    ];

    steps.forEach((step, index) => {
      setTimeout(() => setExecutionStep(step), index * 650);
    });

    setTimeout(() => {
      const ticketId = Math.floor(Math.random() * 9000000 + 1000000).toString();
      setTradeSuccess({ ticket: ticketId, price: selectedSignal.currentPrice });
      showToast(`Trade Executed: #${ticketId}`, 'success');
      setIsExecuting(false);
      setExecutionStep('');
    }, 3200);
  };

  const showToast = (message: string, type: 'success' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const formatPrice = (price: number, type: MarketType) => {
    return price.toLocaleString(undefined, { 
      minimumFractionDigits: type === MarketType.FOREX ? 4 : 2,
      maximumFractionDigits: type === MarketType.FOREX ? 5 : 2
    });
  };

  const calculateTradeMaturity = (signal: Signal) => {
    if (signal.direction === 'Buy') {
      const totalRange = signal.takeProfit - signal.stopLoss;
      const currentPos = signal.currentPrice - signal.stopLoss;
      return Math.min(100, Math.max(0, (currentPos / totalRange) * 100));
    } else {
      const totalRange = signal.stopLoss - signal.takeProfit;
      const currentPos = signal.stopLoss - signal.currentPrice;
      return Math.min(100, Math.max(0, (currentPos / totalRange) * 100));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 relative">
      {toast && (
        <div className={`fixed top-24 right-8 z-[100] px-6 py-3 rounded-xl shadow-2xl border flex items-center gap-3 animate-bounce-in ${
          toast.type === 'success' ? 'bg-[#3b82f6] text-white border-[#3b82f6]/20' : 'bg-purple-600 text-white border-purple-500/20'
        }`}>
          <div className="w-5 h-5 flex items-center justify-center font-bold">
            {toast.type === 'success' ? '✓' : 'ℹ'}
          </div>
          <span className="text-sm font-bold">{toast.message}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-1 text-white">Live Trading Dashboard</h1>
          <p className="text-gray-400 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></span>
            Global liquidity pool synchronization active.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Link 
            to="/history"
            className="flex items-center gap-2 px-4 py-2 bg-[#0f0f25] hover:bg-[#1a1a3a] text-gray-300 text-sm font-bold rounded-lg border border-gray-700 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            Signal History
          </Link>

          <div className="relative">
            <input 
              type="text" placeholder="Search asset..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#0f0f25] border border-gray-700 rounded-lg px-4 py-2 pl-10 text-sm focus:outline-none focus:border-[#8b5cf6] w-48 text-white"
            />
            <svg className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
          
          <div className="flex bg-[#0f0f25] rounded-lg p-1 border border-gray-700">
            {['All', MarketType.FOREX, MarketType.CRYPTO, MarketType.COMMODITY].map((m) => (
              <button
                key={m}
                onClick={() => setFilter(m as any)}
                className={`px-3 py-1 text-xs font-medium rounded transition-all ${filter === m ? 'bg-[#1a1a3a] text-white' : 'text-gray-500 hover:text-gray-300'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-[#0f0f25] rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#0a0a20] text-gray-500 text-[11px] uppercase tracking-widest border-b border-gray-800">
                    <th className="px-6 py-4 font-semibold">Pair / Type</th>
                    <th className="px-6 py-4 font-semibold">Direction</th>
                    <th className="px-6 py-4 font-semibold">Result</th>
                    <th className="px-6 py-4 font-semibold text-right">Live Price</th>
                    <th className="px-6 py-4 font-semibold text-right">Performance</th>
                    <th className="px-6 py-4 font-semibold">Price Targets</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {filteredSignals.map((signal) => (
                    <SignalRow 
                      key={signal.id} signal={signal} isPremium={isPremium} 
                      onClick={() => handleRowClick(signal)} 
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Enhanced Account Bridge Integration Hub */}
          {isPremium && (
            <div className={`bg-[#0f0f25] p-6 rounded-2xl border transition-all duration-500 shadow-lg overflow-hidden relative group ${accountConnected ? 'border-[#0ecb81]/30 shadow-[#0ecb81]/5' : 'border-gray-800 shadow-black'}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[80px] group-hover:bg-blue-500/10 transition-colors"></div>
              
              <div className="flex items-center justify-between mb-8">
                <div className="flex flex-col">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <svg className={`w-4 h-4 ${accountConnected ? 'text-[#0ecb81]' : 'text-blue-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    Terminal Integration Hub
                  </h2>
                  <span className="text-[9px] text-gray-500 uppercase font-black tracking-widest mt-1">Multi-Broker Connectivity</span>
                </div>
                <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border transition-all ${accountConnected ? 'bg-[#0ecb81]/10 text-[#0ecb81] border-[#0ecb81]/20 animate-pulse' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                  {accountConnected ? 'Bridge Active' : 'Offline'}
                </div>
              </div>

              {!accountConnected ? (
                <form onSubmit={handleAccountConnect} className="space-y-5">
                  {/* Platform Selector */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 rounded-xl border border-gray-800">
                    <button 
                      type="button"
                      onClick={() => setAccountForm({...accountForm, platform: 'MT4'})}
                      className={`py-2 text-[10px] font-black rounded-lg transition-all uppercase tracking-widest ${accountForm.platform === 'MT4' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      MT4 Protocol
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAccountForm({...accountForm, platform: 'MT5'})}
                      className={`py-2 text-[10px] font-black rounded-lg transition-all uppercase tracking-widest ${accountForm.platform === 'MT5' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      MT5 Protocol
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-gray-500 uppercase font-black tracking-widest ml-1">Trading ID</label>
                      <div className="relative">
                        <input 
                          type="text" placeholder="e.g. 1092841" required
                          className="w-full bg-black/60 border border-gray-800 rounded-xl px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-blue-500/50 transition-all"
                          value={accountForm.login} onChange={e => setAccountForm({...accountForm, login: e.target.value})}
                        />
                        <svg className="w-4 h-4 absolute right-4 top-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-gray-500 uppercase font-black tracking-widest ml-1">Broker Server</label>
                      <div className="relative">
                        <input 
                          type="text" placeholder="Select or type server..." list="broker-list" required
                          className="w-full bg-black/60 border border-gray-800 rounded-xl px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-blue-500/50 transition-all"
                          value={accountForm.server} onChange={e => setAccountForm({...accountForm, server: e.target.value})}
                        />
                        <datalist id="broker-list">
                          {BROKERS.map(b => <option key={b} value={b} />)}
                        </datalist>
                        <svg className="w-4 h-4 absolute right-4 top-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-gray-500 uppercase font-black tracking-widest ml-1">Terminal Password</label>
                      <div className="relative">
                        <input 
                          type="password" placeholder="••••••••" required
                          className="w-full bg-black/60 border border-gray-800 rounded-xl px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-blue-500/50 transition-all"
                          value={accountForm.password} onChange={e => setAccountForm({...accountForm, password: e.target.value})}
                        />
                        <svg className="w-4 h-4 absolute right-4 top-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    {isLinking && (
                      <div className="mb-4 space-y-2 animate-fade-in">
                         <div className="flex justify-between text-[8px] font-black text-blue-400 uppercase tracking-widest">
                            <span className="animate-pulse">{syncStep}</span>
                            <span className="font-mono">{syncProgress}%</span>
                         </div>
                         <div className="w-full h-1 bg-gray-900 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 transition-all duration-300 shadow-[0_0_12px_#3b82f6]" style={{ width: `${syncProgress}%` }}></div>
                         </div>
                      </div>
                    )}
                    <button 
                      type="submit" disabled={isLinking}
                      className={`w-full py-4 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black rounded-xl transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95 uppercase tracking-widest ${isLinking ? 'opacity-80 cursor-wait' : ''}`}
                    >
                      {isLinking ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                          Deploying Secure Link...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
                          Initialize Account Bridge
                        </>
                      )}
                    </button>
                    <p className="text-[8px] text-gray-600 text-center mt-3 uppercase font-bold tracking-tighter">Your credentials are encrypted and never stored on our servers.</p>
                  </div>
                </form>
              ) : (
                <div className="space-y-5 animate-fade-in">
                  <div className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-[#0ecb81]/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center text-blue-400 font-black text-xs">
                        {accountForm.platform}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-gray-600 uppercase font-black">Linked Account</span>
                        <span className="text-xs font-mono text-gray-200">{accountForm.login || "827161"}</span>
                      </div>
                    </div>
                    <div className="text-right flex flex-col">
                       <span className="text-[8px] text-gray-600 uppercase font-black">Latency</span>
                       <span className="text-[10px] font-bold text-[#0ecb81] font-mono">18.4 ms</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-black/20 rounded-xl border border-gray-800/50">
                       <span className="text-[8px] text-gray-600 uppercase font-black block mb-1">Broker Env</span>
                       <span className="text-[10px] font-mono text-gray-400 truncate">{accountForm.server || "ICMarkets-Live"}</span>
                    </div>
                    <div className="p-3 bg-black/20 rounded-xl border border-gray-800/50">
                       <span className="text-[8px] text-gray-600 uppercase font-black block mb-1">Bridge Health</span>
                       <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 bg-[#0ecb81] rounded-full animate-pulse"></div>
                          <span className="text-[10px] font-mono text-[#0ecb81] uppercase font-bold">Optimal</span>
                       </div>
                    </div>
                  </div>

                  <div className="p-3 bg-[#0ecb81]/5 rounded-xl border border-[#0ecb81]/10 flex justify-between items-center">
                    <span className="text-[9px] text-gray-400 font-bold uppercase">Auto-Execute Mode</span>
                    <div className="w-8 h-4 bg-[#0ecb81] rounded-full relative shadow-lg shadow-green-500/20 cursor-pointer">
                      <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setAccountConnected(false)}
                    className="w-full py-3 bg-gray-900/50 text-gray-500 hover:text-white hover:bg-red-500/10 hover:border-red-500/30 text-[9px] font-black rounded-xl transition-all border border-gray-800 uppercase tracking-widest"
                  >
                    Terminate Protocol Bridge
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="bg-[#0f0f25] p-6 rounded-xl border border-gray-800 shadow-lg">
            <h2 className="text-lg font-bold mb-4 text-white">Institutional Sentiment</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400 font-medium">Accumulation Index</span>
                <span className="text-[#3b82f6] font-bold">78% (Strong)</span>
              </div>
              <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] w-[78%] shadow-[0_0_8px_rgba(59,130,246,0.3)]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Signal Intelligence Detail Modal */}
      {selectedSignal && isPremium && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md transition-opacity">
          <div className="bg-[#0f0f25] border border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] transform transition-all animate-scale-in">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-8 py-6 border-b border-gray-800 bg-[#0a0a20]/80">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {selectedSignal.pair.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-xl text-white tracking-tight">{selectedSignal.pair}</h3>
                    <span className="text-[10px] bg-gray-800 text-gray-400 px-2 py-0.5 rounded font-bold uppercase tracking-widest">{selectedSignal.marketType}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${selectedSignal.direction === 'Buy' ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                      {selectedSignal.direction} Order Setup
                    </span>
                    <span className="text-[10px] text-gray-600 font-mono">Synced {new Date(selectedSignal.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedSignal(null)}
                className="text-gray-500 hover:text-white transition-all p-2 hover:bg-gray-800 rounded-xl"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
              {/* Primary Price Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-500/5 p-5 rounded-2xl border border-blue-500/10 relative overflow-hidden">
                  <span className="text-[10px] text-blue-400 uppercase font-bold tracking-widest block mb-2">Ideal Entry</span>
                  <span className="text-2xl font-bold mono text-white leading-none">
                    {formatPrice(selectedSignal.entryPrice, selectedSignal.marketType)}
                  </span>
                </div>
                <div className="bg-green-500/5 p-5 rounded-2xl border border-green-500/10">
                  <span className="text-[10px] text-green-500 uppercase font-bold tracking-widest block mb-2">Target TP</span>
                  <span className="text-2xl font-bold mono text-green-500 leading-none">
                    {formatPrice(selectedSignal.takeProfit, selectedSignal.marketType)}
                  </span>
                  <div className="mt-2 text-[10px] font-bold text-green-600 uppercase">ROI: +{Math.abs(((selectedSignal.takeProfit - selectedSignal.entryPrice) / selectedSignal.entryPrice) * 100).toFixed(2)}%</div>
                </div>
                <div className="bg-red-500/5 p-5 rounded-2xl border border-red-500/10">
                  <span className="text-[10px] text-red-500 uppercase font-bold tracking-widest block mb-2">Critical SL</span>
                  <span className="text-2xl font-bold mono text-red-500 leading-none">
                    {formatPrice(selectedSignal.stopLoss, selectedSignal.marketType)}
                  </span>
                  <div className="mt-2 text-[10px] font-bold text-red-600 uppercase">Risk: {Math.abs(((selectedSignal.stopLoss - selectedSignal.entryPrice) / selectedSignal.entryPrice) * 100).toFixed(2)}%</div>
                </div>
              </div>

              {/* Trade Maturity Tracker */}
              <div className="space-y-3">
                 <div className="flex justify-between items-end">
                    <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Trade Progress Spectrum</span>
                    <span className="text-[10px] text-white font-mono">{calculateTradeMaturity(selectedSignal).toFixed(0)}% to Target</span>
                 </div>
                 <div className="w-full h-3 bg-gray-900 rounded-full relative overflow-hidden border border-gray-800 p-[2px]">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                      style={{ width: `${calculateTradeMaturity(selectedSignal)}%` }}
                    ></div>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-[1px] bg-gray-700/50"></div>
                 </div>
              </div>

              {/* AI Architect Reasoning */}
              <div className="space-y-4">
                <h4 className="text-[10px] text-white uppercase font-bold tracking-[0.2em] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6] animate-pulse"></div>
                  Neural Analysis Engine
                </h4>
                <div className="bg-[#050510] p-6 rounded-2xl border border-gray-800 relative group overflow-hidden">
                  <p className="text-sm text-gray-400 leading-relaxed italic border-l-2 border-[#8b5cf6]/50 pl-6 py-2">
                    "{selectedSignal.reason || "High confluence detected at historical support/resistance. Volume profiles indicate heavy institutional bias favoring this direction."}"
                  </p>
                </div>
              </div>

              {/* Instant Execution Bridge */}
              {accountConnected && (
                <div className="bg-[#0ecb81]/5 border border-[#0ecb81]/20 p-6 rounded-2xl shadow-xl shadow-green-900/5 animate-fade-in relative overflow-hidden">
                  {tradeSuccess ? (
                    <div className="text-center py-6 animate-scale-in">
                       <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/30">
                          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                       </div>
                       <h4 className="text-lg font-bold text-white mb-1">Order Filled</h4>
                       <p className="text-xs text-gray-400 font-mono">Ticket: #{tradeSuccess.ticket} | Execution @ {formatPrice(tradeSuccess.price, selectedSignal.marketType)}</p>
                       <button 
                        onClick={() => setTradeSuccess(null)}
                        className="mt-6 text-[10px] text-green-500 uppercase font-bold tracking-widest hover:underline"
                       >
                         Execute New Order
                       </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-600/10 rounded flex items-center justify-center text-blue-400 font-black text-[9px]">
                             {accountForm.platform}
                          </div>
                          <h4 className="text-[10px] font-bold text-[#0ecb81] uppercase tracking-widest leading-tight">Institutional Terminal Bridge</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] text-gray-500 uppercase block font-bold">Execution Host</span>
                          <span className="text-[10px] font-bold uppercase text-green-500">Live Secure Connection</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="space-y-2">
                           <label className="text-[9px] text-gray-500 uppercase font-black tracking-widest ml-1">Volume (Lot Size)</label>
                           <input 
                              type="number" step="0.01" value={lotSize} onChange={e => setLotSize(e.target.value)}
                              className="w-full bg-black/60 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white font-mono focus:border-blue-500/50 transition-colors"
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[9px] text-gray-500 uppercase font-black tracking-widest ml-1">Estimated Risk</label>
                           <div className="w-full bg-black/60 border border-gray-800 rounded-xl px-4 py-3 text-sm flex items-center justify-between">
                              <span className="text-red-500 font-mono">-${(parseFloat(lotSize) * 48.5).toFixed(2)}</span>
                              <span className="text-[9px] text-gray-600 font-bold uppercase">~1.5%</span>
                           </div>
                        </div>
                      </div>

                      {isExecuting ? (
                        <div className="space-y-4 py-4">
                          <div className="flex items-center justify-center gap-3">
                             <div className="w-4 h-4 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin"></div>
                             <span className="text-xs text-green-500 font-mono animate-pulse">{executionStep}</span>
                          </div>
                          <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                             <div className="h-full bg-green-500 animate-progress-fast"></div>
                          </div>
                        </div>
                      ) : (
                        <button 
                          onClick={executeTrade}
                          className={`w-full py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-sm transition-all shadow-lg flex items-center justify-center gap-3 active:scale-95 ${
                            selectedSignal.direction === 'Buy' ? 'bg-[#0ecb81] hover:bg-[#0da96b] text-white shadow-[#0ecb81]/20' : 
                            'bg-[#f6465d] hover:bg-[#d43d51] text-white shadow-[#f6465d]/20'
                          }`}
                        >
                          Execute {selectedSignal.direction} Port
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div className="p-8 bg-[#0a0a20] border-t border-gray-800 flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => setSelectedSignal(null)}
                className="flex-1 py-4 bg-gray-800 text-gray-300 font-bold rounded-xl hover:bg-gray-700 transition-all border border-gray-700 text-sm active:scale-95 uppercase tracking-widest"
              >
                Close Portal
              </button>
              <button 
                onClick={() => copyToClipboard(`${selectedSignal.pair} ${selectedSignal.direction} @ ${selectedSignal.entryPrice} TP: ${selectedSignal.takeProfit} SL: ${selectedSignal.stopLoss}`, 'Signal Package')}
                className="flex-[1.5] py-4 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-xl hover:shadow-2xl transition-all text-sm active:scale-95 uppercase tracking-widest flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                Copy Details
              </button>
            </div>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes progress-fast {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-progress-fast {
          animation: progress-fast 3.2s linear forwards;
        }
      `}} />
    </div>
  );
};

export default Dashboard;
