/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, User, Key, CheckCircle, ShieldAlert, Sparkles, LogIn } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthPageProps {
  onLoginSuccess: (user: UserProfile, token: string) => void;
  darkMode: boolean;
}

export default function AuthPage({ onLoginSuccess, darkMode }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  
  // Statuses
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isForgotPassword) {
        // Mock password reset
        if (!resetEmail) {
          throw new Error('Please enter your email address.');
        }
        setSuccess(`A password reset link has been dispatched to ${resetEmail} successfully.`);
        setResetEmail('');
        setTimeout(() => setIsForgotPassword(false), 4000);
      } else if (isLogin) {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed.');
        onLoginSuccess(data.user, data.token);
      } else {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, name })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed.');
        setSuccess('Account created successfully! Auto-logging in...');
        setTimeout(() => {
          onLoginSuccess(data.user, data.token);
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setLoading(true);
    setError('');
    
    // Simulate high-fidelity Google Oauth Handshake
    setTimeout(() => {
      const googleUser: UserProfile = {
        id: 'usr-google',
        email: 'pricillaprincesmp008@gmail.com',
        name: 'Pricilla Prince',
        role: 'user',
        createdAt: new Date().toISOString()
      };
      setLoading(false);
      onLoginSuccess(googleUser, 'google-mock-jwt-token');
    }, 1200);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 transition-colors duration-300 ${darkMode ? 'bg-[#0A0F1C] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className={`w-full max-w-md p-8 rounded-3xl shadow-2xl border transition-all duration-300 stat-card ${darkMode ? 'glass-panel' : 'bg-white border-slate-200'}`}>
        
        {/* Header Branding */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/10 mb-4">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {isForgotPassword ? 'Secure Password Recovery' : isLogin ? 'Access Stock Intelligence' : 'Join ForestSent Enterprise'}
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 font-sans">
            Random Forest & News Sentiment Stock Market Prediction Pipeline
          </p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start space-x-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-start space-x-2.5">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isForgotPassword ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 font-mono uppercase tracking-wide">Registered Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    id="reset-email-input"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border font-sans focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                      darkMode ? 'bg-slate-950/60 border-white/5 text-white placeholder-slate-600' : 'bg-slate-100 border-slate-200 text-slate-950 placeholder-slate-400'
                    }`}
                  />
                </div>
              </div>

              <button
                id="reset-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium text-sm transition-all hover:opacity-95 shadow-lg shadow-blue-500/10 cursor-pointer flex justify-center items-center"
              >
                {loading ? 'Dispatched Link...' : 'Send Reset Link'}
              </button>

              <button
                id="back-to-login-btn"
                type="button"
                onClick={() => { setIsForgotPassword(false); setError(''); setSuccess(''); }}
                className="w-full text-center text-xs text-slate-400 hover:text-blue-400 transition-colors font-semibold"
              >
                Back to Authentication
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 font-mono uppercase tracking-wide">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                    <input
                      id="register-name-input"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                        darkMode ? 'bg-slate-950/60 border-white/5 text-white placeholder-slate-600' : 'bg-slate-100 border-slate-200 text-slate-950 placeholder-slate-400'
                      }`}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 font-mono uppercase tracking-wide">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                      darkMode ? 'bg-slate-950/60 border-white/5 text-white placeholder-slate-600' : 'bg-slate-100 border-slate-200 text-slate-950 placeholder-slate-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wide">Password</label>
                  {isLogin && (
                    <button
                      id="forgot-password-link"
                      type="button"
                      onClick={() => { setIsForgotPassword(true); setError(''); setSuccess(''); }}
                      className="text-[11px] text-blue-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    id="auth-password-input"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                      darkMode ? 'bg-slate-950/60 border-white/5 text-white placeholder-slate-600' : 'bg-slate-100 border-slate-200 text-slate-950 placeholder-slate-400'
                    }`}
                  />
                </div>
              </div>

              <button
                id="auth-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold text-sm transition-all hover:opacity-95 cursor-pointer flex justify-center items-center shadow-lg shadow-blue-500/10 mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <LogIn className="w-4 h-4 mr-2" />
                )}
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>

              {/* Demo accounts hint */}
              {isLogin && (
                <div className="p-3 bg-slate-950/25 border border-slate-800/40 rounded-xl text-[10.5px] text-slate-400 font-sans leading-relaxed text-center">
                  <span className="font-semibold text-indigo-400">DEMO ACCOUNTS:</span><br />
                  User: <span className="font-mono text-slate-200">pricillaprincesmp008@gmail.com</span> / <span className="font-mono text-slate-200">user123</span><br />
                  Admin: <span className="font-mono text-slate-200">admin@stockpred.com</span> / <span className="font-mono text-slate-200">admin123</span>
                </div>
              )}

              {/* Divider */}
              <div className="relative my-6 flex items-center">
                <div className="flex-grow border-t border-slate-800/60" />
                <span className="mx-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Or Continue With</span>
                <div className="flex-grow border-t border-slate-800/60" />
              </div>

              {/* Google Sign In */}
              <button
                id="google-signin-btn"
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className={`w-full py-3 px-4 border rounded-xl font-medium text-xs transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
                  darkMode ? 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-white' : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-1.11 2.76-2.39 3.62v3h3.86c2.26-2.09 3.67-5.17 3.67-8.45z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.86-3c-1.08.72-2.45 1.16-4.1 1.16-3.15 0-5.81-2.13-6.76-5H1.27v3.1c1.98 3.96 6.07 6.65 10.73 6.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.24 14.25c-.24-.72-.38-1.49-.38-2.25s.14-1.53.38-2.25V6.65H1.27C.46 8.26 0 10.07 0 12s.46 3.74 1.27 5.35l3.97-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.22 0 12 0 7.34 0 3.25 2.69 1.27 6.65l3.97 3.1c.95-2.87 3.61-5 6.76-5z"
                  />
                </svg>
                <span>Google Account Credentials</span>
              </button>

              {/* Mode Toggle */}
              <div className="text-center pt-4 border-t border-slate-800/30">
                <button
                  id="auth-mode-toggle-link"
                  type="button"
                  onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
                  className="text-xs text-slate-400 hover:text-blue-400 cursor-pointer"
                >
                  {isLogin ? "Don't have an account? Create one" : 'Already have an account? Sign In'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
