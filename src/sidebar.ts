import type {PluginOptions} from '@docusaurus/plugin-content-docs';

import {topics} from '../topics';

/** Groups the lessons by the `topic` of their front matter. */
export const generateSidebar: PluginOptions['sidebarItemsGenerator'] = ({docs}) => {
  const categories = topics.map((topic) => ({
    type: 'category' as const,
    label: topic,
    collapsed: false,
    items: docs
      .filter(({frontMatter}) => frontMatter.topic === topic)
      .sort((a, b) => (a.sidebarPosition ?? Infinity) - (b.sidebarPosition ?? Infinity))
      .map((lesson) => ({type: 'doc' as const, id: lesson.id})),
  }));
  return [{type: 'doc', id: 'index'}, ...categories.filter(({items}) => items.length > 0)];
};
