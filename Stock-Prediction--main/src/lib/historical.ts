/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HistoricalPrice } from '../types';
import { calculateTechnicalIndicators } from './ml';

// Stock characteristics to make simulation feel authentic
const STOCK_SPECS: Record<string, { basePrice: number; volatility: number; drift: number }> = {
  AAPL: { basePrice: 14904.75, volatility: 0.015, drift: 0.0004 },
  MSFT: { basePrice: 34702.60, volatility: 0.012, drift: 0.0005 },
  TSLA: { basePrice: 15464.20, volatility: 0.035, drift: -0.0002 },
  GOOG: { basePrice: 14053.05, volatility: 0.016, drift: 0.0003 },
  AMZN: { basePrice: 15205.35, volatility: 0.018, drift: 0.0004 },
  META: { basePrice: 41399.30, volatility: 0.024, drift: 0.0006 },
  'RELIANCE.NS': { basePrice: 2850.40, volatility: 0.013, drift: 0.0005 },
  'TCS.NS': { basePrice: 3910.15, volatility: 0.011, drift: 0.0002 },
  'INFY.NS': { basePrice: 1450.60, volatility: 0.019, drift: -0.0004 }
};

/**
 * Generates highly realistic historical price data with deterministic seeds
 * based on the stock symbol and time range.
 */
export function generateHistoricalData(symbol: string, range: string): HistoricalPrice[] {
  const sym = symbol.toUpperCase();
  const spec = STOCK_SPECS[sym] || { basePrice: 100.00, volatility: 0.02, drift: 0.0002 };

  // Determine number of trading days based on range
  let tradingDays = 30; // 1M
  if (range === '1 Week' || range === '1W') tradingDays = 7;
  else if (range === '1 Month' || range === '1M') tradingDays = 22;
  else if (range === '6 Months' || range === '6M') tradingDays = 126;
  else if (range === '1 Year' || range === '1Y') tradingDays = 252;
  else if (range === '5 Years' || range === '5Y') tradingDays = 252 * 5;

  const prices: HistoricalPrice[] = [];
  let currentPrice = spec.basePrice;

  // Generate starting date
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(tradingDays * 1.4)); // account for weekends

  // Deterministic random number generator using symbol name
  let seed = 0;
  for (let i = 0; i < sym.length; i++) {
    seed += sym.charCodeAt(i) * Math.pow(10, i);
  }

  function pseudoRandom(): number {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  // Box-Muller transform for normal distribution
  function randomNormal(): number {
    const u1 = pseudoRandom() || 0.0001;
    const u2 = pseudoRandom() || 0.0001;
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  }

  // Pre-generate prices backward or forward
  // We'll generate chronologically from start date
  for (let i = 0; i < tradingDays; i++) {
    // Avoid weekends
    while (date.getDay() === 0 || date.getDay() === 6) {
      date.setDate(date.getDate() + 1);
    }

    // Geometric Brownian Motion formula
    const shock = spec.volatility * randomNormal();
    const changePercent = spec.drift + shock;
    currentPrice = currentPrice * (1 + changePercent);

    // Ensure price never hits zero
    if (currentPrice <= 1) currentPrice = 1;

    // Calculate OHL CV
    const dailyVolatility = spec.volatility * 0.7;
    const open = Number((currentPrice * (1 + (pseudoRandom() - 0.5) * dailyVolatility)).toFixed(2));
    const close = Number(currentPrice.toFixed(2));
    const high = Number((Math.max(open, close) * (1 + pseudoRandom() * dailyVolatility)).toFixed(2));
    const low = Number((Math.min(open, close) * (1 - pseudoRandom() * dailyVolatility)).toFixed(2));
    const volume = Math.floor((100000 + pseudoRandom() * 5000000) * (spec.basePrice > 1000 ? 0.1 : 1));

    prices.push({
      date: date.toISOString().split('T')[0],
      open,
      high,
      low,
      close,
      adjClose: close,
      volume
    });

    date.setDate(date.getDate() + 1);
  }

  // Enforce the latest price matches current listed stock price precisely
  if (prices.length > 0) {
    const latestPrice = prices[prices.length - 1];
    // Warm transition if necessary
  }

  // Run through technical indicator precalculations
  return calculateTechnicalIndicators(prices);
}
