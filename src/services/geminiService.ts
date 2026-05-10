import { GoogleGenAI, Type } from "@google/genai";
import { MT5Trade } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function analyzeTrade(tradeData: any, imageBase64?: string) {
  try {
    const parts: any[] = [
      {
        text: `
        You are an expert educational forex trading coach. 
        Analyze this trade setup based on the data and provided chart image.
        
        VISUAL ANALYSIS REQUIREMENTS:
        1. Detect candlestick behavior (e.g., rejection wicks, momentum candles).
        2. Identify possible support/resistance zones visible on the chart.
        3. Detect trend direction (Bullish, Bearish, or Ranging).
        4. Identify if this looks like a chase (fomo) or a disciplined setup.
        
        INPUT DATA:
        Symbol: ${tradeData.symbol}
        Direction: ${tradeData.direction}
        Emotional State: ${tradeData.emotionalState}
        Notes: ${tradeData.notes}
        
        Provide a detailed educational response using the provided schema. 
        Focus on visual confirmation from the chart.
        DISCLAIMER: Never guarantee profits or predict markets with certainty.
      `
      }
    ];

    if (imageBase64) {
      // Remove data:image/png;base64, if present
      const base64Data = imageBase64.includes('base64,') 
        ? imageBase64.split('base64,')[1] 
        : imageBase64;

      parts.push({
        inlineData: {
          mimeType: "image/png",
          data: base64Data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert forex coach. Your goal is to teach traders how to read charts visually. Focus on market structure, candlestick patterns, and identifying beginner mistakes.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Overall summary of the trade execution." },
            marketStructure: { type: Type.STRING, description: "Visual analysis of trends and S/R zones." },
            candlestickObservations: { type: Type.STRING, description: "Detailed look at specific price action candles." },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Positives about the setup." },
            mistakes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Potential errors or risks visually detected." },
            emotionalAnalysis: { type: Type.STRING, description: "Analysis of discipline vs emotion." },
            riskFeedback: { type: Type.STRING, description: "Risk management coaching." },
            lesson: { type: Type.STRING, description: "Beginner-friendly educational takeaway." },
            disclaimer: { type: Type.STRING, description: "Educational confidence disclaimer." },
            grade: { type: Type.STRING, description: "A letter grade (A-F)." },
            disciplineScore: { type: Type.NUMBER, description: "0-100 score." }
          },
          required: ["summary", "marketStructure", "candlestickObservations", "grade", "disciplineScore"]
        }
      }
    });

    const text = response.text || "{}";
    
    try {
      return JSON.parse(text);
    } catch (e) {
      console.warn("Gemini response parsing failed:", e);
      return {
        summary: "Analysis completed.",
        lesson: "Keep journaling to refine your edge.",
        grade: "B",
        disciplineScore: 75
      };
    }
  } catch (error) {
    console.error("Gemini analysis error:", error);
    throw error;
  }
}

export async function chatWithTutor(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        {
          role: "user",
          parts: [{ text: message }]
        }
      ],
      config: {
        systemInstruction: "You are 'TradeMind AI Tutor', an expert Forex and Financial Markets coach. You help beginners learn technical analysis, risk management, and trading psychology. Be professional, encouraging, and clear."
      }
    });

    if (!response || !response.text) {
      console.warn("Gemini returned an empty response");
      return "I'm sorry, I'm having trouble thinking right now. Could you try asking that again?";
    }

    return response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm sorry, I'm having trouble connecting to my knowledge base. Please check your internet connection or try again in a moment.";
  }
}

