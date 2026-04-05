import {
  ChannelType,
  Client,
  Events,
  GatewayIntentBits,
  Message
} from "discord.js";
import { config } from "../config.js";
import { logger } from "../logger.js";
import { handleIncomingMessage } from "../core/router.js";
import type { Adapter } from "../types.js";

const shouldHandleMessage = (message: Message): boolean => {
  if (message.author.bot) {
    return false;
  }
  if (message.channel.type !== ChannelType.GuildText && message.channel.type !== ChannelType.DM) {
    return false;
  }
  if (!config.discord.allowedChannelIds.length) {
    return true;
  }
  return config.discord.allowedChannelIds.includes(message.channel.id);
};

export const createDiscordAdapter = (): Adapter => ({
  name: "discord",
  start: async () => {
    if (!config.discord.botToken) {
      throw new Error("DISCORD_BOT_TOKEN is missing.");
    }

    const client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent
      ]
    });

    client.on(Events.MessageCreate, async (message) => {
      if (!shouldHandleMessage(message)) {
        return;
      }

      try {
        const reply = await handleIncomingMessage({
          platform: "discord",
          userId: message.author.id,
          conversationId: message.channel.id,
          text: message.content
        });

        await message.reply(reply.text);
      } catch (error) {
        logger.error({ err: error }, "Discord handling failed");
        await message.reply("I hit an error while handling your message.");
      }
    });

    await client.login(config.discord.botToken);
    logger.info("Discord adapter started");
  }
});
