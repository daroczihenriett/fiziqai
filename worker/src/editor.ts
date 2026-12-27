import type {Env} from './index';

const cacheTime = 5 * 60_000;

/** The names behind the tokens that have been checked recently */
const checkedTokens = new Map<string, {editor: string; expires: number}>();

/** The GitHub name of the sender if they can write to the repository, or else the answer to them. */
export async function getEditor(request: Request, env: Env): Promise<string | Response> {
  if (env.ALLOW_LOCAL === 'true') {
    // Not to other websites that are open on this computer
    const origin = request.headers.get('Origin') ?? '';
    return /^http:\/\/localhost(:\d+)?$/.test(origin) ? 'local' : refuse(401, 'Not from localhost');
  }
  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) {
    return refuse(401, 'Not logged in');
  }
  const checked = checkedTokens.get(token);
  if (checked && checked.expires > Date.now()) {
    return checked.editor;
  }

  // Other websites where an editor logs in with GitHub have a token of theirs too. This only
  // accepts the tokens of our own app, and tells whose they are.
  const {GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret} = env;
  const tokenCheck = await askGitHub(`applications/${id}/token`, `Basic ${btoa(`${id}:${secret}`)}`, {
    method: 'POST',
    body: JSON.stringify({access_token: token}),
  });
  if (!tokenCheck.ok) {
    return refuseLogin(tokenCheck);
  }
  const repository = await askGitHub(`repos/${env.GITHUB_REPOSITORY}`, `Bearer ${token}`);
  if (!repository.ok) {
    return refuseLogin(repository);
  }
  const {user} = await tokenCheck.json<{user: {login: string}}>();
  const {permissions} = await repository.json<{permissions?: {push: boolean}}>();
  if (!permissions?.push) {
    return refuse(401, 'Not an editor');
  }
  checkedTokens.set(token, {editor: user.login, expires: Date.now() + cacheTime});
  return user.login;
}

function askGitHub(path: string, authorization: string, init?: RequestInit): Promise<Response> {
  return fetch(`https://api.github.com/${path}`, {
    ...init,
    headers: {Authorization: authorization, 'User-Agent': 'lesson-editor'},
  });
}

function refuseLogin({status}: Response): Response {
  return status === 429 || status >= 500
    ? refuse(503, 'GitHub is not available')
    : refuse(401, 'Not logged in');
}

/** An error in the format of the Claude API, which the editor understands */
function refuse(status: number, message: string): Response {
  return Response.json({type: 'error', error: {type: 'api_error', message}}, {status});
}
