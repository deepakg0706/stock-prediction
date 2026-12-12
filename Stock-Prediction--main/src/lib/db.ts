/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'fs';
import * as path from 'path';
import { 
  UserProfile, WatchlistItem, PortfolioItem, StockPrediction, 
  NewsArticle, AdminLog, AppConfig, StockSymbolInfo 
} from '../types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Schema {
  users: UserProfile[];
  passwords: Record<string, string>; // userId -> hashedPassword/rawPassword
  stocks: StockSymbolInfo[];
  watchlist: WatchlistItem[];
  portfolio: PortfolioItem[];
  predictions: StockPrediction[];
  news: NewsArticle[];
  logs: AdminLog[];
  config: AppConfig;
}

const DEFAULT_STOCKS: StockSymbolInfo[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 14904.75, change: 192.05, changePercent: 1.30, trend: 'Bullish', confidence: 0.82, recommendation: 'Buy', sentimentScore: 0.45, riskLevel: 'Low' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', price: 34702.60, change: 425.85, changePercent: 1.24, trend: 'Bullish', confidence: 0.88, recommendation: 'Strong Buy', sentimentScore: 0.65, riskLevel: 'Low' },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', price: 15464.20, change: -350.70, changePercent: -2.22, trend: 'Bearish', confidence: 0.71, recommendation: 'Sell', sentimentScore: -0.25, riskLevel: 'High' },
  { symbol: 'GOOG', name: 'Alphabet Inc.', sector: 'Technology', price: 14053.05, change: 41.75, changePercent: 0.30, trend: 'Neutral', confidence: 0.65, recommendation: 'Hold', sentimentScore: 0.05, riskLevel: 'Medium' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', sector: 'Consumer Cyclical', price: 15205.35, change: 150.30, changePercent: 1.00, trend: 'Bullish', confidence: 0.78, recommendation: 'Buy', sentimentScore: 0.35, riskLevel: 'Medium' },
  { symbol: 'META', name: 'Meta Platforms, Inc.', sector: 'Technology', price: 41399.30, change: 701.40, changePercent: 1.72, trend: 'Bullish', confidence: 0.84, recommendation: 'Buy', sentimentScore: 0.52, riskLevel: 'Medium' },
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries Limited', sector: 'Energy', price: 2850.40, change: 35.20, changePercent: 1.25, trend: 'Bullish', confidence: 0.80, recommendation: 'Buy', sentimentScore: 0.40, riskLevel: 'Low' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services', sector: 'Technology', price: 3910.15, change: -15.40, changePercent: -0.39, trend: 'Neutral', confidence: 0.68, recommendation: 'Hold', sentimentScore: -0.10, riskLevel: 'Low' },
  { symbol: 'INFY.NS', name: 'Infosys Limited', sector: 'Technology', price: 1450.60, change: -22.30, changePercent: -1.51, trend: 'Bearish', confidence: 0.74, recommendation: 'Sell', sentimentScore: -0.30, riskLevel: 'Medium' }
];

const DEFAULT_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    headline: 'Microsoft Unveils Advanced AI Co-Pilots with Explosive Productivity Growth',
    summary: 'Microsoft announced a major expansion of its AI systems. Analysts predict a massive productivity boost and recommend Strong Buy on MSFT due to compounding server-side SaaS sales.',
    source: 'Bloomberg Finance',
    date: new Date(Date.now() - 3600000 * 2).toISOString(),
    sentimentLabel: 'Positive',
    sentimentScore: 0.85,
    sentimentConfidence: 0.92,
    url: 'https://bloomberg.com/msft-ai'
  },
  {
    id: 'news-2',
    headline: 'Tesla Facing Mounting Supply Chain Pressures in European Gigafactories',
    summary: 'Production queues are reported slower due to logistics issues and local regulatory reviews, driving near-term volatility and downward pressure on stock performance.',
    source: 'Reuters Business',
    date: new Date(Date.now() - 3600000 * 5).toISOString(),
    sentimentLabel: 'Negative',
    sentimentScore: -0.62,
    sentimentConfidence: 0.85,
    url: 'https://reuters.com/tesla-supply'
  },
  {
    id: 'news-3',
    headline: 'Apple Partners with Leading Chipmakers to Accelerate On-Device Neural Processing',
    summary: 'Apple is planning to introduce high-speed localized AI chips in its next smartphone cycle. Financial indexes reflect high investor interest and bullish targets.',
    source: 'Financial Times',
    date: new Date(Date.now() - 3600000 * 12).toISOString(),
    sentimentLabel: 'Positive',
    sentimentScore: 0.68,
    sentimentConfidence: 0.89,
    url: 'https://ft.com/apple-neural'
  },
  {
    id: 'news-4',
    headline: 'Alphabet Maintains Stable Core Search Revenue Amidst Rising Open LLM Challenges',
    summary: 'While competitor solutions dominate media coverage, Alphabet retains over 90% search index volume, posting robust quarterly financials matching consensus expectations.',
    source: 'Wall Street Journal',
    date: new Date(Date.now() - 3600000 * 18).toISOString(),
    sentimentLabel: 'Neutral',
    sentimentScore: 0.12,
    sentimentConfidence: 0.78,
    url: 'https://wsj.com/goog-core'
  },
  {
    id: 'news-5',
    headline: 'Reliance Retail Enjoys Record Sales Growth in Indian Tier-2 and Tier-3 Markets',
    summary: 'Reliance Industries saw strong performance in its consumer-facing ventures, fueling a buoyant technical pattern and consensus bullish recommendations from top domestic brokerages.',
    source: 'Economic Times',
    date: new Date(Date.now() - 3600000 * 24).toISOString(),
    sentimentLabel: 'Positive',
    sentimentScore: 0.72,
    sentimentConfidence: 0.90,
    url: 'https://economictimes.indiatimes.com/reliance-retail'
  }
];

