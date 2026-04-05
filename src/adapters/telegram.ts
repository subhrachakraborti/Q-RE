import { Telegraf } from "telegraf";
import { config } from "../config.js";
import { logger } from "../logger.js";
import { handleIncomingMessage } from "../core/router.js";
import type { Adapter } from "../types.js";

export const createTelegramAdapter = (): Adapter => ({
  name: "telegram",
  start: async () => {
    if (!config.telegram.botToken) {
      throw new Error("TELEGRAM_BOT_TOKEN is missing.");
    }

    const bot = new Telegraf(config.telegram.botToken);

    bot.on("text", async (ctx) => {
      const text = ctx.message.text;
      const request = {
        platform: "telegram" as const,
        userId: String(ctx.from.id),
        conversationId: String(ctx.chat.id),
        text
      };

      try {
        const reply = await handleIncomingMessage(request);
        await ctx.reply(reply.text);
      } catch (error) {
        logger.error({ err: error }, "Telegram handling failed");
        await ctx.reply("I hit an error while handling your message.");
      }
    });

    await bot.launch();
    logger.info("Telegram adapter started");

    process.once("SIGINT", () => bot.stop("SIGINT"));
    process.once("SIGTERM", () => bot.stop("SIGTERM"));
  }
});
