import Head from '@docusaurus/Head';
import Heading from '@theme/Heading';
import LayoutProvider from '@theme/Layout/Provider';
import {useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';

import type {EditorMessage, PreviewMessage} from '../preview/messages';
import PartTools, {getParts} from '../preview/PartTools';
import styles from '../preview/PartTools.module.css';
import type {RenderedLesson} from '../preview/renderLesson';

function sendToEditor(message: PreviewMessage) {
  window.top?.postMessage(message, location.origin);
}

type ShownLesson = RenderedLesson & {title: string; editable: boolean; canUndo: boolean};

/** Shows the lesson being edited exactly as it will be published. Loaded by the editor (admin/). */
export default function Preview() {
  const [lesson, setLesson] = useState<ShownLesson>();
  const lessonElement = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const receive = async ({origin, data}: MessageEvent<EditorMessage>) => {
      if (origin !== location.origin) {
        return;
      }
      if (data.type === 'lesson') {
        const {renderLesson} = await import('../preview/renderLesson');
        const {title, body, images, editable, canUndo, part} = data;
        flushSync(() => setLesson({title, editable, canUndo, ...renderLesson(body, images)}));
        if (part !== undefined) {
          getParts(lessonElement.current)[part]?.scrollIntoView({block: 'center'});
        }
      } else if (data.type === 'reveal') {
        getParts(lessonElement.current)[data.part]?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }
    };
    window.addEventListener('message', receive);
    sendToEditor({type: 'ready'});
    return () => window.removeEventListener('message', receive);
  }, []);

  return (
    <LayoutProvider>
      <Head>
        <title>Előnézet</title>
        <meta name="robots" content="noindex" />
      </Head>
      {lesson && (
        <main className="container padding-top--md padding-bottom--xl">
          <div className={lesson.editable ? styles.editable : ''} style={{position: 'relative'}}>
            <div className="theme-doc-markdown markdown" ref={lessonElement}>
              <header>{lesson.title && <Heading as="h1">{lesson.title}</Heading>}</header>
              {lesson.content}
            </div>
            {lesson.editable && (
              <PartTools lesson={lessonElement} parts={lesson.parts} onAction={sendToEditor} />
            )}
          </div>
          {lesson.canUndo && (
            <button
              type="button"
              className="button button--primary"
              style={{position: 'fixed', right: '1rem', bottom: '1rem'}}
              onClick={() => sendToEditor({type: 'undo'})}>
              ↶ Visszavonás
            </button>
          )}
        </main>
      )}
    </LayoutProvider>
  );
}
