import CMS from '@sveltia/cms';
import type {CustomPreviewTemplateProps} from '@sveltia/cms';

import {basePath} from '../settings';
import type {EditorMessage, PreviewMessage} from '../src/preview/messages';
import {templates} from '../src/preview/templates';
import {openAiDialog} from './AiDialog';
import {currentPart, revealInEditor, watchEditor} from './editorPane';

export const previewUrl = `${basePath}preview`;

type LessonMessage = Extract<EditorMessage, {type: 'lesson'}>;

/** The lesson shown in each preview frame, which asks for it again when it has loaded. */
const lessons = new WeakMap<MessageEventSource, LessonMessage>();

export function showLesson(frame: HTMLIFrameElement | null, lesson: Omit<LessonMessage, 'type'>) {
  if (frame?.contentWindow) {
    const message: LessonMessage = {type: 'lesson', ...lesson};
    lessons.set(frame.contentWindow, message);
    frame.contentWindow.postMessage(message, location.origin);
  }
}

type Draft = {
  title: string;
  body: string;
  images: Record<string, string>;
  setBody: (body: string) => void;
};

/** The entry that is open in the editor */
let draft: Draft | undefined;
let mainFrame: HTMLIFrameElement | null = null;

/** The last change made from the preview, which the CMS cannot undo */
let lastChange: {before: string; after: string} | undefined;

function changeBody(after: string) {
  if (draft) {
    lastChange = {before: draft.body, after};
    // The CMS only backs up the text after a click or a key in its own page
    document
      .querySelector('.content-editor .body')
      ?.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}));
    draft.setBody(after);
  }
}

/** The preview pane of the CMS shows a page of the real site, see src/pages/preview.tsx. */
export function LessonPreview({data, getAsset, setValue}: CustomPreviewTemplateProps) {
  const {title = '', body = ''} = data as {title?: string; body?: string};
  const images: Record<string, string> = {};
  for (const [, path] of body.matchAll(/(?:!\[.*?\]\(|^::simulation\[)(\S+?)[)\]]/gm)) {
    const url = getAsset(path)?.url;
    if (url) {
      images[path] = url;
    }
  }
  draft = {title, body, images, setBody: (value) => setValue('body', value)};

  return CMS.React.createElement('iframe', {
    src: previewUrl,
    title: 'Előnézet',
    style: {position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0},
    ref: (frame: HTMLIFrameElement | null) => {
      mainFrame = frame;
      showLesson(frame, {title, body, images, editable: true, canUndo: body === lastChange?.after});
    },
  });
}

export function connectPreview() {
  window.addEventListener('message', ({origin, data, source}: MessageEvent<PreviewMessage>) => {
    if (origin !== location.origin || !source) {
      return;
    }
    if (data.type === 'ready') {
      const lesson = lessons.get(source);
      if (lesson) {
        const part = source === mainFrame?.contentWindow ? currentPart : undefined;
        source.postMessage({...lesson, part}, {targetOrigin: origin});
      }
    } else if (data.type === 'edit') {
      void revealInEditor(data.part);
    } else if (data.type === 'rewrite') {
      void rewritePart(data);
    } else if (data.type === 'insert') {
      void insertPart(data);
    } else if (data.type === 'undo' && lastChange) {
      draft?.setBody(lastChange.before);
    }
  });

  watchEditor((part) => {
    const message: EditorMessage = {type: 'reveal', part};
    mainFrame?.contentWindow?.postMessage(message, location.origin);
  });
}

async function rewritePart({
  part,
  start,
  end,
}: Extract<PreviewMessage, {type: 'rewrite'}>) {
  if (!draft) {
    return;
  }
  const {body} = draft;
  if (body.startsWith('::simulation', start)) {
    // Its form has a button of its own for this
    void revealInEditor(part);
    return;
  }
  const markdown = await openAiDialog(draft, body.slice(start, end));
  if (markdown) {
    changeBody(body.slice(0, start) + markdown + body.slice(end));
  }
}

async function insertPart({
  part,
  position,
  template,
}: Extract<PreviewMessage, {type: 'insert'}>) {
  if (!draft) {
    return;
  }
  const {body} = draft;
  const markdown =
    template === 'ai' ? await openAiDialog(draft, '') : templates[template].markdown;
  if (markdown) {
    const parts = [body.slice(0, position).trimEnd(), markdown, body.slice(position).trimStart()];
    changeBody(parts.filter(Boolean).join('\n\n'));
    void revealInEditor(part);
  }
}
