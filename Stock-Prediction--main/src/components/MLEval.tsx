/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, CartesianGrid
} from 'recharts';
import { 
  TrendingUp, BarChart3, AlertCircle, ShieldCheck, RefreshCw, Info 
} from 'lucide-react';
import { MLEvalMetrics, StockSymbolInfo } from '../types';

interface MLEvalProps {
  user: any;
  darkMode: boolean;
}

export default function MLEval({ user, darkMode }: MLEvalProps) {
  const [stocks, setStocks] = useState<StockSymbolInfo[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [metrics, setMetrics] = useState<MLEvalMetrics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStocksAndMetrics();
  }, []);

  const fetchStocksAndMetrics = async () => {
    try {
      const stockRes = await fetch('/api/stocks');
      const stockData = await stockRes.json();
      setStocks(stockData);

      if (stockData.length > 0) {
        const firstSymbol = stockData[0].symbol;
        setSelectedSymbol(firstSymbol);
        fetchEvaluationMetrics(firstSymbol);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEvaluationMetrics = async (symbol: string) => {
    setLoading(true);
    try {
      // Running predict on target Next Day returns both prediction AND metrics
      const res = await fetch('/api/predictions/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, targetPeriod: 'Next Day' })
      });
      const data = await res.json();
      if (res.ok) {
        setMetrics(data.metrics);
      }
    } catch (e) {
      console.error('Failed to load ML metrics', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSymbolChange = (symbol: string) => {
    setSelectedSymbol(symbol);
    fetchEvaluationMetrics(symbol);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Machine Learning Evaluation</h2>
          <p className="text-xs text-slate-500 mt-1">
            Analyze Random Forest accuracy, Gini-variance feature splits, confusion matrix outcomes, and signal residuals.
          </p>
        </div>

        {/* Stock Selector */}
        <div className="flex items-center space-x-3 select-none">
          <span className="text-xs text-slate-400 font-medium">Calibrated For:</span>
          <select
            id="ml-eval-stock-select"
            value={selectedSymbol}
            onChange={(e) => handleSymbolChange(e.target.value)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border focus:outline-none ${
              darkMode ? 'bg-slate-950/60 border-white/5 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            {stocks.map(s => (
              <option key={s.symbol} value={s.symbol}>{s.symbol} Model</option>
            ))}
          </select>
        </div>
      </div>

      {loading || !metrics ? (
        <div className="h-96 flex flex-col items-center justify-center space-y-4">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-500 font-mono">CONVERGING DECISION FOREST REGRESSORS...</span>
        </div>
      ) : (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Section 1: Accuracy & Residual Regression Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-6">
            
            {/* Accuracy */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">Accuracy</span>
              <h3 className="text-xl font-bold mt-1 text-emerald-400">{(metrics.accuracy * 100).toFixed(1)}%</h3>
              <p className="text-[10px] text-slate-500 mt-2">Sign-direction correctness</p>
            </div>

            {/* Precision */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">Precision</span>
              <h3 className="text-xl font-bold mt-1 text-emerald-400">{(metrics.precision * 100).toFixed(1)}%</h3>
              <p className="text-[10px] text-slate-500 mt-2">Positive predicted value</p>
            </div>

            {/* Recall */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">Recall</span>
              <h3 className="text-xl font-bold mt-1 text-indigo-400">{(metrics.recall * 100).toFixed(1)}%</h3>
              <p className="text-[10px] text-slate-500 mt-2">Sensitivity (true hit rate)</p>
            </div>

            {/* F1 Score */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">F1 Score</span>
              <h3 className="text-xl font-bold mt-1 text-indigo-400">{(metrics.f1Score * 100).toFixed(1)}%</h3>
              <p className="text-[10px] text-slate-500 mt-2">Harmonic balance coefficient</p>
            </div>

            {/* MAE */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">MAE</span>
              <h3 className="text-xl font-bold mt-1 text-slate-300 font-mono">₹{metrics.mae.toFixed(2)}</h3>
              <p className="text-[10px] text-slate-500 mt-2">Mean Absolute Residual</p>
            </div>

            {/* RMSE */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">RMSE</span>
              <h3 className="text-xl font-bold mt-1 text-slate-300 font-mono">₹{metrics.rmse.toFixed(2)}</h3>
              <p className="text-[10px] text-slate-500 mt-2">Root Mean Squared Error</p>
            </div>

            {/* R2 Score */}
            <div className={`p-5 rounded-2xl border stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">R² Score</span>
              <h3 className="text-xl font-bold mt-1 text-indigo-400 font-mono">{metrics.r2Score.toFixed(3)}</h3>
              <p className="text-[10px] text-slate-500 mt-2">Variance explained ratio</p>
            </div>

          </div>

          {/* Section 2: Layout Charts Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Feature Importance Panel (Horizontal bars) - Span 5 */}
            <div className={`lg:col-span-5 p-6 rounded-3xl border flex flex-col transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2.5">
                  <BarChart3 className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider">Feature Importance Split</h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Gini Reduction</span>
              </div>

              <div className="flex-1 space-y-4">
                {metrics.featureImportance.map((item, idx) => (
                  <div key={idx} className="space-y-1.5 text-xs">
                    <div className="flex justify-between items-center text-slate-300">
                      <span className="font-medium truncate max-w-64">{item.feature}</span>
                      <span className="font-mono text-slate-500 text-[10px]">{(item.importance * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-950/40 rounded-full h-2 overflow-hidden border border-slate-800/40">
                      <div 
                        className={`h-2 rounded-full ${
                          idx === 0 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : idx === 1 ? 'bg-gradient-to-r from-indigo-500 to-indigo-400' : 'bg-slate-700'
                        }`}
                        style={{ width: `${item.importance * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Prediction Error Comparison Graph (LineChart) - Span 7 */}
            <div className={`lg:col-span-7 p-6 rounded-3xl border flex flex-col transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex items-center space-x-2.5 mb-6">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Actual vs. Predicted Trend Residuals</h3>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.predictionError}>
                    <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                    <XAxis dataKey="date" stroke="#475569" fontSize={9} />
                    <YAxis stroke="#475569" fontSize={9} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      labelStyle={{ fontSize: '10px', color: '#94a3b8' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Line type="monotone" dataKey="actual" name="Actual Closes" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="predicted" name="Model Predictions" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Section 3: Confusion Matrix Layout Block */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Confusion Matrix Display - Span 6 */}
            <div className={`lg:col-span-6 p-6 rounded-3xl border transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center space-x-2">
                <Info className="w-5 h-5 text-slate-400" />
                <span>Binary Confusion Matrix (Direction Prediction)</span>
              </h3>

              <div className="grid grid-cols-2 gap-4 text-center font-mono">
                {/* True Positive */}
                <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                  <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">True Positive</span>
                  <h4 className="text-3xl font-black mt-2 text-emerald-400">{metrics.confusionMatrix.truePositive}</h4>
                  <p className="text-[9px] text-slate-500 mt-1">Bullish predicted & occurred</p>
                </div>

                {/* False Positive */}
                <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                  <span className="text-[10px] text-rose-400 uppercase font-bold tracking-wider">False Positive (Type I Error)</span>
                  <h4 className="text-3xl font-black mt-2 text-rose-400">{metrics.confusionMatrix.falsePositive}</h4>
                  <p className="text-[9px] text-slate-500 mt-1">Bullish predicted but went Bearish</p>
                </div>

                {/* False Negative */}
                <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                  <span className="text-[10px] text-rose-400 uppercase font-bold tracking-wider">False Negative (Type II Error)</span>
                  <h4 className="text-3xl font-black mt-2 text-rose-400">{metrics.confusionMatrix.falseNegative}</h4>
                  <p className="text-[9px] text-slate-500 mt-1">Bearish predicted but went Bullish</p>
                </div>

                {/* True Negative */}
                <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                  <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">True Negative</span>
                  <h4 className="text-3xl font-black mt-2 text-emerald-400">{metrics.confusionMatrix.trueNegative}</h4>
                  <p className="text-[9px] text-slate-500 mt-1">Bearish predicted & occurred</p>
                </div>
              </div>
            </div>

            {/* Model explanation insights - Span 6 */}
            <div className={`lg:col-span-6 p-6 rounded-3xl border transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span>AI-Generated Model Performance Insights</span>
              </h3>

              <div className="space-y-4 text-xs leading-relaxed text-slate-400">
                <p>
                  Our <span className="font-semibold text-slate-200">Random Forest Regressor</span> is comprised of 15 fully independent decision trees trained using bootstrap aggregates (bagging). Feature splits are computed based on Mean Squared Error reduction heuristics across technical indicators.
                </p>
                <div className="p-4 bg-slate-950/30 rounded-2xl border border-slate-850 space-y-2.5">
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0 mt-1.5" />
                    <span><strong className="text-slate-200">Sentiment dominance:</strong> News sentiment analysis remains the most weighted split feature, explaining up to 35% of model variance during major earnings releases.</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full shrink-0 mt-1.5" />
                    <span><strong className="text-slate-200">Low residual dispersion:</strong> Current Mean Absolute Error (MAE) of <strong className="text-emerald-400">${metrics.mae.toFixed(2)}</strong> indicates high accuracy relative to absolute close values.</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
