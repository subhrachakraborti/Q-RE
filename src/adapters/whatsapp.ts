import qrcode from "qrcode-terminal";
import whatsapp from "whatsapp-web.js";
import { config } from "../config.js";
import { logger } from "../logger.js";
import { handleIncomingMessage } from "../core/router.js";
import type { Adapter } from "../types.js";

const { Client, LocalAuth } = whatsapp;
const MAX_INIT_RETRIES = 5;

const sleep = async (ms: number): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, ms));
};

const shouldRetryInitializeError = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes("execution context was destroyed") ||
    message.includes("target closed") ||
    message.includes("session closed") ||
    message.includes("navigation")
  );
};

const buildClient = (): whatsapp.Client => {
  const client = new Client({
    authStrategy: new LocalAuth({ dataPath: ".auth/whatsapp" }),
    puppeteer: {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    }
  });

  client.on("qr", (qr) => {
    qrcode.generate(qr, { small: true });
    logger.info("Scan the WhatsApp QR code from terminal output");
  });

  client.on("ready", () => {
    logger.info("WhatsApp adapter started");
  });

  client.on("auth_failure", (message) => {
    logger.error({ message }, "WhatsApp authentication failed");
  });

  client.on("disconnected", (reason) => {
    logger.warn({ reason }, "WhatsApp disconnected");
  });

  client.on("message", async (message) => {
    if (!message.body || message.fromMe) {
      return;
    }

    try {
      const reply = await handleIncomingMessage({
        platform: "whatsapp",
        userId: message.author || message.from,
        conversationId: message.from,
        text: message.body
      });

      await client.sendMessage(message.from, reply.text);
    } catch (error) {
      logger.error({ err: error }, "WhatsApp handling failed");
      await client.sendMessage(message.from, "I hit an error while handling your message.");
    }
  });

  return client;
};

export const createWhatsAppAdapter = (): Adapter => ({
  name: "whatsapp",
  start: async () => {
    for (let attempt = 1; attempt <= MAX_INIT_RETRIES; attempt += 1) {
      const client = buildClient();

      try {
        await client.initialize();
        return;
      } catch (error) {
        const retryable = shouldRetryInitializeError(error);
        const isLastAttempt = attempt === MAX_INIT_RETRIES;

        logger.error(
          { err: error, attempt, maxAttempts: MAX_INIT_RETRIES, retryable },
          "WhatsApp initialize failed"
        );

        if (!retryable || isLastAttempt) {
          throw error;
        }

        const waitMs = Math.min(2000 * attempt, 10000);
        logger.warn({ waitMs, attempt }, "Retrying WhatsApp initialize");
        await sleep(waitMs);
      }
    }
  }
});