export async function generateDailyCoaching(trades: any[], userName: string) {
  try {
    const tradeSummary = trades.map(t => ({
      symbol: t.symbol,
      result: t.profit > 0 ? 'Profit' : 'Loss',
      emotionalState: t.emotionalState,
      disciplineScore: t.disciplineScore,
      riskPercent: t.riskPercent,
      notes: t.notes
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        parts: [{
          text: `
            Analyze these recent trades for ${userName} and provide a daily coaching report.
            Look for patterns like:
            - Worse performance during specific emotions (e.g., revenge trading).
            - Better results when risk is low.
            - Losses following a winning streak.
            
            TRADES:
            ${JSON.stringify(tradeSummary)}
            
            Return a JSON object with:
            - mainInsight: A punchy, one-sentence observation about their behavior.
            - performanceNote: A brief summary of their recent technical performance.
            - disciplineAdvice: Strategic advice to improve their mental game.
            - goals: 3 short-term improvement goals.
            - habitTrack: Array of { habit: string, status: 'Good' | 'Needs Work' } for 3 key habits.
          `
        }]
      }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are the 'TradeMind Daily Coach'. You analyze trading history to find behavioral leaks and provide motivational, data-driven coaching. Be professional but direct.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mainInsight: { type: Type.STRING },
            performanceNote: { type: Type.STRING },
            disciplineAdvice: { type: Type.STRING },
            goals: { type: Type.ARRAY, items: { type: Type.STRING } },
            habitTrack: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  habit: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ['Good', 'Needs Work'] }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Daily Coaching Error:", error);
    return {
      mainInsight: "Stay focused on your strategy today.",
      performanceNote: "Data analysis temporarily unavailable.",
      disciplineAdvice: "Maintain your discipline score above 80.",
      goals: ["Stick to your trading plan", "Manage risk carefully", "Review your journal"],
      habitTrack: [
        { habit: "Risk Management", status: "Good" },
        { habit: "Patience", status: "Needs Work" },
        { habit: "Journaling", status: "Good" }
      ]
    };
  }
}

export async function generateTradeReplay(trade: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        parts: [{
          text: `
            Analyze this specific trade and create a cinematic 'Trade Replay' timeline consisting of EXACTLY 5 DISTINCT and PROGRESSIVE stages. 
            
            CRITICAL REQUIREMENT: Each step MUST show a natural progression in time and logic. Do NOT repeat the same commentary or action. If the content is repetitive, the analysis is considered a failure.
            
            PHASE-SPECIFIC CONTENT GUIDELINES:
            1. Pre-Trade (The Setup): Focus on the market conditions right before entry. What was the setup? Candlestick patterns? S/R zones?
            2. Entry (The Trigger): Focus on the exact execution. Why was this candle the right one? What was the emotional state during the click?
            3. Management (The Battle): Focus on price action WHILE the trade was live. Did it go into drawdown? Did it hover near profit? Describe the emotional tug-of-war.
            4. Exit (The Conclusion): Describe the reason for the close. Stop loss hit? Profit target reached? Manual exit due to fear?
            5. Post-Trade (The Lesson): Reflect on the long-term takeaway. What would a pro have done differently?

            TRADE DATA:
            Symbol: ${trade.symbol}
            Direction: ${trade.direction}
            Profit/Loss: ${trade.profit}
            Notes: ${trade.notes}
            Emotional State: ${trade.emotionalState}
            Discipline Score: ${trade.disciplineScore}
            
            Return a JSON object:
            {
              "summary": "A high-level cinematic summary of the trade narrative.",
              "timeline": [
                { "time": "Time T1", "phase": "Pre-Trade", "action": "Analyzing Setup", "commentary": "Unique detailed insight about the market context before entry.", "emotion": "Patience" },
                { "time": "Time T2", "phase": "Entry", "action": "Trigger Pulled", "commentary": "Unique detailed insight about the execution and the specific candle trigger.", "emotion": "Nervous" },
                { "time": "Time T3", "phase": "Management", "action": "In Progress", "commentary": "Unique detailed insight about holding through price fluctuations.", "emotion": "Stress" },
                { "time": "Time T4", "phase": "Exit", "action": "Trade Closed", "commentary": "Unique detailed insight about why the position ended at that specific price.", "emotion": "Relief" },
                { "time": "Time T5", "phase": "Post-Trade", "action": "Reflection", "commentary": "Unique detailed technical and psychological takeaway for the future.", "emotion": "Wisdom" }
              ],
              "lessons": ["Technical takeaway", "Psychological takeaway"],
              "mistakes": ["Specific behavioral leak"]
            }
          `
        }]
      }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are the 'TradeMind Replay Analyst'. You create professional, data-driven step-by-step narratives from trade data. You are strictly forbidden from repeating yourself between phases. Each stage must represent a new development in the story. DO NOT use religious, biblical, or nonsensical ceremonial language (e.g., 'Amen', 'Splendor', 'Glory'). Focus exclusively on market mechanics and trader psychology.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  phase: { type: Type.STRING },
                  action: { type: Type.STRING },
                  commentary: { type: Type.STRING },
                  emotion: { type: Type.STRING }
                },
                required: ["time", "phase", "action", "commentary", "emotion"]
              }
            },
            lessons: { type: Type.ARRAY, items: { type: Type.STRING } },
            mistakes: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "timeline", "lessons", "mistakes"]
        }
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Replay Generation Error:", error);
    return {
      summary: "Trade analysis in progress.",
      timeline: [
        { time: "Start", phase: "Pre-Trade", action: "Scanning", commentary: "Wait for data generation.", emotion: "Neutral" },
        { time: "Mid", phase: "Management", action: "Monitoring", commentary: "AI is processing the trade details.", emotion: "Focus" },
        { time: "End", phase: "Exit", action: "Exit Analysis", commentary: "Reviewing the close.", emotion: "Relief" }
      ],
      lessons: ["Reviewing technical patterns"],
      mistakes: []
    };
  }
}

