import type { ChatRequest, ChatResponse } from "../types.js";
import { generateAssistantReply } from "./assistant.js";

export const handleIncomingMessage = async (
  request: ChatRequest
): Promise<ChatResponse> => {
  return generateAssistantReply(request);
};
