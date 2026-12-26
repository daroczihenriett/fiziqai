import {getTitle} from '../src/components/simulationPage';

// The files of the site at its last update
const simulations = import.meta.glob<string>('../static/simulations/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const lessons = import.meta.glob<string>('../lessons/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The titles of the simulations, by the name used in `::simulation[name]` */
export const simulationTitles: Record<string, string> = Object.fromEntries(
  Object.entries(simulations).map(([path, code]) => [path.replace('../static', ''), getTitle(code)]),
);

/** Whether a lesson has the simulation that is not the one open in the editor */
export function isUsedElsewhere(name: string): boolean {
  const openLesson = location.hash.split('/').at(-1);
  return Object.entries(lessons).some(
    ([path, text]) =>
      path !== `../lessons/${openLesson}.md` && text.includes(`::simulation[${name}]`),
  );
}

/** Problems with the simulations in a text from the AI, which may invent the name of a file */
export function findUnknownSimulations(markdown: string, lesson: string): string[] {
  return [...markdown.matchAll(/^::simulation\[(\/.*)\]$/gm)]
    .filter(([block, name]) => !Object.hasOwn(simulationTitles, name) && !lesson.includes(block))
    .map(([, name]) => `Nincs ilyen szimuláció: „${name}”.`);
}