const DEFAULT_PREDICTIONS: StockPrediction[] = [
  {
    id: 'pred-1',
    symbol: 'MSFT',
    predictionDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    targetPeriod: 'Next Day',
    currentPrice: 34276.75,
    predictedPrice: 34702.60,
    expectedTrend: 'Bullish',
    confidenceScore: 0.88,
    recommendation: 'Strong Buy',
    riskLevel: 'Low',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'pred-2',
    symbol: 'TSLA',
    predictionDate: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    targetPeriod: 'Next Day',
    currentPrice: 15814.90,
    predictedPrice: 15464.20,
    expectedTrend: 'Bearish',
    confidenceScore: 0.71,
    recommendation: 'Sell',
    riskLevel: 'High',
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: 'pred-3',
    symbol: 'RELIANCE.NS',
    predictionDate: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    targetPeriod: 'Next Week',
    currentPrice: 2815.20,
    predictedPrice: 2850.40,
    expectedTrend: 'Bullish',
    confidenceScore: 0.80,
    recommendation: 'Buy',
    riskLevel: 'Low',
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

function initializeDb(): Schema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      // Validate structure matches requirements
      if (parsed.users && parsed.stocks && parsed.predictions && parsed.news) {
        return parsed as Schema;
      }
    } catch (e) {
      console.error('Failed to parse database, reinitializing...', e);
    }
  }

  // Seed default DB
  const defaultDb: Schema = {
    users: [
      { id: 'usr-1', email: 'admin@stockpred.com', name: 'Portfolio Administrator', role: 'admin', createdAt: new Date().toISOString() },
      { id: 'usr-2', email: 'pricillaprincesmp008@gmail.com', name: 'Pricilla Prince', role: 'user', createdAt: new Date().toISOString() }
    ],
    passwords: {
      'usr-1': 'admin123', // Clean simple auth for portfolio purposes
      'usr-2': 'user123'
    },
    stocks: DEFAULT_STOCKS,
    watchlist: [
      { id: 'wl-1', userId: 'usr-2', symbol: 'AAPL', addedAt: new Date().toISOString() },
      { id: 'wl-2', userId: 'usr-2', symbol: 'MSFT', addedAt: new Date().toISOString() }
    ],
    portfolio: [
      { id: 'pf-1', userId: 'usr-2', symbol: 'AAPL', shares: 10, averagePrice: 175.00, currentPrice: 178.50 },
      { id: 'pf-2', userId: 'usr-2', symbol: 'MSFT', shares: 5, averagePrice: 405.00, currentPrice: 415.60 }
    ],
    predictions: DEFAULT_PREDICTIONS,
    news: DEFAULT_NEWS,
    logs: [
      { id: 'log-1', action: 'SYSTEM_INITIALIZATION', details: 'Database seeded with default US and Indian stocks', status: 'success', timestamp: new Date().toISOString() },
      { id: 'log-2', action: 'ML_MODEL_TRAIN', details: 'Random Forest Regressor initial calibration completed. RMSE: 1.45', status: 'success', timestamp: new Date().toISOString() }
    ],
    config: {
      newsApiKey: '',
      alphaVantageKey: '',
      finnhubKey: '',
      isSimulationMode: true
    }
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), 'utf-8');
  return defaultDb;
}

export class Database {
  private static instance: Schema | null = null;

  private static get db(): Schema {
    if (!this.instance) {
      this.instance = initializeDb();
    }
    return this.instance;
  }

