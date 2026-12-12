/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TrendType = 'Bullish' | 'Bearish' | 'Neutral';
export type RecommendationType = 'Strong Buy' | 'Buy' | 'Hold' | 'Sell' | 'Strong Sell';
export type TargetPeriod = 'Next Day' | 'Next Week' | 'Next Month';
export type SentimentLabel = 'Positive' | 'Negative' | 'Neutral';
export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  avatarUrl?: string;
  createdAt: string;
}

export interface StockSymbolInfo {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  trend: TrendType;
  confidence: number;
  recommendation: RecommendationType;
  sentimentScore: number; // -1.0 to 1.0
  riskLevel: RiskLevel;
}

export interface HistoricalPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  adjClose: number;
  volume: number;
  // Technical Indicators
  ma20?: number;
  ma50?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  macdHist?: number;
  bollingerUpper?: number;
  bollingerLower?: number;
}

export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  source: string;
  date: string;
  sentimentLabel: SentimentLabel;
  sentimentScore: number; // -1 to 1
  sentimentConfidence: number; // 0 to 1
  url?: string;
}

export interface StockPrediction {
  id: string;
  symbol: string;
  predictionDate: string;
  targetPeriod: TargetPeriod;
  currentPrice: number;
  predictedPrice: number;
  expectedTrend: TrendType;
  confidenceScore: number; // 0 to 1
  recommendation: RecommendationType;
  riskLevel: RiskLevel;
  timestamp: string;
}

export interface WatchlistItem {
  id: string;
  userId: string;
  symbol: string;
  addedAt: string;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  symbol: string;
  shares: number;
  averagePrice: number;
  currentPrice: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface ConfusionMatrix {
  truePositive: number;
  falsePositive: number;
  trueNegative: number;
  falseNegative: number;
}

export interface PredictionErrorItem {
  date: string;
  actual: number;
  predicted: number;
}

export interface MLEvalMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  mae: number;
  rmse: number;
  r2Score: number;
  featureImportance: FeatureImportance[];
  confusionMatrix: ConfusionMatrix;
  predictionError: PredictionErrorItem[];
}

export interface AdminLog {
  id: string;
  action: string;
  details: string;
  status: 'success' | 'warning' | 'error';
  timestamp: string;
}

export interface AppConfig {
  newsApiKey: string;
  alphaVantageKey: string;
  finnhubKey: string;
  isSimulationMode: boolean;
}
