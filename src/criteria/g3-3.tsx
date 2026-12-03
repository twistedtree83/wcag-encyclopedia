/**
 * Guideline 3.3 — Input Assistance.
 *
 * Forms are where accessibility failures stop being inconvenient and start costing people
 * money, appointments, and benefits. Everything here is about the moments around a mistake:
 * before it (labels), during it (identification), after it (suggestions), and instead of it
 * (prevention).
 */

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { isDayMonthYear } from '../labs/error-suggestion/errorSuggestion';
import type { CriterionRecord, LiveExample } from './types';

/*
 * 3.3.1's live examples (#52). Both forms have already been submitted once and rejected the email.
 * The broken one says so with a red border and a banner that names nothing; the fixed one names
 * the field in a summary that links to it, and ties the message to the field. Submitting the fixed
 * form again checks the email, and moves focus to it while it is still wrong.
 */

const REJECTED = 'ada@example';
const WHY = 'Enter an address that includes a domain';

function RejectedForm() {
  const id = useId();
  return (
    <form className="lform" noValidate onSubmit={(e) => e.preventDefault()}>
      <p className="lform__banner lform__banner--bad">Invalid input</p>
      <label className="lform__label" htmlFor={`${id}-email`}>
        Email
      </label>
      <input
        id={`${id}-email`}
        type="email"
        autoComplete="email"
        defaultValue={REJECTED}
        className="lform__field lform__field--bad"
      />
      <label className="lform__label" htmlFor={`${id}-post`}>
        Postcode
      </label>
      <input id={`${id}-post`} autoComplete="postal-code" defaultValue="SW1A 1AA" className="lform__field" />
      <button type="submit" className="btn p sm">
        Continue
      </button>
    </form>
  );
}

function ExplainedForm() {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [bad, setBad] = useState(true);
  const toField = (e: { preventDefault(): void }) => {
    e.preventDefault();
    field.current?.focus();
  };
  const submit = (e: FormEvent) => {
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(field.current?.value ?? '');
    setBad(!ok);
    if (ok) e.preventDefault();
    else toField(e);
  };
  return (
    <form className="lform" noValidate onSubmit={submit}>
      {bad ? (
        <p className="lform__banner">
          1 problem:{' '}
          <a href={`#${id}-email`} onClick={toField}>
            Email — {WHY.toLowerCase()}
          </a>
        </p>
      ) : null}
      <label className="lform__label" htmlFor={`${id}-email`}>
        Email
      </label>
      <input
        ref={field}
        id={`${id}-email`}
        type="email"
        autoComplete="email"
        defaultValue={REJECTED}
        className={bad ? 'lform__field lform__field--bad' : 'lform__field'}
        {...(bad ? { 'aria-invalid': true, 'aria-describedby': `${id}-err` } : {})}
      />
      {bad ? (
        <p className="lform__err" id={`${id}-err`}>
          <span aria-hidden="true">✕ </span>
          {WHY}
        </p>
      ) : null}
      <label className="lform__label" htmlFor={`${id}-post`}>
        Postcode
      </label>
      <input id={`${id}-post`} autoComplete="postal-code" defaultValue="SW1A 1AA" className="lform__field" />
      <button type="submit" className="btn p sm">
        Continue
      </button>
    </form>
  );
}

const ERROR_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter', 'read'];

/*
 * 3.3.2's live examples (#52). The broken fields are labelled by placeholders alone, and the date
 * has been typed into, so its label has already gone. The fixed fields keep visible labels, with
 * each format stated before typing and tied to its field.
 */

function PlaceholderFields() {
  return (
    <div className="lform">
      <input type="text" autoComplete="bday" placeholder="Date" defaultValue="03/27/95" className="lform__field" />
      <input type="password" autoComplete="new-password" placeholder="Password" className="lform__field" />
    </div>
  );
}

function LabelledFields() {
  const id = useId();
  return (
    <div className="lform">
      <label className="lform__label" htmlFor={`${id}-dob`}>
        Date of birth
      </label>
      <p className="lform__hint" id={`${id}-dob-hint`}>
        For example, 27 3 1995
      </p>
      <input
        id={`${id}-dob`}
        type="text"
        autoComplete="bday"
        aria-describedby={`${id}-dob-hint`}
        className="lform__field"
      />
      <label className="lform__label" htmlFor={`${id}-pw`}>
        Password
      </label>
      <p className="lform__hint" id={`${id}-pw-hint`}>
        At least 12 characters
      </p>
      <input
        id={`${id}-pw`}
        type="password"
        autoComplete="new-password"
        aria-describedby={`${id}-pw-hint`}
        className="lform__field"
      />
    </div>
  );
}

const LABEL_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'read'];

/*
 * 3.3.3's live examples (#59). Both forms have rejected a date typed month first, and both tie the
 * error to the field (3.3.1 is met). The broken error says only that the date is invalid; the
 * fixed one says the order to use, with an example. Submitting the fixed form again checks the
 * date, and moves focus back to it while it is still wrong.
 */

