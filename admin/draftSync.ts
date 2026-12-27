import {workerUrl} from './worker';

// Keeps the unsaved lessons in the cloud, so they can be continued on another device and survive the
// loss of this one. The CMS backs them up in the browser after every change, and this copies those
// backups to the Worker and back.

export type Values = {
  title?: string;
  topic?: string;
  status?: string;
  sidebar_position?: number;
  body?: string;
};

/** A saved lesson, in the format of the CMS */
export type Entry = {locales: {_default: {content: Values}}};

/** An unsaved lesson, in the format of the CMS. The keys of the files are used in the values. */
export type Draft = {
  collectionName: string;
  /** The name of the lesson, or a generated one if it has never been saved */
  slug: string;
  timestamp: Date;
  currentValues: {_default: Values};
  currentSlugs: object;
  files: Record<string, {file: File}>;
  /** The saved lesson that was changed. A new one has none. */
  baseEntry?: Entry;
};

// Provided by patchCms.ts
declare global {
  var draftBackups: {
    /** Whether somebody is logged in */
    isReady: () => boolean;
    getAll: () => Promise<Draft[]>;
    put: (draft: Draft) => Promise<void>;
    remove: (collectionName: string, slug: string) => Promise<void>;
  };
  /** Backs up the changes of the last moment */
  var backUpNow: (() => Promise<void> | undefined) | undefined;
  /** The CMS tells whether the last backup could be stored */
  var onBackup: (isStored: boolean) => void;
  /** The CMS asks this before it continues with a backup, and deletes it if the answer is no */
  var canContinueDraft: (backup: Draft, opened: {originalEntry?: Entry}) => Promise<boolean>;
}

/** The hash of the content of each draft. A missing one has been saved or discarded. */
type Versions = Record<string, string | undefined>;

const localCheckInterval = 3000;
const cloudCheckInterval = 20_000;
/** What is typed is backed up well within this time */
const typingTime = 2000;

/** The versions that were the same here and in the cloud after the last synchronization */
const syncedKey = 'lesson-drafts-synced';

let lastCloudCheck = -cloudCheckInterval;
let lastInput = -typingTime;
let isRunning = false;
let isBackupFailing = false;

export function startDraftSync() {
  // Without this, a phone that runs out of space may delete the backups
  void navigator.storage.persist();

  globalThis.canContinueDraft = canContinueDraft;
  globalThis.onBackup = (isStored) => {
    isBackupFailing = !isStored;
    if (isBackupFailing) {
      showStatus('');
    }
  };
  setInterval(run, localCheckInterval);
  for (const type of ['input', 'keydown', 'pointerdown']) {
    document.addEventListener(type, () => (lastInput = performance.now()), {capture: true});
  }
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') {
      await globalThis.backUpNow?.();
    } else {
      lastCloudCheck = -cloudCheckInterval;
    }
    await run();
  });
  window.addEventListener('beforeunload', (event) => {
    // The question of the browser gives the backup the time it needs. A formula or a request that is
    // still in its dialog has no backup.
    if (globalThis.backUpNow?.() || isBackupFailing || isDialogOpen()) {
      event.preventDefault();
    }
  });
}

/** Loading another version of the lesson would close our own dialogs. */
const isDialogOpen = () => document.querySelector('.lesson-dialog') !== null;

async function run() {
  if (isRunning || !draftBackups.isReady() || isDialogOpen()) {
    return;
  }
  isRunning = true;
  try {
    await synchronize();
  } catch (error) {
    console.warn(error);
    showStatus('⚠ Csak ezen az eszközön', 'A szöveget itt megőriztük. A felhő most nem érhető el, hamarosan újra próbálom.');
  }
  isRunning = false;
}

async function synchronize() {
  const drafts = await readDrafts();
  const synced = readSynced();

  const isChanged = Object.keys({...Object.fromEntries(drafts), ...synced}).some(
    (key) => drafts.get(key)?.version !== synced[key],
  );
  const isCloudCheckDue =
    document.visibilityState === 'visible' &&
    performance.now() - lastCloudCheck > cloudCheckInterval;
  if (isChanged || isCloudCheckDue) {
    const cloud: Versions = await (await request('GET')).json();
    lastCloudCheck = performance.now();

    let failure: unknown;
    for (const key of Object.keys({...Object.fromEntries(drafts), ...cloud, ...synced})) {
      try {
        const draft = drafts.get(key);
        const versions = {here: draft?.version, cloud: cloud[key], synced: synced[key]};
        const isReplaced = await synchronizeDraft(key, draft, versions);
        if (isReplaced && isOpen(key)) {
          showLatestVersion(key);
          return;
        }
      } catch (error) {
        // The others can still be synchronized
        failure = error;
      }
      document.body.inert = false;
    }
    if (failure) {
      throw failure;
    }
  }

  const isOpenDraft = [...drafts.keys()].some(isOpen);
  showStatus(
    isOpenDraft ? 'Nem mentett, csak te látod' : '',
    'A szöveged biztonságban van a felhőben, bármelyik eszközödön folytathatod. A többiek akkor látják, ha a Mentés gombra kattintasz.',
  );
}

