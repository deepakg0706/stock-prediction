/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, Star, GitBranch, ShieldAlert, BarChart3, LogOut, Moon, Sun, ArrowLeftRight } from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, darkMode, setDarkMode }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Financial Dashboard', icon: LayoutDashboard },
    { id: 'watchlist', label: 'Watchlist & Portfolio', icon: Star },
    { id: 'compare', label: 'Compare Stocks', icon: ArrowLeftRight },
    { id: 'ml', label: 'Model Evaluation', icon: BarChart3 },
    ...(user?.role === 'admin' ? [{ id: 'admin', label: 'Admin Terminal', icon: GitBranch }] : [])
  ];

  return (
    <aside className="w-80 h-screen glass-panel text-white flex flex-col justify-between border-y-0 border-l-0 border-r border-white/5 shrink-0 select-none">
      <div className="flex flex-col">
        {/* Logo / Header */}
        <div className="p-6 border-b border-white/5 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/10">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent leading-none">
              ForestSent
            </h1>
            <p className="text-[10px] text-slate-500 font-mono mt-1">
              RANDOM FOREST ENSEMBLE v3.1
            </p>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="p-4 space-y-1.5 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'sidebar-link-sleek-active text-blue-400'
                    : 'sidebar-link-sleek text-slate-400 hover:text-blue-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User info & settings bottom */}
      <div className="p-4 border-t border-white/5 space-y-4">
        {/* Dark mode switch */}
        <div className="flex items-center justify-between px-3 py-2 bg-slate-950/40 rounded-xl border border-white/5">
          <span className="text-xs text-slate-400 flex items-center space-x-2">
            {darkMode ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            <span>{darkMode ? 'Dark Theme' : 'Light Theme'}</span>
          </span>
          <button
            id="theme-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="w-10 h-6 bg-slate-800 rounded-full relative p-0.5 transition-colors duration-200 cursor-pointer"
          >
            <div
              className={`w-5 h-5 rounded-full bg-blue-500 shadow-md transform transition-transform duration-200 flex items-center justify-center ${
                darkMode ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {user && (
          <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-2xl border border-white/5">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-sm">
                {user.name.charAt(0)}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-slate-200 truncate leading-tight">{user.name}</span>
                <span className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider flex items-center">
                  {user.role === 'admin' ? (
                    <span className="text-indigo-400 flex items-center space-x-1">
                      <ShieldAlert className="w-2.5 h-2.5 mr-0.5" />
                      ADMIN
                    </span>
                  ) : (
                    'SUBSCRIBER'
                  )}
                </span>
              </div>
            </div>
            <button
              id="logout-btn"
              onClick={onLogout}
              className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors duration-200 cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
