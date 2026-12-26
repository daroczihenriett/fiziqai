import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';

/** Shows a modal dialog, and resolves to the value passed to `close`, or to null if it is cancelled. */
export function openDialog<Result>(
  render: (close: (result: Result | null) => void) => ReactNode,
): Promise<Result | null> {
  return new Promise((resolve) => {
    const element = document.createElement('dialog');
    element.className = 'lesson-dialog';
    document.body.append(element);
    const root = createRoot(element);
    const close = (result: Result | null) => {
      if (!element.isConnected) {
        return;
      }
      window.removeEventListener('hashchange', cancel);
      element.close();
      root.unmount();
      element.remove();
      resolve(result);
    };
    // The button may ask first
    const pressCancel = () => element.querySelector<HTMLElement>('footer .cancel')?.click();
    // The back button leaves the lesson that the dialog belongs to
    const cancel = () => close(null);
    window.addEventListener('hashchange', cancel);
    element.addEventListener('cancel', (event) => {
      // A file picker within the dialog sends the same event when it is closed without a file
      if (event.target === element) {
        event.preventDefault();
        pressCancel();
      }
    });
    element.addEventListener('close', () => {
      // The browser closes it at once if Escape is pressed again
      if (element.isConnected) {
        element.showModal();
        pressCancel();
      }
    });
    // The editor has keyboard shortcuts of its own
    element.addEventListener('keydown', (event) => event.stopPropagation());
    root.render(render(close));
    element.showModal();
  });
}
