/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import WatchlistPortfolio from './components/WatchlistPortfolio';
import CompareStocks from './components/CompareStocks';
import MLEval from './components/MLEval';
import AdminPanel from './components/AdminPanel';
import { UserProfile } from './types';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(true);

  // Restore authenticated session from localStorage
  useEffect(() => {
    const cachedUser = localStorage.getItem('forest_user');
    const cachedToken = localStorage.getItem('forest_token');
    const cachedTheme = localStorage.getItem('forest_theme');

    if (cachedUser && cachedToken) {
      setUser(JSON.parse(cachedUser));
      setToken(cachedToken);
    }
    if (cachedTheme === 'light') {
      setDarkMode(false);
    }
    setSessionLoading(false);
  }, []);

  // Update dark mode class on HTML document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('forest_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('forest_theme', 'light');
    }
  }, [darkMode]);

  const handleLoginSuccess = (profile: UserProfile, jwtToken: string) => {
    setUser(profile);
    setToken(jwtToken);
    localStorage.setItem('forest_user', JSON.stringify(profile));
    localStorage.setItem('forest_token', jwtToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('forest_user');
    localStorage.removeItem('forest_token');
    setActiveTab('dashboard');
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-[#0A0F1C] flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-500 font-mono">LOADING QUANT STATIONS...</span>
      </div>
    );
  }

  // Gateway check
  if (!user) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} darkMode={darkMode} />;
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user} darkMode={darkMode} />;
      case 'watchlist':
        return <WatchlistPortfolio user={user} darkMode={darkMode} />;
      case 'compare':
        return <CompareStocks user={user} darkMode={darkMode} />;
      case 'ml':
        return <MLEval user={user} darkMode={darkMode} />;
      case 'admin':
        return <AdminPanel user={user} darkMode={darkMode} />;
      default:
        return <Dashboard user={user} darkMode={darkMode} />;
    }
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${darkMode ? 'bg-[#0A0F1C] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Desktop Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Body Workspace */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        {renderActiveTab()}
      </main>

    </div>
  );
}
