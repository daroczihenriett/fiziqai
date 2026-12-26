declare module 'sveltia-cms-auth/src/index.js' {
  const authenticator: {fetch: (request: Request, env: object) => Promise<Response>};
  export default authenticator;
}
