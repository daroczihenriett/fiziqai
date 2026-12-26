import clsx from 'clsx';
import {createContext, useContext, useState, type ReactNode} from 'react';

import styles from './Question.module.css';

/** The answer that was chosen last */
type Choice = {letter: string; isCorrect: boolean} | undefined;

const QuestionContext = createContext<{choice: Choice; setChoice: (choice: Choice) => void}>({
  choice: undefined,
  setChoice: () => {},
});

export function Question({children}: {children: ReactNode}) {
  const [choice, setChoice] = useState<Choice>();
  return (
    <QuestionContext value={{choice, setChoice}}>
      <section className={styles.question}>{children}</section>
    </QuestionContext>
  );
}

type AnswerProps = {
  letter: string;
  correct: 'yes' | 'no';
  children: ReactNode;
};

export function Answer({letter, correct, children}: AnswerProps) {
  const {choice, setChoice} = useContext(QuestionContext);
  const [chosen, setChosen] = useState(false);
  const isCorrect = correct === 'yes';
  const closed = chosen || choice?.isCorrect;

  const choose = () => {
    setChosen(true);
    setChoice({letter, isCorrect});
  };

  return (
    <button
      type="button"
      className={clsx(styles.answer, chosen && (isCorrect ? styles.correct : styles.wrong))}
      aria-disabled={closed}
      onClick={closed ? undefined : choose}>
      <span className={styles.letter}>{letter}</span>
      <span>{children}</span>
      {chosen && <span className={styles.mark}>{isCorrect ? '✓' : '✗'}</span>}
    </button>
  );
}

/** Feedback on the last answer; the explanation only appears after the correct one. */
export function Feedback({children}: {children?: ReactNode}) {
  const {choice} = useContext(QuestionContext);
  return (
    <div className={styles.feedback} role="status">
      {/* With the letter, because screen readers do not repeat the same text */}
      {choice && !choice.isCorrect && <p>{choice.letter}: nem ez az, próbáld újra!</p>}
      {choice?.isCorrect && (
        <>
          <p>
            <strong>Helyes!</strong>
          </p>
          {children}
        </>
      )}
    </div>
  );
}
