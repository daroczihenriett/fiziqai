import Link from '@docusaurus/Link';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import {useEffect, useState} from 'react';

/** Opens the lesson in the editor. Only shown to those who are logged in there. */
export default function EditButton() {
  const {metadata} = useDoc();
  const [isEditor, setIsEditor] = useState(false);
  useEffect(() => setIsEditor(localStorage.getItem('sveltia-cms.user') !== null), []);

  return isEditor && metadata.editUrl ? (
    <Link className="button button--primary button--sm" to={metadata.editUrl} target="_self">
      Szerkesztés
    </Link>
  ) : null;
}
