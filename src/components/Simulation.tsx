import useBaseUrl from '@docusaurus/useBaseUrl';
import {useEffect, useMemo, useRef, useState} from 'react';

import type {PreviewMessage} from '../preview/messages';
import Problem from './Problem';
import styles from './Simulation.module.css';
import {createPage, getColors, getTitle, type PageMessage} from './simulationPage';

/** The largest height that a simulation can ask for */
const maxHeight = 1600;

type SimulationProps = {
  /** The file, e.g. `/simulations/galilei-lejto.html.txt` */
  name: string;
};

export default function Simulation({name}: SimulationProps) {
  // Another file is another simulation, which starts from its beginning
  return <SimulationFrame key={name} name={name} />;
}

/**
 * The code is usually written by AI, so it runs in a frame that cannot use the network and cannot
 * reach the rest of the site, e.g. the login of the author. The file is published as text, so it
 * cannot run outside of this frame either, see README.md.
 */
function SimulationFrame({name}: SimulationProps) {
  const url = useBaseUrl(name);
  const [code, setCode] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(400);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    fetch(url)
      .then((response) => (response.ok ? response.text() : Promise.reject(response.status)))
      .then(setCode)
      .catch(() => setFailed(true));
  }, [url]);

  useEffect(() => {
    const receive = ({source, data}: MessageEvent<PageMessage>) => {
      if (source !== frame.current?.contentWindow) {
        return;
      }
      if (data.type === 'height') {
        setHeight(Math.min(data.height, maxHeight));
      } else if (data.type === 'touch') {
        // Events do not leave the frame, but the preview shows its buttons on the touched part
        frame.current?.dispatchEvent(new MouseEvent('click', {bubbles: true}));
      } else if (window.top !== window) {
        // The editor shows this page in a frame, and can have the mistake corrected
        const message: PreviewMessage = {type: 'simulation-error', error: String(data.error)};
        window.top?.postMessage(message, location.origin);
      }
    };
    window.addEventListener('message', receive);
    const themeObserver = new MutationObserver(() =>
      frame.current?.contentWindow?.postMessage(getColors(), '*'),
    );
    themeObserver.observe(document.documentElement, {attributeFilter: ['data-theme']});
    return () => {
      window.removeEventListener('message', receive);
      themeObserver.disconnect();
    };
  }, []);

  const page = useMemo(() => (code === undefined ? undefined : createPage(code)), [code]);
  if (failed) {
    return <Problem text="Ezt a szimulációt most nem sikerült betölteni." />;
  }
  const title = getTitle(code ?? '') || 'Szimuláció';
  return (
    <section className={styles.frame}>
      <header className={styles.header}>
        <strong>{title}</strong>
      </header>
      <iframe
        ref={frame}
        title={`Szimuláció: ${title}`}
        sandbox="allow-scripts"
        srcDoc={page}
        style={{height}}
      />
    </section>
  );
}
