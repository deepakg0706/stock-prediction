/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Search, TrendingUp, TrendingDown, RefreshCw, BarChart3, Newspaper, 
  HelpCircle, Sparkles, CheckCircle2, ChevronRight, AlertTriangle, ArrowUpDown
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line, Legend } from 'recharts';
import { StockSymbolInfo, HistoricalPrice, NewsArticle, TargetPeriod, StockPrediction } from '../types';

interface DashboardProps {
  user: any;
  darkMode: boolean;
}

export default function Dashboard({ user, darkMode }: DashboardProps) {
  const [stocks, setStocks] = useState<StockSymbolInfo[]>([]);
  const [selectedStock, setSelectedStock] = useState<StockSymbolInfo | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pipeline Settings
  const [targetPeriod, setTargetPeriod] = useState<TargetPeriod>('Next Day');
  const [timeRange, setTimeRange] = useState('1M');
  
  // Data caches
  const [historicalData, setHistoricalData] = useState<HistoricalPrice[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [predictionHistory, setPredictionHistory] = useState<StockPrediction[]>([]);
  
  // Indicators display state
  const [indicatorTab, setIndicatorTab] = useState<'price' | 'rsi' | 'macd'>('price');
  const [showBands, setShowBands] = useState(true);
  const [showMA, setShowMA] = useState(true);
  
  // UI States
  const [loading, setLoading] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ show: false, price: '', message: '' });

  // Load baseline stocks list & pre-select first stock
  useEffect(() => {
    fetchStocks();
    fetchNews();
  }, []);

  const fetchStocks = async () => {
    try {
      const res = await fetch('/api/stocks');
      const data = await res.json();
      setStocks(data);
      if (data.length > 0 && !selectedStock) {
        handleSelectStock(data[0]);
      }
    } catch (e) {
      console.error('Failed to load stocks', e);
    }
  };

  const fetchNews = async () => {
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      setNews(data);
    } catch (e) {
      console.error('Failed to load news', e);
    }
  };

  const handleSelectStock = async (stock: StockSymbolInfo) => {
    setSelectedStock(stock);
    setSearchQuery('');
    setLoading(true);
    try {
      // 1. Load historical
      const histRes = await fetch(`/api/stocks/${stock.symbol}/historical?range=${timeRange}`);
      const histData = await histRes.json();
      setHistoricalData(histData);

      // 2. Load prediction history
      const predRes = await fetch(`/api/predictions?symbol=${stock.symbol}`);
      const predData = await predRes.json();
      setPredictionHistory(predData.reverse());
    } catch (e) {
      console.error('Failed to load stock detail assets', e);
    } finally {
      setLoading(false);
    }
  };

  // Run or retrain predictions for current stock
  const handleTriggerPrediction = async () => {
    if (!selectedStock) return;
    setPredicting(true);
    try {
      const res = await fetch('/api/predictions/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: selectedStock.symbol, targetPeriod })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Refresh current stock price/trend
      const updatedStockRes = await fetch(`/api/stocks/${selectedStock.symbol}`);
      const updatedStock = await updatedStockRes.json();
      setSelectedStock(updatedStock);

      // Reload prediction history
      const predRes = await fetch(`/api/predictions?symbol=${selectedStock.symbol}`);
      const predData = await predRes.json();
      setPredictionHistory(predData.reverse());

      // Reload historical data to sync latest close
      const histRes = await fetch(`/api/stocks/${selectedStock.symbol}/historical?range=${timeRange}`);
      const histData = await histRes.json();
      setHistoricalData(histData);

      // Flash success
      setAlertConfig({
        show: true,
        price: data.prediction.predictedPrice.toFixed(2),
        message: `Random Forest Ensemble completed prediction successfully! Expected: ₹${data.prediction.predictedPrice.toFixed(2)} (${data.prediction.expectedTrend})`
      });
      setTimeout(() => setAlertConfig(prev => ({ ...prev, show: false })), 6000);
    } catch (e: any) {
      alert(`Model prediction error: ${e.message}`);
    } finally {
      setPredicting(false);
    }
  };

  // Update history range on toggle
  useEffect(() => {
    if (selectedStock) {
      handleSelectStock(selectedStock);
    }
  }, [timeRange]);

  // Refresh news dynamically
  const handleRefreshNews = async () => {
    if (!selectedStock) return;
    setLoading(true);
    try {
      const res = await fetch('/api/news/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: selectedStock.symbol, isManual: true })
      });
      const data = await res.json();
      if (res.ok) {
        setNews(data.articles);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Filter stocks based on query
  const filteredSuggestions = searchQuery.trim() === '' 
    ? [] 
    : stocks.filter(s => 
        s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

  // Custom tooltips
  const formatYAxis = (val: number) => `₹${val.toLocaleString()}`;

  const renderCurrentPriceChange = (stock: StockSymbolInfo) => {
    const isPos = stock.change >= 0;
    return (
      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md flex items-center shrink-0 ${isPos ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
        {isPos ? '+' : ''}{stock.change.toFixed(2)} ({isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%)
      </span>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 font-sans">
      
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Stock Market Intelligence</h2>
          <p className="text-xs text-slate-500 mt-1">
            Integrating deep technical oscillators with real-time NLP financial news sentiment analysis.
          </p>
        </div>

        {/* Search bar with instant suggestion list */}
        <div className="relative w-full md:w-96 select-none z-30">
          <div className={`flex items-center pl-4 pr-3 py-2.5 rounded-2xl border transition-all ${darkMode ? 'glass-panel border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
            <Search className="w-4.5 h-4.5 text-slate-400 mr-2.5" />
            <input
              id="stock-search-input"
              type="text"
              placeholder="Search US or Indian Stocks (AAPL, RELIANCE)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent w-full focus:outline-none text-sm placeholder-slate-500 font-sans"
            />
          </div>

          {/* Suggestions Dropdown */}
          {filteredSuggestions.length > 0 && (
            <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border max-h-64 overflow-y-auto shadow-2xl z-40 transition-colors ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
              {filteredSuggestions.map((stock) => (
                <button
                  key={stock.symbol}
                  id={`search-suggestion-${stock.symbol}`}
                  onClick={() => handleSelectStock(stock)}
                  className={`w-full text-left px-5 py-3 text-xs flex items-center justify-between border-b last:border-0 transition-colors cursor-pointer ${darkMode ? 'border-slate-800/40 hover:bg-slate-800/50' : 'border-slate-100 hover:bg-slate-50'}`}
                >
                  <div>
                    <span className="font-bold text-sm text-emerald-400 mr-2.5">{stock.symbol}</span>
                    <span className="text-slate-400 font-medium">{stock.name}</span>
                  </div>
                  <span className="font-mono text-slate-500 text-[10px] bg-slate-950/20 px-2 py-0.5 rounded-md uppercase tracking-wider">{stock.sector}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Prediction notification banner */}
      {alertConfig.show && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-blue-500/10 to-indigo-500/5 border border-emerald-500/30 flex items-start space-x-3.5 animate-fadeIn">
          <Sparkles className="w-5.5 h-5.5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-emerald-400">Random Forest Convergence Completed</h4>
            <p className="text-xs text-slate-400 mt-0.5">{alertConfig.message}</p>
          </div>
        </div>
      )}

      {selectedStock && (
        <div className="space-y-8">
          {/* Main Financial Analytics Tiles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            
            {/* Price Tile */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Live Price ({selectedStock.symbol})</span>
                <h3 className="text-2xl font-bold tracking-tight mt-1 bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                  ₹{selectedStock.price.toFixed(2)}
                </h3>
              </div>
              <div className="mt-4">
                {renderCurrentPriceChange(selectedStock)}
              </div>
            </div>

            {/* Predicted target price */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Predicted Price</span>
                <h3 className="text-2xl font-bold tracking-tight mt-1 text-emerald-400 font-mono">
                  ₹{predictionHistory[0]?.predictedPrice?.toFixed(2) || (selectedStock.price * (1 + (selectedStock.trend === 'Bullish' ? 0.02 : -0.02))).toFixed(2)}
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mt-4 flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mr-1.5 shrink-0" />
                <span>Target: {targetPeriod}</span>
              </p>
            </div>

            {/* Market Trend Card */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Expected Trend</span>
                <div className="flex items-center space-x-2 mt-1">
                  {selectedStock.trend === 'Bullish' ? (
                    <>
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                      <span className="text-lg font-bold text-emerald-400">Bullish</span>
                    </>
                  ) : selectedStock.trend === 'Bearish' ? (
                    <>
                      <TrendingDown className="w-5 h-5 text-rose-400" />
                      <span className="text-lg font-bold text-rose-400">Bearish</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpDown className="w-5 h-5 text-amber-400" />
                      <span className="text-lg font-bold text-amber-400">Neutral</span>
                    </>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-4">Calculated from RF splits</p>
            </div>

            {/* Confidence Score */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Model Confidence</span>
                <h3 className="text-2xl font-bold mt-1 font-mono text-indigo-400">
                  {(selectedStock.confidence * 100).toFixed(0)}%
                </h3>
              </div>
              <div className="mt-4 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-indigo-400 h-1.5 rounded-full" 
                  style={{ width: `${selectedStock.confidence * 100}%` }}
                />
              </div>
            </div>

            {/* Buy/Hold/Sell recommendation */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Recommendation</span>
                <h3 className={`text-lg font-black mt-1 ${
                  selectedStock.recommendation.includes('Buy') ? 'text-emerald-400' : selectedStock.recommendation.includes('Sell') ? 'text-rose-400' : 'text-amber-400'
                }`}>
                  {selectedStock.recommendation}
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mt-4">Risk level: <span className="font-semibold text-slate-300">{selectedStock.riskLevel}</span></p>
            </div>

            {/* News sentiment score */}
            <div className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">News Sentiment</span>
                <h3 className={`text-2xl font-bold mt-1 font-mono ${
                  selectedStock.sentimentScore > 0.15 ? 'text-emerald-400' : selectedStock.sentimentScore < -0.15 ? 'text-rose-400' : 'text-slate-400'
                }`}>
                  {selectedStock.sentimentScore > 0 ? '+' : ''}{selectedStock.sentimentScore.toFixed(2)}
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mt-4">Scale: -1.0 to +1.0</p>
            </div>

          </div>

          {/* Core Interactive Layout Block: Charts + ML Control */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Chart Area Left (Span 8) */}
            <div className={`lg:col-span-8 p-6 rounded-3xl border flex flex-col transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                
                {/* Switch sub-charts */}
                <div className="flex bg-slate-950/40 p-1 rounded-xl border border-white/5 self-start shrink-0">
                  <button
                    id="chart-tab-price"
                    onClick={() => setIndicatorTab('price')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${indicatorTab === 'price' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Price & Bands
                  </button>
                  <button
                    id="chart-tab-rsi"
                    onClick={() => setIndicatorTab('rsi')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${indicatorTab === 'rsi' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    RSI Oscillator
                  </button>
                  <button
                    id="chart-tab-macd"
                    onClick={() => setIndicatorTab('macd')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${indicatorTab === 'macd' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    MACD Signal
                  </button>
                </div>

                {/* Range buttons + options */}
                <div className="flex items-center space-x-3 shrink-0">
                  {indicatorTab === 'price' && (
                    <div className="flex items-center space-x-3 mr-4 text-xs select-none">
                      <label className="flex items-center space-x-1.5 text-slate-400 cursor-pointer">
                        <input
                          id="toggle-bands-checkbox"
                          type="checkbox"
                          checked={showBands}
                          onChange={(e) => setShowBands(e.target.checked)}
                          className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span>Bollinger Bands</span>
                      </label>
                      <label className="flex items-center space-x-1.5 text-slate-400 cursor-pointer">
                        <input
                          id="toggle-ma-checkbox"
                          type="checkbox"
                          checked={showMA}
                          onChange={(e) => setShowMA(e.target.checked)}
                          className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span>Moving Average</span>
                      </label>
                    </div>
                  )}

                  <div className="flex bg-slate-950/40 p-1 rounded-xl border border-white/5 shrink-0">
                    {['1W', '1M', '6M', '1Y', '5Y'].map((range) => (
                      <button
                        key={range}
                        id={`range-toggle-btn-${range}`}
                        onClick={() => setTimeRange(range)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${timeRange === range ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Chart Stage */}
              <div className="h-80 w-full relative">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3">
                    <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-slate-500 font-mono">LOADING HISTORICAL QUANT SETS...</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    {indicatorTab === 'price' ? (
                      <AreaChart data={historicalData}>
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorBands" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.03}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} domain={['auto', 'auto']} tickFormatter={formatYAxis} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                          labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                          itemStyle={{ fontSize: '11px' }}
                        />
                        <Area type="monotone" dataKey="close" name="Close Price" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPrice)" />
                        
                        {showBands && (
                          <Area type="monotone" dataKey="bollingerUpper" stroke="#3b82f6" strokeWidth={1} strokeDasharray="3 3" fill="none" name="Bollinger Upper" />
                        )}
                        {showBands && (
                          <Area type="monotone" dataKey="bollingerLower" stroke="#3b82f6" strokeWidth={1} strokeDasharray="3 3" fill="url(#colorBands)" name="Bollinger Lower" />
                        )}
                        {showMA && (
                          <Area type="monotone" dataKey="ma20" stroke="#f59e0b" strokeWidth={1.5} fill="none" name="20-day Simple MA" />
                        )}
                      </AreaChart>
                    ) : indicatorTab === 'rsi' ? (
                      <LineChart data={historicalData}>
                        <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                          labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                        />
                        <Line type="monotone" dataKey="rsi" name="RSI (14)" stroke="#818cf8" strokeWidth={2} dot={false} />
                        {/* Threshold zones */}
                        <Line type="monotone" dataKey={() => 70} name="Overbought (70)" stroke="#f43f5e" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey={() => 30} name="Oversold (30)" stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    ) : (
                      <AreaChart data={historicalData}>
                        <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                          labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                        />
                        <Area type="monotone" dataKey="macdHist" name="MACD Histogram" fill="#3b82f6" stroke="none" fillOpacity={0.4} />
                        <Area type="monotone" dataKey="macd" name="MACD Line" stroke="#10b981" fill="none" strokeWidth={1.5} />
                        <Area type="monotone" dataKey="macdSignal" name="Signal Line" stroke="#f59e0b" fill="none" strokeWidth={1.5} />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                )}
              </div>

              {/* Volume Bar Chart sub stage */}
              <div className="h-20 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={historicalData}>
                    <XAxis dataKey="date" hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      itemStyle={{ fontSize: '10px' }}
                    />
                    <Bar dataKey="volume" name="Daily Volume" fill="#475569" fillOpacity={0.4} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Prediction Controls Right (Span 4) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Prediction Engine Trigger Card */}
              <div className={`p-6 rounded-3xl border transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
                <div className="flex items-center space-x-2 mb-4">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  <h3 className="text-sm font-bold tracking-tight uppercase">RF Prediction Controls</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 font-mono uppercase tracking-wide mb-2">Target Forecast Window</label>
                    <div className="grid grid-cols-3 gap-2 bg-slate-950/40 p-1 rounded-xl border border-white/5">
                      {(['Next Day', 'Next Week', 'Next Month'] as TargetPeriod[]).map((period) => (
                        <button
                          key={period}
                          id={`period-toggle-btn-${period.replace(' ', '-')}`}
                          onClick={() => setTargetPeriod(period)}
                          className={`py-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${targetPeriod === period ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          {period.split(' ')[1]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    id="trigger-prediction-btn"
                    onClick={handleTriggerPrediction}
                    disabled={predicting}
                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center cursor-pointer shadow-lg shadow-blue-500/10"
                  >
                    {predicting ? (
                      <>
                        <RefreshCw className="w-4.5 h-4.5 animate-spin mr-2" />
                        <span>RECALIBRATING TREES...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4.5 h-4.5 mr-2" />
                        <span>RUN RANDOM FOREST</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Local prediction history log list */}
              <div className={`p-6 rounded-3xl border max-h-[340px] overflow-y-auto transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>Recent Forecast Runs</span>
                  <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-md font-sans">HISTORY</span>
                </h4>

                <div className="space-y-3">
                  {predictionHistory.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">No localized predictions saved yet. Trigger the Random Forest model above!</p>
                  ) : (
                    predictionHistory.slice(0, 5).map((p, idx) => (
                      <div key={p.id || idx} className="p-3 bg-slate-950/25 border border-slate-800/40 rounded-xl text-xs space-y-1.5 flex flex-col justify-between">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-300 font-mono">{p.targetPeriod} Forecast</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            p.expectedTrend === 'Bullish' ? 'bg-emerald-500/10 text-emerald-400' : p.expectedTrend === 'Bearish' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                          }`}>{p.expectedTrend}</span>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>Close: ₹{p.currentPrice.toFixed(2)}</span>
                          <span className="text-slate-300 font-mono font-semibold">Predicted: ₹{p.predictedPrice.toFixed(2)}</span>
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono text-right mt-1">
                          {new Date(p.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* Bottom Financial News Grid Panel with NLP Sentiment scores */}
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
            <div className={`p-6 rounded-3xl border transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div className="flex items-center space-x-2.5">
                  <Newspaper className="w-5.5 h-5.5 text-slate-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider">Financial Sentiment Stream</h3>
                </div>
                <button
                  id="refresh-news-btn"
                  onClick={handleRefreshNews}
                  className="flex items-center space-x-1.5 text-xs text-emerald-400 hover:underline cursor-pointer bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Update News Stream</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {news.map((item, idx) => (
                  <div key={item.id || idx} className="p-5 bg-slate-950/20 border border-slate-800/40 rounded-2xl flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-semibold">{item.source}</span>
                        <span className="text-slate-500 font-mono">{new Date(item.date).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-xs font-bold leading-normal text-slate-100 line-clamp-2">{item.headline}</h4>
                      <p className="text-[11px] leading-relaxed text-slate-400 line-clamp-3">{item.summary}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800/40 pt-3">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wider ${
                          item.sentimentLabel === 'Positive' ? 'bg-emerald-500/10 text-emerald-400' : item.sentimentLabel === 'Negative' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                        }`}>{item.sentimentLabel.toUpperCase()}</span>
                        <span className="text-[10px] font-mono text-slate-500">Score: {item.sentimentScore > 0 ? '+' : ''}{item.sentimentScore.toFixed(2)}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 flex items-center">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400/80 mr-1" />
                        {(item.sentimentConfidence * 100).toFixed(0)}% Conf
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
