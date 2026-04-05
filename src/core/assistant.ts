import OpenAI from "openai";
import { config, hasOpenAIConfig } from "../config.js";
import type { ChatRequest, ChatResponse } from "../types.js";

let client: OpenAI | null = null;

const getClient = (): OpenAI | null => {
  if (!hasOpenAIConfig()) {
    return null;
  }
  if (!client) {
    const isOpenRouter = config.openaiBaseUrl.includes("openrouter.ai");
    const defaultHeaders: Record<string, string> = {};

    if (isOpenRouter) {
      if (config.openrouterSiteUrl.trim()) {
        defaultHeaders["HTTP-Referer"] = config.openrouterSiteUrl.trim();
      }
      if (config.openrouterAppName.trim()) {
        defaultHeaders["X-Title"] = config.openrouterAppName.trim();
      }
    }

    client = new OpenAI({
      apiKey: config.openaiApiKey,
      baseURL: config.openaiBaseUrl.trim() || undefined,
      defaultHeaders: Object.keys(defaultHeaders).length ? defaultHeaders : undefined
    });
  }
  return client;
};

const renderConversationPrefix = (request: ChatRequest): string => {
  return [
    `Platform: ${request.platform}`,
    `User: ${request.userId}`,
    `Conversation: ${request.conversationId}`
  ].join("\n");
};

export const generateAssistantReply = async (
  request: ChatRequest
): Promise<ChatResponse> => {
  const readyClient = getClient();
  if (!readyClient) {
    return {
      text:
        "I am running locally, but no model provider is configured yet. Run npm run setup and add OPENAI_API_KEY to start AI replies."
    };
  }

  const input = `${renderConversationPrefix(request)}\n\nUser message:\n${request.text}`;

  const response = await readyClient.responses.create({
    model: config.openaiModel,
    instructions: config.systemPrompt,
    input
  });

  const text = response.output_text?.trim();
  return { text: text || "I could not generate a response." };
};
