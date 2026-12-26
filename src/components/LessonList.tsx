import Link from '@docusaurus/Link';
import {useDocById, useDocsSidebar} from '@docusaurus/plugin-content-docs/client';
import type {PropSidebarItem, PropSidebarItemLink} from '@docusaurus/plugin-content-docs';

import styles from './LessonList.module.css';

/** Every lesson of the sidebar, grouped by topic. */
export default function LessonList() {
  const items = useDocsSidebar()?.items ?? [];
  return items.map(
    (topic) =>
      topic.type === 'category' && (
        <section key={topic.label}>
          <h2>{topic.label}</h2>
          <ul className={styles.lessons}>{topic.items.filter(isLink).map(renderLesson)}</ul>
        </section>
      ),
  );
}

function isLink(item: PropSidebarItem): item is PropSidebarItemLink {
  return item.type === 'link';
}

function renderLesson(lesson: PropSidebarItemLink) {
  return <Lesson key={lesson.href} lesson={lesson} />;
}

function Lesson({lesson}: {lesson: PropSidebarItemLink}) {
  const description = useDocById(lesson.docId)?.description;
  return (
    <li>
      <Link to={lesson.href} className={styles.lesson}>
        <strong>{lesson.label}</strong>
        <span>{description}</span>
      </Link>
    </li>
  );
}
