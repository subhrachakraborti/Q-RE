import express from "express";
import { config } from "../config.js";
import { logger } from "../logger.js";
import { handleIncomingMessage } from "../core/router.js";

export const startHttpServer = async (): Promise<void> => {
  const app = express();
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({
      service: "Q-RE HTTP API",
      status: "ok",
      endpoints: {
        health: "/health",
        chat: "/api/chat",
        voiceUi: `http://localhost:${config.voicePort}`
      }
    });
  });

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/chat", async (req, res) => {
    const { userId, conversationId, text } = req.body ?? {};

    if (!userId || !conversationId || !text) {
      res.status(400).json({ error: "userId, conversationId, and text are required" });
      return;
    }

    try {
      const reply = await handleIncomingMessage({
        platform: "http",
        userId: String(userId),
        conversationId: String(conversationId),
        text: String(text)
      });

      res.json(reply);
    } catch (error) {
      logger.error({ err: error }, "HTTP chat endpoint failed");
      res.status(500).json({ error: "Internal error" });
    }
  });

  app.listen(config.httpPort, () => {
    logger.info({ port: config.httpPort }, "HTTP API started");
  });
};
