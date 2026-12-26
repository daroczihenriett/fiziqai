import type {ReactNode} from 'react';

import styles from './Box.module.css';

/** Shown in place of a block that could not be understood. */
export default function Problem({text, children}: {text: string; children?: ReactNode}) {
  return (
    <section className={`${styles.box} ${styles.problem}`}>
      <p className={styles.label}>{text}</p>
      {children}
    </section>
  );
}
