import CMS from '@sveltia/cms';
import type {Field} from '@sveltia/cms';
import katex from 'katex';
import katexCss from 'katex/dist/katex.min.css?inline';

import {unescapeTitle} from '../src/markdown/remarkLessonBlocks';
import {fixDecimalCommas} from '../src/markdown/rehypeDecimalComma';
import {openFormulaDialog, type Formula} from './FormulaDialog';

/** Teaches the editor the blocks described in markup.md, so that they can be edited as forms. */
export function registerComponents() {
  registerFormula();
  registerBox('theorem', 'Tétel', 'star');
  registerBox('example', 'Szemléletes példa', 'lightbulb');
  registerBox('experiment', 'Kísérlet', 'science');
  registerBox('exercise', 'Feladat', 'edit_note');
  registerBox('solution', 'Megoldás', 'checklist');
  registerBox('extra', 'Kiegészítés', 'add_notes');
  registerNote();
  registerQuestion();
  registerChart();
  registerSimulation();
  registerPicture();
  registerVideo();
  registerLessonList();
}

function registerFormula() {
  CMS.registerEditorComponent({
    id: 'formula',
    type: 'inline',
    label: 'Képlet',
    icon: 'function',
    trigger: '$',
    pattern: /(\$\$?)([^$\n]+?)\1/,
    fromInline: ([, dollars, tex]) => ({tex, display: dollars === '$$'}),
    toInline: ({tex, display}) => {
      // The dialog is still open
      if (!tex) {
        return '';
      }
      return display ? `$$${tex}$$` : `$${tex}$`;
    },
    toPreview: ({tex = '', display}) => typesetFormula({tex, display}),
    onInsert: ({selectedText}) => openFormulaDialog({tex: selectedText, display: false}),
    onEdit: ({data}) => openFormulaDialog(data as Formula),
  });
}

const formulaStyles = new CSSStyleSheet();
formulaStyles.replaceSync(`${katexCss} :host { white-space: normal; } .katex-display { margin: 0; }`);

/** The shadow root keeps the styles of the CMS away, which would distort the formula. */
function typesetFormula({tex, display}: Formula): HTMLElement {
  const element = document.createElement('span');
  const root = element.attachShadow({mode: 'open'});
  root.adoptedStyleSheets = [formulaStyles];
  const formula = document.createElement('span');
  katex.render(fixDecimalCommas(tex), formula, {displayMode: display, throwOnError: false});
  root.append(formula);
  return element;
}

/** The content of a block, which ends at the first line that starts with `:::` */
const untilEnd = String.raw`(?:(?!^:::)[\s\S])*?`;

/** Text within a block: no headings or other blocks */
const blockText = {
  widget: 'richtext',
  buttons: ['bold', 'italic', 'link', 'bulleted-list', 'numbered-list'],
  editor_components: ['formula', 'table', 'picture'],
} satisfies Partial<Field>;

const singleLine = {
  widget: 'richtext',
  multiline: false,
  buttons: ['bold', 'italic', 'link'],
  editor_components: ['formula'],
} satisfies Partial<Field>;

/** The editor would take the text between two asterisks for italics, even if one is in the title. */
function escapeTitle(title: string): string {
  return title.replaceAll('*', '\\*');
}

function registerBox(id: string, label: string, icon: string) {
  CMS.registerEditorComponent({
    id,
    label,
    icon,
    summary: '{{title}}',
    fields: [
      {name: 'title', label: 'Cím', required: false},
      {name: 'content', label: 'Szöveg', ...blockText},
    ],
    pattern: new RegExp(
      String.raw`^:::${id}(?:\[(?<title>.*?)\])?\n(?<content>${untilEnd})\n?:::$`,
      'm',
    ),
    fromBlock: ({groups: {title = '', content} = {}}) => ({title: unescapeTitle(title), content}),
    toBlock: ({title, content}) =>
      `:::${id}${title ? `[${escapeTitle(title)}]` : ''}\n${content ?? ''}\n:::`,
  });
}

/** A note of the authors to each other, which is not published */
function registerNote() {
  CMS.registerEditorComponent({
    id: 'note',
    label: 'Megjegyzés',
    icon: 'sticky_note_2',
    summary: '{{content}}',
    fields: [
      {
        name: 'content',
        label: 'Szöveg',
        hint: 'Csak itt látszik, az oldalon nem. Ha elintéztétek, töröld!',
        ...blockText,
      },
    ],
    pattern: new RegExp(String.raw`^:::note\n(?<content>${untilEnd})\n?:::$`, 'm'),
    toBlock: ({content}) => `:::note\n${content ?? ''}\n:::`,
  });
}

type QuestionValues = {
  question?: string;
  answers?: {text?: string; correct?: boolean}[];
  explanation?: string;
};

