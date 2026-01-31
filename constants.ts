
import { MarketType, SignalDirection, SignalStatus, Signal } from './types';

const generateSeedHistory = (price: number) => {
  return Array.from({ length: 20 }, () => price * (1 + (Math.random() - 0.5) * 0.002));
};

export const INITIAL_SIGNALS: Signal[] = [
  {
    id: '1',
    pair: 'BTC/USDT',
    marketType: MarketType.CRYPTO,
    direction: SignalDirection.BUY,
    entryPrice: 92450.00,
    takeProfit: 95000.00,
    stopLoss: 91000.00,
    currentPrice: 93120.50,
    status: SignalStatus.RUNNING,
    timestamp: new Date().toISOString(),
    reason: "Bitcoin is showing strong support at the 92k level. Anticipating a breakout towards the 95k resistance zone.",
    priceHistory: generateSeedHistory(93120.50)
  },
  {
    id: '2',
    pair: 'EUR/USD',
    marketType: MarketType.FOREX,
    direction: SignalDirection.SELL,
    entryPrice: 1.0850,
    takeProfit: 1.0720,
    stopLoss: 1.0910,
    currentPrice: 1.0845,
    status: SignalStatus.RUNNING,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    reason: "Bearish engulfing pattern on the 4H chart suggests further downside for EUR/USD.",
    priceHistory: generateSeedHistory(1.0845)
  },
  {
    id: '3',
    pair: 'XAU/USD',
    marketType: MarketType.COMMODITY,
    direction: SignalDirection.BUY,
    entryPrice: 2650.00,
    takeProfit: 2710.00,
    stopLoss: 2635.00,
    currentPrice: 2672.40,
    status: SignalStatus.RUNNING,
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    reason: "Gold catching safe-haven demand amidst geopolitical uncertainty.",
    priceHistory: generateSeedHistory(2672.40)
  },
  {
    id: '5',
    pair: 'GBP/USD',
    marketType: MarketType.FOREX,
    direction: SignalDirection.BUY,
    entryPrice: 1.2650,
    takeProfit: 1.2800,
    stopLoss: 1.2580,
    currentPrice: 1.2688,
    status: SignalStatus.RUNNING,
    timestamp: new Date().toISOString(),
    reason: "British Pound showing resilience against the Dollar after positive economic data.",
    priceHistory: generateSeedHistory(1.2688)
  }
];

export const COLORS = {
  bg: '#050510',
  card: '#0f0f25',
  border: '#1e1e3f',
  textPrimary: '#eaecef',
  textSecondary: '#848e9c',
  accent: '#8b5cf6', // Purple
  secondary: '#3b82f6', // Blue
  buy: '#0ecb81',
  sell: '#f6465d'
};
