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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Detects transient errors from Gemini that are worth retrying:
 * - 503 UNAVAILABLE ("The model is overloaded")
 * - 429 RESOURCE_EXHAUSTED (rate limit)
 * - 500 INTERNAL (occasional server hiccup)
 */
function isRetryableError(err: any): boolean {
  const status = err?.status ?? err?.code ?? err?.response?.status;
  if (status === 503 || status === 429 || status === 500) return true;

  const message = String(err?.message || "").toLowerCase();
  return (
    message.includes("overloaded") ||
    message.includes("unavailable") ||
    message.includes("rate limit") ||
    message.includes("resource_exhausted") ||
    message.includes("try again") ||
    message.includes("503")
  );
}

/**
 * Common helper to generate text using the standard Gemini model.
 * Retries automatically on transient errors (503 overloaded, 429, 500)
 * using exponential backoff with jitter.
 */
export async function generateText({
  prompt,
  systemInstruction,
  temperature = 0.5,
  jsonMode = false,
}: GenerateTextParams): Promise<string> {
  const client = getGeminiClient();
  const maxRetries = 4; // 1 initial attempt + up to 4 retries
  let lastError: any;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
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
      lastError = err;

      // Only retry on transient/overload errors, and only if we have attempts left
      if (attempt < maxRetries && isRetryableError(err)) {
        // Exponential backoff: 1s, 2s, 4s, 8s (+ small random jitter)
        const delay = Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 500);
        console.warn(
          `Gemini overloaded/unavailable (attempt ${attempt + 1}/${maxRetries + 1}). Retrying in ${delay}ms...`
        );
        await sleep(delay);
        continue;
      }

      // Not retryable, or out of retries
      break;
    }
  }

  console.error("Gemini Generation Error:", lastError);

  if (isRetryableError(lastError)) {
    throw new Error(
      "Server AI (Gemini) sedang sibuk atau overload. Silakan coba lagi beberapa saat."
    );
  }

  throw new Error(lastError?.message || "Failed to generate text from Gemini.");
}
