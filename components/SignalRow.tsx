
import React, { useState, useEffect, useRef } from 'react';
import { Signal, MarketType, SignalStatus } from '../types';

interface SignalRowProps {
  signal: Signal;
  isPremium: boolean;
  onClick: () => void;
}

const SignalRow: React.FC<SignalRowProps> = ({ signal, isPremium, onClick }) => {
  const [priceFlash, setPriceFlash] = useState<'up' | 'down' | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showTimeTooltip, setShowTimeTooltip] = useState(false);
  const prevPriceRef = useRef<number>(signal.currentPrice);

  const priceDiff = ((signal.currentPrice - signal.entryPrice) / signal.entryPrice) * 100;
  
  // Logic to determine if currently in profit based on trade direction
  const isProfit = signal.direction === 'Buy' 
    ? signal.currentPrice > signal.entryPrice 
    : signal.currentPrice < signal.entryPrice;
    
  const absDiff = Math.abs(priceDiff);

  // Calculate Short Term Momentum (Current vs 5 ticks ago)
  const getMomentum = () => {
    const history = signal.priceHistory || [];
    if (history.length < 5) return 'neutral';
    const recentPrice = history[history.length - 1];
    const olderPrice = history[history.length - 5];
    if (recentPrice > olderPrice) return 'up';
    if (recentPrice < olderPrice) return 'down';
    return 'neutral';
  };

  const momentum = getMomentum();

  // Added fix: Calculate session volatility (high-low range as %)
  const getVolatility = () => {
    const history = signal.priceHistory || [];
    if (history.length < 2) return '0.00%';
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = min !== 0 ? ((max - min) / min) * 100 : 0;
    return `${range.toFixed(2)}%`;
  };

  // Track live movement for flash effect
  useEffect(() => {
    if (signal.currentPrice > prevPriceRef.current) {
      setPriceFlash('up');
      const timer = setTimeout(() => setPriceFlash(null), 1000);
      return () => clearTimeout(timer);
    } else if (signal.currentPrice < prevPriceRef.current) {
      setPriceFlash('down');
      const timer = setTimeout(() => setPriceFlash(null), 1000);
      return () => clearTimeout(timer);
    }
    prevPriceRef.current = signal.currentPrice;
  }, [signal.currentPrice]);

  const formatPrice = (price: number) => {
    return price.toLocaleString(undefined, { 
      minimumFractionDigits: signal.marketType === MarketType.FOREX ? 4 : 2,
      maximumFractionDigits: signal.marketType === MarketType.FOREX ? 5 : 2
    });
  };

  const renderSparkline = (width = 180, height = 40, showArea = true) => {
    const history = signal.priceHistory || [];
    if (history.length < 2) return (
      <div className="flex items-center gap-1">
        <div className="w-1 h-1 rounded-full bg-gray-700 animate-pulse"></div>
        <div className="w-1 h-1 rounded-full bg-gray-700 animate-pulse delay-75"></div>
        <div className="w-1 h-1 rounded-full bg-gray-700 animate-pulse delay-150"></div>
      </div>
    );

    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 0.0001;

    const points = history.map((p, i) => {
      const x = (i / (history.length - 1)) * width;
      const y = height - ((p - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');

    const trendUp = history[history.length - 1] >= history[0];
    const color = trendUp ? '#0ecb81' : '#f6465d';

    return (
      <svg width={width} height={height} className="overflow-visible">
        {showArea && (
          <defs>
            <linearGradient id={`grad-${signal.id}-${height}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.2 }} />
              <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
        )}
        {showArea && (
          <path
            d={`M 0,${height} L ${points} L ${width},${height} Z`}
            fill={`url(#grad-${signal.id}-${height})`}
          />
        )}
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        <circle 
          cx={width} 
          cy={height - ((history[history.length - 1] - min) / range) * height} 
          r="1.5" 
          fill={color} 
          className="animate-pulse"
        />
      </svg>
    );
  };

  // Logic for the Risk-Reward Spectrum Gauge
  const renderPerformanceSpectrum = () => {
    const { entryPrice, stopLoss, takeProfit, currentPrice, direction } = signal;
    
    // progress: 0 at SL, 50 at Entry, 100 at TP
    let progress: number; 
    
    if (direction === 'Buy') {
      const riskDist = Math.abs(entryPrice - stopLoss);
      const rewardDist = Math.abs(takeProfit - entryPrice);
      
      if (currentPrice >= entryPrice) {
        // In Profit Zone (50% to 100%)
        const p = (currentPrice - entryPrice) / rewardDist;
        progress = 50 + (Math.min(p, 1) * 50); 
      } else {
        // In Risk Zone (0% to 50%)
        const p = (entryPrice - currentPrice) / riskDist;
        progress = 50 - (Math.min(p, 1) * 50);
      }
    } else {
      const riskDist = Math.abs(stopLoss - entryPrice);
      const rewardDist = Math.abs(entryPrice - takeProfit);
      
      if (currentPrice <= entryPrice) {
        // In Profit Zone (50% to 100%)
        const p = (entryPrice - currentPrice) / rewardDist;
        progress = 50 + (Math.min(p, 1) * 50);
      } else {
        // In Risk Zone (0% to 50%)
        const p = (currentPrice - entryPrice) / riskDist;
        progress = 50 - (Math.min(p, 1) * 50);
      }
    }

    const dotColor = isProfit ? 'bg-[#0ecb81]' : 'bg-[#f6465d]';
    const glowColor = isProfit ? 'shadow-[0_0_12px_#0ecb81]' : 'shadow-[0_0_12px_#f6465d]';

    return (
      <div className="flex flex-col items-end gap-2 group/spectrum w-44">
        {/* Momentum & Real-time Value */}
        <div className="flex items-center gap-3 mb-1">
          <div className={`transition-all duration-300 ${
            momentum === 'up' ? 'text-[#0ecb81]' : 
            momentum === 'down' ? 'text-[#f6465d]' : 
            'text-gray-700'
          }`}>
            {momentum === 'up' && <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd"></path></svg>}
            {momentum === 'down' && <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 13a1 1 0 100 2h5a1 1 0 001-1v-5a1 1 0 10-2 0v2.586l-4.293-4.293a1 1 0 00-1.414 0L8 9.586 3.707 5.293a1 1 0 00-1.414 1.414l5 5a1 1 0 001.414 0L11 9.414 14.586 13H12z" clipRule="evenodd"></path></svg>}
          </div>
          <span className={`text-[11px] font-black mono tracking-tighter ${isProfit ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
            {isProfit ? '+' : '-'}{absDiff.toFixed(2)}%
          </span>
        </div>

        {/* The Performance Spectrum Rail */}
        <div className="w-full h-2 bg-black rounded-full relative flex items-center border border-gray-800 overflow-visible shadow-inner">
          {/* Subtle Zone Hints */}
          <div className="absolute left-0 w-1/2 h-full bg-red-500/5 rounded-l-full"></div>
          <div className="absolute right-0 w-1/2 h-full bg-green-500/5 rounded-r-full"></div>
          
          {/* Hover Labels */}
          <div className="absolute -top-4 left-0 text-[7px] text-gray-600 font-black uppercase opacity-0 group-hover/spectrum:opacity-100 transition-opacity">SL</div>
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[7px] text-gray-600 font-black uppercase opacity-0 group-hover/spectrum:opacity-100 transition-opacity">Entry</div>
          <div className="absolute -top-4 right-0 text-[7px] text-gray-600 font-black uppercase opacity-0 group-hover/spectrum:opacity-100 transition-opacity text-right">TP</div>

          {/* Center Point Anchor */}
          <div className="absolute left-1/2 -translate-x-1/2 w-0.5 h-full bg-gray-800 z-10"></div>
          
          {/* Live Position Marker */}
          <div 
            className={`absolute w-3 h-3 rounded-full ${dotColor} ${glowColor} z-20 border border-[#0f0f25] transition-all duration-1000 cubic-bezier(0.175, 0.885, 0.32, 1.275)`}
            style={{ left: `${Math.max(0, Math.min(progress, 100))}%`, transform: 'translateX(-50%)' }}
          >
            {/* Haptic Pulse */}
            <div className={`absolute inset-0 rounded-full animate-ping opacity-30 ${dotColor}`}></div>
          </div>
        </div>

        {/* Dynamic Context text */}
        <div className="mt-1 flex justify-between w-full">
           <span className="text-[7px] text-gray-600 uppercase font-black tracking-widest">Spectrum Analysis</span>
           <span className={`text-[8px] font-bold uppercase transition-opacity ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
             {isProfit ? 'In Profit' : 'In Risk'}
           </span>
        </div>
      </div>
    );
  };

  const signalDate = new Date(signal.timestamp);

  return (
    <tr 
      onClick={onClick}
      className="hover:bg-[#1a1a3a]/20 transition-colors group cursor-pointer border-b border-gray-800/50 last:border-0"
    >
      <td className="px-6 py-5">
        <div className="flex items-center gap-3">
          <div className={`w-1 h-8 rounded-full transition-all duration-500 ${
            priceFlash === 'up' ? 'bg-[#0ecb81] shadow-[0_0_15px_#0ecb81]' : 
            priceFlash === 'down' ? 'bg-[#f6465d] shadow-[0_0_15px_#f6465d]' :
            signal.marketType === MarketType.CRYPTO ? 'bg-[#8b5cf6] shadow-[0_0_10px_rgba(139,92,246,0.3)]' : 
            signal.marketType === MarketType.FOREX ? 'bg-[#3b82f6] shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 
            'bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.3)]'
          }`}></div>
          <div className="relative">
            <span className="block font-bold text-sm tracking-tight text-gray-200">{signal.pair}</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-widest">{signal.marketType}</span>
              <div 
                className="flex items-center gap-1 cursor-help group/time"
                onMouseEnter={() => setShowTimeTooltip(true)}
                onMouseLeave={() => setShowTimeTooltip(false)}
              >
                <svg className="w-2.5 h-2.5 text-gray-600 group-hover/time:text-gray-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <span className="text-[10px] text-gray-600 font-mono group-hover/time:text-gray-400 transition-colors">
                  {signalDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* Localized Timestamp Tooltip */}
            {showTimeTooltip && (
              <div className="absolute top-full left-0 mt-2 z-[110] animate-scale-in pointer-events-none">
                <div className="bg-[#0f0f25]/95 border border-gray-700 rounded-xl p-3 backdrop-blur-xl shadow-2xl min-w-[240px]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6]"></div>
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">Issuance Timeline</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-gray-500 uppercase font-bold">Local Time</span>
                      <span className="text-[11px] font-mono text-gray-200">{signalDate.toLocaleTimeString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-gray-500 uppercase font-bold">Local Date</span>
                      <span className="text-[11px] font-mono text-gray-200">{signalDate.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </td>

      <td className="px-6 py-5">
        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors duration-300 ${
          signal.direction === 'Buy' ? 'bg-[#0ecb81]/10 text-[#0ecb81]' : 'bg-[#f6465d]/10 text-[#f6465d]'
        }`}>
          {signal.direction}
        </span>
      </td>

      <td className="px-6 py-5">
        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors duration-300 border ${
          signal.status === SignalStatus.RUNNING ? 'bg-[#3b82f6]/10 text-[#3b82f6] border-[#3b82f6]/20' :
          signal.status === SignalStatus.TP_HIT ? 'bg-[#0ecb81]/10 text-[#0ecb81] border-[#0ecb81]/20' :
          'bg-[#f6465d]/10 text-[#f6465d] border-[#f6465d]/20'
        }`}>
          {signal.status}
        </span>
      </td>

      <td 
        className="px-6 py-5 text-right relative"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <div className="flex flex-col items-end group/price">
          <span className={`text-sm font-bold mono transition-all duration-500 tabular-nums ${
            priceFlash === 'up' ? 'text-[#0ecb81] scale-105' : 
            priceFlash === 'down' ? 'text-[#f6465d] scale-105' : 
            'text-white'
          }`}>
            {formatPrice(signal.currentPrice)}
          </span>
          <div className="flex items-center gap-1">
             <span className={`w-1 h-1 rounded-full transition-colors duration-300 ${
               priceFlash === 'up' ? 'bg-[#0ecb81]' : 
               priceFlash === 'down' ? 'bg-[#f6465d]' : 
               isProfit ? 'bg-[#0ecb81]' : 'bg-[#f6465d]'
             } ${priceFlash ? 'animate-ping' : 'animate-pulse'}`}></span>
             <span className="text-[8px] text-gray-600 uppercase font-bold tracking-tighter">Live Ticker</span>
          </div>
        </div>

        {/* Enhanced Price Watch Tooltip */}
        {showTooltip && (
          <div className="absolute bottom-full right-0 mb-3 z-[100] animate-scale-in pointer-events-none drop-shadow-2xl">
            <div className="bg-[#0f0f25] border border-gray-700 rounded-2xl p-5 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] min-w-[220px]">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">Market Micro-Trend</span>
                </div>
                <span className="text-[9px] font-mono text-gray-500 bg-gray-900 px-1.5 py-0.5 rounded">60 Samples</span>
              </div>
              
              <div className="h-[45px] flex items-center justify-center bg-black/20 rounded-xl border border-gray-800/50 mb-4 px-2">
                {renderSparkline(180, 40, true)}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-800/50 pt-4">
                <div className="space-y-1">
                  <span className="block text-[8px] text-gray-600 uppercase font-bold tracking-tighter">1h Amplitude</span>
                  <span className="block text-[11px] font-mono font-bold text-gray-200">{getVolatility()}</span>
                </div>
                <div className="text-right space-y-1">
                  <span className="block text-[8px] text-gray-600 uppercase font-bold tracking-tighter">Directional Bias</span>
                  <span className={`block text-[10px] font-bold uppercase ${
                    (signal.priceHistory?.[(signal.priceHistory?.length || 1) - 1] || 0) >= (signal.priceHistory?.[0] || 0) 
                    ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                  }`}>
                    {(signal.priceHistory?.[(signal.priceHistory?.length || 1) - 1] || 0) >= (signal.priceHistory?.[0] || 0) ? 'Bullish' : 'Bearish'}
                  </span>
                </div>
              </div>
            </div>
            {/* Tooltip Arrow */}
            <div className="absolute top-full right-8 -mt-0.5 border-8 border-transparent border-t-[#0f0f25]"></div>
          </div>
        )}
      </td>

      <td className="px-6 py-5 text-right">
        <div className="flex items-center justify-end">
          {renderPerformanceSpectrum()}
        </div>
      </td>

      <td className="px-6 py-5">
        <div className="text-[10px] space-y-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 font-bold uppercase w-8 text-right">Entry</span>
            <span className="text-gray-300 font-bold mono">{isPremium ? formatPrice(signal.entryPrice) : '••••'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-600 font-bold uppercase w-8 text-right">TP</span>
            <span className="text-[#0ecb81] font-bold mono">{isPremium ? formatPrice(signal.takeProfit) : '••••'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-600 font-bold uppercase w-8 text-right">SL</span>
            <span className="text-[#f6465d] font-bold mono">{isPremium ? formatPrice(signal.stopLoss) : '••••'}</span>
          </div>
        </div>
      </td>

      <td className="px-6 py-5 text-right">
        {isPremium ? (
          <button className="text-xs text-gray-500 group-hover:text-[#8b5cf6] flex items-center gap-1 ml-auto transition-colors font-bold uppercase tracking-wider">
            Analysis
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
          </button>
        ) : (
          <button 
            onClick={(e) => { e.stopPropagation(); window.location.hash = '#/pricing'; }} 
            className="px-3 py-1 bg-[#8b5cf6]/10 text-[#8b5cf6] text-[10px] font-bold rounded border border-[#8b5cf6]/20 hover:bg-[#8b5cf6] hover:text-white transition-all uppercase tracking-widest shadow-lg shadow-purple-500/5"
          >
            Unlock
          </button>
        )}
      </td>
    </tr>
  );
};

export default SignalRow;
