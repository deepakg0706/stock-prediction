/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from '@google/genai';
import { SentimentLabel } from '../types';

// Financial sentiment lexicon
const LEXICON: Record<string, number> = {
  // Positive words
  growth: 0.6, expand: 0.5, bullish: 0.8, rally: 0.7, surge: 0.8, gain: 0.4,
  positive: 0.5, beat: 0.6, beaters: 0.6, exceeds: 0.5, breakthrough: 0.8,
  success: 0.5, successfull: 0.5, profit: 0.6, profitable: 0.6, upbeat: 0.5,
  optimistic: 0.6, optimism: 0.6, upgrade: 0.7, elevated: 0.3, buy: 0.5,
  strong: 0.4, high: 0.2, launch: 0.3, leader: 0.5, leading: 0.5, boost: 0.5,
  innovative: 0.4, premium: 0.4, robust: 0.5, record: 0.6, "high-yield": 0.5,

  // Negative words
  decline: -0.5, drop: -0.4, loss: -0.6, slump: -0.7, deficit: -0.6,
  bearish: -0.8, fears: -0.5, regulatory: -0.3, risk: -0.4, dropoff: -0.5,
  plunge: -0.8, negative: -0.5, downgrade: -0.7, warning: -0.5, lawsuit: -0.6,
  fines: -0.5, inflation: -0.3, recession: -0.7, pressure: -0.4, sell: -0.5,
  weak: -0.5, weakish: -0.5, contraction: -0.5, dispute: -0.4, failure: -0.7,
  bankrupt: -0.9, debt: -0.3, litigation: -0.5, slow: -0.3, slowing: -0.4
};

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'arent', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'cant', 'cannot', 'could',
  'did', 'didnt', 'do', 'does', 'doesnt', 'doing', 'dont', 'down', 'during', 'each', 'few', 'for', 'from', 'further',
  'had', 'hadnt', 'has', 'hasnt', 'have', 'havent', 'having', 'he', 'hed', 'hell', 'hes', 'her', 'here', 'heres',
  'hers', 'herself', 'him', 'himself', 'his', 'how', 'hows', 'i', 'id', 'ill', 'im', 'ive', 'if', 'in', 'into', 'is',
  'isnt', 'it', 'its', 'itself', 'lets', 'me', 'more', 'most', 'mustnt', 'my', 'myself', 'no', 'nor', 'not', 'of',
  'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same',
  'shant', 'she', 'shed', 'shell', 'shes', 'should', 'shouldnt', 'so', 'some', 'such', 'than', 'that', 'thats',
  'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'theres', 'these', 'they', 'theyd', 'theyll',
  'theyre', 'theyve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasnt',
  'we', 'wed', 'well', 'were', 'weve', 'werent', 'what', 'whats', 'when', 'whens', 'where', 'wheres', 'which',
  'while', 'who', 'whos', 'whom', 'why', 'whys', 'with', 'wont', 'would', 'wouldnt', 'you', 'youd', 'youll',
  'youre', 'youve', 'your', 'yours', 'yourself', 'yourselves'
]);

export interface SentimentAnalysisResult {
  sentimentLabel: SentimentLabel;
  sentimentScore: number;
  sentimentConfidence: number;
}

/**
 * Pure Lexicon-based Sentiment Analyzer
 */
export function analyzeSentimentLexicon(headline: string, summary: string): SentimentAnalysisResult {
  const fullText = `${headline} ${summary}`;
  
  // Clean and Preprocess
  const cleanText = fullText
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ') // Remove special chars but preserve dashes
    .replace(/\s+/g, ' ')
    .trim();

  // Tokenize
  const tokens = cleanText.split(' ');

  // Remove Stop Words & Calculate Polarity
  let totalScore = 0;
  let matches = 0;

  for (const token of tokens) {
    if (STOP_WORDS.has(token)) continue;

    if (LEXICON[token] !== undefined) {
      totalScore += LEXICON[token];
      matches++;
    }
  }

  // Calculate final score (-1.0 to 1.0)
  let sentimentScore = 0;
  let sentimentConfidence = 0.5; // Default neutral confidence

  if (matches > 0) {
    sentimentScore = Math.max(-1, Math.min(1, totalScore / Math.sqrt(matches)));
    sentimentConfidence = Math.min(0.95, 0.5 + (matches * 0.1));
  }

  let sentimentLabel: SentimentLabel = 'Neutral';
  if (sentimentScore > 0.15) {
    sentimentLabel = 'Positive';
  } else if (sentimentScore < -0.15) {
    sentimentLabel = 'Negative';
  } else {
    sentimentScore = 0; // standard neutral normalization
  }

  return {
    sentimentLabel,
    sentimentScore,
    sentimentConfidence
  };
}

/**
 * Advanced Gemini-based Sentiment Analyzer
 */
export async function analyzeSentimentGemini(
  headline: string, 
  summary: string, 
  apiKey: string
): Promise<SentimentAnalysisResult> {
  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Perform strict financial sentiment analysis on this financial article.
Headline: "${headline}"
Summary: "${summary}"

Score should be a decimal between -1.0 (most negative) and 1.0 (most positive).
Label must be exactly "Positive", "Negative", or "Neutral".
Confidence should be a decimal between 0.0 and 1.0 representing how confident you are.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentimentLabel: {
              type: Type.STRING,
              description: 'Strictly "Positive", "Negative", or "Neutral".'
            },
            sentimentScore: {
              type: Type.NUMBER,
              description: 'Decimal from -1.0 to 1.0.'
            },
            sentimentConfidence: {
              type: Type.NUMBER,
              description: 'Decimal from 0.0 to 1.0.'
            }
          },
          required: ['sentimentLabel', 'sentimentScore', 'sentimentConfidence']
        }
      }
    });

    const text = response.text?.trim() || '';
    const result = JSON.parse(text);

    return {
      sentimentLabel: (result.sentimentLabel === 'Positive' || result.sentimentLabel === 'Negative' || result.sentimentLabel === 'Neutral') 
        ? result.sentimentLabel 
        : 'Neutral',
      sentimentScore: typeof result.sentimentScore === 'number' ? Math.max(-1, Math.min(1, result.sentimentScore)) : 0,
      sentimentConfidence: typeof result.sentimentConfidence === 'number' ? Math.max(0, Math.min(1, result.sentimentConfidence)) : 0.8
    };
  } catch (err) {
    console.error('Gemini Sentiment Analysis failed, falling back to Lexicon:', err);
    return analyzeSentimentLexicon(headline, summary);
  }
}
