import type {
  Definition,
  Html,
  Image,
  Link,
  List,
  ListItem,
  Paragraph,
  Parent,
  PhrasingContent,
  Root,
  RootContent,
  Table,
} from 'mdast';
import type {ContainerDirective, LeafDirective} from 'mdast-util-directive';
import type {InlineMath, Math} from 'mdast-util-math';
import {toString} from 'mdast-util-to-string';
import {visit} from 'unist-util-visit';
import type {VFile} from 'vfile';

import type {ChartData} from '../components/Chart';
import {canTypeset} from './canTypeset';
import {getEmbed} from './embeds';

export const boxTypes = ['theorem', 'example', 'experiment', 'extra', 'exercise', 'solution', 'note'];
const leafTypes = ['simulation', 'lesson-list'];
const maxChartLines = 3;
/** Until the lesson is saved, a new simulation has a temporary address */
const simulationFile = /^(\/simulations\/\S+\.txt|blob:\S+)$/;
const imageFile = /^(\/images\/\S+\.\w+|blob:\S+)$/;

/**
 * Turns the lesson-specific blocks (see admin/markup.md) into components, which are registered in
 * src/theme/MDXComponents.tsx. A mistake does not stop the build: it is reported with
 * `file.message()`, so the editor can refuse to save it, and it is shown in place of the block.
 */
export default function remarkLessonBlocks() {
  return (tree: Root, file: VFile) => {
    // `a:b` is ordinary text, also in the titles and tables that are read below
    visit(tree, 'textDirective', (node, index, parent) => {
      parent!.children[index!] = {type: 'text', value: getSource(node, file)};
    });
    visit(tree, (node, index, parent) => {
      switch (node.type) {
        case 'containerDirective':
          transformBlock(node, file);
          break;
        case 'leafDirective':
          transformLeaf(node, file);
          break;
        case 'html':
          transformHtml(node, index!, parent!, file);
          break;
        case 'link':
        case 'definition':
        case 'image':
          checkAddress(node, file);
          break;
        case 'heading':
          // Pasted text may have a first-level heading, but that is the title of the lesson
          node.depth = node.depth === 1 ? 2 : node.depth;
          break;
        case 'math':
          checkFormula(node, file);
          break;
        case 'inlineMath':
          checkFormula(node, file);
          transformDisplayMath(node, file);
          break;
        case 'paragraph':
          if (getSource(node, file).startsWith(':::')) {
            file.message('Az egyik rész címében párosítatlan szögletes zárójel van.', node.position);
          }
          transformStandaloneLink(node);
          break;
      }
    });
  };
}

/** The editor writes line breaks in tables as `<br>`. Other HTML is shown as text. */
function transformHtml(node: Html, index: number, parent: Parent, file: VFile) {
  if (/^<br *\/?>$/i.test(node.value)) {
    parent.children[index] = {type: 'break'};
    return;
  }
  file.message(`HTML-kód nem lehet a szövegben: ${node.value}`, node.position);
  const text = {type: 'text' as const, value: node.value};
  const isBlock = ['root', 'containerDirective', 'blockquote', 'listItem'].includes(parent.type);
  parent.children[index] = isBlock
    ? {type: 'paragraph', position: node.position, children: [text]}
    : text;
}

/** Docusaurus would stop publishing the whole site because of one wrong address. */
function checkAddress(node: Link | Definition | Image, file: VFile) {
  const isRight = node.type !== 'image' || node.url === '' || imageFile.test(node.url);
  if (!isRight || !canParse(node.url)) {
    file.message(`Hibás ${node.type === 'image' ? 'kép' : 'link'}: ${node.url}`, node.position);
    node.url = '';
  }
}

function canParse(address: string): boolean {
  try {
    // Other websites can have their own rules for the percent signs
    if (!/^https?:/.test(address)) {
      decodeURI(address);
    }
    return URL.canParse(address, 'https://example.com');
  } catch {
    return false;
  }
}

function transformBlock(node: ContainerDirective, file: VFile) {
  const isClosed = getSource(node, file).trimEnd().endsWith('\n:::');
  if (!isClosed || node.children.some(({type}) => type === 'containerDirective')) {
    showProblem(node, 'Ennek a résznek hiányzik a vége.', file);
  } else if (boxTypes.includes(node.name)) {
    transformBox(node, file);
  } else if (node.name === 'question') {
    transformQuestion(node, file);
  } else if (node.name === 'chart') {
    transformChart(node, file);
  } else {
    showProblem(node, `Ismeretlen rész: „${node.name}”.`, file);
  }
}

function getSource(node: RootContent, file: VFile): string {
  return String(file).slice(node.position?.start.offset, node.position?.end.offset);
}

/** Shows the problem above the content of the block. */
function showProblem(node: ContainerDirective | LeafDirective, problem: string, file: VFile) {
  file.message(problem, node.position);
  node.data = {hName: 'problem', hProperties: {text: problem}};
}

/** Creates a node that is rendered with the component registered under `name`. */
function createComponent(
  name: string,
  properties: Record<string, string>,
  children: RootContent[] = [],
): RootContent {
  return {
    type: name,
    data: {hName: name, hProperties: properties},
    children,
  } as unknown as RootContent;
}

export function unescapeTitle(title: string): string {
  return title.replaceAll('\\*', '*');
}

/** Splits `:::name[Title]` into the title and the rest of the block. */
function splitTitle(node: ContainerDirective, file: VFile) {
  const [first, ...rest] = node.children;
  // The title is plain text: `F = m*a` must not lose its asterisk, which the editor writes as `\*`
  return first?.type === 'paragraph' && first.data?.directiveLabel
    ? {title: unescapeTitle(getSource(first, file).replace(/^\[|\]$/g, '')), children: rest}
    : {title: '', children: node.children};
}

