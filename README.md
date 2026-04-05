# Q-RE

Q-RE is a new openclaw application that runs on your own computer and can respond through:

- Telegram
- Discord
- WhatsApp
- Signal (through a local bridge)
- Voice (browser-based mic + speech output)

## Why this design

- Local runtime: your app logic runs on your machine (Windows/macOS/Linux).
- Data control: no hosted app server from this project.
- Fast: adapters are always-on processes and responses are streamed from your provider.
- Flexible: plug in OpenAI now, add other model providers later.

## Quick start

1. Install Node.js 20+
2. Install dependencies:

```bash
npm install
```

3. Run guided setup wizard:

```bash
npm run setup
```

4. Start in development mode:

```bash
npm run dev
```

5. Open voice interface (optional):

- http://localhost:8790

## How onboarding works

The wizard writes your `.env` file and asks for:

- OpenAI key and model
- Which chat apps you want enabled
- Required tokens for Telegram/Discord
- Signal bridge details

WhatsApp setup happens at runtime through a QR code in terminal.

## Platform notes

- Telegram: create a bot with BotFather and paste token.
- Discord: create an app/bot, copy token, and invite bot to your server.
- WhatsApp: first launch prints a QR code to pair with your phone.
- Signal: easiest route is `signal-cli-rest-api` running locally.

## Use OpenRouter instead of OpenAI

Yes, this app supports OpenRouter via OpenAI-compatible API settings.

Set these values in your `.env`:

- `OPENAI_API_KEY=or-...`
- `OPENAI_BASE_URL=https://openrouter.ai/api/v1`
- `OPENAI_MODEL=<openrouter-model-id>` (example: `openai/gpt-4o-mini`)
- Optional but recommended:
	- `OPENROUTER_SITE_URL=https://your-site-or-localhost`
	- `OPENROUTER_APP_NAME=Q-RE`

Then restart with `npm run dev`.

Note: OpenRouter is not truly unlimited by default. Limits depend on your account credits, selected model, and provider rate limits.

## Voice usage

This project includes a small web UI using browser speech recognition and speech synthesis.

- Works best on Chrome/Edge/Safari with microphone permissions.
- On phone, open the local URL from your LAN if firewall allows it.

## Production / always-on

Use one of these:

- `pm2 start npm --name q-re -- run start`
- systemd service (Linux)
- launchd (macOS)
- Task Scheduler (Windows)

## Security recommendations

- Keep `.env` private.
- Restrict Discord channels with `DISCORD_ALLOWED_CHANNEL_IDS`.
- Use firewall rules if exposing ports on LAN.
- Rotate tokens periodically.

## Extending to fully offline models

You can swap `src/core/assistant.ts` to call a local model endpoint (Ollama, LM Studio, vLLM) while keeping all adapters unchanged.
