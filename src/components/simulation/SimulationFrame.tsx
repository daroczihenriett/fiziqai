import type {ReactNode} from 'react';

import styles from './SimulationFrame.module.css';

type SimulationFrameProps = {
  title: string;
  /** The drawing, usually an <svg> */
  children: ReactNode;
  /** Calculated quantities shown below the drawing */
  readouts: {label: string; value: string}[];
  /** Sliders, switches, etc. */
  controls: ReactNode;
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
};

/** Common look of every simulation: drawing, readouts, controls, start and restart buttons. */
export function SimulationFrame({
  title,
  children,
  readouts,
  controls,
  running,
  onToggle,
  onReset,
}: SimulationFrameProps) {
  return (
    <section className={styles.frame} aria-label={`Szimuláció: ${title}`}>
      <header className={styles.header}>
        <strong>{title}</strong>
        <div className={styles.buttons}>
          <button type="button" className="button button--primary" onClick={onToggle}>
            {running ? 'Szünet' : 'Indítás'}
          </button>
          <button type="button" className="button button--outline button--primary" onClick={onReset}>
            Vissza az elejére
          </button>
        </div>
      </header>
      <div className={styles.drawing}>{children}</div>
      <dl className={styles.readouts}>
        {readouts.map(({label, value}) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.controls}>{controls}</div>
    </section>
  );
}
