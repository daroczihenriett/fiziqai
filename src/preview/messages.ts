import type {TemplateName} from './templates';

/** Messages from the editor (admin/) to the preview page */
export type EditorMessage =
  | {
      type: 'lesson';
      title: string;
      body: string;
      images: Record<string, string>;
      /** Whether to offer the editing tools on the parts of the lesson */
      editable: boolean;
      /** Whether the last change was made from the preview */
      canUndo: boolean;
      /** The part to show first */
      part?: number;
    }
  | {type: 'reveal'; part: number};

/** Messages from the preview page to the editor. `start` and `end` are positions in the body. */
export type PreviewMessage =
  | {type: 'ready'}
  | {type: 'undo'}
  | {type: 'edit'; part: number}
  | {type: 'rewrite'; part: number; start: number; end: number}
  | {type: 'insert'; part: number; position: number; template: TemplateName | 'ai'}
  | {type: 'simulation-error'; error: string};
