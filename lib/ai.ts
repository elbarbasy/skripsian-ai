import { GoogleGenAI } from "@google/genai";

// Lazy initialize Gemini client to avoid crashes if API key is not present initially
let aiInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY environment variable is not defined. AI calls will fail until it's configured.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_BUILD",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

export interface GenerateTextParams {
  prompt: string;
  systemInstruction?: string;
  temperature?: number;
  jsonMode?: boolean;
}

/**
 * Common helper to generate text using the standard gemini-3.5-flash model
 */
export async function generateText({
  prompt,
  systemInstruction,
  temperature = 0.5,
  jsonMode = false,
}: GenerateTextParams): Promise<string> {
  const client = getGeminiClient();
  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature,
        ...(jsonMode ? { responseMimeType: "application/json" } : {}),
      },
    });

    return response.text || "";
  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    throw new Error(err?.message || "Failed to generate text from Gemini.");
  }
}
