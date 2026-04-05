import { config, validateCriticalConfig } from "./config.js";
import { logger } from "./logger.js";
import type { Adapter } from "./types.js";
import { createTelegramAdapter } from "./adapters/telegram.js";
import { createDiscordAdapter } from "./adapters/discord.js";
import { createWhatsAppAdapter } from "./adapters/whatsapp.js";
import { createSignalAdapter } from "./adapters/signal.js";
import { startHttpServer } from "./http/server.js";
import { startVoiceServer } from "./voice/server.js";

const startAdapters = async (adapters: Adapter[]): Promise<void> => {
  for (const adapter of adapters) {
    try {
      await adapter.start();
      logger.info({ adapter: adapter.name }, "Adapter online");
    } catch (error) {
      logger.error({ err: error, adapter: adapter.name }, "Adapter failed to start");
    }
  }
};

const buildAdapters = (): Adapter[] => {
  const adapters: Adapter[] = [];

  if (config.telegram.enabled) {
    adapters.push(createTelegramAdapter());
  }
  if (config.discord.enabled) {
    adapters.push(createDiscordAdapter());
  }
  if (config.whatsapp.enabled) {
    adapters.push(createWhatsAppAdapter());
  }
  if (config.signal.enabled) {
    adapters.push(createSignalAdapter());
  }

  return adapters;
};

const main = async (): Promise<void> => {
  validateCriticalConfig();
  await startHttpServer();
  await startVoiceServer();

  const adapters = buildAdapters();
  if (!adapters.length) {
    logger.warn("No messaging adapters enabled. Run `npm run setup` to connect platforms.");
  }
  await startAdapters(adapters);
};

main().catch((error) => {
  logger.error({ err: error }, "Fatal startup error");
  process.exit(1);
});
