import {useState} from 'react';

import {parseLesson} from '../src/markdown/parseLesson';
import {writePart} from './ai';
import AiRequest from './AiRequest';
import LessonFrame from './LessonFrame';
import {openDialog} from './openDialog';
import {findUnknownSimulations} from './simulations';

type Lesson = {title: string; body: string; images: Record<string, string>};

/** Asks the AI for a new version of `part`, or for a new part if it is empty. */
export function openAiDialog(lesson: Lesson, part: string): Promise<string | null> {
  return openDialog((close) => <AiDialog lesson={lesson} part={part} onClose={close} />);
}

const rewriteSuggestions = [
  'Fogalmazd meg egyszerűbben!',
  'Rövidítsd le!',
  'Javítsd a helyesírást!',
];

type AiDialogProps = {
  lesson: Lesson;
  part: string;
  onClose: (markdown: string | null) => void;
};

function AiDialog({lesson, part, onClose}: AiDialogProps) {
  const [proposal, setProposal] = useState('');
  const shown = proposal || part;
  const problems = [
    ...parseLesson(proposal).problems,
    ...findUnknownSimulations(proposal, lesson.body),
  ];
  return (
    <>
      <h2>{part ? 'Módosítás AI-jal' : 'Új rész AI-jal'}</h2>
      <AiRequest
        placeholder={
          part
            ? 'Mit változtassak rajta?'
            : 'Mit írjak? Például: kidolgozott feladat egy fékező autóról'
        }
        submitLabel={proposal ? 'Újra' : 'Elkészítés'}
        suggestions={part ? rewriteSuggestions : []}
        onSubmit={async (request, photos) =>
          // A second request refines the first proposal
          setProposal(await writePart(lesson, shown, request, photos))
        }
      />
      {shown && (
        <>
          <h3>{proposal ? 'Az AI javaslata' : 'Így néz ki most'}</h3>
          <LessonFrame title="Az AI javaslata" body={shown} images={lesson.images} />
        </>
      )}
      {problems.length > 0 && <p className="error">{problems.join(' ')} Kérd újra!</p>}
      <footer className="buttons">
        <button type="button" className="button cancel" onClick={() => onClose(null)}>
          {proposal ? 'Elvetés' : 'Mégse'}
        </button>
        <button
          type="button"
          className="button primary"
          disabled={!proposal || problems.length > 0}
          onClick={() => onClose(proposal)}>
          {part ? 'Csere erre' : 'Beszúrás'}
        </button>
      </footer>
    </>
  );
}
