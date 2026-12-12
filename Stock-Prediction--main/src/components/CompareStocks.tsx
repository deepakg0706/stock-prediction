/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid 
} from 'recharts';
import { 
  ArrowLeftRight, ArrowUpDown, TrendingUp, TrendingDown, HelpCircle, AlertCircle 
} from 'lucide-react';
import { StockSymbolInfo, HistoricalPrice } from '../types';

interface CompareStocksProps {
  user: any;
  darkMode: boolean;
}

export default function CompareStocks({ user, darkMode }: CompareStocksProps) {
  const [stocks, setStocks] = useState<StockSymbolInfo[]>([]);
  const [symbolA, setSymbolA] = useState('');
  const [symbolB, setSymbolB] = useState('');
  
  const [histA, setHistA] = useState<HistoricalPrice[]>([]);
  const [histB, setHistB] = useState<HistoricalPrice[]>([]);
  const [combinedData, setCombinedData] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStocks();
  }, []);

  const fetchStocks = async () => {
    try {
      const res = await fetch('/api/stocks');
      const data = await res.json();
      setStocks(data);
      if (data.length > 1) {
        setSymbolA(data[0].symbol);
        setSymbolB(data[1].symbol);
        fetchComparisonData(data[0].symbol, data[1].symbol);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchComparisonData = async (symA: string, symB: string) => {
    setLoading(true);
    try {
      const [resA, resB] = await Promise.all([
        fetch(`/api/stocks/${symA}/historical?range=1M`),
        fetch(`/api/stocks/${symB}/historical?range=1M`)
      ]);
      const dataA = await resA.json();
      const dataB = await resB.json();

      setHistA(dataA);
      setHistB(dataB);

      // Merge data chronologically for dual line charting
      const merged: any[] = [];
      const map: Record<string, { date: string; priceA?: number; priceB?: number }> = {};

      dataA.forEach((item: HistoricalPrice) => {
        map[item.date] = { date: item.date, priceA: item.close };
      });

      dataB.forEach((item: HistoricalPrice) => {
        if (!map[item.date]) {
          map[item.date] = { date: item.date };
        }
        map[item.date].priceB = item.close;
      });

      Object.keys(map).sort().forEach(date => {
        merged.push(map[date]);
      });

      setCombinedData(merged);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = () => {
    if (symbolA && symbolB) {
      fetchComparisonData(symbolA, symbolB);
    }
  };

  const infoA = stocks.find(s => s.symbol === symbolA);
  const infoB = stocks.find(s => s.symbol === symbolB);

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 font-sans">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Stock Comparison Arena</h2>
        <p className="text-xs text-slate-500 mt-1">
          Compare the financial fundamentals, technical indicators, expected trends, and news sentiment of two target stocks side by side.
        </p>
      </div>

      {/* Selectors card */}
      <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex flex-col md:flex-row items-end gap-6">
          
          {/* Stock A */}
          <div className="flex-1">
            <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Base Stock A</label>
            <select
              id="compare-stock-a-select"
              value={symbolA}
              onChange={(e) => setSymbolA(e.target.value)}
              className={`w-full px-4 py-2.5 text-xs font-semibold rounded-xl border focus:outline-none ${
                darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              {stocks.map(s => (
                <option key={s.symbol} value={s.symbol} disabled={s.symbol === symbolB}>{s.symbol} - {s.name}</option>
              ))}
            </select>
          </div>

          {/* Swap icon */}
          <div className="hidden md:flex p-3 bg-slate-950/40 border border-white/5 rounded-xl">
            <ArrowLeftRight className="w-4.5 h-4.5 text-slate-400" />
          </div>

          {/* Stock B */}
          <div className="flex-1">
            <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Comparison Stock B</label>
            <select
              id="compare-stock-b-select"
              value={symbolB}
              onChange={(e) => setSymbolB(e.target.value)}
              className={`w-full px-4 py-2.5 text-xs font-semibold rounded-xl border focus:outline-none ${
                darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              {stocks.map(s => (
                <option key={s.symbol} value={s.symbol} disabled={s.symbol === symbolA}>{s.symbol} - {s.name}</option>
              ))}
            </select>
          </div>

          {/* Compare Button */}
          <button
            id="compare-action-btn"
            onClick={handleCompare}
            className="w-full md:w-auto py-2.5 px-6 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-blue-500/10"
          >
            COMPARE ASSETS
          </button>

        </div>
      </div>

      {loading ? (
        <div className="h-96 flex flex-col items-center justify-center space-y-4">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-500 font-mono">CALIBRATING QUANT COMPARATIVE RATIOS...</span>
        </div>
      ) : (
        combinedData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            
            {/* Grid 1: Side by side parameters details - Span 5 */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Asset comparison card */}
              <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-6 text-slate-400">Core Metrics Correlation</h3>
                
                <div className="space-y-4 text-xs font-mono">
                  
                  {/* Price Row */}
                  <div className="flex justify-between items-center border-b border-slate-800/40 pb-3">
                    <span className="text-slate-400">Current Price</span>
                    <div className="flex space-x-6">
                      <span className="text-slate-200 font-bold">₹{infoA?.price?.toFixed(2)}</span>
                      <span className="text-slate-200 font-bold">₹{infoB?.price?.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Expected Trend */}
                  <div className="flex justify-between items-center border-b border-slate-800/40 pb-3">
                    <span className="text-slate-400">Expected Trend</span>
                    <div className="flex space-x-6">
                      <span className={`font-semibold ${infoA?.trend === 'Bullish' ? 'text-emerald-400' : 'text-rose-400'}`}>{infoA?.trend}</span>
                      <span className={`font-semibold ${infoB?.trend === 'Bullish' ? 'text-emerald-400' : 'text-rose-400'}`}>{infoB?.trend}</span>
                    </div>
                  </div>

                  {/* Sentiment Score */}
                  <div className="flex justify-between items-center border-b border-slate-800/40 pb-3">
                    <span className="text-slate-400">Sentiment Score</span>
                    <div className="flex space-x-6">
                      <span className="text-slate-200">{infoA?.sentimentScore?.toFixed(2)}</span>
                      <span className="text-slate-200">{infoB?.sentimentScore?.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="flex justify-between items-center border-b border-slate-800/40 pb-3">
                    <span className="text-slate-400">Recommendation</span>
                    <div className="flex space-x-6">
                      <span className="text-emerald-400 font-semibold">{infoA?.recommendation}</span>
                      <span className="text-emerald-400 font-semibold">{infoB?.recommendation}</span>
                    </div>
                  </div>

                  {/* Sector */}
                  <div className="flex justify-between items-center pb-1">
                    <span className="text-slate-400">Sector</span>
                    <div className="flex space-x-6 text-[10px] text-slate-500 uppercase tracking-wider">
                      <span>{infoA?.sector}</span>
                      <span>{infoB?.sector}</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Quick Arena Insight */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-indigo-500/5 border border-slate-800 text-xs text-slate-400 leading-relaxed">
                <div className="flex items-center space-x-2 mb-2 text-slate-200 font-semibold">
                  <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />
                  <span>Interactive Quant Analysis Verdict</span>
                </div>
                <span>
                  By combining historical technical indicators and news NLP sentiment, our Random Forest classifier expects <span className="font-bold text-slate-200">{infoA?.symbol}</span> to exhibit a <span className="text-emerald-400 font-semibold">{infoA?.trend.toLowerCase()}</span> trend, while <span className="font-bold text-slate-200">{infoB?.symbol}</span> displays a <span className="text-indigo-400 font-semibold">{infoB?.trend.toLowerCase()}</span> outlook in the near-term trading window.
                </span>
              </div>

            </div>

            {/* Grid 2: Combined comparison price history chart - Span 7 */}
            <div className={`lg:col-span-7 p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold uppercase tracking-wider">Historical Price Divergence (1M)</h3>
                <span className="text-[10px] text-slate-500 font-mono">DUMMY INDEX VALUES</span>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={combinedData}>
                    <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                    <XAxis dataKey="date" stroke="#475569" fontSize={10} />
                    <YAxis stroke="#475569" fontSize={10} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      labelStyle={{ fontSize: '10px', color: '#94a3b8' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Line type="monotone" dataKey="priceA" name={`${symbolA} Close`} stroke="#10b981" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="priceB" name={`${symbolB} Close`} stroke="#6366f1" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )
      )}

    </div>
  );
}