  private static save() {
    if (this.instance) {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.instance, null, 2), 'utf-8');
    }
  }

  // --- Users ---
  static getUsers(): UserProfile[] {
    return this.db.users;
  }

  static findUserByEmail(email: string): UserProfile | undefined {
    return this.db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static checkPassword(userId: string, pass: string): boolean {
    return this.db.passwords[userId] === pass;
  }

  static createUser(user: UserProfile, pass: string): UserProfile {
    this.db.users.push(user);
    this.db.passwords[user.id] = pass;
    this.save();
    this.addLog('USER_SIGNUP', `New user registered: ${user.name} (${user.email})`, 'success');
    return user;
  }

  static updateUser(userId: string, updates: Partial<UserProfile>, newPass?: string): UserProfile | undefined {
    const userIndex = this.db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return undefined;

    this.db.users[userIndex] = { ...this.db.users[userIndex], ...updates };
    if (newPass) {
      this.db.passwords[userId] = newPass;
    }
    this.save();
    this.addLog('USER_UPDATE', `User updated profile settings: ${this.db.users[userIndex].email}`, 'success');
    return this.db.users[userIndex];
  }

  // --- Stocks ---
  static getStocks(): StockSymbolInfo[] {
    return this.db.stocks;
  }

  static findStock(symbol: string): StockSymbolInfo | undefined {
    return this.db.stocks.find(s => s.symbol.toUpperCase() === symbol.toUpperCase());
  }

  static saveStock(stock: StockSymbolInfo) {
    const index = this.db.stocks.findIndex(s => s.symbol.toUpperCase() === stock.symbol.toUpperCase());
    if (index !== -1) {
      this.db.stocks[index] = stock;
    } else {
      this.db.stocks.push(stock);
    }
    this.save();
  }

  // --- Watchlist ---
  static getWatchlist(userId: string): WatchlistItem[] {
    return this.db.watchlist.filter(w => w.userId === userId);
  }

  static addToWatchlist(userId: string, symbol: string): WatchlistItem {
    const existing = this.db.watchlist.find(w => w.userId === userId && w.symbol.toUpperCase() === symbol.toUpperCase());
    if (existing) return existing;

    const newItem: WatchlistItem = {
      id: `wl-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      symbol: symbol.toUpperCase(),
      addedAt: new Date().toISOString()
    };
    this.db.watchlist.push(newItem);
    this.save();
    return newItem;
  }

  static removeFromWatchlist(userId: string, symbol: string): boolean {
    const originalLen = this.db.watchlist.length;
    this.db.watchlist = this.db.watchlist.filter(w => !(w.userId === userId && w.symbol.toUpperCase() === symbol.toUpperCase()));
    this.save();
    return this.db.watchlist.length < originalLen;
  }

  // --- Portfolio ---
  static getPortfolio(userId: string): PortfolioItem[] {
    return this.db.portfolio.filter(p => p.userId === userId);
  }

  static updatePortfolio(userId: string, symbol: string, shares: number, averagePrice: number): PortfolioItem | null {
    const sym = symbol.toUpperCase();
    const stock = this.findStock(sym);
    if (!stock) return null;

    const index = this.db.portfolio.findIndex(p => p.userId === userId && p.symbol.toUpperCase() === sym);
    if (shares <= 0) {
      // Remove from portfolio
      if (index !== -1) {
        this.db.portfolio.splice(index, 1);
        this.save();
      }
      return null;
    }

    if (index !== -1) {
      this.db.portfolio[index] = {
        ...this.db.portfolio[index],
        shares,
        averagePrice,
        currentPrice: stock.price
      };
      this.save();
      return this.db.portfolio[index];
    } else {
      const newItem: PortfolioItem = {
        id: `pf-${Date.now()}`,
        userId,
        symbol: sym,
        shares,
        averagePrice,
        currentPrice: stock.price
      };
      this.db.portfolio.push(newItem);
      this.save();
      return newItem;
    }
  }

  // --- Predictions ---
  static getPredictions(symbol?: string): StockPrediction[] {
    if (symbol) {
      return this.db.predictions.filter(p => p.symbol.toUpperCase() === symbol.toUpperCase());
    }
    return this.db.predictions;
  }

  static savePrediction(prediction: StockPrediction) {
    this.db.predictions.push(prediction);
    // update current trend and confidence in main stock list
    const stock = this.findStock(prediction.symbol);
    if (stock) {
      stock.trend = prediction.expectedTrend;
      stock.confidence = prediction.confidenceScore;
      stock.recommendation = prediction.recommendation;
      stock.price = prediction.predictedPrice; // Mock transition close
      stock.riskLevel = prediction.riskLevel;
      this.saveStock(stock);
    }
    this.save();
  }

  // --- News ---
  static getNews(): NewsArticle[] {
    return this.db.news;
  }

  static addNewsArticle(article: NewsArticle) {
    if (!this.db.news.find(n => n.headline === article.headline)) {
      this.db.news.unshift(article);
      // Keep only latest 50 news to prevent size bloating
      if (this.db.news.length > 50) {
        this.db.news = this.db.news.slice(0, 50);
      }
      this.save();
    }
  }

  // --- Config ---
  static getConfig(): AppConfig {
    return this.db.config;
  }

  static saveConfig(config: AppConfig) {
    this.db.config = config;
    this.save();
    this.addLog('CONFIG_UPDATE', `API Keys and options updated. Simulation: ${config.isSimulationMode}`, 'warning');
  }

  // --- Admin Logs ---
  static getLogs(): AdminLog[] {
    return this.db.logs;
  }

  static addLog(action: string, details: string, status: 'success' | 'warning' | 'error' = 'success'): AdminLog {
    const newLog: AdminLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      action,
      details,
      status,
      timestamp: new Date().toISOString()
    };
    this.db.logs.unshift(newLog);
    if (this.db.logs.length > 100) {
      this.db.logs = this.db.logs.slice(0, 100);
    }
    this.save();
    return newLog;
  }
}
