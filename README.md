# ECHO — The Second You

A small deployable web app starter with:
- Mirrored horizontal page layout; text remains readable.
- Editable identity profile.
- Memories saved in the browser's localStorage.
- Real AI chat through a server-side OpenAI API call.
- API key stays on the server; never put it in browser code.

## Run locally
1. Install Node.js 18 or newer.
2. Copy `.env.example` to `.env` and add your API key.
3. In a terminal, set the environment variables from `.env` (or use a hosting platform's environment-variable settings).
4. Run `npm start`.
5. Open http://localhost:3000

For a simple local shell:
- macOS/Linux: `export OPENAI_API_KEY="your_key"` then `npm start`
- Windows PowerShell: `$env:OPENAI_API_KEY="your_key"` then `npm start`

## Important
This is a starter app, not yet a public production service. To make it public, deploy the Node app to a hosting provider and configure `OPENAI_API_KEY` as a server-side secret. Add authentication, database-backed user accounts, rate limits, abuse protection, backups, consent and deletion controls before inviting public users. Browser-local memories are only on the current device/browser and are not synced.

The app sends the profile, saved memories, and recent chat messages to the AI provider when the user sends a chat message. Do not save sensitive information unless you understand and accept that data flow.
