/**
 * Guideline 2.2 — Enough Time.
 *
 * Both criteria come down to the same assumption: that everyone reads, types, and decides at
 * the speed the person who built the thing does.
 */

import { useId, useRef, useState, type Ref } from 'react';
import { useClockNow } from '../live/clock';
import { slideAt } from '../labs/timing/carousel';
import { Slides } from '../labs/timing/timingParts';
import type { CriterionRecord, LiveExample } from './types';

/*
 * 2.2.1's live examples (#61): a one-field application on a two-minute session, on the stage's
 * mock clock. Nothing runs until the reader presses "Wait 20 seconds" or "Run the clock". The
 * broken one ends without a word and takes the answer with it; the fixed one warns 20 seconds
 * ahead in an alert, offers more time in one press, and keeps the answer if the time runs out.
 * Each names what it shows in `data-timer`, for the clock instrument.
 */

const SESSION = 120;
const WARN = 20;

function NameField({ field }: { readonly field?: Ref<HTMLInputElement> }) {
  const id = useId();
  return (
    <form className="lform" onSubmit={(e) => e.preventDefault()}>
      <label className="lform__label" htmlFor={`${id}-name`}>
        Full name
      </label>
      <input
        ref={field}
        id={`${id}-name`}
        autoComplete="name"
        defaultValue="Sam Okafor"
        className="lform__field"
      />
      <button type="submit" className="btn p sm">
        Send application
      </button>
    </form>
  );
}

function ExpiringForm() {
  const now = useClockNow();
  if (now >= SESSION) {
    return (
      <div className="sess" data-timer="Session expired, answer lost">
        <div className="notice notice--bad">
          <span className="notice__title">Session expired</span>
          <span>Please sign in again. Your answers have been cleared.</span>
        </div>
      </div>
    );
  }
  return (
    <div className="sess" data-timer="Form open">
      <NameField />
    </div>
  );
}

function WarnedForm() {
  const now = useClockNow();
  const field = useRef<HTMLInputElement>(null);
  const [deadline, setDeadline] = useState(SESSION);
  const left = deadline - now;
  if (left <= 0) {
    return (
      <div className="sess" data-timer="Session ended, answer saved">
        <div className="notice">
          <span className="notice__title">Session ended</span>
          <span>Your answers are saved. Sign in to carry on where you left off.</span>
        </div>
      </div>
    );
  }
  const warned = left <= WARN;
  const shows = warned ? 'Warning: Still there?' : deadline > SESSION ? 'Form open, time extended' : 'Form open';
  return (
    <div className="sess" data-timer={shows}>
      {/* In the page from the start, so the warning is announced when it fills. */}
      <div role="alert">
        {warned ? (
          <div className="notice">
            <span className="notice__title">Still there?</span>
            <span>Your session ends in {WARN} seconds. Your answers are saved.</span>
            <span className="notice__actions">
              <button
                type="button"
                className="btn p sm"
                onClick={() => {
                  setDeadline(now + SESSION);
                  field.current?.focus();
                }}
              >
                Give me more time
              </button>
            </span>
          </div>
        ) : null}
      </div>
      <NameField field={field} />
    </div>
  );
}

const SESSION_LIVE: Omit<LiveExample, 'Example'> = {
  keys: ['tab', 'shift-tab', 'enter', 'read', 'wait', 'run'],
  instruments: ['clock', 'announcement-log'],
  clock: { end: 180 },
};

/*
 * 2.2.2's live examples (#62): a carousel that moves a slide every four mock seconds once the
 * reader moves the stage's clock. The broken one has no control; the fixed one has a real Pause
 * button before the slides. `data-timer` names the phase (moving, past five seconds, paused),
 * never the slide, so a running clock isn't a change on every tick.
 */

const MOVING = 5;

function ShopLink() {
  return (
    <a href="#shop-the-sale" className="tcar__link" onClick={(e) => e.preventDefault()}>
      Shop the sale
    </a>
  );
}