function readSynced(): Versions {
  return JSON.parse(localStorage.getItem(syncedKey) ?? '{}');
}

function markSynced(key: string, version: string | undefined) {
  localStorage.setItem(syncedKey, JSON.stringify({...readSynced(), [key]: version}));
}

type VersionedDraft = Draft & {version: string};

async function readDrafts(): Promise<Map<string, VersionedDraft>> {
  const drafts = new Map<string, VersionedDraft>();
  for (const draft of await draftBackups.getAll()) {
    drafts.set(`${draft.collectionName}/${draft.slug}`, {...draft, version: await getVersion(draft)});
  }
  return drafts;
}

/** Returns whether the version of this device was replaced with that of the cloud. */
async function synchronizeDraft(
  key: string,
  draft: VersionedDraft | undefined,
  {here, cloud, synced}: {here?: string; cloud?: string; synced?: string},
): Promise<boolean> {
  if (cloud !== synced) {
    // Another device has saved or discarded the draft, and its photos may be gone too
    uploadedFiles.clear();
  }
  if (here === cloud) {
    markSynced(key, here);
    return false;
  }
  // Only changed on another device, or saved or discarded here but edited on another device
  if (here === synced || (!draft && cloud !== synced)) {
    return takeFromCloud(key, here, cloud);
  }
  if (!draft) {
    await request('DELETE', {key, replaced: cloud});
    uploadedFiles.clear();
    markSynced(key, undefined);
    return false;
  }
  if (cloud && cloud !== synced) {
    // Changed on both devices: keep both
    await draftBackups.put(await createCopy(await download(key), 'másik eszközről'));
    // The copy may be edited from now on, so it must not be made again if the upload fails
    markSynced(key, cloud);
  }
  await upload(key, draft, cloud);
  markSynced(key, here);
  return false;
}

/**
 * Replaces the version of this device with that of the cloud, unless something has been typed since
 * `here` was read. That counts as a change on both devices in the next round.
 */
async function takeFromCloud(
  key: string,
  here: string | undefined,
  cloud: string | undefined,
): Promise<boolean> {
  const draft = cloud ? await download(key) : undefined;

  const isBeingEdited =
    isOpen(key) && (performance.now() - lastInput < typingTime || isDialogOpen());
  // Nothing can be typed while the open lesson is replaced
  document.body.inert = isOpen(key) && !isBeingEdited;
  if (isBeingEdited || (await readDrafts()).get(key)?.version !== here) {
    lastCloudCheck = -cloudCheckInterval;
    return false;
  }
  await (draft ? draftBackups.put(draft) : draftBackups.remove(...splitKey(key)));
  markSynced(key, cloud);
  return true;
}

const newDraftPrefix = '?_draft=';

/** Whether the draft is open in the editor. The CMS keeps the ID of a new one in the history. */
function isOpen(key: string): boolean {
  const [collection, slug] = splitKey(key);
  const address = `#/collections/${collection}`;
  return slug.startsWith(newDraftPrefix)
    ? location.hash.startsWith(`${address}/new`) &&
        JSON.stringify(history.state)?.includes(slug.slice(newDraftPrefix.length))
    : location.hash === `${address}/entries/${slug}`;
}

function splitKey(key: string): [collection: string, slug: string] {
  const index = key.indexOf('/');
  return [key.slice(0, index), key.slice(index + 1)];
}

/** The CMS continues with the backup, or with the saved lesson if there is none. */
function showLatestVersion(key: string) {
  const [collection, slug] = splitKey(key);
  if (slug.startsWith(newDraftPrefix)) {
    location.hash = `#/collections/${collection}`;
  }
  location.reload();
}

/**
 * The same text as a new lesson, which is listed among the unsaved ones, also if it is from the home
 * page. It is not published, so that saving it does not show the same lesson twice.
 */
async function createCopy(draft: Draft, note: string): Promise<Draft> {
  const {baseEntry, currentValues, ...rest} = draft;
  const {title = '', topic, body} = currentValues._default;
  const values = {title: `${title} (${note})`, topic, status: 'in-progress', body};
  return {
    ...rest,
    collectionName: 'lessons',
    // The same text has the same ID, so it is not copied twice if something fails
    slug: newDraftPrefix + (await getVersion(draft)),
    timestamp: new Date(),
    // The address comes from the new title
    currentSlugs: {},
    currentValues: {_default: values},
  };
}

