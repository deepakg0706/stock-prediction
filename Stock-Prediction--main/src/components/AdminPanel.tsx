/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  GitBranch, RefreshCw, Key, ShieldAlert, CheckCircle, 
  Terminal, Upload, FileText, Database, Layers
} from 'lucide-react';
import { AdminLog, AppConfig } from '../types';

interface AdminPanelProps {
  user: any;
  darkMode: boolean;
}

export default function AdminPanel({ user, darkMode }: AdminPanelProps) {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [config, setConfig] = useState<AppConfig>({
    newsApiKey: '',
    alphaVantageKey: '',
    finnhubKey: '',
    isSimulationMode: true
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Dataset drag and drop mock
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  useEffect(() => {
    fetchLogs();
    fetchConfig();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/admin/logs');
      const data = await res.json();
      setLogs(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/admin/config');
      const data = await res.json();
      setConfig(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (res.ok) {
        setMessage('System configurations and API keys saved successfully.');
        fetchLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRetrainModel = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: 'ALL' })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        fetchLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkNewsRefresh = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/news/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isManual: true })
      });
      if (res.ok) {
        setMessage('Bulk financial news sentiment stream refreshed successfully.');
        fetchLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFile(file.name);
      setMessage(`Successfully uploaded historical dataset file: ${file.name}. Merging with core databases.`);
      // Add mock system log
      fetch('/api/news/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: file.name.split('.')[0] })
      }).then(() => fetchLogs());
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4 font-sans text-center">
        <ShieldAlert className="w-12 h-12 text-rose-500" />
        <h3 className="text-lg font-bold">Access Denied</h3>
        <p className="text-xs text-slate-500 max-w-sm">
          The Admin Control Console is restricted to authorized enterprise administrators. Please log in with an administrator account to view logs or modify models.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 font-sans">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Admin Terminal Console</h2>
        <p className="text-xs text-slate-500 mt-1">
          Monitor system orchestration logs, configure active keys, trigger bulk ML forest calibrations, and inject raw CSV training tables.
        </p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column (Retraining & File Drops) - Span 7 */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* PIPELINE CONTROL BOARD */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-2.5 mb-6">
              <Layers className="w-5.5 h-5.5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">ML Forest Pipeline Orchestration</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Retrain Card */}
              <div className="p-5 bg-slate-950/20 border border-slate-800/40 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center">
                    <Database className="w-4 h-4 text-indigo-400 mr-2" />
                    <span>Retrain Global Forests</span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Triggers a complete model sweep across all US and Indian stock tables. Restructures split values and re-aggregates decision matrices.
                  </p>
                </div>
                <button
                  id="admin-retrain-action"
                  onClick={handleRetrainModel}
                  disabled={loading}
                  className="w-full py-2 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-blue-500/10"
                >
                  CALIBRATE FORESTS
                </button>
              </div>

              {/* News Refresh Card */}
              <div className="p-5 bg-slate-950/20 border border-slate-800/40 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center">
                    <RefreshCw className="w-4 h-4 text-emerald-400 mr-2" />
                    <span>Bulk Sentiment Sweep</span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Executes immediate financial NLP sweeps across live indices. Refreshes lexicon counts and synchronizes sentiment vectors.
                  </p>
                </div>
                <button
                  id="admin-bulk-news-action"
                  onClick={handleBulkNewsRefresh}
                  disabled={loading}
                  className="w-full py-2 px-4 bg-slate-800 hover:bg-slate-755 text-slate-200 font-bold rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
                >
                  RUN SENTIMENT SWEEP
                </button>
              </div>
            </div>
          </div>

          {/* HISTORICAL DATASET DROP ZONE */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-2.5 mb-4">
              <Upload className="w-5.5 h-5.5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Upload Historical Datasets (CSV)</h3>
            </div>

            <div
              id="dataset-drag-drop-zone"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center space-y-3 transition-all cursor-pointer ${
                dragActive ? 'border-blue-500 bg-blue-500/5' : 'border-slate-800 bg-slate-950/15'
              }`}
            >
              <FileText className={`w-10 h-10 ${uploadedFile ? 'text-blue-400' : 'text-slate-600'}`} />
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-300">
                  {uploadedFile ? `Asset Selected: ${uploadedFile}` : 'Drag and drop historical stock CSV here'}
                </p>
                <p className="text-[10px] text-slate-500 mt-1 font-sans">
                  CSV format expects columns: Date, Open, High, Low, Close, Adj Close, Volume.
                </p>
              </div>
              <input
                id="file-selector-input"
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setUploadedFile(e.target.files[0].name);
                    setMessage(`Successfully selected dataset: ${e.target.files[0].name}. Merging with core databases.`);
                    fetchLogs();
                  }
                }}
              />
              <button
                id="manual-file-select-btn"
                type="button"
                onClick={() => document.getElementById('file-selector-input')?.click()}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-bold border border-slate-700"
              >
                SELECT FILE
              </button>
            </div>
          </div>

          {/* SYSTEM KEY-VALUES & CONFIG FORM */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-2.5 mb-6">
              <Key className="w-5.5 h-5.5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Indices API Configuration</h3>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1.5">Alpha Vantage API Key</label>
                  <input
                    id="alpha-vantage-key-input"
                    type="password"
                    placeholder="Enter key..."
                    value={config.alphaVantageKey}
                    onChange={(e) => setConfig(prev => ({ ...prev, alphaVantageKey: e.target.value }))}
                    className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1.5">Finnhub Stocks API Key</label>
                  <input
                    id="finnhub-key-input"
                    type="password"
                    placeholder="Enter key..."
                    value={config.finnhubKey}
                    onChange={(e) => setConfig(prev => ({ ...prev, finnhubKey: e.target.value }))}
                    className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-slate-800/60 rounded-2xl">
                <div>
                  <span className="text-xs text-slate-300 font-semibold block">Simulation Sandboxing Mode</span>
                  <span className="text-[10px] text-slate-500">Enable high-fidelity technical simulator falls for offline resilience.</span>
                </div>
                <button
                  id="simulation-mode-toggle"
                  type="button"
                  onClick={() => setConfig(prev => ({ ...prev, isSimulationMode: !prev.isSimulationMode }))}
                  className="w-10 h-6 bg-slate-800 rounded-full relative p-0.5 transition-colors duration-200 cursor-pointer"
                >
                  <div
                    className={`w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${
                      config.isSimulationMode ? 'translate-x-4 bg-blue-500' : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </button>
              </div>

              <button
                id="save-config-btn"
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-95 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-blue-500/10"
              >
                SAVE SYSTEMS KEYS
              </button>
            </form>
          </div>

        </div>

        {/* Right Column (Live Console logs) - Span 5 */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          
          {/* ORCHESTRATOR RAW EVENT CONSOLE LOGS */}
          <div className={`p-6 rounded-3xl border h-full flex flex-col justify-between transition-all duration-300 ${darkMode ? 'glass-panel' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-4 mb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <Terminal className="w-5 h-5 text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider">Event Orchestrator Console</h3>
              </div>
              <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">LIVE FEED</span>
            </div>

            {/* Scrollable logs */}
            <div className="flex-grow overflow-y-auto max-h-[600px] space-y-3 pr-2 scrollbar-thin">
              {logs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl text-[11px] font-mono leading-relaxed space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className={`font-bold ${
                      log.status === 'success' ? 'text-emerald-400' : log.status === 'warning' ? 'text-amber-400' : 'text-rose-400'
                    }`}>{log.action}</span>
                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-400">{log.details}</p>
                </div>
              ))}
            </div>

            <p className="text-[9px] text-slate-500 font-mono text-center pt-4 border-t border-slate-800/30 mt-4 shrink-0">
              ForestSent Enterprise Orchestration Feed • Node Server Port 3000
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
