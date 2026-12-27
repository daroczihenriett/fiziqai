import CMS from '@sveltia/cms';

import {getTitle} from '../src/components/simulationPage';
import {statuses} from '../statuses';
import {describeChange} from './ai';
import type {Draft, Values} from './draftSync';
import {simulationTitles} from './simulations';

// Every save is a commit, and its message is shown among the earlier versions of the lesson. This
// describes what has changed, so that the author can find the version they need.

declare global {
  /** The CMS asks this for the message of each commit, and uses the one in config.ts without it */
  var takeCommitMessage: () => string | undefined;
}

/** Saving a lesson must not take much longer because of its message */
const maxWait = 4000;

let nextMessage: string | undefined;

export function describeCommits() {
  globalThis.takeCommitMessage = () => {
    const message = nextMessage;
    nextMessage = undefined;
    return message;
  };
  CMS.registerEventListener({
    name: 'preSave',
    handler: async ({entry}) => {
      const key = `${entry.get('collection')}/${entry.get('slug')}`;
      // An error here would stop the lesson from being saved
      nextMessage = await writeMessage(key).catch((error) => {
        console.warn(error);
        return undefined;
      });
    },
  });
}

async function writeMessage(key: string): Promise<string | undefined> {
  await globalThis.backUpNow?.();
  const drafts = await draftBackups.getAll();
  const draft = drafts.find(({collectionName, slug}) => `${collectionName}/${slug}` === key);
  if (!draft?.baseEntry) {
    // A new lesson
    return undefined;
  }
  const before = draft.baseEntry.locales._default.content;
  const after = draft.currentValues._default;
  const title = key === '_singletons/home' ? 'Kezdőlap' : after.title;
  const settings = describeSettings(before, after);

  const [removed, added] = compareTexts(
    before.body ?? '',
    await nameFiles(after.body ?? '', draft.files),
  );
  if (!removed && !added) {
    return settings.length > 0 ? `${title}: ${settings.join(', ')}` : undefined;
  }
  const answer = await describeChange(
    nameSimulations(removed),
    nameSimulations(added),
    maxWait,
  ).catch((error) => {
    console.warn(error);
    return 'módosítás';
  });
  const [summary, ...details] = answer
    // GitHub would take these for commands: [skip ci] stops the site from being updated
    .replace(/[[\]@#]/g, '')
    .split('\n');
  // Such as `skip-checks: true` at the end
  const list = details.filter((line) => line.startsWith('- '));
  return [`${title}: ${[...settings, summary].join(', ')}`, '', ...list].join('\n').trim();
}

function describeSettings(before: Values, after: Values): string[] {
  return [
    before.title !== after.title && `új cím (a régi: „${before.title}”)`,
    before.topic !== after.topic && `átkerült ide: ${after.topic}`,
    before.status !== after.status && describeStatus(before.status, after.status),
  ].filter((change) => change !== false);
}

function describeStatus(before: string | undefined, after: string | undefined): string {
  if (after === 'published') {
    return 'megjelent az oldalon';
  }
  const label = statuses.find(({value}) => value === after)?.label ?? '';
  // Without its symbol, e.g. `átnézésre vár`
  const status = label.replace(/^\S+ /, '').toLowerCase();
  return before === 'published' ? `lekerült az oldalról, ${status}` : status;
}

/** The parts that are only in one of the texts. Moving a part does not count as a change. */
function compareTexts(before: string, after: string): [removed: string, added: string] {
  const [oldParts, newParts] = [before, after].map((text) => text.split(/\n{2,}/));
  return [
    oldParts.filter((part) => !newParts.includes(part)).join('\n\n'),
    newParts.filter((part) => !oldParts.includes(part)).join('\n\n'),
  ];
}

/** New files only have a temporary address, which tells nothing about them. */
async function nameFiles(body: string, files: Draft['files']): Promise<string> {
  let named = body;
  for (const [url, {file}] of Object.entries(files)) {
    const isSimulation = file.type === 'text/plain';
    named = named.replaceAll(
      url,
      isSimulation ? `${getTitle(await file.text())} (új vagy módosított)` : 'új kép',
    );
  }
  return named;
}

/** The names that readers see, instead of the names of the files */
function nameSimulations(text: string): string {
  return text.replace(/^::simulation\[(\/.*)\]$/gm, (block, name) =>
    Object.hasOwn(simulationTitles, name) ? `::simulation[${simulationTitles[name]}]` : block,
  );
}
