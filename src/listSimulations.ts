import type {LoadedContent} from '@docusaurus/plugin-content-docs';
import type {LoadContext, Plugin} from '@docusaurus/types';
import {readdir, readFile} from 'node:fs/promises';
import {join} from 'node:path';

import {simulationsPath} from '../settings';
import {getTitle} from './components/simulationPage';
import type {ListedSimulation} from './components/SimulationList';

/**
 * Adds the page that lists every simulation with the lessons that have it. It is for the authors: the
 * lessons that are not published have to be left out before the site links to it.
 */
export function listSimulations({siteDir}: LoadContext): Plugin {
  const folder = join(siteDir, 'static/simulations');
  return {
    name: 'simulation-list',
    getPathsToWatch: () => [`${folder}/*.txt`],
    async allContentLoaded({allContent, actions}) {
      const {loadedVersions} = allContent['docusaurus-plugin-content-docs'].default as LoadedContent;
      // The drafts are the lessons that are not published, as docusaurus.config.ts sets it
      const lessons = await Promise.all(
        loadedVersions
          .flatMap(({docs, drafts}) => [...docs, ...drafts])
          .map(async ({title, frontMatter, editUrl, source}) => ({
            title,
            status: frontMatter.status as string | undefined,
            editUrl: editUrl!,
            text: await readFile(source.replace('@site', siteDir), 'utf8'),
          })),
      );
      const simulations = await Promise.all(
        (await readdir(folder)).map(async (file): Promise<ListedSimulation> => {
          const name = `/simulations/${file}`;
          return {
            name,
            title: getTitle(await readFile(join(folder, file), 'utf8')) || file,
            lessons: lessons
              .filter(({text}) => text.includes(`::simulation[${name}]`))
              .map(({text, ...lesson}) => lesson),
          };
        }),
      );
      actions.addRoute({
        path: simulationsPath,
        component: '@site/src/components/SimulationList.tsx',
        exact: true,
        props: {simulations: simulations.sort((a, b) => a.title.localeCompare(b.title, 'hu'))},
      });
    },
  };
}
