import 'katex/dist/katex.min.css';
import './editor.css';
import './translations';

import CMS from '@sveltia/cms';

import {repository, simulationsPath} from '../settings';
import {parseLesson} from '../src/markdown/parseLesson';
import ChartTable from './ChartTable';
import {describeCommits} from './commitMessage';
import {registerComponents} from './components';
import {config, guidePath} from './config';
import {startDraftSync} from './draftSync';
import {fixEditor} from './editorFixes';
import {connectPreview, LessonPreview} from './preview';
import SimulationField from './SimulationField';
import {claimEditor} from './singleTab';
import {authorizeWorkerRequests} from './worker';

authorizeWorkerRequests();
void claimEditor();
registerComponents();
CMS.registerFieldType('chart-table', ChartTable);
CMS.registerFieldType('simulation', SimulationField);
CMS.registerPreviewTemplate('lessons', LessonPreview);
CMS.registerPreviewTemplate('home', LessonPreview);
CMS.registerPreviewTemplate('guide', LessonPreview);
CMS.registerCustomPage({
  id: 'simulations',
  label: 'Szimulációk',
  icon: 'science',
  url: simulationsPath,
});
CMS.registerCustomPage({id: 'guide', label: 'Útmutató', icon: 'help', url: guidePath});
// The form is .github/ISSUE_TEMPLATE/feedback.yml
CMS.registerCustomPage({
  id: 'feedback',
  label: 'Hiba vagy ötlet',
  icon: 'feedback',
  url: `https://github.com/${repository}/issues/new?template=feedback.yml&device=${encodeURIComponent(navigator.userAgent)}`,
  newTab: true,
});
connectPreview();
fixEditor();
startDraftSync();
describeCommits();

CMS.registerValidator({
  validate: ({data}) => {
    const {tree, problems} = parseLesson(String(data.body ?? ''));
    const first = tree.children.find(
      (part) => !(part.type === 'containerDirective' && part.name === 'note'),
    );
    const isPlainText =
      first?.type === 'paragraph' &&
      !first.children.some(({type}) => type === 'inlineMath' || type === 'image');
    if (data.status === 'published' && !isPlainText) {
      problems.push(
        'Az első bekezdés a kezdőlapon is megjelenik: egy-két mondat legyen, képlet és kép nélkül.',
      );
    }
    return {body: problems};
  },
});

void CMS.init({config});
