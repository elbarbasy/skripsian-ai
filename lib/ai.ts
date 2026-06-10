import { GoogleGenAI } from "@google/genai";

/**
 * ============================================================================
 *  AI Provider Layer
 * ----------------------------------------------------------------------------
 *  Primary provider : NVIDIA NIM (build.nvidia.com) — DeepSeek models
 *    - DeepSeek V3 (deepseek-ai/deepseek-v3)  -> task: "writing"  (nulis bab)
 *    - DeepSeek R1 (deepseek-ai/deepseek-r1)  -> task: "analysis" (analisis)
 *  Fallback provider: Google Gemini (gemini-3.5-flash)
 *
 *  Alur: coba DeepSeek dulu (dengan retry). Jika gagal total / overload,
 *  otomatis jatuh ke Gemini (dengan retry). Jika dua-duanya gagal -> error.
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// Config (bisa di-override lewat environment variables)
// ---------------------------------------------------------------------------
const NVIDIA_BASE_URL =
  process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1";
const NVIDIA_MODEL_WRITING =
  process.env.NVIDIA_MODEL_WRITING || "deepseek-ai/deepseek-v3";
const NVIDIA_MODEL_ANALYSIS =
  process.env.NVIDIA_MODEL_ANALYSIS || "deepseek-ai/deepseek-r1";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

export type AiTask = "writing" | "analysis";

export interface GenerateTextParams {
  prompt: string;
  systemInstruction?: string;
  temperature?: number;
  jsonMode?: boolean;
  /** "writing" -> DeepSeek V3, "analysis" -> DeepSeek R1. Default: "writing". */
  task?: AiTask;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------------------
// Gemini client (lazy init agar build tidak crash kalau key belum di-set)
// ---------------------------------------------------------------------------
let aiInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn(
        "⚠️ GEMINI_API_KEY belum di-set. Fallback Gemini tidak akan berfungsi sampai dikonfigurasi."
      );
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_BUILD",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Deteksi error sementara (transient) yang layak di-retry:
 * - 503 (overloaded), 429 (rate limit), 500 (server hiccup), 502/504 (gateway)
 */
function isRetryableError(err: any): boolean {
  const status = err?.status ?? err?.code ?? err?.response?.status;
  if ([429, 500, 502, 503, 504].includes(Number(status))) return true;

  const message = String(err?.message || "").toLowerCase();
  return (
    message.includes("overloaded") ||
    message.includes("unavailable") ||
    message.includes("rate limit") ||
    message.includes("resource_exhausted") ||
    message.includes("try again") ||
    message.includes("timeout") ||
    message.includes("503") ||
    message.includes("429")
  );
}

/**
 * DeepSeek R1 adalah reasoning model: outputnya sering memuat blok berpikir
 * <think>...</think>. Bagian ini harus dibuang sebelum ditampilkan ke user.
 */
function stripReasoning(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<\/?think>/gi, "")
    .trim();
}

/** Retry wrapper dengan exponential backoff + jitter. */
async function withRetry<T>(
  label: string,
  fn: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      if (attempt < maxRetries && isRetryableError(err)) {
        const delay =
          Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 500);
        console.warn(
          `[${label}] sibuk/gagal sementara (percobaan ${attempt + 1}/${
            maxRetries + 1
          }). Coba lagi dalam ${delay}ms...`
        );
        await sleep(delay);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

// ---------------------------------------------------------------------------
// Provider: NVIDIA (DeepSeek) — OpenAI-compatible Chat Completions
// ---------------------------------------------------------------------------
async function generateWithDeepSeek({
  prompt,
  systemInstruction,
  temperature = 0.5,
  jsonMode = false,
  task = "writing",
}: GenerateTextParams): Promise<string> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new Error("NVIDIA_API_KEY belum dikonfigurasi.");
  }

  const model =
    task === "analysis" ? NVIDIA_MODEL_ANALYSIS : NVIDIA_MODEL_WRITING;

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  const body: Record<string, any> = {
    model,
    messages,
    temperature,
    max_tokens: 8192,
  };
  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    const error: any = new Error(
      `NVIDIA DeepSeek HTTP ${res.status}: ${errText.slice(0, 300)}`
    );
    error.status = res.status;
    throw error;
  }

  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content || "";
  return stripReasoning(content);
}

// ---------------------------------------------------------------------------
// Provider: Gemini (fallback)
// ---------------------------------------------------------------------------
async function generateWithGemini({
  prompt,
  systemInstruction,
  temperature = 0.5,
  jsonMode = false,
}: GenerateTextParams): Promise<string> {
  const client = getGeminiClient();
  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction,
      temperature,
      ...(jsonMode ? { responseMimeType: "application/json" } : {}),
    },
  });
  return response.text || "";
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate teks dengan strategi: DeepSeek (utama) -> Gemini (fallback).
 *
 * @param params.task "writing" (DeepSeek V3) atau "analysis" (DeepSeek R1).
 */
export async function generateText(params: GenerateTextParams): Promise<string> {
  const hasNvidia = !!process.env.NVIDIA_API_KEY;
  const hasGemini = !!process.env.GEMINI_API_KEY;

  // 1) Coba DeepSeek (NVIDIA) sebagai provider utama
  if (hasNvidia) {
    try {
      return await withRetry("DeepSeek", () => generateWithDeepSeek(params));
    } catch (err: any) {
      console.error("DeepSeek (NVIDIA) gagal, mencoba fallback Gemini:", err?.message || err);
      if (!hasGemini) {
        throw new Error(
          "Provider AI utama (DeepSeek) sedang bermasalah dan fallback Gemini belum dikonfigurasi (GEMINI_API_KEY kosong). Coba lagi nanti."
        );
      }
    }
  }

  // 2) Fallback ke Gemini
  if (hasGemini) {
    try {
      return await withRetry("Gemini", () => generateWithGemini(params));
    } catch (err: any) {
      console.error("Gemini fallback juga gagal:", err?.message || err);
      if (isRetryableError(err)) {
        throw new Error(
          "Server AI (DeepSeek & Gemini) sedang sibuk atau overload. Silakan coba lagi beberapa saat."
        );
      }
      throw new Error(err?.message || "Gagal menghasilkan teks dari penyedia AI.");
    }
  }

  // 3) Tidak ada provider yang dikonfigurasi
  throw new Error(
    "Tidak ada penyedia AI yang dikonfigurasi. Set NVIDIA_API_KEY (utama) dan/atau GEMINI_API_KEY (fallback)."
  );
}
