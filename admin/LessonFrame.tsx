import {useEffect, useRef} from 'react';

import type {PreviewMessage} from '../src/preview/messages';
import {previewUrl, showLesson} from './preview';

type LessonFrameProps = {
  title: string;
  body: string;
  images?: Record<string, string>;
  /** Called if a simulation in the lesson stops with an error */
  onSimulationError?: (error: string) => void;
};

const noImages = {};

/** Shows a part of a lesson as it will be published. */
export default function LessonFrame({
  title,
  body,
  images = noImages,
  onSimulationError,
}: LessonFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    showLesson(frame.current, {title: '', body, images, editable: false, canUndo: false});
  }, [body, images]);
  useEffect(() => {
    const receive = ({source, data}: MessageEvent<PreviewMessage>) => {
      if (source === frame.current?.contentWindow && data.type === 'simulation-error') {
        onSimulationError?.(data.error);
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onSimulationError]);
  return <iframe ref={frame} src={previewUrl} title={title} />;
}
