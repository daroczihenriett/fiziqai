import DocBreadcrumbs from '@theme-original/DocBreadcrumbs';

import EditButton from '@site/src/components/EditButton';

/** Adds the edit button to the line above the title. */
export default function DocBreadcrumbsWithEditButton() {
  return (
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
      <DocBreadcrumbs />
      <EditButton />
    </div>
  );
}
