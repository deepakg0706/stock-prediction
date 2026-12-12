/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Star, Briefcase, Plus, Minus, Bell, Mail, ShieldCheck, 
  Trash2, DollarSign, ArrowUpRight, ArrowDownRight, RefreshCw
} from 'lucide-react';
import { StockSymbolInfo, WatchlistItem, PortfolioItem } from '../types';

interface WatchlistPortfolioProps {
  user: any;
  darkMode: boolean;
}

export default function WatchlistPortfolio({ user, darkMode }: WatchlistPortfolioProps) {
  const [stocks, setStocks] = useState<StockSymbolInfo[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  
  // Trading Form
  const [tradeSymbol, setTradeSymbol] = useState('');
  const [tradeShares, setTradeShares] = useState(1);
  const [tradePrice, setTradePrice] = useState(100);
  const [tradeAction, setTradeAction] = useState<'BUY' | 'SELL'>('BUY');
  
  // Alert settings
  const [alertSettings, setAlertSettings] = useState({
    dailyPrediction: true,
    emailAlerts: false,
    priceAlertSymbol: '',
    priceThreshold: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  const fetchInitialData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Fetch stocks list
      const stockRes = await fetch('/api/stocks');
      const stockData = await stockRes.json();
      setStocks(stockData);

      // 2. Fetch watchlist
      const wlRes = await fetch(`/api/watchlist?userId=${user.id}`);
      const wlData = await wlRes.json();
      setWatchlist(wlData);

      // 3. Fetch portfolio
      const pfRes = await fetch(`/api/portfolio?userId=${user.id}`);
      const pfData = await pfRes.json();
      setPortfolio(pfData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Add stock to watchlist
  const handleAddToWatchlist = async (symbol: string) => {
    try {
      const res = await fetch('/api/watchlist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, symbol })
      });
      if (res.ok) {
        setMessage(`Successfully added ${symbol} to your personal watchlist.`);
        fetchInitialData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Remove stock from watchlist
  const handleRemoveFromWatchlist = async (symbol: string) => {
    try {
      const res = await fetch('/api/watchlist/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, symbol })
      });
      if (res.ok) {
        setMessage(`Removed ${symbol} from watchlist.`);
        fetchInitialData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Execute buy/sell trade
  const handleExecuteTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradeSymbol) return;

    const stock = stocks.find(s => s.symbol.toUpperCase() === tradeSymbol.toUpperCase());
    if (!stock) {
      alert('Selected stock symbol is invalid.');
      return;
    }

    const currentShares = portfolio.find(p => p.symbol.toUpperCase() === tradeSymbol.toUpperCase())?.shares || 0;
    const currentAvg = portfolio.find(p => p.symbol.toUpperCase() === tradeSymbol.toUpperCase())?.averagePrice || 0;

    let finalShares = currentShares;
    let finalAvg = currentAvg;

    if (tradeAction === 'BUY') {
      finalShares += tradeShares;
      // Recalculate cost-average
      finalAvg = ((currentShares * currentAvg) + (tradeShares * tradePrice)) / finalShares;
    } else {
      if (tradeShares > currentShares) {
        alert(`Insufficient holding to sell. You currently hold ${currentShares} shares.`);
        return;
      }
      finalShares -= tradeShares;
    }

    try {
      const res = await fetch('/api/portfolio/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          symbol: tradeSymbol.toUpperCase(),
          shares: finalShares,
          averagePrice: finalAvg
        })
      });

      if (res.ok) {
        setMessage(`Executed ${tradeAction} order: ${tradeShares} shares of ${tradeSymbol}`);
        fetchInitialData();
        setTradeShares(1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Portfolio aggregates
  const calculatePortfolioValue = () => {
    let totalCost = 0;
    let currentValue = 0;

    for (const item of portfolio) {
      const stock = stocks.find(s => s.symbol === item.symbol);
      const currentPrice = stock ? stock.price : item.currentPrice;
      totalCost += item.shares * item.averagePrice;
      currentValue += item.shares * currentPrice;
    }

    const gainLoss = currentValue - totalCost;
    const gainLossPercent = totalCost === 0 ? 0 : (gainLoss / totalCost) * 100;

    return {
      currentValue,
      gainLoss,
      gainLossPercent
    };
  };

  const aggregates = calculatePortfolioValue();

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 font-sans">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Watchlist & Portfolio Suite</h2>
        <p className="text-xs text-slate-500 mt-1">
          Monitor your target stocks, track cost-averaged portfolios, and configure real-time market notifications.
        </p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
          <ShieldCheck className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN (Watchlist & Alerts) - Span 5 */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* PERSONAL WATCHLIST CARD */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-2 mb-6">
              <Star className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Favorite Watchlist</h3>
            </div>

            <div className="space-y-3.5">
              {watchlist.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  Your watchlist is empty. Add stocks using the search card below.
                </div>
              ) : (
                watchlist.map((item) => {
                  const s = stocks.find(stock => stock.symbol === item.symbol);
                  const isPos = s ? s.change >= 0 : true;
                  return (
                    <div key={item.id} className="p-4 bg-slate-950/25 border border-slate-800/40 rounded-2xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-200 font-mono">{item.symbol}</h4>
                        <span className="text-[10px] text-slate-500 leading-none">{s?.name || 'Asset Info'}</span>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <span className="font-mono text-sm font-semibold text-slate-200">₹{s?.price?.toFixed(2) || '0.00'}</span>
                          <span className={`block text-[10px] font-bold ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {isPos ? '+' : ''}{s?.changePercent?.toFixed(2) || '0.00'}%
                          </span>
                        </div>
                        <button
                          id={`remove-watchlist-btn-${item.symbol}`}
                          onClick={() => handleRemoveFromWatchlist(item.symbol)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Watchlist Add Row */}
            <div className="mt-6 pt-6 border-t border-slate-800/60">
              <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2.5">Track New Asset</label>
              <div className="flex space-x-2">
                <select
                  id="watchlist-select-stock"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddToWatchlist(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className={`flex-1 px-3 py-2 text-xs border rounded-xl focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="" disabled>Select Stock Symbol...</option>
                  {stocks
                    .filter(s => !watchlist.some(w => w.symbol === s.symbol))
                    .map(s => (
                      <option key={s.symbol} value={s.symbol}>{s.symbol} - {s.name}</option>
                    ))
                  }
                </select>
              </div>
            </div>

          </div>

          {/* ADVANCED NOTIFICATION ALERTS SETTINGS */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-2 mb-4">
              <Bell className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Prediction Alerts</h3>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between p-3 bg-slate-950/25 border border-slate-800/40 rounded-xl cursor-pointer">
                <span className="text-xs text-slate-300">Daily Forecast Stream Notifications</span>
                <input
                  id="daily-predict-checkbox"
                  type="checkbox"
                  checked={alertSettings.dailyPrediction}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, dailyPrediction: e.target.checked }))}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 focus:ring-offset-0"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-slate-950/25 border border-slate-800/40 rounded-xl cursor-pointer">
                <span className="text-xs text-slate-300">Email Alerts on High Sentiment Swing</span>
                <input
                  id="email-alerts-checkbox"
                  type="checkbox"
                  checked={alertSettings.emailAlerts}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, emailAlerts: e.target.checked }))}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 focus:ring-offset-0"
                />
              </label>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN (Portfolio Tracker & Trades) - Span 7 */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* PORTFOLIO METRICS SUMMARY */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Subscribed Portfolio</h3>
              </div>
              <button
                id="portfolio-refresh-btn"
                onClick={fetchInitialData}
                className="p-1.5 text-slate-500 hover:text-emerald-400 rounded-lg hover:bg-slate-850 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics cards inside */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-slate-950/25 border border-slate-800/40 rounded-2xl">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Total Valuation</span>
                <h4 className="text-xl font-bold mt-1 font-mono">₹{aggregates.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h4>
              </div>
              <div className="p-4 bg-slate-950/25 border border-slate-800/40 rounded-2xl">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Unrealized Profit/Loss</span>
                <div className="flex items-center space-x-1.5 mt-1">
                  {aggregates.gainLoss >= 0 ? (
                    <ArrowUpRight className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <h4 className={`text-xl font-bold font-mono ${aggregates.gainLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ₹{Math.abs(aggregates.gainLoss).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h4>
                </div>
              </div>
            </div>

            {/* Hold positions table */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Asset Allocations</h5>
              {portfolio.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500 bg-slate-950/10 border border-slate-850 rounded-2xl">
                  You do not currently own any shares. Execute a trade below to seed your portfolio tracker!
                </div>
              ) : (
                portfolio.map((item) => {
                  const stock = stocks.find(s => s.symbol === item.symbol);
                  const currentPrice = stock ? stock.price : item.currentPrice;
                  const value = item.shares * currentPrice;
                  const cost = item.shares * item.averagePrice;
                  const profit = value - cost;
                  return (
                    <div key={item.id} className="p-4 bg-slate-950/25 border border-slate-800/40 rounded-2xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-sm font-mono text-slate-100">{item.symbol}</span>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          <span>{item.shares} shares @ Avg Cost ₹{item.averagePrice.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-slate-200 font-mono">₹{value.toFixed(2)}</span>
                        <span className={`block text-[10px] font-bold ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {profit >= 0 ? '+' : ''}{((profit / (cost || 1)) * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* TRADE EXECUTION PORTAL FORM */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-2 mb-6">
              <DollarSign className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Execute Brokerage Order</h3>
            </div>

            <form onSubmit={handleExecuteTrade} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-end">
              
              {/* Buy Sell Switcher */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Order Side</label>
                <div className="grid grid-cols-2 bg-slate-950/40 p-1 rounded-xl border border-slate-800/60">
                  <button
                    id="trade-side-buy-btn"
                    type="button"
                    onClick={() => setTradeAction('BUY')}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${tradeAction === 'BUY' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
                  >
                    BUY
                  </button>
                  <button
                    id="trade-side-sell-btn"
                    type="button"
                    onClick={() => setTradeAction('SELL')}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${tradeAction === 'SELL' ? 'bg-rose-500 text-slate-950' : 'text-slate-400'}`}
                  >
                    SELL
                  </button>
                </div>
              </div>

              {/* Asset Select */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Asset</label>
                <select
                  id="trade-asset-select"
                  value={tradeSymbol}
                  onChange={(e) => {
                    setTradeSymbol(e.target.value);
                    const stock = stocks.find(s => s.symbol === e.target.value);
                    if (stock) setTradePrice(stock.price);
                  }}
                  className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-850'
                  }`}
                  required
                >
                  <option value="" disabled>Select...</option>
                  {stocks.map(s => (
                    <option key={s.symbol} value={s.symbol}>{s.symbol} (₹{s.price.toFixed(2)})</option>
                  ))}
                </select>
              </div>

              {/* Shares */}
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Shares</label>
                <input
                  id="trade-shares-input"
                  type="number"
                  min="1"
                  value={tradeShares}
                  onChange={(e) => setTradeShares(Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-850'
                  }`}
                  required
                />
              </div>

              {/* Price */}
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Limit Price</label>
                <input
                  id="trade-price-input"
                  type="number"
                  step="0.01"
                  value={tradePrice}
                  onChange={(e) => setTradePrice(Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-850'
                  }`}
                  required
                />
              </div>

              {/* Submit */}
              <div className="lg:col-span-2">
                <button
                  id="trade-submit-btn"
                  type="submit"
                  className={`w-full py-2.5 px-3 font-semibold text-[10px] rounded-xl transition-all cursor-pointer ${
                    tradeAction === 'BUY' ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' : 'bg-rose-500 hover:bg-rose-400 text-slate-950'
                  }`}
                >
                  ORDER
                </button>
              </div>

            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
