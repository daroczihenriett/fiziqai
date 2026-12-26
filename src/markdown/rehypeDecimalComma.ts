import type {Root} from 'hast';
import {visit} from 'unist-util-visit';

/** KaTeX puts a space after commas; `1,81` should be typeset as a Hungarian decimal number. */
export function fixDecimalCommas(tex: string): string {
  return tex.replace(/(\d),(?=\d)/g, '$1{,}');
}

export default function rehypeDecimalComma() {
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      const classNames = node.properties.className;
      if (!Array.isArray(classNames) || !classNames.includes('language-math')) {
        return;
      }
      for (const child of node.children) {
        if (child.type === 'text') {
          child.value = fixDecimalCommas(child.value);
        }
      }
    });
  };
}
