export type ChatPlatform = "telegram" | "discord" | "whatsapp" | "signal" | "http";

export type ChatRequest = {
  platform: ChatPlatform;
  userId: string;
  conversationId: string;
  text: string;
};

export type ChatResponse = {
  text: string;
};

export type Adapter = {
  name: ChatPlatform;
  start: () => Promise<void>;
};
