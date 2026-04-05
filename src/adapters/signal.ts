import { config } from "../config.js";
import { logger } from "../logger.js";
import type { Adapter } from "../types.js";

const POLL_INTERVAL_MS = 2500;

type SignalMessage = {
  envelope?: {
    source?: string;
    dataMessage?: {
      message?: string;
      timestamp?: number;
    };
  };
};

export const createSignalAdapter = (): Adapter => ({
  name: "signal",
  start: async () => {
    if (!config.signal.account) {
      throw new Error("SIGNAL_ACCOUNT is missing.");
    }

    logger.info("Signal adapter polling started");

    const seen = new Set<string>();

    setInterval(async () => {
      try {
        const response = await fetch(
          `${config.signal.bridgeBaseUrl}/v1/receive/${encodeURIComponent(config.signal.account)}`,
          { method: "GET" }
        );

        if (!response.ok) {
          return;
        }

        const messages = (await response.json()) as SignalMessage[];
        for (const item of messages) {
          const envelope = item.envelope;
          const source = envelope?.source;
          const text = envelope?.dataMessage?.message?.trim();
          const timestamp = envelope?.dataMessage?.timestamp;
          if (!source || !text || !timestamp) {
            continue;
          }

          const id = `${source}:${timestamp}`;
          if (seen.has(id)) {
            continue;
          }
          seen.add(id);

          const reply = await (await import("../core/router.js")).handleIncomingMessage({
            platform: "signal",
            userId: source,
            conversationId: source,
            text
          });

          await fetch(
            `${config.signal.bridgeBaseUrl}/v2/send`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: reply.text,
                number: config.signal.account,
                recipients: [source]
              })
            }
          );
        }
      } catch (error) {
        logger.error({ err: error }, "Signal polling failed");
      }
    }, POLL_INTERVAL_MS);
  }
});
