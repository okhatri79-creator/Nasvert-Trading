
import { GoogleGenAI, Type } from "@google/genai";

// Fixed: Correct initialization with process.env.API_KEY as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMarketAnalysis = async (pair: string, direction: string, type: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a professional 2-sentence market analysis for a ${direction} signal on ${pair} in the ${type} market. Be concise and use technical terms like RSI, Fibonacci, or Moving Averages.`,
      config: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      }
    });
    // response.text is a getter property.
    return response.text || "Analysis based on current market volatility and technical indicators.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Analysis based on current market volatility and technical indicators.";
  }
};

export const scanMarketsForSignals = async (liveData: any[]) => {
  try {
    const contextStr = JSON.stringify(liveData);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Analyze these EXACT real-time market rates: ${contextStr}.
        Based on this LIVE data, identify the 3 highest-probability trading setups.
        Ensure 'entryPrice' is close to the current price in the data provided.
        Format as JSON with: pair, marketType, direction, reason, entryPrice, takeProfit, stopLoss.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              pair: { type: Type.STRING },
              marketType: { type: Type.STRING },
              direction: { type: Type.STRING },
              reason: { type: Type.STRING },
              entryPrice: { type: Type.NUMBER },
              takeProfit: { type: Type.NUMBER },
              stopLoss: { type: Type.NUMBER }
            },
            required: ["pair", "marketType", "direction", "reason", "entryPrice", "takeProfit", "stopLoss"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Market Scan Error:", error);
    return [];
  }
};

export const architectAIPoweredSignal = async (pair: string, marketType: string, direction: string, currentRate: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        Design a professional trading signal for ${pair} (${marketType}) with a ${direction} bias. 
        The current REAL-TIME market price is ${currentRate}.
        Provide realistic Entry, Take Profit, and Stop Loss levels based on this current price. 
        Include a detailed professional reason involving specific technical setups (EMA, Bollinger, etc.).
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            entryPrice: { type: Type.NUMBER },
            takeProfit: { type: Type.NUMBER },
            stopLoss: { type: Type.NUMBER },
            reason: { type: Type.STRING }
          },
          required: ["entryPrice", "takeProfit", "stopLoss", "reason"]
        }
      }
    });
    const text = response.text;
    if (!text) throw new Error("Empty AI response");
    
    const parsed = JSON.parse(text);
    return {
      entryPrice: parsed.entryPrice || 0,
      takeProfit: parsed.takeProfit || 0,
      stopLoss: parsed.stopLoss || 0,
      reason: parsed.reason || 'Analysis based on current market volatility and technical indicators.'
    };
  } catch (error) {
    console.error("AI Architect Error:", error);
    return null;
  }
};
