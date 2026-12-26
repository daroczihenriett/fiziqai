import type {Root} from 'mdast';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import {unified} from 'unified';
import {VFile} from 'vfile';

import remarkLessonBlocks from './remarkLessonBlocks';

/** Parses a lesson in the browser with the Markdown extensions that Docusaurus uses for the site. */
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(remarkMath)
  .use(remarkLessonBlocks);

export function parseLesson(body: string): {tree: Root; problems: string[]} {
  const file = new VFile(body);
  const tree = processor.runSync(processor.parse(file), file) as Root;
  return {tree, problems: file.messages.map(({reason}) => reason)};
}