function MovingCarousel() {
  const now = useClockNow();
  const shows = now <= MOVING ? 'Moving on its own' : 'Still moving after 5 seconds, no control';
  return (
    <div className="tcar" data-timer={shows}>
      <Slides slide={slideAt(now)} />
      <ShopLink />
    </div>
  );
}

function PausableCarousel() {
  const now = useClockNow();
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const shows =
    pausedAt !== null
      ? 'Paused by the reader'
      : now <= MOVING
        ? 'Moving, with Pause'
        : 'Moving after 5 seconds, with Pause';
  return (
    <div className="tcar" data-timer={shows}>
      <button
        type="button"
        className="btn o sm"
        onClick={() => setPausedAt(pausedAt === null ? now : null)}
      >
        {pausedAt === null ? 'Pause' : 'Play'}
      </button>
      <Slides slide={slideAt(pausedAt ?? now)} />
      <ShopLink />
    </div>
  );
}

const CAROUSEL_LIVE: Omit<LiveExample, 'Example'> = {
  keys: ['tab', 'shift-tab', 'enter', 'read', 'wait', 'run'],
  instruments: ['clock', 'announcement-log'],
  clock: { end: 60 },
};

export const G2_2: readonly CriterionRecord[] = [
  {
    num: '2.2.1',
    name: 'Timing Adjustable',
    level: 'A',
    since: '2.0',
    guideline: '2.2',
    labs: ['session-timeout'],
    gist: 'A time limit must let people turn it off, make it longer, or ask for more time.',
    plain:
      'When a page sets a time limit, such as a session that signs you out, people must be able to turn it off, make it at least ten times longer, or ask for more time. ' +
      'Asking for more time means a warning at least 20 seconds before the end and one simple action, such as pressing a button, that works at least ten times over. ' +
      'Live events such as auctions, limits that more time would make pointless, and limits over 20 hours are exempt.',
    impact:
      'People with physical disabilities often need more time to type and react, and people with low vision need more time to find things on screen and read them. ' +
      'People who are blind and use a [screen reader](glossary#screen-reader), software that reads the page aloud, need time to learn the layout and find the controls, and people with cognitive, language or learning disabilities need more time to read and understand. ' +
      'Deaf people whose first language is sign language may be reading the page in their second language. ' +
      'A limit they cannot change can shut any of them out of a task, such as an application form that signs them out before they finish.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked only that pages not refresh or redirect themselves on a timer. ' +
      'WCAG 2.0 (2008) widened that into [success criterion](glossary#success-criterion) 2.2.1, at [Level A](glossary#level), covering any time limit and letting people turn it off, adjust it or extend it. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '2.2.2', reason: 'Content that moves on its own sets a reading limit too, and needs a pause control.' },
      { num: '4.1.3', reason: 'A warning that time is running out has to reach screen reader users too.' },
      { num: '3.3.8', reason: 'If time runs out, signing back in must not depend on a memory test.' },
    ],
    fail: {
      caption: 'Session ends without warning, taking the form with it.',
      live: { Example: ExpiringForm, ...SESSION_LIVE },
      render: () => (
        <>
          <div className="notice notice--bad">
            <span className="notice__title">Session expired</span>
            <span>Please sign in again.</span>
          </div>
          <p className="example-note">
            Two minutes, no warning, and the half-finished application is gone. Anyone
            typing with a switch, looking words up, or interrupted by care needs starts over —
            and hits the same wall next time.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'A warning, an extension, and the work preserved.',
      live: { Example: WarnedForm, ...SESSION_LIVE },
      render: () => (
        <>
          <div className="notice">
            <span className="notice__title">Still there?</span>
            <span>Your session ends in {WARN} seconds. Your answers are saved.</span>
            <span className="notice__actions">
              <span className="pill">Give me more time</span>
              <span className="pill">Sign out</span>
            </span>
          </div>
          <p className="example-note">
            Warned {WARN} seconds before the two-minute limit, extended by one obvious action,
            and the data survives either way. Saving the work is not strictly required by the criterion — it is what
            makes the difference between compliant and kind.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A bank signs you out after 15 minutes without activity. A minute before, a dialog says "You will be signed out in 60 seconds" and offers a "Stay signed in" button, which works as often as you press it. Does it pass 2.2.1?',
      answer:
        'The warning comes 60 seconds before the end, more than the 20 seconds needed, and one button press extends the time with no limit on how often. ' +
        'A limit set for security still counts, and this one meets it. ' +
        'A tester who lets the minute run out is signed out, which is allowed, because they were warned and could have asked for more time.',
      verdict: 'pass',
    },
    procedure: [
      'List every time limit the page sets: a session that signs the person out, a form that expires, a quiz with a clock, a message that disappears after a few seconds, a page that redirects on its own.',
      'For each one, start the activity and wait without touching anything. Time how long it takes to expire, with a stopwatch or the clock in the corner of the screen.',
      'Check that the person gets at least one of these before the limit is reached: a setting that turns it off, a setting that makes it at least ten times longer, or a warning with at least 20 seconds to extend it with one simple action such as pressing a button.',
      'Where the warning is the way to pass, extend the limit again and again. Check that it can be extended at least ten times.',
      'Check that the warning can be reached with the keyboard and is announced by a screen reader (NVDA on Windows, VoiceOver on a Mac), so the person knows it is there.',
      'For any limit that cannot be changed, check that it is one of the exceptions: part of a live event such as an auction, a limit that extending would make pointless, or a limit longer than 20 hours.',
    ],
    questions: [
      {
        question: 'Does a session timeout for security fail 2.2.1?',
        answer:
          'Only when the person has no way to keep the session going. Warn them before it ends and let them extend it with one action, or let them choose a longer session when they sign in.',
      },
      {
        question: 'Is a ticket hold of ten minutes allowed?',
        answer:
          'Yes, when extending it would defeat its purpose. Holding seats for one person indefinitely would keep them from everyone else, so that limit is essential and is exempt.',
      },
      {
        question: 'Does 2.2.1 cover a carousel that moves on its own?',
        answer:
          'Only in part. A carousel that advances on a timer sets a time limit on reading each slide, but the usual fix, a control that pauses or stops it, is what 2.2.2 Pause, Stop, Hide asks for. Meet 2.2.2 and the carousel usually meets 2.2.1 too.',
      },
    ],
  },

  {
    num: '2.2.2',
    name: 'Pause, Stop, Hide',
    level: 'A',
    since: '2.0',
    guideline: '2.2',
    demos: ['autoplay-2-2-2'],
    labs: ['stop-carousel'],
    gist:
      'Anything that moves or updates by itself for over five seconds must let people pause or stop it.',
    plain:
      'Anything that starts moving, blinking or scrolling on its own beside other content, and keeps going for more than five seconds, needs a control to pause, stop or hide it. ' +
      'Content that updates on its own beside other content, such as live scores, needs a control to pause, stop or hide it, or to choose how often it updates. ' +
      'Movement or updates that are essential to the activity are exempt.',
    impact:
      'Something that moves or blinks beside what you are reading pulls your eye away from it. ' +
      'People with attention deficit disorders, people with reading or intellectual disabilities and people with low literacy can find the rest of the page hard or impossible to use while it keeps going. ' +
      'Anyone who reads slowly can lose a slide before they finish it, and content that keeps updating can also cause problems for people using a [screen reader](glossary#screen-reader), which reads the page aloud.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked authors to avoid blinking and moving content altogether, until browsers let people freeze it. ' +
      'WCAG 2.0 (2008) replaced that with [success criterion](glossary#success-criterion) 2.2.2, at [Level A](glossary#level): content may move, as long as people can pause, stop or hide it. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '2.2.1', reason: 'A carousel that moves on a timer also sets a time limit on reading each slide.' },
      { num: '2.3.1', reason: 'Blinking faster than three times a second is flashing, which can cause seizures.' },
      { num: '1.4.2', reason: 'Sound that plays on its own needs a way to stop it, as movement does.' },
    ],
    fail: {
      caption: 'A carousel that advances on its own, with no control.',
      live: { Example: MovingCarousel, ...CAROUSEL_LIVE },
      render: () => (
        <>
          <div className="carousel" aria-hidden="true">
            <span className="carousel__slide carousel__slide--on" />
            <span className="carousel__slide" />
            <span className="carousel__slide" />
            <span className="carousel__dots">● ○ ○</span>
          </div>
          <p className="example-note">
            It advances every four seconds. A magnifier user reading the left edge loses their
            place each time; anyone reading slowly never finishes a slide.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'A pause control, present before the motion starts.',
      live: { Example: PausableCarousel, ...CAROUSEL_LIVE },
      render: () => (
        <>
          <div className="carousel" aria-hidden="true">
            <span className="carousel__slide carousel__slide--on" />
            <span className="carousel__slide" />
            <span className="carousel__slide" />
            <span className="carousel__dots">
              <span className="pill">❚❚ Pause</span> ● ○ ○
            </span>
          </div>
          <p className="example-note">
            Pause is a real control in the tab order, not a hover-only affordance. Honouring{' '}
            <span className="alt-code">prefers-reduced-motion</span> by not auto-advancing at
            all is better still — the demos on this page take that route.
          </p>
        </>
      ),
    },
    diff: {
      title: 'carousel.js',
      lines: [
        { kind: 'del', text: 'setInterval(next, 4000);' },
        { kind: 'add', text: "const still = matchMedia('(prefers-reduced-motion: reduce)').matches;" },
        { kind: 'add', text: 'let timer = still ? null : setInterval(next, 4000);' },
        { kind: 'add', text: 'pauseButton.addEventListener("click", () => {' },
        { kind: 'add', text: '  timer = timer ? clearInterval(timer) : setInterval(next, 4000);' },
        { kind: 'add', text: '});' },
      ],
      note:
        'The reader’s stated preference decides whether it starts; the button decides whether ' +
        'it continues. Neither alone is sufficient.',
    },
    quickCheck: {
      question:
        'A home page carousel moves to its next slide every six seconds, beside the rest of the page, and stops by itself after the third slide, 18 seconds in. It has no pause button. Does it pass 2.2.2?',
      answer:
        'Stopping on its own is not a way for the reader to pause it, and for 18 seconds it pulls the eye and takes slides away from anyone still reading. ' +
        'Add a pause button that the keyboard reaches before the carousel, or do not advance it on its own at all.',
      verdict: 'fail',
    },
    procedure: [
      'Load the page and watch it for 10 seconds without touching anything. Note everything that moves, blinks, scrolls or updates on its own: carousels, tickers, animated backgrounds, videos without sound, live scores, feeds.',
      'For each item that starts by itself, sits next to other content and runs for more than five seconds, look for a control that pauses, stops or hides it.',
      'Reach that control with the keyboard alone and use it. Check that the movement stops and stays stopped, and does not start again when focus leaves.',
      'For content that updates on its own, such as a news feed or a share price, check that the person can pause the updates, stop them, hide them, or choose how often they arrive.',
      'Turn on Reduce motion in the operating system settings and reload. Check what still moves, and whether a control is still needed for it.',
    ],
    questions: [
      {
        question: 'Does an animation that lasts four seconds need a pause button?',
        answer:
          'No. Movement that stops by itself within five seconds is outside 2.2.2. Blinking that stops within five seconds passes too.',
      },
      {
        question: 'Does a loading spinner fail 2.2.2?',
        answer:
          'No, when it is the only thing on screen and the person cannot do anything until loading ends. A spinner that keeps turning beside content the person is trying to read needs a way to stop or hide it.',
      },
      {
        question: 'Does a carousel that pauses while it has focus pass 2.2.2?',
        answer:
          'No. Pausing on focus or hover stops the movement only while the person stays on the carousel, and it starts again as soon as they move on to read something else. Give it a pause or stop button that keeps it still.',
      },
    ],
  },
];
