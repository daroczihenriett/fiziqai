import {DurableObject} from 'cloudflare:workers';

import type {Env} from './index';

type StoredDraft = {version: string};

/** The unsaved lessons of one person. Every draft has a key, and its photos are stored apart. */
export class Drafts extends DurableObject<Env> {
  /** The version of each draft */
  async list(): Promise<Record<string, string>> {
    const drafts = await this.ctx.storage.list<StoredDraft>({prefix: 'draft:'});
    return Object.fromEntries(
      [...drafts].map(([name, {version}]) => [name.slice('draft:'.length), version]),
    );
  }

  async read(key: string) {
    return this.ctx.storage.get<StoredDraft>(`draft:${key}`);
  }

  /** Only replaces the version that the editor knows about: another device may have been faster. */
  async write(key: string, draft: StoredDraft, replaced: string | null): Promise<boolean> {
    const isKnown = await this.isCurrent(key, replaced);
    if (isKnown) {
      await this.ctx.storage.put(`draft:${key}`, draft);
    }
    return isKnown;
  }

  async readFile(key: string, file: string) {
    return this.ctx.storage.get<ArrayBuffer>(`file:${key}:${file}`);
  }

  async writeFile(key: string, file: string, content: ArrayBuffer) {
    await this.ctx.storage.put(`file:${key}:${file}`, content);
  }

  async remove(key: string, replaced: string | null): Promise<boolean> {
    const isKnown = await this.isCurrent(key, replaced);
    if (isKnown) {
      const files = await this.ctx.storage.list({prefix: `file:${key}:`});
      await this.ctx.storage.delete([`draft:${key}`, ...files.keys()]);
    }
    return isKnown;
  }

  private async isCurrent(key: string, version: string | null): Promise<boolean> {
    return ((await this.read(key))?.version ?? null) === version;
  }
}

/**
 * `/drafts` lists the drafts, `?key=` is one of them, and `&file=` is one of its photos.
 * `&replaced=` is the version that is overwritten or deleted. The answer is 409 if it is another one.
 */
export async function handleDraftRequest(
  request: Request,
  env: Env,
  editor: string,
): Promise<Response> {
  const drafts = env.DRAFTS.get(env.DRAFTS.idFromName(editor));
  const {searchParams} = new URL(request.url);
  const key = searchParams.get('key');
  const file = searchParams.get('file');
  const replaced = searchParams.get('replaced');

  if (!key) {
    return Response.json(await drafts.list());
  }
  switch (request.method) {
    case 'PUT': {
      if (file) {
        await drafts.writeFile(key, file, await request.arrayBuffer());
        return new Response(null);
      }
      const isWritten = await drafts.write(key, await request.json<StoredDraft>(), replaced);
      return new Response(null, {status: isWritten ? 200 : 409});
    }
    case 'DELETE': {
      const isRemoved = await drafts.remove(key, replaced);
      return new Response(null, {status: isRemoved ? 200 : 409});
    }
    default: {
      const content = file ? await drafts.readFile(key, file) : await drafts.read(key);
      if (!content) {
        return new Response(null, {status: 404});
      }
      return content instanceof ArrayBuffer ? new Response(content) : Response.json(content);
    }
  }
}