const US_DATE = '03/27/1995';
const VAGUE = 'Invalid date';
const SUGGESTION = 'Enter the date as day, month, year — for example 27 3 1995';

function DateForm({ message, check }: { readonly message: string; readonly check: boolean }) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [bad, setBad] = useState(true);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check) return;
    const ok = isDayMonthYear(field.current?.value ?? '');
    setBad(!ok);
    if (!ok) field.current?.focus();
  };
  return (
    <form className="lform" noValidate onSubmit={submit}>
      <label className="lform__label" htmlFor={`${id}-dob`}>
        Date of birth
      </label>
      <input
        ref={field}
        id={`${id}-dob`}
        type="text"
        autoComplete="bday"
        defaultValue={US_DATE}
        className={bad ? 'lform__field lform__field--bad' : 'lform__field'}
        {...(bad ? { 'aria-invalid': true, 'aria-describedby': `${id}-err` } : {})}
      />
      {bad ? (
        <p className="lform__err" id={`${id}-err`}>
          <span aria-hidden="true">✕ </span>
          {message}
        </p>
      ) : null}
      <button type="submit" className="btn p sm">
        Continue
      </button>
    </form>
  );
}

function VagueDateForm() {
  return <DateForm message={VAGUE} check={false} />;
}

function SuggestingDateForm() {
  return <DateForm message={SUGGESTION} check />;
}

const SUGGESTION_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter', 'read'];

/*
 * 3.3.4's live examples (#59). Deleting every record. The broken button deletes at once, and says
 * there is no way back. The fixed one asks first, with a way to cancel, and offers an undo once
 * it is done. The outcome is a status message on both, so the log hears it.
 */

const RECORDS = '1,240';

function InstantDelete() {
  const [gone, setGone] = useState(false);
  return (
    <div className="lform">
      <p className="lform__label">Records: {gone ? 0 : RECORDS}</p>
      <button type="button" className="btn p sm" onClick={() => setGone(true)}>
        Delete all records
      </button>
      <p className="lform__hint" role="status">
        {gone ? `Deleted ${RECORDS} records. This can’t be undone.` : ''}
      </p>
    </div>
  );
}

type DeleteStage = 'idle' | 'review' | 'deleted';

function GuardedDelete() {
  const [stage, setStage] = useState<DeleteStage>('idle');
  const [status, setStatus] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  // The button pressed is replaced at the next stage: focus goes to the first one there.
  useEffect(() => {
    if (!moved.current) return;
    box.current?.querySelector<HTMLElement>('button')?.focus();
  }, [stage]);
  const go = (next: DeleteStage, message: string) => {
    moved.current = true;
    setStage(next);
    setStatus(message);
  };
  return (
    <div className="lform" ref={box}>
      <p className="lform__label">Records: {stage === 'deleted' ? 0 : RECORDS}</p>
      {stage === 'idle' ? (
        <button type="button" className="btn p sm" onClick={() => go('review', '')}>
          Delete all records
        </button>
      ) : null}
      {stage === 'review' ? (
        <>
          <p className="lform__banner">
            Delete all {RECORDS} records? You can restore them for 30 days.
          </p>
          <span className="pay__btns">
            <button type="button" className="btn o sm" onClick={() => go('idle', 'Nothing was deleted.')}>
              Cancel
            </button>
            <button
              type="button"
              className="btn p sm"
              onClick={() => go('deleted', `Deleted ${RECORDS} records. You can undo this for 30 days.`)}
            >
              Yes, delete {RECORDS} records
            </button>
          </span>
        </>
      ) : null}
      {stage === 'deleted' ? (
        <button type="button" className="btn o sm" onClick={() => go('idle', `Restored ${RECORDS} records.`)}>
          Undo
        </button>
      ) : null}
      <p className="lform__hint" role="status">
        {status}
      </p>
    </div>
  );
}

const PREVENTION_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter', 'read'];

/*
 * 3.3.7's live examples (#60): the last step of a checkout, after the delivery address was typed
 * at step 2. The broken step asks for it again in an empty field; the fixed one offers it back
 * with a ticked box, and only an unticked box asks for a different address.
 */

const DELIVERY = '12 Cotton Row, Leeds';

function RetypedBilling() {
  const id = useId();
  return (
    <div className="lform">
      <p className="lform__hint">Step 2 of 4, done: delivery to {DELIVERY}</p>
      <p className="lform__step">Step 4 of 4: billing</p>
      <label className="lform__label" htmlFor={`${id}-bill`}>
        Billing address
      </label>
      <input id={`${id}-bill`} autoComplete="billing street-address" className="lform__field" />
      <button type="button" className="btn p sm">
        Pay now
      </button>
    </div>
  );
}

