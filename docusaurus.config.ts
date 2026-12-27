import type * as Preset from '@docusaurus/preset-classic';
import type {Config} from '@docusaurus/types';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

import {basePath, siteOrigin} from './settings';
import {listSimulations} from './src/listSimulations';
import {removeNotes} from './src/markdown/notes';
import rehypeDecimalComma from './src/markdown/rehypeDecimalComma';
import remarkLessonBlocks from './src/markdown/remarkLessonBlocks';
import {generateSidebar} from './src/sidebar';

/** Where the pages that are not lessons are in the editor, see admin/config.ts */
const pages: Record<string, string> = {
  'index.md': '_singletons/entries/home',
  'utmutato.md': '_singletons/entries/guide',
};

/** Opens the lesson in the editor. `pathname://` makes it an ordinary link, outside of Docusaurus. */
function getEditUrl(docPath: string) {
  const entry = pages[docPath] ?? `lessons/entries/${docPath.replace('.md', '')}`;
  return `pathname://${basePath}admin/index.html#/collections/${entry}`;
}

const config: Config = {
  title: 'Fizikatételek',
  tagline: 'Fizika érthetően, kipróbálható kísérletekkel',
  favicon: 'img/logo.svg',
  url: siteOrigin,
  baseUrl: basePath,

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        // The players of src/markdown/embeds.ts. Simulations cannot open any page in their frame.
        // Images of other websites would tell them who reads the lesson, or what the AI has read.
        'http-equiv': 'Content-Security-Policy',
        content:
          "frame-src https://www.youtube-nocookie.com https://phet.colorado.edu; img-src 'self' data: blob:",
      },
    },
  ],

  future: {v4: true},
  i18n: {defaultLocale: 'hu', locales: ['hu']},

  // Lessons are saved from the editor, where nobody sees the build log: a mistake in one lesson
  // must not stop the others from being published.
  onBrokenLinks: 'warn',
  markdown: {
    // .md files are plain Markdown: `v < 5` or `{` cannot break the page
    format: 'detect',
    emoji: false,
    parseFrontMatter: async (file) => {
      const {frontMatter, content} = await file.defaultParseFrontMatter(file);
      // Every lesson has a topic, the home page and the guide do not
      const isHidden = 'topic' in frontMatter && frontMatter.status !== 'published';
      return {frontMatter: {...frontMatter, draft: isHidden}, content: removeNotes(content)};
    },
    // Visitors must not see the notes of the authors: the function above only removes them from the
    // description of the page, and this from its text
    preprocessor: ({fileContent}) => removeNotes(fileContent),
    hooks: {onBrokenMarkdownLinks: 'warn', onBrokenMarkdownImages: 'warn'},
  },

  plugins: [listSimulations],

  presets: [
    [
      'classic',
      {
        docs: {
          path: 'lessons',
          routeBasePath: '/',
          sidebarItemsGenerator: generateSidebar,
          // `1. tétel` and `2. tétel` must not get the same address
          numberPrefixParser: false,
          editUrl: ({docPath}) => getEditUrl(docPath),
          // The same Markdown pipeline runs in the editor, see src/preview/renderLesson.ts
          admonitions: false,
          beforeDefaultRemarkPlugins: [remarkLessonBlocks],
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeDecimalComma, rehypeKatex],
        },
        blog: false,
        theme: {
          customCss: [
            require.resolve('@fontsource-variable/source-sans-3/index.css'),
            require.resolve('katex/dist/katex.min.css'),
            './src/css/custom.css',
          ],
        },
        sitemap: {ignorePatterns: [`${basePath}preview`]},
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'Fizikatételek',
      logo: {alt: '', src: 'img/logo.svg'},
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
