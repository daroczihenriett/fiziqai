// Small corrections to how the CMS behaves. They depend on its inner structure, so check them after
// an update of @sveltia/cms.

import {countNotes} from '../src/markdown/notes';
import {countWords} from '../src/markdown/parseLesson';
import {statuses} from '../statuses';
import {topics} from '../topics';
import type {Entry} from './draftSync';
import {closePreviewButton, currentPart, getEditor, revealInEditor} from './editorPane';

type Group = {name: string; entries: Entry[]};
type ListedEntry = Entry & {commitAuthor?: {name: string; login?: string}};

declare global {
  /** The CMS would sort the groups of lessons alphabetically, and show the values of the statuses */
  var arrangeGroups: (groups: Group[]) => Group[];
  /** What to show in some columns of the list, by their name in config.ts */
  var customColumns: Record<string, (entry: ListedEntry) => string>;
}

export function fixEditor() {
  fixList();
  openFormulaWithOneClick();
  confirmRemoval();
  returnToCurrentPart();
  reactivateToolbars();
  fixHistory();
}

function fixList() {
  const [todo, inProgress, review, published] = statuses;
  // What waits for somebody comes first
  const names = [
    ...topics.map((topic) => ({value: topic, label: topic})),
    ...[review, inProgress, todo, published],
  ];
  globalThis.arrangeGroups = (groups) => {
    const known = names.flatMap(({value, label}) =>
      groups.filter(({name}) => name === value).map((group) => ({...group, name: label})),
    );
    // Lessons with a missing or mistyped value must not disappear from the list
    const unknown = groups.filter(({name}) => !names.some(({value}) => value === name));
    return [...unknown, ...known];
  };
  const getBody = ({locales}: Entry): string => locales._default.content.body ?? '';
  // Zero is not shown
  globalThis.customColumns = {
    // Rounded up to tens, because it only tells how far the lesson is
    '{{body | words}}': (entry) => String(Math.ceil(countWords(getBody(entry)) / 10) * 10 || ''),
    '{{body | notes}}': (entry) => String(countNotes(getBody(entry)) || ''),
    // The name in a commit made outside of the editor can be anything
    commit_author: ({commitAuthor}) => commitAuthor?.login ?? commitAuthor?.name ?? '',
  };
}

/** The formula button of the toolbar is a menu with a single item: open that at once. */
function openFormulaWithOneClick() {
  document.addEventListener('click', ({target}) => {
    const button = (target as Element).closest('button[aria-haspopup="menu"][aria-label="Képlet"]');
    if (button) {
      setTimeout(() => {
        const menu = document.getElementById(button.getAttribute('aria-controls') ?? '');
        menu?.querySelector<HTMLElement>('[role="menuitem"]')?.click();
      }, 50);
    }
  });
}

/** A phone has no undo, so ask before a block is removed. */
function confirmRemoval() {
  document.addEventListener(
    'click',
    (event) => {
      const button = (event.target as Element).closest(
        '.component.block > .header button[aria-label="Eltávolítás"]',
      );
      if (button && !confirm('Törlöd ezt a részt?')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    {capture: true},
  );
}

/** Closing the preview on a phone shows the top of the lesson, so return to the part being edited. */
function returnToCurrentPart() {
  document.addEventListener(
    'click',
    ({target, isTrusted}) => {
      const closesPreview = (target as Element).closest(closePreviewButton);
      // Not when revealInEditor() presses the button
      if (closesPreview && isTrusted && currentPart !== undefined) {
        setTimeout(revealInEditor, 0, currentPart);
      }
    },
    {capture: true},
  );
}

/** After a formula of a block is opened, the CMS does not notice that the text got the focus back. */
function reactivateToolbars() {
  document.addEventListener('click', ({target}) => {
    const text = (target as Element).closest('.component.block [contenteditable="true"]');
    // Tapping the text only counts as leaving the formula after the CMS has handled the tap
    setTimeout(() => {
      if (text && text === document.activeElement) {
        text.dispatchEvent(new FocusEvent('focusin', {bubbles: true}));
      }
    });
  });
}

type UpdateOptions = {tag?: string | string[]};

/** The parts of the rich text editor (Lexical) that are used here */
type LexicalEditor = {
  update: (change: () => void, options?: UpdateOptions) => void;
  registerUpdateListener: (listener: (update: {tags: Set<string>}) => void) => void;
  isFixed?: boolean;
};

/** Makes undo safe: without this, it can empty blocks far away, and jump to the end of the lesson. */
function fixHistory() {
  // Every lesson has an editor of its own
  new MutationObserver(() => {
    const editor = (getEditor() as {__lexicalEditor?: LexicalEditor} | null)?.__lexicalEditor;
    if (editor && !editor.isFixed) {
      editor.isFixed = true;
      keepReportsOutOfHistory(editor);
      keepFocusAfterUndo(editor);
    }
  }).observe(document, {childList: true, subtree: true});
}

/**
 * Every block reports its values to the editor when it appears, at first without any content.
 * These reports must not become steps in the history, or undoing them would empty the block.
 */
function keepReportsOutOfHistory(editor: LexicalEditor) {
  const update = editor.update.bind(editor);
  editor.update = (change, options = {}) => {
    const tags = [options.tag ?? []].flat();
    const isReport = tags.includes('sveltia-cms-reported-values');
    // The values also change when somebody edits the block, with the focus on something in it.
    // A block that has just appeared, e.g. because of an undo, has the focus itself.
    const focused = document.activeElement;
    const isEdited =
      focused?.closest('[data-component-name]') && !focused.matches('.component.block');
    update(change, isReport && !isEdited ? {...options, tag: [...tags, 'history-merge']} : options);
  };
}

/**
 * The blocks that an undo brings back would take the focus, as if they were new, and the pane would
 * jump to the last one.
 */
function keepFocusAfterUndo(editor: LexicalEditor) {
  editor.registerUpdateListener(({tags}) => {
    if (tags.has('historic')) {
      for (const block of document.querySelectorAll<HTMLElement>('.component.block')) {
        block.focus = () => {};
      }
      setTimeout(() => getEditor()?.focus({preventScroll: true}), 100);
    }
  });
}