function OfferedBilling() {
  const id = useId();
  const [same, setSame] = useState(true);
  return (
    <div className="lform">
      <p className="lform__hint">Step 2 of 4, done: delivery to {DELIVERY}</p>
      <p className="lform__step">Step 4 of 4: billing</p>
      <label className="lform__check">
        <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} />
        Same as delivery: {DELIVERY}
      </label>
      {same ? null : (
        <>
          <label className="lform__label" htmlFor={`${id}-bill`}>
            Billing address
          </label>
          <input id={`${id}-bill`} autoComplete="billing street-address" className="lform__field" />
        </>
      )}
      <button type="button" className="btn p sm">
        Pay now
      </button>
    </div>
  );
}

const REENTRY_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'space', 'read'];

/*
 * 3.3.8's live examples (#60). The broken sign-in blocks paste into its password and adds a
 * picture puzzle; it is inert, so nothing can be typed into it. The fixed one asks for no real
 * credential: a code from a mock email, which can be pasted or filled, or a passkey or emailed
 * link, which test nothing. Those two buttons say in a status message that this is a mock.
 */

function PuzzleSignIn() {
  const id = useId();
  return (
    <div className="lform">
      <label className="lform__label" htmlFor={`${id}-pw`}>
        Password
      </label>
      <p className="lform__hint" id={`${id}-pw-hint`}>
        Paste is turned off for your security.
      </p>
      <input
        id={`${id}-pw`}
        type="password"
        autoComplete="current-password"
        aria-describedby={`${id}-pw-hint`}
        onPaste={(e) => e.preventDefault()}
        className="lform__field"
      />
      <p className="lform__label">Type the letters in the picture</p>
      <span role="img" aria-label="Security check" className="lform__puzzle">
        {['k', 'X', '7', 'q', 'P'].map((c) => (
          <span key={c}>{c}</span>
        ))}
      </span>
      <input aria-label="Letters" autoComplete="off" className="lform__field" />
      <button type="button" className="btn p sm">
        Sign in
      </button>
    </div>
  );
}

function PasteableSignIn() {
  const id = useId();
  const [note, setNote] = useState('');
  return (
    <div className="lform">
      <label className="lform__label" htmlFor={`${id}-code`}>
        Sign-in code
      </label>
      <p className="lform__hint" id={`${id}-code-hint`}>
        We emailed you a code. Paste it, or let your browser fill it in.
      </p>
      <input
        id={`${id}-code`}
        autoComplete="one-time-code"
        inputMode="numeric"
        aria-describedby={`${id}-code-hint`}
        className="lform__field"
      />
      <button type="button" className="btn p sm">
        Sign in
      </button>
      <button
        type="button"
        className="btn o sm"
        onClick={() => setNote('This is a mock: no passkey is asked for.')}
      >
        Use a passkey instead
      </button>
      <button
        type="button"
        className="btn o sm"
        onClick={() => setNote('This is a mock: no email is sent.')}
      >
        Email me a sign-in link
      </button>
      <p className="lform__hint" role="status">
        {note}
      </p>
    </div>
  );
}

const SIGNIN_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter', 'read'];

