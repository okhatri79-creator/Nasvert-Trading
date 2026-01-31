
import React, { useState, useEffect } from 'react';
import { Signal, MarketType, SignalDirection, SignalStatus, Payment, UserRole, User } from '../types';
import { generateMarketAnalysis, scanMarketsForSignals, architectAIPoweredSignal } from '../services/geminiService';
import { fetchTickerRates } from '../services/marketService';

interface AdminPanelProps {
  signals: Signal[];
  onAdd: (signal: Signal) => void;
  onUpdateStatus: (id: string, status: SignalStatus) => void;
  onDelete: (id: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ signals, onAdd, onUpdateStatus, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'Signals' | 'Financials' | 'Users' | 'AI Lab'>('Signals');
  const [isAdding, setIsAdding] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [isArchitecting, setIsArchitecting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [onlineUsers, setOnlineUsers] = useState(42);

  const [architectData, setArchitectData] = useState({
    pair: '',
    marketType: MarketType.FOREX,
    direction: SignalDirection.BUY
  });

  const [payments] = useState<Payment[]>([
    { id: 'PAY-101', userEmail: 'john.doe@gmail.com', amount: 49.00, date: '2024-03-15', status: 'Completed', plan: 'Premium Monthly' },
    { id: 'PAY-102', userEmail: 'sarah.crypto@outlook.com', amount: 49.00, date: '2024-03-14', status: 'Completed', plan: 'Premium Monthly' },
    { id: 'PAY-103', userEmail: 'mike.trader@yahoo.com', amount: 49.00, date: '2024-03-14', status: 'Pending', plan: 'Premium Monthly' },
  ]);

  const [usersList] = useState<User[]>([
    { id: 'u1', name: 'John Doe', email: 'john.doe@gmail.com', role: UserRole.PREMIUM, joinedDate: '2024-01-10' },
    { id: 'u2', name: 'Sarah Wilson', email: 'sarah.crypto@outlook.com', role: UserRole.PREMIUM, joinedDate: '2024-02-15' },
    { id: 'u3', name: 'Mike Ross', email: 'mike.trader@yahoo.com', role: UserRole.FREE, joinedDate: '2024-03-01' },
  ]);

  const [formData, setFormData] = useState({
    pair: '',
    marketType: MarketType.FOREX,
    direction: SignalDirection.BUY,
    entryPrice: 0,
    takeProfit: 0,
    stopLoss: 0,
    reason: ''
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineUsers(prev => Math.max(30, prev + Math.floor(Math.random() * 5) - 2));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSignal: Signal = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      currentPrice: formData.entryPrice,
      status: SignalStatus.RUNNING,
      timestamp: new Date().toISOString()
    };
    onAdd(newSignal);
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      pair: '',
      marketType: MarketType.FOREX,
      direction: SignalDirection.BUY,
      entryPrice: 0,
      takeProfit: 0,
      stopLoss: 0,
      reason: ''
    });
  };

  const handleGenerateAI = async () => {
    if (!formData.pair) return alert('Enter a pair name first');
    setIsLoadingAnalysis(true);
    const result = await generateMarketAnalysis(formData.pair, formData.direction, formData.marketType);
    setFormData(prev => ({ ...prev, reason: result }));
    setIsLoadingAnalysis(false);
  };

