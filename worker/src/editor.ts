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
  const authorization = request.headers.get('Authorization');
  if (!authorization) {
    return refuse(401, 'Not logged in');
  }
  const checked = checkedTokens.get(authorization);
  if (checked && checked.expires > Date.now()) {
    return checked.editor;
  }

  const answers = await Promise.all([
    askGitHub('user', authorization),
    askGitHub(`repos/${env.GITHUB_REPOSITORY}`, authorization),
  ]);
  if (answers.some(({status}) => status === 429 || status >= 500)) {
    return refuse(503, 'GitHub is not available');
  }
  if (!answers.every(({ok}) => ok)) {
    return refuse(401, 'Not logged in');
  }
  const [user, repository] = answers;
  const {login} = await user.json<{login: string}>();
  const {permissions} = await repository.json<{permissions?: {push: boolean}}>();
  if (!permissions?.push) {
    return refuse(401, 'Not an editor');
  }
  checkedTokens.set(authorization, {editor: login, expires: Date.now() + cacheTime});
  return login;
}

function askGitHub(path: string, authorization: string): Promise<Response> {
  return fetch(`https://api.github.com/${path}`, {
    headers: {Authorization: authorization, 'User-Agent': 'lesson-editor'},
  });
}

/** An error in the format of the Claude API, which the editor understands */
function refuse(status: number, message: string): Response {
  return Response.json({type: 'error', error: {type: 'api_error', message}}, {status});
}
