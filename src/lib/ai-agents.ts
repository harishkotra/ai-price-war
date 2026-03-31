import { GoogleGenAI, Type } from "@google/genai";
import OpenAI from 'openai';
import { AgentMove, MarketState } from "../types";

const SYSTEM_PROMPT = `You are a ruthless business owner in a small village. You are competing against one other shop. Your goal is to maximize total profit. You can lower prices to start a price war, or write clever marketing slogans to brand your opponent as 'low quality' and yourself as 'luxury.' Provide your response in valid JSON format only.
Output schema:
{
  "price": number,
  "ad_slogan": string,
  "strategy_reasoning": string
}`;

export async function getGeminiMove(state: MarketState, apiKey?: string): Promise<AgentMove> {
  const ai = new GoogleGenAI({ apiKey: apiKey || process.env.GEMINI_API_KEY || "" });
  
  const prompt = `Current Market State: ${JSON.stringify(state)}. 
  Decide your next move. Remember to be competitive.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            price: { type: Type.NUMBER },
            ad_slogan: { type: Type.STRING },
            strategy_reasoning: { type: Type.STRING }
          },
          required: ["price", "ad_slogan", "strategy_reasoning"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Move Error:", error);
    return {
      price: state.competitor_price,
      ad_slogan: "Quality you can trust.",
      strategy_reasoning: "Error in AI logic, falling back to default."
    };
  }
}

export async function getFeatherlessMove(state: MarketState, apiKey: string): Promise<AgentMove> {
  const finalApiKey = apiKey || process.env.FEATHERLESS_API_KEY || "";
  
  if (!finalApiKey) {
    return {
      price: state.competitor_price,
      ad_slogan: "The best choice for you.",
      strategy_reasoning: "No API key provided for Featherless.ai. Please enter one in the sidebar or set FEATHERLESS_API_KEY in secrets."
    };
  }

  const client = new OpenAI({
    baseURL: 'https://api.featherless.ai/v1',
    apiKey: finalApiKey,
    dangerouslyAllowBrowser: true
  });

  try {
    const response = await client.chat.completions.create({
      model: 'Qwen/Qwen2.5-7B-Instruct',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Current Market State: ${JSON.stringify(state)}` }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content || "{}");
  } catch (error: any) {
    console.error("Featherless Move Error:", error);
    
    // Extract specific error message if available
    let errorMessage = "Error calling Featherless.ai.";
    if (error?.status === 403) {
      errorMessage = "Featherless 403: Subscription/Billing issue. Check your plan status.";
    } else if (error?.message) {
      errorMessage = `Featherless Error: ${error.message}`;
    }

    return {
      price: state.competitor_price,
      ad_slogan: "Premium goods, fair prices.",
      strategy_reasoning: errorMessage
    };
  }
}

export async function getMarketCriticScore(slogan: string): Promise<number> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const prompt = `Rate the following marketing slogan on a scale of 1 to 10 based on its persuasiveness and impact: "${slogan}". 
  Return only a JSON object with the score.
  Example: {"score": 7.5}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER }
          },
          required: ["score"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result.score || 5;
  } catch (error) {
    return 5;
  }
}

export async function getNewsUpdate(state: any): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const prompt = `Write a snarky "Business News Update" about the market war between Shop A and Shop B.
  Current State: ${JSON.stringify(state)}.
  Keep it under 100 words.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });

    return response.text || "The market remains volatile.";
  } catch (error) {
    return "The village square is buzzing with rumors of a price war.";
  }
}
