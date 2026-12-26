import Link from '@docusaurus/Link';
import {ThemeClassNames} from '@docusaurus/theme-common';
import IconEdit from '@theme/Icon/Edit';

/** Opens the editor in the same tab. `_top`, because the editor shows the guide in a frame. */
export default function EditThisPage({editUrl}: {editUrl: string}) {
  return (
    <Link to={editUrl} className={ThemeClassNames.common.editThisPage} target="_top">
      <IconEdit />
      Szerkesztés
    </Link>
  );
}
