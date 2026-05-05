import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createAnthropic } from "@ai-sdk/anthropic";

export const getProvider = (
  modelId: string,
  apiKeys: Record<string, string>,
  providerHint?: string
) => {
  const provider = providerHint?.toLowerCase();

  if (provider === "google" || modelId.includes("gemini") || modelId.includes("learnlm")) {
    const key = apiKeys.google;
    if (!key) throw new Error("Google API key is missing. Please set it in Settings > Models & API.");
    return createGoogleGenerativeAI({ apiKey: key });
  }

  if (provider === "anthropic" || modelId.includes("claude")) {
    const key = apiKeys.anthropic;
    if (!key) throw new Error("Anthropic API key is missing. Please set it in Settings > Models & API.");
    return createAnthropic({ apiKey: key });
  }

  // Default to OpenAI
  const key = apiKeys.openai;
  if (!key) {
    throw new Error("OpenAI API key is missing. Please set it in Settings > Models & API.");
  }
  
  return createOpenAI({
    apiKey: key,
  });
};
