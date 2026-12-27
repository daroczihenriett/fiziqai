import type {CmsConfig, Field} from '@sveltia/cms';

import {basePath, repository, siteOrigin, workerUrl as loginUrl} from '../settings';
import {templates} from '../src/preview/templates';
import {statuses} from '../statuses';
import {topics} from '../topics';
import {aiModel, lessonInstructions} from './ai';
import {workerUrl} from './worker';

const newLesson = [
  'Egy-két mondat arról, miről szól a tétel, és miért érdekes. Ez jelenik meg a kezdőlapon is.',
  templates.example.markdown,
  '## A törvény',
  templates.theorem.markdown,
  '## Kidolgozott feladatok',
  templates.exercise.markdown,
  '## Ellenőrizd magad!',
  templates.question.markdown,
].join('\n\n');

const blocks = [
  'theorem',
  'example',
  'experiment',
  'exercise',
  'solution',
  'question',
  'chart',
  'simulation',
  'extra',
  'picture',
  'video',
  'note',
];

const lessonBody: Field = {
  name: 'body',
  label: 'Tartalom',
  widget: 'richtext',
  // A blank lesson can be saved with another status, but not published, see start.ts
  required: false,
  buttons: ['bold', 'italic', 'link', 'heading-two', 'heading-three', 'bulleted-list', 'numbered-list'],
  editor_components: ['formula', 'table', ...blocks],
};

/** For the authors: it is not in the menu of the site, only in that of the editor */
export const guidePath = `${basePath}utmutato`;

export const config: CmsConfig = {
  load_config_file: false,
  backend: {
    name: 'github',
    repo: repository,
    branch: 'main',
    base_url: loginUrl,
    auth_methods: ['oauth'],
    // Saving a lesson has a better one, see commitMessage.ts
    commit_messages: {
      create: '{{fields.title}}: új tétel',
      update: '{{fields.title}}: módosítás',
      delete: '{{fields.title}}: törölve',
      uploadMedia: 'Feltöltve: {{path}}',
      updateMedia: 'Módosítva: {{path}}',
      deleteMedia: 'Törölve: {{path}}',
    },
  },
  site_url: siteOrigin + basePath,
  app_title: 'Fizikatételek',
  logo: {src: `${basePath}img/logo.svg`},
  theme: {
    colors: {accent: {light: '#17607a', dark: '#6cb9d2'}},
    border_radius: 8,
  },
  media_folder: 'static/images',
  public_folder: '/images',
  slug: {encoding: 'ascii', clean_accents: true, transliterate_locale: 'hu'},
  media_libraries: {
    default: {
      config: {
        // Phone photos are huge, and they also tell where they were taken
        transformations: {raster_image: {width: 1600, height: 1600}},
        // The Worker cannot store a larger one with the draft, see worker/README.md
        max_file_size: 7_500_000,
      },
    },
    // Only the image sources that work without an API key
    stock_assets: {providers: ['wikimedia_commons']},
    image_creation: {methods: ['camera', 'screenshot']},
  },
  // Docusaurus does not accept empty values in the front matter
  output: {omit_empty_optional_fields: true},
  field_defaults: {
    richtext: {
      modes: ['rich_text'],
      toolbar_menus: [{label: 'Képlet', icon: 'function', items: ['formula']}],
      linked_images: false,
      captioned_images: false,
      use_emoji_autocomplete: false,
    },
  },
  ai_providers: [
    {
      vendor: 'customendpoint',
      name: 'Claude',
      url: `${workerUrl}/v1/messages`,
      apiType: 'messages',
      models: [
        {
          id: aiModel,
          name: 'Claude Opus',
          vision: true,
          thinking: true,
          maxOutputTokens: 16000,
          supportsReasoningEffort: ['low', 'medium', 'high'],
        },
      ],
    },
  ],
  editor: {
    assistant: {instructions: lessonInstructions},
  },
  collections: [
    {
      name: 'lessons',
      label: 'Tételek',
      label_singular: 'Tétel',
      icon: 'school',
      folder: 'lessons',
      filter: {field: 'topic', pattern: '.+'},
      create: true,
      slug: '{{title}}',
      table_columns: [
        '_summary',
        'topic',
        // The list can also be grouped by topic, and the CMS remembers that
        'status',
        // What these show comes from fixList() in editorFixes.ts
        {field: '{{body | words}}', label: '📏'},
        {field: '{{body | notes}}', label: '📝'},
        {field: 'commit_author', label: 'Utoljára módosította'},
        {field: 'commit_date', label: 'Utoljára módosítva'},
      ],
      preview_path: `${basePath.slice(1)}{{slug}}`,
      reorder: {key: 'sidebar_position', group: 'topic'},
      view_groups: {
        groups: [
          {name: 'status', label: 'Állapot', field: 'status'},
          {name: 'topic', label: 'Témakör', field: 'topic'},
        ],
        default: 'status',
      },
      fields: [
        {name: 'title', label: 'Cím'},
        {name: 'topic', label: 'Témakör', widget: 'select', options: topics},
        {
          name: 'status',
          label: 'Állapot',
          widget: 'select',
          options: statuses,
          // Otherwise it would be a list of radio buttons
          dropdown_threshold: 0,
          default: 'in-progress',
          hint: 'Az oldalon csak a közzétett tételek látszanak.',
        },
        {...lessonBody, default: newLesson},
      ],
    },
  ],
  singletons: [
    {
      name: 'home',
      label: 'Kezdőlap',
      icon: 'home',
      file: 'lessons/index.md',
      preview_path: basePath,
      fields: [
        {name: 'title', label: 'Cím'},
        {...lessonBody, editor_components: ['formula', 'table', 'lesson-list', ...blocks]},
      ],
    },
    {
      // Not in the menu, see editor.css: that opens the finished guide, which has a link to edit it
      name: 'guide',
      label: 'Útmutató',
      icon: 'help',
      file: 'lessons/utmutato.md',
      preview_path: guidePath,
      fields: [{name: 'title', label: 'Cím'}, lessonBody],
    },
  ],
};
