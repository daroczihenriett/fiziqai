/** Addresses shared by the site (docusaurus.config.ts) and the editor (admin/). */
export const repository = 'daroczihenriett/fiziqai';
export const siteOrigin = 'https://daroczihenriett.github.io';
export const basePath = '/fiziqai/';
export const simulationsPath = `${basePath}szimulaciok`;

/** The Cloudflare Worker that handles the GitHub login and the AI requests, see worker/README.md */
export const workerUrl = 'https://fiziqai.fiziqai-worker.workers.dev';
