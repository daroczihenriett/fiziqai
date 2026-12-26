import MDXComponents from '@theme-original/MDXComponents';

import Box from '@site/src/components/Box';
import Chart from '@site/src/components/Chart';
import Embed from '@site/src/components/Embed';
import LessonList from '@site/src/components/LessonList';
import Problem from '@site/src/components/Problem';
import {Answer, Feedback, Question} from '@site/src/components/Question';
import Simulation from '@site/src/components/Simulation';

/** Element names produced by src/markdown/remarkLessonBlocks.ts */
export default {
  ...MDXComponents,
  box: Box,
  question: Question,
  answer: Answer,
  feedback: Feedback,
  chart: Chart,
  simulation: Simulation,
  embed: Embed,
  'lesson-list': LessonList,
  problem: Problem,
};