export const G3_3: readonly CriterionRecord[] = [
  {
    num: '3.3.1',
    name: 'Error Identification',
    level: 'A',
    since: '2.0',
    guideline: '3.3',
    demos: ['errors-3-3-1'],
    labs: ['form-errors'],
    gist: 'When a form finds a mistake, it must say in text which field is wrong and what the problem is.',
    plain:
      'When a form finds a mistake in what someone entered, it must say so in text, name the field that is wrong and describe the problem. ' +
      'A red border or an icon can add to that message but cannot be all of it, because some people cannot see the colour, and a [screen reader](glossary#screen-reader), software that reads the page aloud, does not pass it on. ' +
      'This covers mistakes the form detects itself, such as a required field left empty or an email address with no domain.',
    impact:
      'People who are blind, have low vision or have a colour vision deficiency may never notice a red outline, so a form that marks errors only in colour seems to reject them for no reason. ' +
      'People with cognitive, language and learning disabilities can find it hard to work out why a form failed unless the message names the field and the problem. ' +
      'Without that, they are left to guess which field to change and send the form again.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) had no checkpoint for errors in forms. ' +
      'WCAG 2.0 (2008) added 3.3.1 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level). ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.3.3', reason: 'Naming the error is the first step; the next is saying how to fix it.' },
      { num: '1.4.1', reason: 'A red outline on its own fails anywhere colour carries the meaning.' },
      { num: '4.1.3', reason: 'A message that appears without moving focus still has to be announced.' },
    ],
    fail: {
      caption: 'A colour and a generic banner.',
      live: { Example: RejectedForm, keys: ERROR_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__banner formdemo__banner--bad">Invalid input</span>
            <span className="formdemo__label">Email</span>
            <span aria-hidden="true" className="swatch-field formdemo__field--bad">
              ada@example
            </span>
            <span className="formdemo__label">Postcode</span>
            <span aria-hidden="true" className="swatch-field border--strong">
              SW1A 1AA
            </span>
          </div>
          <p className="example-note">
            Which field? A screen reader user hears “Invalid input” and nothing else. Someone
            who cannot see the red border has to guess, field by field.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The error names the field, in text, and links to it.',
      live: { Example: ExplainedForm, keys: ERROR_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__banner">
              1 problem: <u>Email — enter an address that includes a domain</u>
            </span>
            <span className="formdemo__label">Email</span>
            <span aria-hidden="true" className="swatch-field formdemo__field--bad">
              ada@example
            </span>
            <span className="formdemo__err">✕ Enter an address that includes a domain</span>
          </div>
          <p className="example-note">
            A summary at the top linking to each field, plus the message beside the field
            itself, tied to the input with{' '}
            <span className="alt-code">aria-describedby</span>. Colour still helps; it is no
            longer doing the work alone.
          </p>
        </>
      ),
    },
    diff: {
      title: 'checkout.html',
      lines: [
        { kind: 'del', text: '<input id="email" class="is-invalid">' },
        { kind: 'add', text: '<input id="email" aria-invalid="true" aria-describedby="email-err">' },
        { kind: 'add', text: '<p id="email-err">Enter an address that includes a domain</p>' },
      ],
      note:
        'aria-invalid states that something is wrong; aria-describedby says what. Neither is ' +
        'sufficient on its own.',
    },
    quickCheck: {
      question:
        'A sign-up form is sent with Email left empty. The field gets a red border, and the text “Enter your email address” appears just below it. Does it pass 3.3.1?',
      answer:
        'The message is text, sits by the field it is about and says what is missing, so the red border is not doing the work alone. ' +
        'A screen reader may say nothing until you reach the message; tying it to the field with aria-describedby is worth doing, but the text alone meets 3.3.1.',
      verdict: 'pass',
    },
    procedure: [
      'Find every form on the page and submit each one with every field left empty.',
      'Check that each required field you left empty is named in a text message, and that the message says what is missing.',
      'Fill each field with a value in the wrong format, such as letters in a phone number or a past date where a future one is needed, and submit again.',
      'Check that each error is described in text and names its field. A red border or an icon on its own does not count.',
      'Turn on a screen reader (NVDA on Windows, VoiceOver on a Mac), submit the form with errors again and check that you can reach and hear each message.',
    ],
    questions: [
      {
        question: 'Is a red border enough to show an error?',
        answer:
          'No. Colour and icons can add to the message, but the error has to be described in text that says which field is wrong.',
      },
      {
        question: 'Does a required field left empty count as an error under 3.3.1?',
        answer:
          'Yes. Leaving out information the form needs is an input error, so the message has to name the field and say that it is required.',
      },
      {
        question: 'Does the error message have to sit next to the field?',
        answer:
          'No. A message by the field, a summary at the top of the form or an alert all pass, as long as it names the field and describes the problem in text.',
      },
    ],
  },

  {
    num: '3.3.2',
    name: 'Labels or Instructions',
    level: 'A',
    since: '2.0',
    guideline: '3.3',
    labs: ['form-labels'],
    gist: 'Form fields need labels, and any format they expect must be stated up front.',
    plain:
      'Every form field needs a [label](glossary#label) or instructions that tell everyone what to enter, not only people who hear the page through a [screen reader](glossary#screen-reader). ' +
      'Any format the field expects, such as a date as DD/MM/YYYY, must be given when the reader reaches the field, not only in an error after they get it wrong. ' +
      'Placeholder text inside the field is not enough on its own, because it disappears as soon as they start typing.',
    impact:
      'Clear labels and instructions help everyone fill in a form, and people with cognitive, language and learning disabilities most of all. ' +
      'Without them, people guess what a field wants, send the form with answers missing or in the wrong format, and meet errors they had no way to avoid. ' +
      'A visible label also gives people who use [voice control](glossary#voice-control) a name to say, such as “click Email”.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked only for each label to be tied to its form field in the code, a request WCAG 2.0 moved to 1.3.1 and 4.1.2. ' +
      'WCAG 2.0 (2008) added 3.3.2 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level), asking for labels or instructions that tell people what to enter. ' +
      'It reads the same in WCAG 2.1 and 2.2. ' +
      'W3C’s guidance, updated in November 2026, makes clear that a label can appear when the field gets focus, as long as it is there whenever someone needs it.',
    seeAlso: [
      { num: '1.3.1', reason: 'A visible label also has to be tied to its field in the code.' },
      { num: '3.3.1', reason: 'When input goes wrong anyway, the error has to say what and where.' },
      { num: '2.5.3', reason: 'Voice control users say the visible label, so the code name must match it.' },
    ],
    fail: {
      caption: 'Placeholders standing in for labels.',
      live: { Example: PlaceholderFields, keys: LABEL_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span aria-hidden="true" className="swatch-field border--strong formdemo__ph">
              Date
            </span>
            <span aria-hidden="true" className="swatch-field border--strong formdemo__ph">
              Password
            </span>
          </div>
          <p className="example-note">
            Once typing starts the labels are gone, so nobody can check what a half-filled form
            was asking for. The format rules are unstated until the form is rejected.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Persistent labels, with the format stated up front.',
      live: { Example: LabelledFields, keys: LABEL_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Date of birth</span>
            <span className="formdemo__hint">For example, 27 3 1995</span>
            <span aria-hidden="true" className="swatch-field border--strong" />
            <span className="formdemo__label">Password</span>
            <span className="formdemo__hint">At least 12 characters</span>
            <span aria-hidden="true" className="swatch-field border--strong" />
          </div>
          <p className="example-note">
            The label stays visible while typing, and the requirement is stated before it can
            be broken rather than reported afterwards.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A password field has a visible label, “Password”. Only after a rejected attempt does an error say it needs 12 characters. Does it pass 3.3.2?',
      answer:
        'The label is there, but the length the field needs appears only after the reader gets it wrong. ' +
        'Put “At least 12 characters” next to the label, before anyone types.',
      verdict: 'fail',
    },
    procedure: [
      'List every text field, checkbox, radio group and select menu on the page.',
      'Check that each one has a label or instruction shown on screen that stays available while you type. A placeholder that disappears does not count on its own.',
      'Look for fields that only accept certain input, such as a date format, a minimum password length or a required answer. Check that what they accept is stated before the field, not only in an error after you get it wrong.',
      'Check that each group of radio buttons or checkboxes has a label for the group, such as a question above the options, as well as a label for each option.',
    ],
    questions: [
      {
        question: 'Is a placeholder a label for 3.3.2?',
        answer:
          'No, not on its own. Placeholder text disappears as soon as the reader types, which is when they need it. Use a visible label, and a placeholder only as an extra hint.',
      },
      {
        question: 'Is aria-label enough to pass 3.3.2?',
        answer:
          'No. The [ARIA](glossary#aria) attribute aria-label gives a screen reader a name, but 3.3.2 asks for labels or instructions presented to everyone, and most readers never hear that name. A field can pass 4.1.2 Name, Role, Value and still fail 3.3.2.',
      },
      {
        question: 'Does every field need instructions under 3.3.2?',
        answer:
          'No. A clear label is enough for most fields. Add instructions only where a field expects a format or a limit a reader could not guess, since too many get in the way as much as too few.',
      },
    ],
  },

  {
    num: '3.3.3',
    name: 'Error Suggestion',
    level: 'AA',
    since: '2.0',
    guideline: '3.3',
    labs: ['error-suggestion'],
    gist: 'When a form knows how to put a mistake right, its error message must say how.',
    plain:
      'When a form finds a mistake and knows how it could be put right, the error message must say how. ' +
      '“Invalid date” only names a problem, while “Enter the date as day, month, year, for example 27 3 1995” tells people what to type. ' +
      'The one exception is a suggestion that would weaken security or defeat the purpose of the content, such as a hint after a wrong password or a wrong answer in a test.',
    impact:
      'People with cognitive or learning disabilities can know that a field is wrong and still not work out how to correct it, and people who are blind or have low vision may not be able to tell exactly what the form expects. ' +
      'Without a suggestion they guess, send the form again and fail again, and some give up on it altogether. ' +
      'People with physical disabilities that make typing slow gain too, because a clear suggestion means fewer attempts.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) had no checkpoint for errors in forms. ' +
      'WCAG 2.0 (2008) added 3.3.3 as a new [success criterion](glossary#success-criterion), at [Level AA](glossary#level), one step on from 3.3.1, which asks only that the error be named. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.3.1', reason: 'The error has to name the field before a suggestion can help.' },
      { num: '3.3.2', reason: 'Stating the format before anyone types stops many of these errors.' },
      { num: '3.3.4', reason: 'For orders and payments, people also need a chance to check first.' },
    ],
    fail: {
      caption: 'The error names the field and stops there.',
      live: { Example: VagueDateForm, keys: SUGGESTION_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Date of birth</span>
            <span className="formdemo__err">✕ Invalid date</span>
          </div>
          <p className="example-note">
            Invalid how? Wrong format, impossible day, or too far in the past? The reader is
            left to guess, and each guess costs another submission.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The error says what to do instead.',
      live: { Example: SuggestingDateForm, keys: SUGGESTION_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Date of birth</span>
            <span className="formdemo__err">
              ✕ Enter the date as day, month, year — for example 27 3 1995
            </span>
          </div>
          <p className="example-note">
            Where a value is nearly right, offer it: “Did you mean SW1A 1AA?”. Where suggesting
            a correction would leak information — a wrong password — the exemption applies and
            you say nothing more.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A postcode field rejects “sw1a1aa” with “Postcode not recognised”. The form accepts “SW1A 1AA”, in capitals with a space. Does it pass 3.3.3?',
      answer:
        'The form knows the format it wants but does not say it, so the reader has to guess why a real postcode failed. ' +
        'Say “Enter the postcode in capitals with a space, such as SW1A 1AA”, or better, accept it either way.',
      verdict: 'fail',
    },
    procedure: [
      'Submit each form with an invalid value in each field, such as 31/02/2025 in a date field or an email address with no @.',
      'Read each error message. Where the form knows what a valid value looks like, check that the message says how to fix it, such as “Enter the date as DD/MM/YYYY”.',
      'Try a value close to one the form accepts, such as a misspelt month or a country that is not on its list. Check that the message suggests an accepted value or lists them.',
      'Turn on a [screen reader](glossary#screen-reader), software that reads the page aloud, such as NVDA on Windows or VoiceOver on a Mac, and check that you can reach each suggestion in text, not only see it.',
      'For any error that gives no suggestion, check that one would weaken security or defeat the purpose of the form, such as a wrong password or a wrong answer in a test.',
    ],
    questions: [
      {
        question: 'Does 3.3.3 require the form to fix the error itself?',
        answer:
          'No. It asks the form to suggest a correction when it knows one. The reader decides whether to use it.',
      },
      {
        question: 'Is “Invalid input” enough for 3.3.3?',
        answer:
          'No. That message names a problem but not the fix. When the form knows the format or the values it accepts, the message has to say what they are.',
      },
      {
        question: 'Does 3.3.3 apply to answers in a test?',
        answer:
          'No, not when a suggestion would give the answer away. A correction that would defeat the purpose of the content, or weaken its security, is not required.',
      },
    ],
  },

  {
    num: '3.3.4',
    name: 'Error Prevention (Legal, Financial, Data)',
    level: 'AA',
    since: '2.0',
    guideline: '3.3',
    labs: ['error-prevention'],
    gist:
      'Payments, legal agreements and deletions need an undo, a check, or a step to review and confirm.',
    plain:
      'When a form makes a legal commitment or a payment, changes or deletes data people keep on the site, or sends answers in a test, people need a way to catch a mistake. ' +
      'At least one of these must hold: the submission can be undone, the form checks what was entered and lets people correct it, or they can review and confirm everything before it is final. ' +
      'A single click that buys, signs or deletes with no way back fails.',
    impact:
      'People with disabilities may be more likely to make a mistake, and less likely to notice it before it is too late. ' +
      'People with reading disabilities may swap numbers and letters and book a flight for the wrong day, and people with physical disabilities may press a key by mistake and send an order they meant to change. ' +
      'When the action cannot be undone, that one mistake can cost them money or data they cannot get back.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) had no checkpoint for this. ' +
      'WCAG 2.0 (2008) added 3.3.4 as a new [success criterion](glossary#success-criterion), at [Level AA](glossary#level), together with 3.3.6 at Level AAA, which asks the same of every form. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.3.1', reason: 'When the check finds a mistake, the message must say what and where.' },
      { num: '2.5.8', reason: 'Small buttons close together make the slip this guards against likelier.' },
      { num: '3.3.3', reason: 'A check that finds a mistake should also say how to put it right.' },
    ],
    fail: {
      caption: 'One irreversible click.',
      live: { Example: InstantDelete, keys: PREVENTION_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="press">
            <span className="press__btn press__btn--bad">Delete all records</span>
            <span className="press__note">immediate · permanent</span>
          </div>
          <p className="example-note">
            No review, no undo, no confirmation. A mis-tap — the thing 2.5.8 exists to reduce —
            is unrecoverable here.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Review, confirm, and a window to undo.',
      live: { Example: GuardedDelete, keys: PREVENTION_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__banner">Review before deleting — 1,240 records</span>
            <span className="formdemo__hint">Type DELETE to confirm</span>
            <span className="notice">
              <span>Deleted. You can restore these for 30 days.</span>
            </span>
          </div>
          <p className="example-note">
            Any one of the three mechanisms satisfies the criterion. Reversibility is the
            kindest, because it is the only one that still works after the mistake is made.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'The last step of a checkout lists the items, the delivery address and the total, each with a Change link, above a “Pay £42” button. Once paid, the order cannot be cancelled. Does it pass 3.3.4?',
      answer:
        'People can check everything and change it before the payment is final, and a review step is one of the three ways to pass. ' +
        '3.3.4 does not also ask for an undo.',
      verdict: 'pass',
    },
    procedure: [
      'List every step that creates a legal commitment or a payment, changes or deletes data the user controls, or sends test answers: a checkout, a signed agreement, closing an account, deleting a file, submitting an exam.',
      'Go through each one with test data and stop before the final submit.',
      'Check that at least one of these holds: you can undo the submission afterwards, the form checks your input and lets you correct it, or a review step lets you check and confirm it before it is final.',
      'For a review step, check that it shows what you entered and gives a way back to change it, not only a button that confirms.',
      'For a deletion, check that there is a confirmation step or a way to get back what was deleted, such as a bin you can restore from.',
    ],
    questions: [
      {
        question: 'Does 3.3.4 apply to every form?',
        answer:
          'No. It covers forms that create a legal commitment or a financial transaction, change or delete data the user controls, or submit answers to a test. A newsletter sign-up is usually outside it.',
      },
      {
        question: 'Is a confirmation checkbox enough for 3.3.4?',
        answer:
          'Yes. A checkbox such as “I have checked my order” next to the submit button is one of the ways W3C lists to pass. It gives the reader a step to take before the action is final.',
      },
      {
        question: 'Does 3.3.4 need an undo, a check and a confirmation step?',
        answer:
          'No. One is enough: the submission can be undone, the input is checked and can be corrected, or the reader confirms it before it is final.',
      },
    ],
  },

  {
    num: '3.3.7',
    name: 'Redundant Entry',
    level: 'A',
    since: '2.2',
    guideline: '3.3',
    labs: ['redundant-entry'],
    plain:
      'In a process with several steps, such as a checkout, people must not be asked again for something they have already given. ' +
      'Fill it in for them, or let them select it, such as with a “Same as delivery address” box. ' +
      'Asking again is allowed only for security, such as confirming a new password, when the earlier answer is no longer valid, or when remembering is the point, as in a memory game.',
    impact:
      'Some people with cognitive disabilities find it hard to remember what they entered a few steps earlier, and having to recall it tires them until they give up or enter it wrongly. ' +
      'People with physical disabilities who type with a switch, a single button that steps through the keys, or with [voice control](glossary#voice-control), which types what they say, find every extra field slow and tiring. ' +
      'Offering the answer back spares both the work.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999), 2.0 and 2.1 had nothing like it. ' +
      'WCAG 2.2 (2023) added 3.3.7 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level), among its additions for people with cognitive or learning disabilities.',
    seeAlso: [
      { num: '1.3.5', reason: 'Fields marked with their purpose let the browser fill them in too.' },
      { num: '3.3.8', reason: 'Signing in is the other place WCAG 2.2 stopped forms testing memory.' },
    ],
    fail: {
      caption: 'The address is typed twice.',
      live: { Example: RetypedBilling, keys: REENTRY_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Step 2 — Delivery address</span>
            <span aria-hidden="true" className="swatch-field border--strong">
              12 Cotton Row, Leeds
            </span>
            <span className="formdemo__label">Step 4 — Billing address</span>
            <span aria-hidden="true" className="swatch-field border--strong" />
          </div>
          <p className="example-note">
            Two steps apart, so it has to be remembered as well as retyped. Someone using a
            switch may spend several minutes on the second copy.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'It is offered back rather than asked for again.',
      live: { Example: OfferedBilling, keys: REENTRY_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Step 4 — Billing address</span>
            <span className="formdemo__hint">☑ Same as delivery — 12 Cotton Row, Leeds</span>
            <span className="formdemo__hint">Or enter a different address</span>
          </div>
          <p className="example-note">
            Auto-populated, or offered as a choice. The exemptions are narrow: re-entry is
            allowed where it is essential, such as confirming a new password.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A returns form asks for your order number on step 1. Step 3 asks for it again, in an empty field, to print on the returns label. Does it pass 3.3.7?',
      answer:
        'The site already has the order number from step 1, and none of the exceptions apply, so it has to fill it in or offer it. ' +
        'A tester whose browser offers the number from autofill may think it is fine, but autofill does not count. ' +
        'Fill the field with the number from step 1.',
      verdict: 'fail',
    },
    procedure: [
      'Go through each process on the site that takes more than one step, such as a checkout, a sign-up or an application form, from start to finish.',
      'Note every piece of information you enter, and look for any later step that asks for it again.',
      'Where a later step asks again, check that the answer is already filled in, or that you can select it, such as with a “Same as delivery address” checkbox or a list of addresses you entered.',
      'Open a private window, so the browser has no saved form data, and go through the process again. Check that the site still fills in or offers the answer itself.',
      'For each repeat request left, check whether an exception applies: confirming a new password, re-entering details that are no longer valid, or a step where remembering is the point, such as a memory game.',
    ],
    questions: [
      {
        question: 'Does browser autofill meet 3.3.7?',
        answer:
          'No. The site has to offer the information itself. Autofill, where the browser fills in details it saved earlier, depends on the browser and its settings, so it does not count here, although it does count towards 3.3.8 Accessible Authentication (Minimum).',
      },
      {
        question: 'Does 3.3.7 require remembering details between visits?',
        answer:
          'No. It covers one process in one session. A site does not have to store what someone entered last week.',
      },
      {
        question: 'Is asking to confirm a new password a failure of 3.3.7?',
        answer:
          'No. Typing a new password twice to confirm it is allowed for security, when the password is hidden as it is typed.',
      },
    ],
  },

  {
    num: '3.3.8',
    name: 'Accessible Authentication (Minimum)',
    level: 'AA',
    since: '2.2',
    guideline: '3.3',
    labs: ['accessible-auth'],
    gist:
      'Signing in must not rest on a memory or puzzle test unless there is an alternative or help.',
    plain:
      'Signing in must not depend on a test of memory or thinking, such as recalling a password, copying a code by hand or solving a puzzle, unless there is another way in or help to pass it. ' +
      'Letting people paste, and letting a password manager fill in the password, counts as that help, so a site that blocks paste fails. ' +
      'A test that asks people to recognise objects, or to pick a photo they gave the site, is allowed.',
    impact:
      'Some people with cognitive disabilities cannot memorise a password, solve a puzzle or retype a one-time code, and people with dyslexia or dyscalculia can find it hard to copy letters and numbers correctly. ' +
      'When signing in rests on one of those tasks, they are shut out of their own account. ' +
      'Password managers and pasting do the remembering and copying for them, as long as the site allows both.',
    history:
      '[WCAG](glossary#wcag) 2.0 (2008) asked only, in 1.1.1, that a CAPTCHA puzzle be described in text and offered in more than one form, such as a picture and a sound. ' +
      'WCAG 2.2 (2023) added 3.3.8 as a new [success criterion](glossary#success-criterion), at [Level AA](glossary#level), so that signing in no longer tests memory. ' +
      'It added 3.3.9 Accessible Authentication (Enhanced) at Level AAA too, which drops the exceptions for recognising objects and for content the person gave the site.',
    seeAlso: [
      { num: '3.3.7', reason: 'Later steps of a form must not make people remember answers either.' },
      { num: '1.3.5', reason: 'Marking the username field’s purpose helps password managers fill it.' },
      { num: '1.1.1', reason: 'A CAPTCHA image still needs a text alternative saying what it is.' },
    ],
    fail: {
      caption: 'A puzzle, and paste disabled.',
      live: { Example: PuzzleSignIn, keys: SIGNIN_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Password</span>
            <span aria-hidden="true" className="swatch-field border--strong formdemo__ph">
              paste disabled
            </span>
            <span className="formdemo__hint">Select every square with a bus</span>
          </div>
          <p className="example-note">
            Blocking paste breaks password managers, which is the mechanism that made the
            memory test survivable. The image puzzle is a second cognitive test on top.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Paste allowed, and a route that tests nothing.',
      live: { Example: PasteableSignIn, keys: SIGNIN_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="formdemo">
            <span className="formdemo__label">Password</span>
            <span aria-hidden="true" className="swatch-field border--strong" />
            <span className="formdemo__hint">
              Paste and autofill work · or sign in with a passkey · or email me a link
            </span>
          </div>
          <p className="example-note">
            Allowing paste is the single highest-value change and costs one deleted event
            handler. Passkeys and emailed links remove the memory test altogether.
          </p>
        </>
      ),
    },
    diff: {
      title: 'signin.js',
      lines: [
        { kind: 'del', text: "password.addEventListener('paste', (e) => e.preventDefault());" },
        { kind: 'add', text: '// Password managers are the accommodation. Do not block them.' },
      ],
      note:
        'Deleting this line is a net security gain too — blocking paste pushes people towards ' +
        'passwords short enough to type from memory.',
    },
    quickCheck: {
      question:
        'A bank’s sign-in asks for the 2nd, 5th and 8th characters of your password, each in a box of its own. There is no other way to sign in. Does it pass 3.3.8?',
      answer:
        'A password manager cannot fill the boxes, and a pasted password does not fit them, so people have to recall the password and count through it in their head. ' +
        'That is a memory test with no help. ' +
        'Ask for the whole password with paste allowed, or offer another way in, such as a passkey.',
      verdict: 'fail',
    },
    procedure: [
      'Find every way to sign in, including any extra step such as a one-time code, a security question or a CAPTCHA (a puzzle that checks you are a person), and any request to sign in again before a sensitive action.',
      'Paste a password from the clipboard into the password field. Check that the paste works and that a password manager can fill the field.',
      'If the site sends a one-time code, check that you can paste it or that it fills in by itself, rather than having to type it from another screen.',
      'For each puzzle or CAPTCHA, check that there is another way through with no puzzle, or that the test only asks you to recognise objects or pick content you gave the site yourself.',
      'Right-click each sign-in field and choose Inspect to open your browser’s developer tools. Check that they have labels and autocomplete="username" and autocomplete="current-password", so password managers recognise them.',
    ],
    questions: [
      {
        question: 'Does blocking paste in a password field fail 3.3.8?',
        answer:
          'Yes, unless there is another way to sign in. Blocking paste makes people type the password from memory or copy it out character by character, which is the kind of memory test 3.3.8 is there to remove.',
      },
      {
        question: 'Are one-time codes sent by text message allowed under 3.3.8?',
        answer:
          'Only when the code can be pasted or fills in by itself. A code the reader has to copy by hand from their phone into the form fails.',
      },
      {
        question: 'Is an image CAPTCHA allowed under 3.3.8?',
        answer:
          'Only when it asks the reader to recognise objects, such as picking the photos with cars in, or to pick content they gave the site, or when there is another way through. 3.3.9 Accessible Authentication (Enhanced) allows neither of the first two.',
      },
    ],
  },
];
