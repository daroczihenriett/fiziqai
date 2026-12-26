import clsx from 'clsx';
import {useEffect, useReducer, useState, type RefObject} from 'react';

import type {PreviewMessage} from './messages';
import styles from './PartTools.module.css';
import type {RenderedLesson} from './renderLesson';
import {templates, type TemplateName} from './templates';

/** The elements of the top-level parts, which follow the header with the title. */
export function getParts(lesson: HTMLElement | null) {
  return [...(lesson?.children ?? [])].slice(1) as HTMLElement[];
}

type PartToolsProps = {
  lesson: RefObject<HTMLElement | null>;
  parts: RenderedLesson['parts'];
  onAction: (action: PreviewMessage) => void;
};

/** Stands for the title, which has no source in the text, but the first part can be inserted below it */
const titleIndex = -1;

/** Buttons on the part of the lesson under the pointer: edit, rewrite with AI, insert below. */
export default function PartTools({lesson, parts, onAction}: PartToolsProps) {
  const [active, setActive] = useState<number>();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const element = lesson.current;
    // Hovering with a mouse, or a finished tap: a finger that only scrolls must not count
    const activate = ({type, target, pointerType}: PointerEvent) => {
      if (type === 'pointerover' && (menuOpen || pointerType === 'touch')) {
        return;
      }
      const isTitle = element?.firstElementChild?.contains(target as Node);
      const index = getParts(element).findIndex((part) => part.contains(target as Node));
      if (isTitle || index >= 0) {
        setActive(isTitle ? titleIndex : index);
        setMenuOpen(false);
      }
    };
    element?.addEventListener('pointerover', activate);
    element?.addEventListener('click', activate);
    return () => {
      element?.removeEventListener('pointerover', activate);
      element?.removeEventListener('click', activate);
    };
  }, [lesson, menuOpen]);

  // Fit the frame to the part again when the lesson changes or a solution is opened
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    const observer = new ResizeObserver(refresh);
    if (lesson.current) {
      observer.observe(lesson.current);
    }
    return () => observer.disconnect();
  }, [lesson, parts]);

  if (parts.length === 0) {
    return (
      <InsertMenu onSelect={(template) => onAction({type: 'insert', part: 0, position: 0, template})} />
    );
  }

  if (active === undefined) {
    return null;
  }
  const isTitle = active === titleIndex;
  const part = isTitle ? {start: 0, end: 0} : parts[active];
  const element = isTitle
    ? (lesson.current?.firstElementChild as HTMLElement | null)
    : getParts(lesson.current)[active];
  if (!part || !element) {
    return null;
  }
  return (
    <div className={styles.frame} style={{top: element.offsetTop, height: element.offsetHeight}}>
      {!isTitle && (
        <div className={styles.actions}>
          <button type="button" onClick={() => onAction({type: 'edit', part: active})}>
            Szerkesztés
          </button>
          <button type="button" onClick={() => onAction({type: 'rewrite', part: active, ...part})}>
            ✨ AI
          </button>
        </div>
      )}
      <div className={styles.insert}>
        <button
          type="button"
          className={styles.insertButton}
          aria-expanded={menuOpen}
          aria-label="Új rész beszúrása ez alá"
          title="Új rész beszúrása ez alá"
          onClick={() => setMenuOpen(!menuOpen)}>
          +
        </button>
        {menuOpen && (
          <InsertMenu
            floating
            onSelect={(template) => {
              setMenuOpen(false);
              onAction({type: 'insert', part: active + 1, position: part.end, template});
            }}
          />
        )}
      </div>
    </div>
  );
}

type InsertMenuProps = {
  floating?: boolean;
  onSelect: (template: TemplateName | 'ai') => void;
};

function InsertMenu({floating, onSelect}: InsertMenuProps) {
  return (
    <div
      className={clsx(styles.menu, floating && styles.floating)}
      ref={(menu) => menu?.scrollIntoView({behavior: 'smooth', block: 'nearest'})}>
      <p>Mit szúrjunk be?</p>
      <button type="button" className={styles.ai} onClick={() => onSelect('ai')}>
        ✨ Írja meg az AI
      </button>
      {(Object.keys(templates) as TemplateName[]).map((name) => (
        <button key={name} type="button" onClick={() => onSelect(name)}>
          {templates[name].label}
        </button>
      ))}
    </div>
  );
}
