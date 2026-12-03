# Cloudflare backup trigger

This Worker checks daily at 10:17 UTC whether `.daily/YYYY-MM-DD.md` exists in the repository. If it does not, the Worker dispatches `daily-capture.yml` with default standup values. It does not expose a public HTTP endpoint.

## Setup

1. Create a free account at [Cloudflare](https://dash.cloudflare.com/sign-up) if you do not already have one.
2. Create a fine-grained GitHub personal access token for **only** `Serio120/daily-workflow-v2` with:
   - **Actions: Read and write**
   - **Contents: Read-only**
3. Keep the token private. From this directory, authenticate Wrangler and deploy the Worker:

   ```sh
   npx wrangler@latest login
   npx wrangler@latest deploy
   npx wrangler@latest secret put GITHUB_TOKEN
   ```

   Wrangler prompts for the token when setting the secret. Never put it in this repository or paste it into chat.
4. Choose an expiration date for the token and set a reminder to replace the `GITHUB_TOKEN` secret before it expires. If the token expires or is revoked, the Worker cannot check the daily file or dispatch the fallback.

The Worker uses the repository and branch configured in `wrangler.toml`. Its scheduled trigger is UTC. The main GitHub Actions schedule remains the primary run; the Worker is only a fallback.
