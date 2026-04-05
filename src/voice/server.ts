import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../config.js";
import { logger } from "../logger.js";
import { handleIncomingMessage } from "../core/router.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resolveVoiceStaticPath = (): string => {
  const distPath = path.join(__dirname, "public");
  if (fs.existsSync(distPath)) {
    return distPath;
  }

  return path.join(process.cwd(), "src", "voice", "public");
};

export const startVoiceServer = async (): Promise<void> => {
  const app = express();
  app.use(express.json());
  app.use(express.static(resolveVoiceStaticPath()));

  app.post("/api/voice/reply", async (req, res) => {
    const { text } = req.body ?? {};
    if (!text || typeof text !== "string") {
      res.status(400).json({ error: "text is required" });
      return;
    }

    try {
      const reply = await handleIncomingMessage({
        platform: "http",
        userId: "voice-user",
        conversationId: "voice-session",
        text
      });

      res.json(reply);
    } catch (error) {
      logger.error({ err: error }, "Voice reply endpoint failed");
      res.status(500).json({ error: "Internal error" });
    }
  });

  app.listen(config.voicePort, () => {
    logger.info(
      { port: config.voicePort },
      "Voice web UI started"
    );
  });
};
