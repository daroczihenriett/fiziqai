import type {Root} from 'mdast';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import {unified} from 'unified';
import {SKIP, visit} from 'unist-util-visit';
import {VFile} from 'vfile';

import remarkLessonBlocks from './remarkLessonBlocks';

/** Parses a lesson in the browser with the Markdown extensions that Docusaurus uses for the site. */
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkDirective).use(remarkMath);
const processor = parser().use(remarkLessonBlocks);

export function parseLesson(body: string): {tree: Root; problems: string[]} {
  const file = new VFile(body);
  const tree = processor.runSync(processor.parse(file), file) as Root;
  return {tree, problems: file.messages.map(({reason}) => reason)};
}

/** Counts what the reader reads, without the formulas, charts and simulations. */
export function countWords(body: string): number {
  let count = 0;
  visit(parser.parse(body), (node) => {
    if (
      node.type === 'leafDirective' ||
      (node.type === 'containerDirective' && ['note', 'chart'].includes(node.name))
    ) {
      return SKIP;
    }
    if (node.type === 'text') {
      count += node.value.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length;
    }
    return undefined;
  });
  return count;
}
