import "dotenv/config";

const toBool = (value: string | undefined, fallback = false): boolean => {
  if (value == null || value.trim() === "") {
    return fallback;
  }
  return ["1", "true", "yes", "y", "on"].includes(value.toLowerCase());
};

const toList = (value: string | undefined): string[] => {
  if (!value) {
    return [];
  }
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",
  openaiModel: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
  openaiBaseUrl: process.env.OPENAI_BASE_URL ?? "",
  openrouterSiteUrl: process.env.OPENROUTER_SITE_URL ?? "",
  openrouterAppName: process.env.OPENROUTER_APP_NAME ?? "Q-RE",
  systemPrompt:
    process.env.ASSISTANT_SYSTEM_PROMPT ??
    "You are Q-RE, a private assistant running on my local machine.",

  httpPort: Number(process.env.HTTP_PORT ?? 8787),
  voicePort: Number(process.env.VOICE_PORT ?? 8790),

  telegram: {
    enabled: toBool(process.env.TELEGRAM_ENABLED),
    botToken: process.env.TELEGRAM_BOT_TOKEN ?? ""
  },

  discord: {
    enabled: toBool(process.env.DISCORD_ENABLED),
    botToken: process.env.DISCORD_BOT_TOKEN ?? "",
    allowedChannelIds: toList(process.env.DISCORD_ALLOWED_CHANNEL_IDS)
  },

  whatsapp: {
    enabled: toBool(process.env.WHATSAPP_ENABLED)
  },

  signal: {
    enabled: toBool(process.env.SIGNAL_ENABLED),
    bridgeBaseUrl: process.env.SIGNAL_BRIDGE_BASE_URL ?? "http://localhost:8080",
    account: process.env.SIGNAL_ACCOUNT ?? ""
  }
};

export const validateCriticalConfig = (): void => {
  if (!config.openaiApiKey) {
    return;
  }
};

export const hasOpenAIConfig = (): boolean => Boolean(config.openaiApiKey.trim());