/** The content of a lesson without its place in the menu, which changes on its own */
function getContent({sidebar_position, ...content}: Values): string {
  return JSON.stringify(content);
}

/**
 * If a newer version of the lesson has been saved since the unsaved text was started, continuing
 * would undo it at the next save. The unsaved text is kept as a copy then.
 */
async function canContinueDraft(
  backup: Draft,
  {originalEntry}: {originalEntry?: Entry},
): Promise<boolean> {
  if (!backup.baseEntry || !originalEntry) {
    return true;
  }
  const saved = getContent(originalEntry.locales._default.content);
  if (saved === getContent(backup.baseEntry.locales._default.content)) {
    return true;
  }
  if (saved !== getContent(backup.currentValues._default)) {
    const copy = await createCopy(backup, 'nem mentett változat');
    await draftBackups.put(copy);
    alert(
      `Ebből a tételből közben egy újabb változatot mentettek el, most azt látod. A korábbi, nem mentett szöveged is megvan: a Tételek között találod, „${copy.currentValues._default.title}” címmel.`,
    );
  }
  return false;
}

/** The hashes of photos by their temporary address, which never gets another content */
const fileHashes = new Map<string, string>();

async function getFileHash(url: string, file: File): Promise<string> {
  const hash = fileHashes.get(url) ?? (await getHash(await file.arrayBuffer()));
  fileHashes.set(url, hash);
  return hash;
}

async function getHash(content: BufferSource): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', content);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** The same content has the same version, although the CMS gives new addresses to the photos. */
async function getVersion({currentValues, files}: Draft): Promise<string> {
  let content = JSON.stringify(currentValues);
  for (const [url, {file}] of Object.entries(files)) {
    content = content.replaceAll(url, await getFileHash(url, file));
  }
  return getHash(new TextEncoder().encode(content));
}

type StoredDraft = Omit<VersionedDraft, 'timestamp' | 'files'> & {
  timestamp: number;
  files: Record<string, {file: {hash: string; name: string; type: string}}>;
};

/** Photos do not change, so each is uploaded only once. */
const uploadedFiles = new Set<string>();

async function upload(key: string, draft: VersionedDraft, replaced: string | undefined) {
  const files: StoredDraft['files'] = {};
  for (const [url, {file, ...options}] of Object.entries(draft.files)) {
    const hash = await getFileHash(url, file);
    if (!uploadedFiles.has(key + hash)) {
      await request('PUT', {key, file: hash}, file);
      uploadedFiles.add(key + hash);
    }
    files[url] = {...options, file: {hash, name: file.name, type: file.type}};
  }
  const stored: StoredDraft = {...draft, timestamp: draft.timestamp.getTime(), files};
  await request('PUT', {key, replaced}, JSON.stringify(stored));
}

async function download(key: string): Promise<Draft> {
  const {version, ...stored}: StoredDraft = await (await request('GET', {key})).json();
  const files: Draft['files'] = {};
  for (const [url, {file, ...options}] of Object.entries(stored.files)) {
    const content = await (await request('GET', {key, file: file.hash})).blob();
    files[url] = {...options, file: new File([content], file.name, {type: file.type})};
  }
  return {...stored, timestamp: new Date(stored.timestamp), files};
}

async function request(
  method: 'GET' | 'PUT' | 'DELETE',
  parameters: {key?: string; file?: string; replaced?: string} = {},
  body?: BodyInit,
): Promise<Response> {
  const url = new URL('/drafts', workerUrl);
  for (const [name, value] of Object.entries(parameters)) {
    if (value) {
      url.searchParams.set(name, value);
    }
  }
  const response = await fetch(url, {method, body});
  if (!response.ok) {
    throw new Error(`The drafts could not be synchronized: ${response.status}`);
  }
  return response;
}

/** A short note at the top of the editor, only visible while there is something to save: see editor.css */
function showStatus(text: string, explanation = '') {
  if (isBackupFailing) {
    text = '⚠ Nincs megőrizve, mentsd el!';
    explanation = 'Ez az eszköz nem tudja megőrizni a szöveget, talán megtelt. Kattints a Mentés gombra!';
  }
  let element = document.querySelector<HTMLElement>('.draft-status');
  if (!element) {
    element = document.createElement('div');
    element.className = 'draft-status';
    element.setAttribute('role', 'status');
    document.body.append(element);
  }
  if (element.textContent !== text) {
    element.textContent = text;
  }
  element.title = explanation;
}
