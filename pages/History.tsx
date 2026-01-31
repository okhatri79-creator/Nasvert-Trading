import React, { useState } from 'react';
import { Signal, MarketType, SignalStatus, User, UserRole } from '../types';

interface HistoryProps {
  signals: Signal[];
  user: User | null;
}

const History: React.FC<HistoryProps> = ({ signals, user }) => {
  const [filter, setFilter] = useState<MarketType | 'All'>('All');
  
  const historicalSignals = signals.filter(s => s.status !== SignalStatus.RUNNING);
  const filteredSignals = historicalSignals.filter(s => filter === 'All' || s.marketType === filter);
  const isPremium = user?.role === UserRole.PREMIUM || user?.role === UserRole.ADMIN;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-1 text-white">Signal History</h1>
          <p className="text-gray-400 text-sm">Transparency first. View all past performance.</p>
        </div>
        
        <div className="flex bg-[#0f0f25] rounded-lg p-1 border border-gray-700">
          {['All', MarketType.FOREX, MarketType.CRYPTO, MarketType.COMMODITY].map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m as any)}
              className={`px-4 py-1.5 text-xs font-medium rounded transition-all ${filter === m ? 'bg-[#1a1a3a] text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#0f0f25] rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#0a0a20] text-gray-500 text-[11px] uppercase tracking-widest border-b border-gray-800">
              <th className="px-6 py-4">Asset</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Entry</th>
              <th className="px-6 py-4">Result</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {filteredSignals.map(s => {
              const profit = ((s.currentPrice - s.entryPrice) / s.entryPrice) * 100;
              const isWin = s.status === SignalStatus.TP_HIT;
              
              return (
                <tr key={s.id} className="hover:bg-[#1a1a3a]/20 group">
                  <td className="px-6 py-5">
                    <div className="font-bold text-sm text-white">{s.pair}</div>
                    <div className="text-[10px] text-gray-500 uppercase">{s.marketType}</div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${isWin ? 'bg-[#0ecb81]/10 text-[#0ecb81]' : 'bg-[#f6465d]/10 text-[#f6465d]'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium mono text-gray-300">{isPremium ? s.entryPrice : '••••'}</span>
                  </td>
                  <td className="px-6 py-5">
                    <div className={`flex items-center gap-1 font-bold ${isWin ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                      {isWin ? '+' : '-'}{Math.abs(profit).toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-6 py-5 text-gray-500 text-xs">
                    {new Date(s.timestamp).toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
            {filteredSignals.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center text-gray-500 italic text-sm">No historical records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default History;