function registerQuestion() {
  CMS.registerEditorComponent({
    id: 'question',
    label: 'Kérdés',
    icon: 'quiz',
    summary: '{{question}}',
    fields: [
      {name: 'question', label: 'A kérdés', ...blockText},
      {
        name: 'answers',
        label: 'Válasz',
        widget: 'list',
        min: 2,
        default: [{text: 'helyes válasz', correct: true}, {text: 'rossz válasz'}, {text: 'rossz válasz'}],
        summary: '{{text}}',
        fields: [
          {name: 'text', label: 'Válasz', ...singleLine},
          {name: 'correct', label: 'Ez a helyes válasz', widget: 'boolean', required: false},
        ],
      },
      {
        name: 'explanation',
        label: 'Magyarázat a helyes válasz után',
        required: false,
        ...blockText,
      },
    ],
    pattern: new RegExp(
      String.raw`^:::question\n(?<question>${untilEnd})\n+(?<answers>(?:- \[[ xX]\] .*\n+)+)(?<explanation>${untilEnd})\n?:::$`,
      'm',
    ),
    fromBlock: ({groups = {}}) => ({
      question: groups.question,
      answers: groups.answers
        .trim()
        .split(/\n+/)
        .map((line) => ({text: line.slice(6).trim(), correct: line[3] !== ' '})),
      explanation: groups.explanation.trim(),
    }),
    toBlock: ({question = '', answers = [], explanation}: QuestionValues) =>
      [
        `:::question\n${question}`,
        answers.map(({text = '', correct}) => `- [${correct ? 'x' : ' '}] ${text || '\u00a0'}`).join('\n'),
        ...(explanation ? [explanation] : []),
      ].join('\n\n') + '\n:::',
  });
}

function registerChart() {
  CMS.registerEditorComponent({
    id: 'chart',
    label: 'Grafikon',
    icon: 'show_chart',
    summary: '{{title}}',
    fields: [
      {name: 'title', label: 'Cím', required: false},
      {
        name: 'table',
        label: 'Adatok',
        widget: 'chart-table',
        default: '| t (s) | s (m) |\n| --- | --- |\n| 0 | 0 |\n| 1 | 2 |',
      },
      {
        name: 'style',
        label: 'Vonal',
        widget: 'select',
        default: 'straight',
        options: [
          {value: 'straight', label: 'Egyenes szakaszok'},
          {value: 'smooth', label: 'Íves vonal'},
          {value: 'area', label: 'Színezett terület a vonal alatt'},
          {value: 'smooth area', label: 'Íves vonal, színezett terület'},
        ],
      },
    ],
    pattern: /^:::chart(?:\[(?<title>.*?)\])?(?:\{(?<style>.*?)\})?\n(?<table>[\s\S]*?)\n:::$/m,
    fromBlock: ({groups: {title = '', style = 'straight', table} = {}}) => ({
      title: unescapeTitle(title),
      style,
      table,
    }),
    toBlock: ({title, style, table}) => {
      const options = style && style !== 'straight' ? `{${style}}` : '';
      return `:::chart${title ? `[${escapeTitle(title)}]` : ''}${options}\n${table ?? ''}\n:::`;
    },
  });
}

function registerSimulation() {
  CMS.registerEditorComponent({
    id: 'simulation',
    label: 'Szimuláció',
    icon: 'play_circle',
    fields: [
      {
        name: 'name',
        label: 'Szimuláció',
        widget: 'simulation',
        media_folder: '/static/simulations',
        public_folder: '/simulations',
      },
    ],
    pattern: /^::simulation\[(?<name>.*?)\]$/m,
    toBlock: ({name}) => `::simulation[${name ?? ''}]`,
  });
}

function registerPicture() {
  CMS.registerEditorComponent({
    id: 'picture',
    label: 'Kép',
    icon: 'image',
    summary: '{{alt}}',
    fields: [
      // Images of other websites are blocked, see docusaurus.config.ts
      {name: 'src', label: 'Kép', widget: 'image', choose_url: false},
      {name: 'alt', label: 'Mi látható a képen?', required: false},
      {name: 'caption', label: 'Képaláírás', required: false, ...singleLine},
    ],
    pattern: /^!\[(?<alt>.*?)\]\((?<src>\S*?)\)(?:\n\*(?<caption>.+)\*)?$/m,
    toBlock: ({src, alt, caption}) =>
      `![${alt ?? ''}](${src ?? ''})${caption?.trim() ? `\n*${caption.trim()}*` : ''}`,
  });
}

/** Only used on the home page */
function registerLessonList() {
  CMS.registerEditorComponent({
    id: 'lesson-list',
    label: 'Tételek listája',
    icon: 'list',
    mode: 'dialog',
    summary: 'Tételek listája',
    fields: [],
    pattern: /^::lesson-list$/m,
    toBlock: () => '::lesson-list',
  });
}

function registerVideo() {
  const url = String.raw`https:\/\/(?:[a-z]+\.)?(?:youtube\.com|youtu\.be|phet\.colorado\.edu)\/[^\s)>]+`;
  CMS.registerEditorComponent({
    id: 'video',
    label: 'YouTube vagy PhET',
    icon: 'smart_display',
    summary: '{{title}}',
    fields: [
      {
        name: 'url',
        label: 'Link',
        hint: 'Másold be a videó vagy a PhET-szimuláció címét!',
        pattern: [`^${url}$`, 'Ez nem YouTube- vagy PhET-link. A teljes címet másold be, https://-sel az elején!'],
      },
      {name: 'title', label: 'Cím', required: false},
    ],
    pattern: new RegExp(`^(?:\\[(?<title>[^\\]]+)\\]\\((?<url>${url})?\\)|<?(?<bareUrl>${url})>?)$`, 'm'),
    fromBlock: ({groups = {}}) => ({url: groups.url ?? groups.bareUrl ?? '', title: groups.title ?? ''}),
    toBlock: ({url = '', title}) => (title ? `[${title}](${url})` : url && `<${url}>`),
  });
}
