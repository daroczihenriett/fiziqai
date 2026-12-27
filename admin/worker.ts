import * as settings from '../settings';

/** During development the Worker runs on this computer, see worker/README.md */
export const workerUrl =
  location.hostname === 'localhost' ? 'http://localhost:8787' : settings.workerUrl;

/**
 * The Worker only serves people who can edit the repository. This adds their GitHub token to every
 * request that goes there, including those of the CMS. The exception is the login itself, which the
 * CMS renews every 8 hours: it does not accept this header, so the browser would block the request.
 */
export function authorizeWorkerRequests() {
  const originalFetch = window.fetch;
  window.fetch = (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.origin !== new URL(workerUrl).origin || url.pathname === '/auth') {
      return originalFetch(input, init);
    }
    const request = new Request(input, init);
    // There is no token when the files of this computer are edited, during development
    const user = JSON.parse(localStorage.getItem('sveltia-cms.user') ?? '{}');
    request.headers.set('Authorization', `Bearer ${user.token ?? 'local'}`);
    return originalFetch(request);
  };
}
