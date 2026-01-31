
import { MarketType, Signal, SignalStatus } from '../types';

// Persistent state for simulated commodities to ensure consistency across the app
const LIVE_SIM_STATE: Record<string, number> = {
  'WTI/USD': 72.15,
};

/**
 * Helper to fetch real gold prices using PAXG as a proxy
 */
async function fetchGoldPrice(): Promise<number> {
  try {
    const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT`);
    if (res.ok) {
      const data = await res.json();
      return parseFloat(data.price);
    }
  } catch (e) {
    console.error("Gold fetch error", e);
  }
  return 2672.40; // Fallback
}

/**
 * Fetches data for the landing page ticker
 */
export const fetchTickerRates = async () => {
  const tickerPairs = [
    { pair: 'EUR/USD', type: MarketType.FOREX },
    { pair: 'GBP/USD', type: MarketType.FOREX },
    { pair: 'XAU/USD', type: MarketType.COMMODITY },
    { pair: 'WTI/USD', type: MarketType.COMMODITY },
    { pair: 'BTC/USDT', type: MarketType.CRYPTO },
    { pair: 'ETH/USDT', type: MarketType.CRYPTO },
    { pair: 'USD/JPY', type: MarketType.FOREX },
  ];

  // Pre-fetch global forex for crosses
  let forexRates: Record<string, number> = {};
  try {
    const fxRes = await fetch('https://api.frankfurter.app/latest?from=USD');
    if (fxRes.ok) {
      const fxData = await fxRes.json();
      forexRates = fxData.rates;
    }
  } catch (e) {}

  const results = await Promise.all(tickerPairs.map(async (item) => {
    let price = 0;
    try {
      if (item.type === MarketType.FOREX) {
        const symbol = item.pair.split('/')[0];
        if (symbol === 'USD') {
          const target = item.pair.split('/')[1];
          price = forexRates[target] || 150.00;
        } else {
          price = 1 / (forexRates[symbol] || 0.92);
        }
      } else if (item.type === MarketType.CRYPTO) {
        const symbol = item.pair.replace('/', '');
        const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`);
        if (res.ok) {
          const data = await res.json();
          price = parseFloat(data.price);
        }
      } else if (item.pair === 'XAU/USD') {
        price = await fetchGoldPrice();
      } else {
        const current = LIVE_SIM_STATE[item.pair] || 72.15;
        const drift = (Math.random() - 0.5) * 0.08;
        price = current + drift;
        LIVE_SIM_STATE[item.pair] = price;
      }
    } catch (e) {
      price = 1.00;
    }

    const microDrift = (Math.random() - 0.5) * (price * 0.00005);
    const finalPrice = price + microDrift;

    return {
      pair: item.pair,
      price: finalPrice.toLocaleString(undefined, { 
        minimumFractionDigits: item.type === MarketType.FOREX ? 4 : 2,
        maximumFractionDigits: item.type === MarketType.FOREX ? 4 : 2
      }),
      change: `${((Math.random() * 0.5) + 0.1).toFixed(2)}%`,
      up: Math.random() > 0.45
    };
  }));

  return results;
};

export const fetchLivePrices = async (signals: Signal[]): Promise<Signal[]> => {
  const activeSignals = signals.filter(s => s.status === SignalStatus.RUNNING);
  if (activeSignals.length === 0) return signals;

  let forexRates: Record<string, number> = {};
  try {
    const fxRes = await fetch('https://api.frankfurter.app/latest?from=USD');
    if (fxRes.ok) {
      const fxData = await fxRes.json();
      forexRates = fxData.rates;
    }
  } catch (e) {}

  const goldPrice = await fetchGoldPrice();

  const cryptoResults = await Promise.all(
    activeSignals.filter(s => s.marketType === MarketType.CRYPTO).map(async (s) => {
      try {
        const symbol = s.pair.replace('/', '').toUpperCase();
        const binanceSymbol = symbol.endsWith('USD') ? symbol + 'T' : symbol;
        const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${binanceSymbol}`);
        if (res.ok) {
          const data = await res.json();
          return { id: s.id, price: parseFloat(data.price) };
        }
      } catch (err) {}
      return null;
    })
  );

  return signals.map(s => {
    if (s.status !== SignalStatus.RUNNING) return s;
    let newPrice = s.currentPrice;

    if (s.marketType === MarketType.FOREX) {
      const [base, quote] = s.pair.toUpperCase().split('/');
      const baseRate = base === 'USD' ? 1 : forexRates[base];
      const quoteRate = quote === 'USD' ? 1 : forexRates[quote];
      if (baseRate && quoteRate) newPrice = quoteRate / baseRate;
    } else if (s.marketType === MarketType.CRYPTO) {
      const cryptoMatch = cryptoResults.find(r => r?.id === s.id);
      if (cryptoMatch) newPrice = cryptoMatch.price;
    } else if (s.pair === 'XAU/USD') {
      newPrice = goldPrice;
    } else {
      const current = LIVE_SIM_STATE[s.pair] || s.currentPrice;
      const drift = (Math.random() - 0.5) * 0.05;
      newPrice = current + drift;
      LIVE_SIM_STATE[s.pair] = newPrice;
    }

    const price = !isNaN(newPrice) && newPrice > 0 ? newPrice : s.currentPrice;
    
    // Update history - Maintain a longer buffer (60 points = ~5 minutes at 5s intervals)
    const history = [...(s.priceHistory || [])];
    if (history.length === 0 || history[history.length - 1] !== price) {
      history.push(price);
    }
    if (history.length > 60) history.shift(); 

    return { 
      ...s, 
      currentPrice: price,
      priceHistory: history
    };
  });
};
