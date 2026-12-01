import { useEffect, useId, useState } from 'react';
import type { QuickCheck as Check } from '../criteria/types';
import { FailIcon, PassIcon } from './Icons';
import { Prose } from './Prose';

/**
 * The quick check (CONTEXT.md), under "Does this pass?": the question, a button, and the answer
 * with its verdict in a word and a glyph, never colour alone.
 *
 * Before any script runs the answer is shown and the button is `hidden`, so the static page
 * reads in full with no control that does nothing. After hydration the answer region empties
 * and the button shows; revealing fills the region, which is a polite live region in the DOM
 * from the start, so the answer is announced. Nothing is scored, stored or put in the URL: a
 * reload starts it closed. The question and answer are `Prose` (ADR 0009): the client build has
 * neither, and the answer it reveals is the HTML the server wrote, kept from before hydration.
 */
export function QuickCheck({ num, check }: { num: string; check: Check }) {
  const id = useId();
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => setHydrated(true), []);
  const passes = check.verdict === 'pass';

  return (
    <div className="quick">
      <Prose as="p" id="quick-check-question" className="quick__q">
        {check.question}
      </Prose>
      <button
        type="button"
        className="btn o sm"
        aria-expanded={open}
        aria-controls={id}
        hidden={!hydrated}
        onClick={() => setOpen((was) => !was)}
      >
        {open ? 'Hide the answer' : 'Show the answer'}
      </button>
      <div id={id} className="quick__a" aria-live="polite">
        {!hydrated || open ? (
          <>
            <p className={passes ? 'quick__verdict ok' : 'quick__verdict bad'}>
              {passes ? <PassIcon /> : <FailIcon />}
              {`${passes ? 'Passes' : 'Fails'} ${num}`}
            </p>
            <Prose as="p" id="quick-check-answer">
              {check.answer}
            </Prose>
          </>
        ) : null}
      </div>
    </div>
  );
}
