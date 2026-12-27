# Worker

A small [Cloudflare Worker](https://developers.cloudflare.com/workers/), which the free plan is enough for. It has three jobs that a static site cannot do:

- **Login:** exchanges the code from GitHub for a token, with [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth).
- **AI:** keeps the Claude API key, and passes on the requests of those who can write to the repository.
- **Drafts:** stores the unsaved lessons of each editor, so they can be continued on another device. They are in a [Durable Object](https://developers.cloudflare.com/durable-objects/), which the first deployment creates, and they are not public. It can store files up to 8 MB, so the editor accepts slightly smaller ones.

## Setup

1. **Deploy the Worker.** Check the two values in `wrangler.toml`, then run:

   ```bash
   npm install
   npx wrangler login
   npm run deploy
   ```

   Copy the address it prints to `workerUrl` in `../settings.ts`.

2. **Register a GitHub App** at <https://github.com/settings/apps/new>, in the account that owns the repository:

   - Homepage URL: the address of the site
   - Redirect URI (it used to be called callback URL): `<address of the Worker>/callback`, without wildcard matching
   - Expire user authorization tokens: on
   - Enable Device Flow: off
   - Webhook: turn off **Active**, then it needs no URL
   - Repository permissions: **Contents: Read and write**
   - Where can this GitHub App be installed: **Any account**. Otherwise only its owner can log in, not the collaborators.

   On the page of the new app, copy the **Client ID** and select **Generate a new client secret**: step 4 asks for both. Then select **Install App**, and install it on the same account, for this repository only. Without this, logging in and reading work, but saving fails with "Resource not accessible by integration".

3. **Get a Claude API key** at <https://platform.claude.com/settings/keys>. Buy a small prepaid credit and leave auto-reload off, so that the credit is also the limit of the costs. Set a monthly spend limit too: the Worker passes on every request of an editor, whatever it costs.

4. **Store the secrets.** Each command asks for the value, so it does not end up in a file or in the history of the terminal:

   ```bash
   npx wrangler secret put GITHUB_CLIENT_ID
   npx wrangler secret put GITHUB_CLIENT_SECRET
   npx wrangler secret put ANTHROPIC_API_KEY
   ```

## Development

The editor uses the Worker on this computer when it is opened from `localhost`. Without it, there is no AI, and drafts are only kept in the browser. Create a `.dev.vars` file, which Git ignores:

```
ANTHROPIC_API_KEY=your key
ALLOW_LOCAL=true
```

Then run `npm start` in this folder. `ALLOW_LOCAL` replaces the login check with accepting every page from `localhost`, so never set it on the deployed Worker.
