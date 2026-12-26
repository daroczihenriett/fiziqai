import 'katex/dist/katex.min.css';
import './editor.css';
import './translations';

import CMS from '@sveltia/cms';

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
CMS.registerCustomPage({id: 'guide', label: 'Útmutató', icon: 'help', url: guidePath, newTab: true});
connectPreview();
fixEditor();
startDraftSync();
describeCommits();

CMS.registerValidator({
  validate: ({collection, data}) => {
    const {tree, problems} = parseLesson(String(data.body ?? ''));
    const first = tree.children.find(
      (part) => !(part.type === 'containerDirective' && part.name === 'note'),
    );
    const isPlainText =
      first?.type === 'paragraph' &&
      !first.children.some(({type}) => type === 'inlineMath' || type === 'image');
    if (collection === 'lessons' && !isPlainText) {
      problems.push(
        'Az első bekezdés a kezdőlapon is megjelenik: egy-két mondat legyen, képlet és kép nélkül.',
      );
    }
    return {body: problems};
  },
});

void CMS.init({config});
