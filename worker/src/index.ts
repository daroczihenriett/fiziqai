import authenticator from 'sveltia-cms-auth/src/index.js';

import {Drafts, handleDraftRequest} from './drafts';
import {getEditor} from './editor';

export {Drafts};

export type Env = {
  ANTHROPIC_API_KEY: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GITHUB_REPOSITORY: string;
  DRAFTS: DurableObjectNamespace<Drafts>;
  /** Set to "true" in .dev.vars, to use the Worker without logging in during development */
  ALLOW_LOCAL?: string;
};

type Handler = (request: Request, env: Env, editor: string) => Promise<Response>;

const handlers: Record<string, Handler> = {
  '/v1/messages': handleAiRequest,
  '/drafts': handleDraftRequest,
};

/** Handles the GitHub login of the editor, its AI requests, and its unsaved drafts. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const handler = handlers[new URL(request.url).pathname];
    if (!handler) {
      return authenticator.fetch(request, env);
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          ...corsHeaders,
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
          'Access-Control-Allow-Headers': request.headers.get('Access-Control-Request-Headers') ?? '',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    const editor = await getEditor(request, env);
    const response = editor instanceof Response ? editor : await handler(request, env, editor);
    return new Response(response.body, {
      status: response.status,
      headers: {
        ...corsHeaders,
        'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
      },
    });
  },
};

// Requests are authorized by a token, not by cookies, so any origin can be allowed
const corsHeaders = {'Access-Control-Allow-Origin': '*'};

/** Passes the request on to Claude, with the API key that only the Worker knows. */
async function handleAiRequest(request: Request, env: Env): Promise<Response> {
  const headers = new Headers({
    'x-api-key': env.ANTHROPIC_API_KEY,
    // The AI panel of the CMS does not send any
    'anthropic-version': '2023-06-01',
  });
  for (const name of ['content-type', 'anthropic-version', 'anthropic-beta']) {
    const value = request.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }
  const {pathname, search} = new URL(request.url);
  const response = await fetch(`https://api.anthropic.com${pathname}${search}`, {
    method: 'POST',
    headers,
    body: request.body,
  });
  // In the editor, these mean that the login of the author has expired, not that the key is wrong
  const isKeyRefused = response.status === 401 || response.status === 403;
  return isKeyRefused ? new Response(response.body, {status: 424, headers: response.headers}) : response;
}
