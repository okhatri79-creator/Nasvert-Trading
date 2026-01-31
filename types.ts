
export enum MarketType {
  FOREX = 'Forex',
  CRYPTO = 'Crypto',
  COMMODITY = 'Commodity'
}

export enum SignalDirection {
  BUY = 'Buy',
  SELL = 'Sell'
}

export enum SignalStatus {
  RUNNING = 'Running',
  TP_HIT = 'TP Hit',
  SL_HIT = 'SL Hit',
  CLOSED = 'Closed'
}

export enum UserRole {
  FREE = 'Free',
  PREMIUM = 'Premium',
  ADMIN = 'Admin'
}

export type TradingPlatform = 'MT4' | 'MT5';

export interface TradingAccount {
  platform: TradingPlatform;
  login: string;
  server: string;
  broker: string;
  connected: boolean;
}

export interface Signal {
  id: string;
  pair: string;
  marketType: MarketType;
  direction: SignalDirection;
  entryPrice: number;
  takeProfit: number;
  stopLoss: number;
  currentPrice: number;
  status: SignalStatus;
  timestamp: string;
  reason?: string;
  priceHistory?: number[]; // Added for trend visualization
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  joinedDate: string;
  tradingAccount?: TradingAccount;
}

export interface Payment {
  id: string;
  userEmail: string;
  amount: number;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
  plan: 'Premium Monthly' | 'Premium Yearly';
}
