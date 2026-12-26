import katex from 'katex';

import {fixDecimalCommas} from './rehypeDecimalComma';

/** Whether KaTeX can typeset the whole formula on the site. A `%` would hide everything after it. */
export function canTypeset(tex: string): boolean {
  try {
    katex.renderToString(fixDecimalCommas(tex), {
      strict: (problem: string) => (problem === 'commentAtEnd' ? 'error' : 'ignore'),
    });
    return true;
  } catch {
    return false;
  }
}
