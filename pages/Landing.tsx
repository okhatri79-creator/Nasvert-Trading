
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchTickerRates } from '../services/marketService';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [tickerData, setTickerData] = useState<any[]>([]);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  useEffect(() => {
    const loadRates = async () => {
      const rates = await fetchTickerRates();
      setTickerData(rates);
      setLastUpdate(Date.now());
    };

    loadRates();
    const interval = setInterval(loadRates, 3000); // Higher frequency for 'Live' feel
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col bg-[#050510]">
      {/* Market Ticker */}
      <div className="bg-[#0a0a20] border-b border-gray-800/50 py-2 overflow-hidden whitespace-nowrap">
        <div className="flex animate-marquee gap-12 items-center">
          {tickerData.length > 0 ? (
            [...tickerData, ...tickerData].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 px-4 group">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest group-hover:text-[#8b5cf6] transition-colors">{item.pair}</span>
                <span className={`text-xs font-mono font-bold tabular-nums transition-colors duration-300 ${Date.now() - lastUpdate < 500 ? 'text-[#3b82f6]' : 'text-white'}`}>
                  {item.price}
                </span>
                <span className={`text-[10px] font-bold ${item.up ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                  {item.up ? '▲' : '▼'} {item.change}
                </span>
              </div>
            ))
          ) : (
            <div className="px-8 text-[10px] text-gray-600 font-bold uppercase tracking-widest flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
              Establishing WebSocket Connection to Global Liquidity Pools...
            </div>
          )}
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-[#8b5cf6]/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-[#3b82f6]/10 blur-[120px] rounded-full"></div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6] animate-pulse"></span>
              <span className="text-[10px] font-bold text-[#8b5cf6] uppercase tracking-widest">Next-Gen AI Signal Engine</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-[1.1] text-white">
              Master the Markets with <br />
              <span className="bg-gradient-to-r from-[#8b5cf6] via-[#a78bfa] to-[#3b82f6] bg-clip-text text-transparent italic">Nasvert Intelligence</span>
            </h1>
            <p className="text-lg text-gray-400 mb-10 max-w-xl leading-relaxed">
              Professional signals for Forex, Crypto, and Commodities. Engineered by AI, refined by elite traders, delivered to your screen in milliseconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => navigate('/login?mode=signup')}
                className="px-8 py-4 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-xl hover:shadow-2xl hover:shadow-purple-500/20 transition-all transform hover:scale-105 active:scale-95 text-center"
              >
                Join Nasvert Free
              </button>
              <button 
                 onClick={() => navigate('/pricing')}
                className="px-8 py-4 bg-[#0f0f25] text-white font-bold rounded-xl hover:bg-[#1a1a3a] transition-all border border-gray-700 text-center"
              >
                Explore Pro Plans
              </button>
            </div>
          </div>

          {/* Abstract Terminal Visual */}
          <div className="relative hidden lg:block">
            <div className="bg-[#0f0f25] border border-gray-800 rounded-3xl p-6 shadow-3xl shadow-purple-900/10 relative overflow-hidden group">
              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                </div>
                <div className="bg-black/40 px-3 py-1 rounded-md border border-gray-800 text-[10px] font-mono text-gray-500 uppercase">Live Analysis Terminal</div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-[#1a1a3a]/40 border border-[#8b5cf6]/20 p-4 rounded-xl flex items-center justify-between animate-pulse-slow">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#8b5cf6] rounded-lg flex items-center justify-center font-bold text-white shadow-lg">B</div>
                    <div>
                      <span className="block text-xs font-bold text-white">BTC/USDT</span>
                      <span className="text-[10px] text-green-500 uppercase font-bold">Buy Signal Confirmed</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs font-bold text-white">$93,120.50</span>
                    <span className="text-[9px] text-gray-500">Vol: 1.2B</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#1a1a3a]/20 border border-gray-800 p-4 rounded-xl">
                    <div className="w-full h-12 flex items-end gap-1 mb-2">
                       <div className="flex-1 bg-gray-800 rounded-t h-1/2"></div>
                       <div className="flex-1 bg-[#8b5cf6] rounded-t h-3/4"></div>
                       <div className="flex-1 bg-gray-800 rounded-t h-2/3"></div>
                       <div className="flex-1 bg-[#3b82f6] rounded-t h-full"></div>
                    </div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold">Trend Velocity</span>
                  </div>
                  <div className="bg-[#1a1a3a]/20 border border-gray-800 p-4 rounded-xl">
                    <div className="flex items-center justify-center h-12">
                       <div className="w-10 h-10 rounded-full border-4 border-gray-800 border-t-[#8b5cf6] animate-spin"></div>
                    </div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold text-center block">AI Syncing...</span>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500/5 blur-3xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-[#0a0a20] py-12 border-y border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-white mb-1">84%</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Signal Win Rate</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-1">100k+</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Global Pips / Year</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-1">24/7</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Market Monitoring</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-1">15k+</div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Members</div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 md:px-8">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">The Nasvert Advantage</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">We combine institutional-grade algorithms with human expertise to deliver unparalleled precision in every trade setup.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-[#0f0f25] border border-gray-800 p-8 rounded-2xl hover:border-[#8b5cf6]/50 transition-all group">
            <div className="w-12 h-12 bg-[#8b5cf6]/10 rounded-xl flex items-center justify-center text-[#8b5cf6] mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">AI Sentiment Analysis</h3>
            <p className="text-sm text-gray-500 leading-relaxed">Our AI scans news, social sentiment, and institutional order blocks to predict market shifts before they happen.</p>
          </div>

          <div className="bg-[#0f0f25] border border-gray-800 p-8 rounded-2xl hover:border-[#3b82f6]/50 transition-all group">
            <div className="w-12 h-12 bg-[#3b82f6]/10 rounded-xl flex items-center justify-center text-[#3b82f6] mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Instant Push Alerts</h3>
            <p className="text-sm text-gray-500 leading-relaxed">Receive real-time alerts via Web, Mobile, and Telegram. Speed is everything in the global markets.</p>
          </div>

          <div className="bg-[#0f0f25] border border-gray-800 p-8 rounded-2xl hover:border-[#8b5cf6]/50 transition-all group">
            <div className="w-12 h-12 bg-[#8b5cf6]/10 rounded-xl flex items-center justify-center text-[#8b5cf6] mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Precise Risk Management</h3>
            <p className="text-sm text-gray-500 leading-relaxed">Every signal includes calculated Stop Loss and multi-level Take Profits to protect your capital at all times.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 md:px-8 bg-gradient-to-b from-[#050510] to-[#0a0a20]">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-[#1a1a3a] to-[#0f0f25] border border-gray-800 p-12 md:p-20 rounded-3xl text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#3b82f6]/5 blur-3xl rounded-full"></div>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 relative z-10">Ready to Upgrade <br />Your Strategy?</h2>
          <p className="text-gray-400 mb-10 text-lg relative z-10">Join Nasvert today and start receiving institutional-grade signals.</p>
          <button 
            onClick={() => navigate('/login?mode=signup')}
            className="px-12 py-5 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white font-bold rounded-xl text-lg hover:shadow-2xl hover:shadow-purple-500/30 transition-all relative z-10"
          >
            Get Instant Access
          </button>
        </div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          width: fit-content;
          animation: marquee 40s linear infinite;
        }
        .animate-pulse-slow {
          animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
      `}} />
    </div>
  );
};

export default Landing;