function transformBox(node: ContainerDirective, file: VFile) {
  const {title, children} = splitTitle(node, file);
  if (children.length === 0) {
    showProblem(node, 'Az egyik rész üres.', file);
    return;
  }
  node.data = {hName: 'box', hProperties: {type: node.name, title}};
  node.children = children;
}

const isAnswer = ({checked}: ListItem) => typeof checked === 'boolean';

/** `- [x]` marks the correct answer, everything after the answers is the explanation. */
function transformQuestion(node: ContainerDirective, file: VFile) {
  const listIndex = node.children.findIndex(
    (child) => child.type === 'list' && child.children.some(isAnswer),
  );
  const list = node.children[listIndex] as List | undefined;
  const answers = list?.children.filter(isAnswer) ?? [];
  if (!list || answers.filter(({checked}) => checked).length !== 1) {
    showProblem(node, 'A kérdésnél pontosan egy helyes választ jelölj meg!', file);
    return;
  }

  // Markdown joins a list right before or after the answers with them
  const first = list.children.indexOf(answers[0]);
  const listOf = (children: ListItem[]) => (children.length > 0 ? [{...list, children}] : []);
  node.data = {hName: 'question'};
  node.children = [
    ...node.children.slice(0, listIndex),
    ...listOf(list.children.slice(0, first)),
    ...answers.map((answer, index) =>
      createComponent(
        'answer',
        {letter: String.fromCharCode(65 + index), correct: answer.checked ? 'yes' : 'no'},
        // Unwrap paragraphs, because answers are rendered as buttons
        answer.children.flatMap((child): RootContent[] =>
          child.type === 'paragraph' ? child.children : [child],
        ),
      ),
    ),
    createComponent('feedback', {}, [
      ...listOf(list.children.slice(first + answers.length)),
      ...node.children.slice(listIndex + 1),
    ]),
  ] as ContainerDirective['children'];
}

/** The first column of the table is the horizontal axis, every other column is a line. */
function transformChart(node: ContainerDirective, file: VFile) {
  const {title, children} = splitTitle(node, file);
  const table = children.find((child): child is Table => child.type === 'table');
  // A row that has just been added in the editor is still empty
  const tableRows =
    table?.children.filter((row, index) => index === 0 || toString(row).trim()) ?? [];
  const [header = [], ...rows] = tableRows.map((row) =>
    row.children.map((cell) => toString(cell).trim()),
  );
  if (!table || children.length > 1 || header.length < 2 || header.length > maxChartLines + 1) {
    showProblem(node, `A grafikonhoz egy 2–${maxChartLines + 1} oszlopos táblázat kell.`, file);
    return;
  }

  const points = rows.map((row) =>
    header.map((_, column) =>
      // Spreadsheets write a thousand as `1 000`
      Number(row[column]?.replace(/\s/g, '').replace(',', '.').replace('−', '-') || NaN),
    ),
  );
  if (points.length < 2 || points.flat().some(Number.isNaN)) {
    const name = title && ` („${title}”)`;
    showProblem(node, `A grafikon${name} minden cellájába szám kell, és legalább két sor.`, file);
    return;
  }

  const data: ChartData = {columns: header, points};
  const options = node.attributes ?? {};
  node.data = {
    hName: 'chart',
    hProperties: {
      title,
      data: JSON.stringify(data),
      ...('smooth' in options && {smooth: 'yes'}),
      ...('area' in options && {area: 'yes'}),
    },
  };
  node.children = [{...table, children: tableRows}];
}

function transformLeaf(node: LeafDirective, file: VFile) {
  // Not toString(): the name of a file can have `_`, which would be taken for italics
  const name = getSource(node, file).match(/\[(.*)\]/)?.[1] ?? '';
  if (!leafTypes.includes(node.name)) {
    showProblem(node, `Ismeretlen rész: „${node.name}”.`, file);
  } else if (node.name === 'simulation' && !name) {
    showProblem(node, 'Válassz egy szimulációt, vagy készíts újat!', file);
  } else if (node.name === 'simulation' && !simulationFile.test(name)) {
    showProblem(node, `Nincs ilyen szimuláció: „${name}”.`, file);
  } else {
    node.data = {hName: node.name, hProperties: {name}};
  }
  node.children = [];
}

function checkFormula(node: InlineMath | Math, file: VFile) {
  if (!canTypeset(node.value)) {
    file.message(`Hibás képlet: ${node.value}`, node.position);
  } else if (getSource(node, file).includes('\n')) {
    // The editor would take it for ordinary text, and change it when the lesson is saved
    file.message(`Ez a képlet több sorban van, írd egy sorba: ${node.value}`, node.position);
  }
}

/** `$$…$$` is a displayed formula even within a line, so that formulas have a single notation. */
function transformDisplayMath(node: InlineMath, file: VFile) {
  if (getSource(node, file).startsWith('$$')) {
    node.data = {
      ...node.data,
      hProperties: {className: ['language-math', 'math-display']},
    };
  }
}

/** A YouTube or PhET link alone in a paragraph becomes an embedded player. */
function transformStandaloneLink(node: Paragraph) {
  const [link, ...others] = node.children as PhrasingContent[];
  if (link?.type !== 'link' || others.length > 0) {
    return;
  }
  const embed = getEmbed(link.url);
  if (!embed) {
    return;
  }
  const text = toString(link);
  node.data = {
    hName: 'embed',
    hProperties: {...embed, title: text === link.url ? '' : text, link: link.url},
  };
  node.children = [];
}
