// The CMS has no API for its editing pane, so this looks for the elements it needs.

/** The CMS may still have to open the pane or to show a part that has just been inserted. */
const maxWait = 3000;

/** The part being edited. A phone loads the preview again whenever it is opened, to show this. */
export let currentPart: number | undefined;
// Another lesson is opened
window.addEventListener('hashchange', () => (currentPart = undefined));

/** A phone shows either the preview or the editing pane. This button of the preview switches back. */
export const closePreviewButton =
  '[data-mode="preview"] button[aria-label="Előnézet"][aria-pressed="true"]';

export function getEditor() {
  return document.querySelector<HTMLElement>('[data-key-path="body"] [contenteditable="true"]');
}

/**
 * The rich text editor has one element for each top-level part of the text, in the same order as
 * the preview. Empty paragraphs are not saved, so the preview does not have them.
 */
function getPartElements(): HTMLElement[] {
  const parts = getEditor()?.querySelectorAll<HTMLElement>(':scope > :not(p:has(> br:only-child))');
  return [...(parts ?? [])];
}

/** Scrolls to a part and briefly highlights it. */
export async function revealInEditor(part: number) {
  currentPart = part;
  document.querySelector<HTMLElement>(closePreviewButton)?.click();

  const start = performance.now();
  await sleep(200);
  while (!getPartElements()[part] && performance.now() - start < maxWait) {
    await sleep(100);
  }
  const element = getPartElements()[part];
  if (!element) {
    return;
  }
  element.style.scrollMarginTop = '100px';
  element.animate([{outline: '3px solid #d19a3a'}, {outline: '3px solid transparent'}], 2500);
  // Blocks above only get their full height when they come into view, which moves this one
  for (let attempt = 0; attempt < 10; attempt++) {
    element.scrollIntoView({block: 'start'});
    await sleep(100);
  }
}

function sleep(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** Tells which part is being edited, whenever another one gets the focus. */
export function watchEditor(onChange: (part: number) => void) {
  // Not on `selectionchange`: the cursor also moves when the preview replaces the text
  const report = ({target}: Event) => {
    if (!(target as Element).closest('[data-key-path="body"]')) {
      return;
    }
    const node = document.getSelection()?.anchorNode;
    const part = node ? getPartElements().findIndex((element) => element.contains(node)) : -1;
    if (part >= 0 && part !== currentPart) {
      currentPart = part;
      onChange(part);
    }
  };
  document.addEventListener('click', report);
  document.addEventListener('keyup', report);
}
