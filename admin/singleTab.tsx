import {openDialog} from './openDialog';

/**
 * Two tabs would overwrite the text of each other. Only the one opened last can be used, and the
 * others offer to continue there instead.
 */
export async function claimEditor() {
  try {
    // The lock is kept until the tab is closed or another one takes it
    await navigator.locks.request('lesson-editor', {steal: true}, () => new Promise(() => {}));
  } catch {
    await globalThis.backUpNow?.();
    await openDialog((close) => (
      <>
        <h2>Egy másik lapon folytatod</h2>
        <p>A szerkesztőt egy másik lapon is megnyitottad. Amit itt írtál, ott is megvan.</p>
        <footer className="buttons">
          <button type="button" className="button primary" onClick={() => close(null)}>
            Inkább itt folytatom
          </button>
        </footer>
      </>
    ));
    location.reload();
  }
}