  const handleMarketScan = async () => {
    setIsScanning(true);
    setHasScanned(true);
    try {
      // 1. Fetch ACTUAL real-time rates first
      const liveMarketData = await fetchTickerRates();
      // 2. Pass those REAL rates to Gemini for analysis
      const suggestions = await scanMarketsForSignals(liveMarketData);
      setAiSuggestions(suggestions);
    } catch (err) {
      console.error("Scanning failed", err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleExtractSuggestion = (s: any) => {
    const direction = s.direction.toLowerCase().includes('buy') ? SignalDirection.BUY : SignalDirection.SELL;
    let mType = MarketType.FOREX;
    const rawType = s.marketType.toLowerCase();
    if (rawType.includes('crypto')) mType = MarketType.CRYPTO;
    else if (rawType.includes('commodity') || rawType.includes('gold') || rawType.includes('oil')) mType = MarketType.COMMODITY;

    setFormData({
      pair: s.pair.toUpperCase(),
      marketType: mType,
      direction: direction,
      entryPrice: s.entryPrice || 0,
      takeProfit: s.takeProfit || 0,
      stopLoss: s.stopLoss || 0,
      reason: s.reason
    });
    setIsAdding(true);
  };

  const handleRunArchitect = async () => {
    if (!architectData.pair) return alert('Please enter a pair to architect.');
    setIsArchitecting(true);
    try {
      // Get the latest specific price for context
      const liveMarketData = await fetchTickerRates();
      const specificPairData = liveMarketData.find(d => d.pair === architectData.pair);
      const currentPrice = specificPairData ? specificPairData.price : "unknown";

      const result = await architectAIPoweredSignal(
        architectData.pair, 
        architectData.marketType, 
        architectData.direction,
        currentPrice
      );
      
      if (result) {
        setFormData({
          pair: architectData.pair,
          marketType: architectData.marketType,
          direction: architectData.direction,
          entryPrice: result.entryPrice,
          takeProfit: result.takeProfit,
          stopLoss: result.stopLoss,
          reason: result.reason
        });
        setIsAdding(true);
      } else {
        alert("Failed to generate signal setup. Please try again.");
      }
    } catch (err) {
      console.error("Architect error", err);
    } finally {
      setIsArchitecting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Daily Views" value="2,840" icon="eye" color="blue" />
        <StatCard title="Revenue (MTD)" value="$4,250" icon="dollar" color="purple" />
        <StatCard title="Online Users" value={onlineUsers.toString()} icon="users" color="blue" />
        <StatCard title="Signal Accuracy" value="84.2%" icon="chart" color="purple" />
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 space-y-2">
          {['Signals', 'Financials', 'Users', 'AI Lab'].map((tab: any) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`w-full text-left px-6 py-3 rounded-xl font-bold transition-all ${activeTab === tab ? 'bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white shadow-lg shadow-purple-500/20' : 'text-gray-400 hover:bg-[#1a1a3a]'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 bg-[#0f0f25] border border-gray-800 rounded-2xl overflow-hidden min-h-[600px]">
          {activeTab === 'Signals' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Signal Management</h2>
                  <p className="text-xs text-gray-500">Deploy and manage live trading signals.</p>
                </div>
                <div className="flex gap-2">
                  <div className="relative group">
                    <button 
                      onClick={handleMarketScan}
                      disabled={isScanning}
                      className="px-4 py-2 bg-[#8b5cf6]/10 text-[#8b5cf6] border border-[#8b5cf6]/20 font-bold rounded-lg hover:bg-[#8b5cf6] hover:text-white text-sm transition-all flex items-center gap-2"
                    >
                      {isScanning ? (
                        <div className="w-4 h-4 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin"></div>
                      ) : 'Scan Markets'}
                    </button>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#050510] text-white text-[10px] py-1.5 px-3 rounded border border-gray-700 whitespace-nowrap z-50 pointer-events-none shadow-2xl">
                      Clicking this scans all markets for potential trading opportunities
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsAdding(true)}
                    className="px-4 py-2 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-lg hover:shadow-lg text-sm transition-all shadow-purple-500/10"
                  >
                    + Add Signal
                  </button>
                </div>
              </div>

              {(isScanning || hasScanned) && (
                <div className="mb-8 animate-fade-in">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-[#8b5cf6] uppercase tracking-widest flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full bg-[#8b5cf6] ${isScanning ? 'animate-ping' : ''}`}></span>
                      AI Market Scanner
                    </h3>
                    {hasScanned && !isScanning && (
                      <button 
                        onClick={() => { setAiSuggestions([]); setHasScanned(false); }} 
                        className="text-[10px] text-gray-500 hover:text-white uppercase font-bold tracking-widest"
                      >
                        Clear Results
                      </button>
                    )}
                  </div>
                  {isScanning ? (
                    <div className="py-12 flex flex-col items-center justify-center bg-[#8b5cf6]/5 border border-dashed border-[#8b5cf6]/30 rounded-xl">
                      <div className="w-8 h-8 border-2 border-[#8b5cf6]/30 border-t-[#8b5cf6] rounded-full animate-spin mb-4"></div>
                      <p className="text-xs text-[#8b5cf6] font-bold uppercase tracking-widest">Architecting Global Opportunities...</p>
                      <span className="text-[10px] text-[#8b5cf6]/60 mt-2 font-mono uppercase tracking-tighter">Syncing with Live Exchange Rates</span>
                    </div>
                  ) : aiSuggestions.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {aiSuggestions.map((s, idx) => (
                        <div key={idx} className="p-4 bg-[#8b5cf6]/5 border border-[#8b5cf6]/20 rounded-xl hover:border-[#8b5cf6]/40 transition-all group">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-bold text-sm text-white">{s.pair}</span>
                              <span className="block text-[8px] text-gray-500 uppercase">{s.marketType}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${s.direction.toLowerCase().includes('buy') ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                              {s.direction}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 leading-relaxed italic line-clamp-2 mb-3">"{s.reason}"</p>
                          <button 
                            onClick={() => handleExtractSuggestion(s)}
                            className="w-full py-1.5 bg-[#8b5cf6]/20 text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white rounded-lg text-[10px] font-bold transition-all"
                          >
                            Import & Review
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center bg-gray-800/10 border border-dashed border-gray-700 rounded-xl">
                      <p className="text-xs text-gray-500 italic">No clear high-probability opportunities detected.</p>
                    </div>
                  )}
                </div>
              )}
              <SignalTable signals={signals} onUpdateStatus={onUpdateStatus} onDelete={onDelete} />
            </div>
          )}

          {activeTab === 'Financials' && (
            <div className="p-6">
              <h2 className="text-xl font-bold mb-6 text-white">Recent Payments</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-gray-500 text-[10px] uppercase font-bold border-b border-gray-800">
                      <th className="pb-4">Order ID</th>
                      <th className="pb-4">User</th>
                      <th className="pb-4">Plan</th>
                      <th className="pb-4">Amount</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-sm">
                    {payments.map(p => (
                      <tr key={p.id} className="hover:bg-[#1a1a3a]/20">
                        <td className="py-4 font-bold text-gray-300">{p.id}</td>
                        <td className="py-4 text-gray-400">{p.userEmail}</td>
                        <td className="py-4 text-gray-400">{p.plan}</td>
                        <td className="py-4 font-bold text-white">${p.amount}</td>
                        <td className="py-4 text-gray-400">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Completed' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-4 text-gray-500">{p.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Users' && (
            <div className="p-6">
              <h2 className="text-xl font-bold mb-6 text-white">Registered Users</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {usersList.map(u => (
                  <div key={u.id} className="p-4 bg-[#1a1a3a]/30 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${u.role === UserRole.PREMIUM ? 'bg-[#8b5cf6]/10 text-[#8b5cf6]' : 'bg-gray-700 text-gray-400'}`}>
                        {u.role}
                      </span>
                      <div className="text-[10px] text-gray-600 mt-1">Since {u.joinedDate}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'AI Lab' && (
            <div className="p-6 h-full flex flex-col text-white">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold">AI Intelligence Lab</h2>
                  <p className="text-sm text-gray-400">Advanced Gemini tools for predictive analytics based on Live Market Data.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
                <div className="bg-[#1a1a3a]/20 border border-gray-700 rounded-2xl p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-[#8b5cf6]/20 rounded-lg flex items-center justify-center text-[#8b5cf6]">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>
                    <div>
                      <h3 className="font-bold">Market Scanner</h3>
                      <p className="text-[10px] text-gray-500 uppercase">Live Opportunity Detection</p>
                    </div>
                  </div>
                  <div className="relative group w-full mb-6">
                    <button 
                      onClick={handleMarketScan}
                      disabled={isScanning}
                      className="w-full py-2 bg-[#8b5cf6] text-white font-bold rounded-lg hover:bg-purple-500 text-sm transition-all shadow-lg shadow-purple-500/10"
                    >
                      {isScanning ? 'Syncing Real-time Exchange Rates...' : 'Scan Markets'}
                    </button>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#050510] text-white text-[10px] py-1.5 px-3 rounded border border-gray-700 whitespace-nowrap z-50 pointer-events-none shadow-2xl">
                      Clicking this scans all markets for potential trading opportunities
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-4 max-h-[480px] pr-2 custom-scrollbar">
                    {aiSuggestions.map((s, idx) => (
                      <div key={idx} className="p-5 bg-[#050510] border border-gray-800 rounded-2xl hover:border-[#8b5cf6]/50 transition-all group/card relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-[#8b5cf6]/5 blur-2xl group-hover/card:bg-[#8b5cf6]/10 transition-colors"></div>
                        
                        <div className="flex justify-between items-start mb-4 relative z-10">
                          <div>
                            <span className="font-bold text-base tracking-tight text-white block">{s.pair}</span>
                            <div className="flex items-center gap-2 mt-1">
                               <span className="text-[9px] text-gray-500 uppercase font-bold px-2 py-0.5 bg-gray-800/50 rounded">{s.marketType}</span>
                               <span className="text-[9px] text-[#8b5cf6] font-bold">Verified Live Rate</span>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${s.direction.toLowerCase().includes('buy') ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                            {s.direction}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 mb-4 relative z-10">
                          <div className="bg-[#1a1a3a]/40 p-2 rounded-lg border border-gray-800/50">
                            <span className="text-[8px] text-gray-500 uppercase block mb-0.5">Entry</span>
                            <span className="text-xs font-mono font-bold text-white">{s.entryPrice}</span>
                          </div>
                          <div className="bg-[#0ecb81]/5 p-2 rounded-lg border border-green-500/10">
                            <span className="text-[8px] text-green-500 uppercase block mb-0.5">TP</span>
                            <span className="text-xs font-mono font-bold text-green-500">{s.takeProfit}</span>
                          </div>
                          <div className="bg-[#f6465d]/5 p-2 rounded-lg border border-red-500/10">
                            <span className="text-[8px] text-red-500 uppercase block mb-0.5">SL</span>
                            <span className="text-xs font-mono font-bold text-red-500">{s.stopLoss}</span>
                          </div>
                        </div>

                        <p className="text-[10px] text-gray-400 leading-relaxed italic mb-4 line-clamp-2 border-l-2 border-[#8b5cf6]/30 pl-3">
                          {s.reason}
                        </p>

                        <button 
                          onClick={() => handleExtractSuggestion(s)}
                          className="w-full py-2.5 bg-[#8b5cf6] text-white hover:bg-purple-500 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-2 relative z-10 shadow-lg shadow-purple-500/10"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          Deploy Signal Draft
                        </button>
                      </div>
                    ))}
                    {aiSuggestions.length === 0 && !isScanning && (
                      <div className="text-center py-20 bg-[#050510] border border-dashed border-gray-800 rounded-2xl">
                         <div className="w-12 h-12 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                         </div>
                         <p className="text-xs text-gray-600 font-bold uppercase tracking-widest">Live Market Scan Required</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-[#1a1a3a]/20 border border-gray-700 rounded-2xl p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-[#3b82f6]/20 rounded-lg flex items-center justify-center text-[#3b82f6]">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <div>
                      <h3 className="font-bold">AI Signal Architect</h3>
                      <p className="text-[10px] text-gray-500 uppercase">Live Pair Deep Dive</p>
                    </div>
                  </div>
                  <div className="space-y-3 mb-4">
                    <input 
                      type="text" 
                      placeholder="e.g. BTC/USDT" 
                      value={architectData.pair}
                      onChange={(e) => setArchitectData({...architectData, pair: e.target.value.toUpperCase()})}
                      className="w-full bg-[#050510] border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3b82f6]"
                    />
                    <div className="flex gap-1 h-[38px]">
                      <button 
                        onClick={() => setArchitectData({...architectData, direction: SignalDirection.BUY})}
                        className={`flex-1 rounded font-bold text-[10px] transition-all ${architectData.direction === SignalDirection.BUY ? 'bg-[#3b82f6] text-white' : 'bg-[#1a1a3a] text-gray-500'}`}
                      >BUY</button>
                      <button 
                        onClick={() => setArchitectData({...architectData, direction: SignalDirection.SELL})}
                        className={`flex-1 rounded font-bold text-[10px] transition-all ${architectData.direction === SignalDirection.SELL ? 'bg-red-600 text-white' : 'bg-[#1a1a3a] text-gray-500'}`}
                      >SELL</button>
                    </div>
                  </div>
                  <div className="relative group w-full">
                    <button 
                      onClick={handleRunArchitect}
                      disabled={isArchitecting}
                      className="w-full py-4 bg-[#3b82f6] text-white font-bold rounded-xl hover:bg-blue-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10"
                    >
                      {isArchitecting ? 'Architecting with Live Price...' : 'Architect AI Signal'}
                    </button>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#050510] text-white text-[10px] py-1.5 px-3 rounded border border-gray-700 whitespace-normal text-center w-64 z-50 pointer-events-none shadow-2xl">
                      Generate a detailed signal based on the actual live tick for this pair
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#0f0f25] border border-gray-800 rounded-2xl w-full max-w-2xl p-8 shadow-2xl animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-[#8b5cf6]/10 rounded-lg flex items-center justify-center text-[#8b5cf6]">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                 </div>
                 <div>
                   <h2 className="text-xl font-bold text-white">Review & Publish Signal</h2>
                   <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Validation Step Required</p>
                 </div>
              </div>
              <button onClick={() => setIsAdding(false)} className="text-gray-500 hover:text-white p-2 hover:bg-gray-800 rounded-lg transition-colors">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Asset Configuration</label>
                <select 
                  value={formData.marketType} 
                  onChange={e => setFormData({ ...formData, marketType: e.target.value as MarketType })}
                  className="w-full bg-[#050510] border border-gray-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-[#8b5cf6] transition-all"
                >
                  <option value={MarketType.FOREX}>Forex</option>
                  <option value={MarketType.CRYPTO}>Crypto</option>
                  <option value={MarketType.COMMODITY}>Commodity</option>
                </select>
                <input 
                  type="text" required placeholder="BTC/USDT"
                  value={formData.pair}
                  onChange={e => setFormData({ ...formData, pair: e.target.value.toUpperCase() })}
                  className="w-full bg-[#050510] border border-gray-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-[#8b5cf6] font-bold tracking-tight transition-all" 
                />
              </div>
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Price Matrix</label>
                <input 
                  type="number" step="any" required 
                  value={formData.entryPrice}
                  onChange={e => setFormData({ ...formData, entryPrice: parseFloat(e.target.value) })}
                  className="w-full bg-[#050510] border border-gray-700 rounded-xl p-3.5 text-sm text-white font-mono" 
                  placeholder="Entry Price"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" step="any" required placeholder="TP" className="w-full bg-[#050510] border border-green-500/20 rounded-xl p-3.5 text-sm text-green-500 font-bold font-mono" value={formData.takeProfit} onChange={e => setFormData({ ...formData, takeProfit: parseFloat(e.target.value) })} />
                  <input type="number" step="any" required placeholder="SL" className="w-full bg-[#050510] border border-red-500/20 rounded-xl p-3.5 text-sm text-red-500 font-bold font-mono" value={formData.stopLoss} onChange={e => setFormData({ ...formData, stopLoss: parseFloat(e.target.value) })} />
                </div>
              </div>
              <div className="col-span-2 space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Architect Reasoning</label>
                  <button type="button" onClick={handleGenerateAI} className="text-[10px] text-[#8b5cf6] font-bold hover:underline flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"></path></svg>
                    Refresh AI Logic
                  </button>
                </div>
                <textarea 
                  value={formData.reason}
                  onChange={e => setFormData({ ...formData, reason: e.target.value })}
                  className={`w-full h-32 bg-[#050510] border border-gray-700 rounded-xl p-4 text-sm text-white focus:outline-none resize-none transition-all ${isLoadingAnalysis ? 'opacity-50 blur-[1px]' : ''}`} 
                  placeholder="Describe technical reasoning..."
                />
              </div>
              <button type="submit" className="col-span-2 py-4 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:scale-[1.01] active:scale-95 transition-all text-sm uppercase tracking-widest">Deploy to Live Feed</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; icon: string; color: string }> = ({ title, value, icon, color }) => {
  const colorMap: any = {
    blue: 'text-blue-500 bg-blue-500/10',
    purple: 'text-purple-500 bg-purple-500/10'
  };
  return (
    <div className="bg-[#0f0f25] p-6 rounded-2xl border border-gray-800 shadow-xl">
      <div className="flex justify-between items-start mb-4">
        <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">{title}</span>
        <div className={`p-2 rounded-lg ${colorMap[color]}`}>{icon === 'eye' ? '👁' : icon === 'dollar' ? '$' : icon === 'users' ? '👥' : '📈'}</div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
};

const SignalTable: React.FC<{ signals: Signal[]; onUpdateStatus: any; onDelete: any }> = ({ signals, onUpdateStatus, onDelete }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left">
      <thead>
        <tr className="text-gray-500 text-[10px] uppercase font-bold border-b border-gray-800">
          <th className="pb-4 px-4">Pair</th>
          <th className="pb-4 px-4">Status</th>
          <th className="pb-4 px-4 text-right">Action</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-800">
        {signals.map(s => (
          <tr key={s.id} className="hover:bg-[#1a1a3a]/20 group">
            <td className="py-4 px-4">
              <div className="font-bold text-sm text-white">{s.pair}</div>
              <div className={`text-[10px] font-bold ${s.direction === 'Buy' ? 'text-green-500' : 'text-red-500'}`}>{s.direction}</div>
            </td>
            <td className="py-4 px-4">
              <select 
                value={s.status} 
                onChange={e => onUpdateStatus(s.id, e.target.value as SignalStatus)}
                className="bg-[#050510] border border-gray-700 rounded px-2 py-1 text-[10px] font-bold text-white"
              >
                <option value={SignalStatus.RUNNING}>Running</option>
                <option value={SignalStatus.TP_HIT}>TP Hit</option>
                <option value={SignalStatus.SL_HIT}>SL Hit</option>
                <option value={SignalStatus.CLOSED}>Closed</option>
              </select>
            </td>
            <td className="py-4 px-4 text-right">
              <button onClick={() => onDelete(s.id)} className="p-2 text-gray-600 hover:text-red-500 transition-colors">🗑</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default AdminPanel;