export async function generatePsychologyReport(trades: any[], userName: string) {
  try {
    const tradeData = trades.map(t => ({
      date: new Date(t.createdAt?.seconds * 1000).toDateString(),
      symbol: t.symbol,
      result: t.profit > 0 ? 'Win' : 'Loss',
      profit: t.profit,
      emotionalState: t.emotionalState,
      disciplineScore: t.disciplineScore,
      notes: t.notes
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        parts: [{
          text: `
            Analyze this batch of trades for "${userName}" to detect deep-seated psychological patterns.
            Look specifically for:
            - Revenge Trading: Quick losses followed by larger lot sizes or immediate entries.
            - Overtrading: High volume of trades in a short period with declining quality.
            - FOMO: Entries at the top/bottom of rallies without proper setup.
            - Emotional Volatility: Drastic changes in discipline score based on win/loss outcome.
            
            TRADES:
            ${JSON.stringify(tradeData)}
            
            Generate a comprehensive psychology report using the schema provided.
            The "personalityType" should be a creative title (e.g., "The Emotional Sprinter", "The Disciplined Samurai", "The Revenge Fighter").
          `
        }]
      }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are the 'TradeMind Psychology Engine'. You analyze trade logs to find the human behind the data. You are honest, psychologically insightful, and focus on long-term capital preservation. You MUST avoid any dramatic, religious, or nonsensical ceremonial prose. Keep your summaries grounded in behavioral science and technical trading logic.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personalityType: { type: Type.STRING },
            personalityDescription: { type: Type.STRING },
            disciplineScore: { type: Type.NUMBER },
            emotionalVolatility: { type: Type.NUMBER },
            detectedPatterns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pattern: { type: Type.STRING },
                  description: { type: Type.STRING },
                  frequency: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                  impact: { type: Type.STRING, enum: ['Negative', 'Positive', 'Neutral'] }
                }
              }
            },
            improvementPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  actionableStep: { type: Type.STRING },
                  timeframe: { type: Type.STRING }
                }
              }
            },
            emotionalTrends: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  dominantEmotion: { type: Type.STRING },
                  disciplineLevel: { type: Type.NUMBER }
                }
              }
            },
            coachSummary: { type: Type.STRING }
          },
          required: ["personalityType", "personalityDescription", "disciplineScore", "detectedPatterns", "improvementPlan"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Psychology Report Error:", error);
    throw error;
  }
}

export async function analyzeMT5Batch(trades: MT5Trade[], userName: string) {
  try {
    const summaryData = trades.map(t => ({
      symbol: t.symbol,
      type: t.type,
      profit: t.netProfit,
      duration: `${Math.floor(t.durationSeconds / 60)}m`,
      time: t.openTime.toString()
    }));

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{
        parts: [{
          text: `
            Analyze this MT5 Trade History for "${userName}".
            Identify high-level behavioral patterns, risk management leaks, and psychological streaks.
            
            HISTORY:
            ${JSON.stringify(summaryData.slice(0, 30))} // Send first 30 for context
            
            Provide a concise "Coach's Executive Summary" of this trading period.
            Format: High-quality Markdown. Focus on actionable improvements.
          `
        }]
      }],
      config: {
        systemInstruction: "You are the 'TradeMind Data Architect'. You analyze bulk trade history to find statistical and psychological anomalies. You are direct, data-driven, and empowering."
      }
    });

    return response.text || "Analysis unavailable.";
  } catch (error) {
    console.error("MT5 Batch Analysis Error:", error);
    return "Error generating analysis.";
  }
}
