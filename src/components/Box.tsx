import clsx from 'clsx';
import type {ReactNode} from 'react';

import styles from './Box.module.css';

const boxes = {
  theorem: {label: 'Tétel', color: 'primary'},
  example: {label: 'Szemléletes példa', color: 'accent'},
  experiment: {label: 'Kísérletezz!', color: 'accent'},
  exercise: {label: 'Feladat', color: 'neutral'},
  // Only in the preview, see src/markdown/notes.ts
  note: {label: '📝 Megjegyzés', color: 'note'},
  // Closed until the reader opens them
  solution: {label: 'Megoldás', color: undefined},
  extra: {label: 'Kiegészítés', color: undefined},
};

type BoxProps = {
  type: keyof typeof boxes;
  title?: string;
  children: ReactNode;
};

export default function Box({type, title, children}: BoxProps) {
  const {label, color} = boxes[type];
  if (!color) {
    return (
      <details className={clsx(styles.collapsible, `box-${type}`)}>
        <summary>
          <span className={styles.label}>{label}</span>
          {title && <span className={styles.title}>{title}</span>}
        </summary>
        <div className={styles.content}>{children}</div>
      </details>
    );
  }
  return (
    <section className={clsx(styles.box, styles[color], `box-${type}`)}>
      <p className={styles.label}>{label}</p>
      {title && <p className={styles.title}>{title}</p>}
      {children}
    </section>
  );
}
