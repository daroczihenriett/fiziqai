import MDXComponents from '@theme/MDXComponents';
import {toJsxRuntime} from 'hast-util-to-jsx-runtime';
import type {Root} from 'mdast';
import {createElement, type ReactNode} from 'react';
import {Fragment, jsx, jsxs} from 'react/jsx-runtime';
import rehypeKatex from 'rehype-katex';
import remarkRehype from 'remark-rehype';
import {unified} from 'unified';
import {visit} from 'unist-util-visit';

import {parseLesson} from '../markdown/parseLesson';
import rehypeDecimalComma from '../markdown/rehypeDecimalComma';

const toHtmlTree = unified().use(remarkRehype).use(rehypeDecimalComma).use(rehypeKatex);

const components = {
  ...MDXComponents,
  // The real list needs the menu of the site
  'lesson-list': () => createElement('p', null, createElement('em', null, 'Itt lesz a tételek listája.')),
};

export type RenderedLesson = {
  content: ReactNode;
  /** Where the source of each top-level part of the page starts and ends */
  parts: {start: number; end: number}[];
};

/**
 * Renders a lesson with the plugins and components of the site.
 * `images` tells where to load the images and simulations from that are not published yet.
 */
export function renderLesson(body: string, images: Record<string, string>): RenderedLesson {
  const {tree} = parseLesson(body);
  replaceFiles(tree, images);
  return {
    content: toJsxRuntime(toHtmlTree.runSync(tree), {Fragment, jsx, jsxs, components}),
    parts: tree.children.map(({position}) => ({
      start: position?.start.offset ?? 0,
      end: position?.end.offset ?? 0,
    })),
  };
}

function replaceFiles(tree: Root, files: Record<string, string>) {
  visit(tree, (node) => {
    if (node.type === 'image') {
      node.url = files[node.url] ?? node.url;
    } else if (node.type === 'leafDirective' && node.data?.hName === 'simulation') {
      const name = String(node.data.hProperties?.name);
      node.data.hProperties = {name: files[name] ?? name};
    }
  });
}
