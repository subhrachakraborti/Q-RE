import fs from "node:fs/promises";
import path from "node:path";
import inquirer from "inquirer";

const root = process.cwd();
const envPath = path.join(root, ".env");

const boolToEnv = (value: boolean): string => (value ? "true" : "false");

const run = async (): Promise<void> => {
  const intro = [
    "Q-RE Setup",
    "This wizard writes a .env file for your local machine.",
    ""
  ].join("\n");

  process.stdout.write(`${intro}\n`);

  const providerAnswer = await inquirer.prompt([
    {
      type: "list",
      name: "provider",
      message: "Model provider:",
      choices: [
        { name: "OpenAI", value: "openai" },
        { name: "OpenRouter", value: "openrouter" }
      ],
      default: "openai"
    }
  ]);

  const provider = String(providerAnswer.provider ?? "openai");

  const baseAnswers = await inquirer.prompt([
    {
      type: "password",
      name: "openaiApiKey",
      message: provider === "openrouter" ? "OpenRouter API key:" : "OpenAI API key:",
      mask: "*",
      validate: (v: string) => (v.trim() ? true : "Required")
    },
    {
      type: "input",
      name: "openaiModel",
      message: "Model name:",
      default: provider === "openrouter" ? "openai/gpt-4o-mini" : "gpt-4.1-mini"
    },
    {
      type: "input",
      name: "openaiBaseUrl",
      message: "OpenAI-compatible base URL:",
      default: provider === "openrouter" ? "https://openrouter.ai/api/v1" : ""
    },
    {
      type: "input",
      name: "openrouterSiteUrl",
      message: "OpenRouter site URL (optional, recommended):",
      default: "http://localhost",
      when: () => provider === "openrouter"
    },
    {
      type: "input",
      name: "openrouterAppName",
      message: "OpenRouter app name (optional):",
      default: "Q-RE",
      when: () => provider === "openrouter"
    },
    {
      type: "input",
      name: "systemPrompt",
      message: "Assistant system prompt:",
      default: "You are Q-RE, a private and helpful assistant running on my local machine."
    },
    {
      type: "checkbox",
      name: "platforms",
      message: "Which platforms do you want to enable now?",
      choices: [
        { name: "Telegram", value: "telegram" },
        { name: "Discord", value: "discord" },
        { name: "WhatsApp", value: "whatsapp" },
        { name: "Signal", value: "signal" }
      ]
    }
  ]);

  const selected = new Set<string>(baseAnswers.platforms as string[]);

  let telegramBotToken = "";
  let discordBotToken = "";
  let discordAllowedChannelIds = "";
  let signalBridgeBaseUrl = "http://localhost:8080";
  let signalAccount = "";

  if (selected.has("telegram")) {
    const answer = await inquirer.prompt([
      {
        type: "password",
        name: "token",
        message: "Telegram bot token:",
        mask: "*"
      }
    ]);
    telegramBotToken = String(answer.token ?? "");
  }

  if (selected.has("discord")) {
    const answer = await inquirer.prompt([
      {
        type: "password",
        name: "token",
        message: "Discord bot token:",
        mask: "*"
      },
      {
        type: "input",
        name: "channelIds",
        message: "Allowed Discord channel IDs (comma separated, optional):"
      }
    ]);
    discordBotToken = String(answer.token ?? "");
    discordAllowedChannelIds = String(answer.channelIds ?? "");
  }

  if (selected.has("signal")) {
    const answer = await inquirer.prompt([
      {
        type: "input",
        name: "baseUrl",
        message: "Signal bridge base URL:",
        default: "http://localhost:8080"
      },
      {
        type: "input",
        name: "account",
        message: "Signal account/number (ex: +1234567890):"
      }
    ]);
    signalBridgeBaseUrl = String(answer.baseUrl ?? "http://localhost:8080");
    signalAccount = String(answer.account ?? "");
  }

  const envText = [
    `OPENAI_API_KEY=${baseAnswers.openaiApiKey}`,
    `OPENAI_MODEL=${baseAnswers.openaiModel}`,
    `OPENAI_BASE_URL=${String(baseAnswers.openaiBaseUrl ?? "")}`,
    `OPENROUTER_SITE_URL=${provider === "openrouter" ? String(baseAnswers.openrouterSiteUrl ?? "") : ""}`,
    `OPENROUTER_APP_NAME=${provider === "openrouter" ? String(baseAnswers.openrouterAppName ?? "Q-RE") : ""}`,
    `ASSISTANT_SYSTEM_PROMPT=${JSON.stringify(baseAnswers.systemPrompt)}`,
    "HTTP_PORT=8787",
    "VOICE_PORT=8790",
    "",
    `TELEGRAM_ENABLED=${boolToEnv(selected.has("telegram"))}`,
    `TELEGRAM_BOT_TOKEN=${telegramBotToken}`,
    "",
    `DISCORD_ENABLED=${boolToEnv(selected.has("discord"))}`,
    `DISCORD_BOT_TOKEN=${discordBotToken}`,
    `DISCORD_ALLOWED_CHANNEL_IDS=${discordAllowedChannelIds}`,
    "",
    `WHATSAPP_ENABLED=${boolToEnv(selected.has("whatsapp"))}`,
    "",
    `SIGNAL_ENABLED=${boolToEnv(selected.has("signal"))}`,
    `SIGNAL_BRIDGE_BASE_URL=${signalBridgeBaseUrl}`,
    `SIGNAL_ACCOUNT=${signalAccount}`,
    ""
  ].join("\n");

  await fs.writeFile(envPath, envText, "utf8");

  const next = [
    "Setup complete.",
    "Next steps:",
    "1. npm run dev",
    "2. If WhatsApp is enabled, scan the QR code in terminal",
    "3. Open http://localhost:8790 for voice mode"
  ].join("\n");

  process.stdout.write(`${next}\n`);
};

run().catch((error) => {
  console.error("Setup failed", error);
  process.exit(1);
});
