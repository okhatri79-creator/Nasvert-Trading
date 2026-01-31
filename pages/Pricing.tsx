import React from 'react';
import { User, UserRole } from '../types';

interface PricingProps {
  user: User | null;
  onUpgrade: () => void;
}

const Pricing: React.FC<PricingProps> = ({ user, onUpgrade }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-20">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold mb-4 text-white">Choose Your Strategy</h1>
        <p className="text-gray-400">Join thousands of traders using Nasvert to beat the markets.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Free Plan */}
        <div className="bg-[#0f0f25] border border-gray-800 p-10 rounded-3xl relative overflow-hidden group shadow-xl">
          {user?.role === UserRole.FREE && (
            <div className="absolute top-4 right-4 bg-gray-800 text-gray-400 text-[10px] font-bold px-2 py-1 rounded uppercase">Current Plan</div>
          )}
          <h2 className="text-2xl font-bold mb-2 text-white">Free Explorer</h2>
          <div className="flex items-baseline gap-1 mb-6">
            <span className="text-4xl font-bold text-white">$0</span>
            <span className="text-gray-500">/ forever</span>
          </div>
          <p className="text-gray-400 text-sm mb-8 leading-relaxed">Perfect for beginners getting started with market sentiment.</p>
          
          <ul className="space-y-4 mb-10">
            <li className="flex items-center gap-3 text-sm text-gray-300">
              <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              View Signal Pairs & Direction
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-300">
              <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Real-time Profit/Loss Monitoring
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              Hidden Entry, TP, and SL
            </li>
          </ul>

          <button className="w-full py-4 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors border border-gray-700 text-sm">
            {user ? 'Get Started' : 'Sign Up Free'}
          </button>
        </div>

        {/* Premium Plan */}
        <div className="bg-[#0f0f25] border-2 border-[#8b5cf6] p-10 rounded-3xl relative overflow-hidden shadow-2xl shadow-purple-500/10 scale-105">
          <div className="absolute top-0 right-0 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-widest">Most Popular</div>
          {user?.role === UserRole.PREMIUM && (
            <div className="absolute top-4 right-24 bg-[#8b5cf6]/10 text-[#8b5cf6] text-[10px] font-bold px-2 py-1 rounded uppercase">Current Plan</div>
          )}
          
          <h2 className="text-2xl font-bold mb-2 text-white">Pro Trader</h2>
          <div className="flex items-baseline gap-1 mb-6">
            <span className="text-4xl font-bold text-white">$49</span>
            <span className="text-gray-500">/ month</span>
          </div>
          <p className="text-gray-400 text-sm mb-8 leading-relaxed">Full professional toolkit for serious traders seeking results.</p>
          
          <ul className="space-y-4 mb-10">
            <li className="flex items-center gap-3 text-sm text-gray-300">
              <svg className="w-5 h-5 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Unrestricted Signal Details (Entry, TP, SL)
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-300">
              <svg className="w-5 h-5 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              AI-Powered Market Commentary
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-300">
              <svg className="w-5 h-5 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Priority Real-time Alerts
            </li>
          </ul>

          <button 
            onClick={onUpgrade}
            disabled={user?.role === UserRole.PREMIUM}
            className={`w-full py-4 ${user?.role === UserRole.PREMIUM ? 'bg-gray-800 text-gray-500 cursor-default' : 'bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white hover:shadow-xl hover:shadow-purple-500/20'} font-bold rounded-xl transition-all transform hover:scale-[1.02] text-sm`}
          >
            {user?.role === UserRole.PREMIUM ? 'Active Subscription' : 'Upgrade to Pro'}
          </button>
        </div>
      </div>

      <div className="mt-20 text-center">
        <p className="text-gray-500 text-sm">All plans include a 7-day money-back guarantee. Cancel anytime.</p>
      </div>
    </div>
  );
};

export default Pricing;