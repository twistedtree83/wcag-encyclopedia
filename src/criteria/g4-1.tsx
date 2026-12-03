/**
 * Guideline 4.1 — Compatible.
 *
 * Two criteria, and the whole of principle 4. 4.1.1 Parsing was removed in WCAG 2.2 — browsers
 * recover from malformed markup consistently now, and the criterion was failing sites for
 * problems no assistive technology actually had.
 */

import { useState } from 'react';
import type { CriterionRecord, LiveExample } from './types';

/*
 * 4.1.2's live examples (#43), the pilot. The broken toggle is the diff's "before": two divs and
 * a click handler, focusable but with no name, role or state. The fixed one is the diff's "after".
 */

function BrokenToggle() {
  const [on, setOn] = useState(true);
  return (
    <div className="live-toggle">
      <div className={on ? 'toggle toggle--on' : 'toggle'} tabIndex={0} onClick={() => setOn(!on)}>
        <span className="toggle__knob" />
      </div>
      <div>Email notifications</div>
    </div>
  );
}

function FixedToggle() {
  const [on, setOn] = useState(true);
  return (
    <label className="live-toggle">
      <input type="checkbox" role="switch" checked={on} onChange={(e) => setOn(e.target.checked)} />
      Email notifications
    </label>
  );
}

const TOGGLE_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'space', 'read'];

/*
 * 4.1.3's live examples (#51): Add to basket updates the count. The broken basket changes only
 * the count, which no screen reader says; the fixed one also puts a message in a status region
 * that was in the page from the start, so it is announced while focus stays on the button.
 */

function SilentBasket() {
  const [count, setCount] = useState(3);
  return (
    <div className="live-shop">
      <p>Wireless headphones</p>
      <button type="button" className="btn o sm" onClick={() => setCount(count + 1)}>
        Add to basket
      </button>
      <p>Basket ({count})</p>
    </div>
  );
}

function AnnouncedBasket() {
  const [count, setCount] = useState(3);
  return (
    <div className="live-shop">
      <p>Wireless headphones</p>
      <button type="button" className="btn o sm" onClick={() => setCount(count + 1)}>
        Add to basket
      </button>
      <p>Basket ({count})</p>
      <p role="status">{count > 3 ? `Added. ${count} items in basket.` : ''}</p>
    </div>
  );
}

const BASKET_KEYS: LiveExample['keys'] = ['tab', 'enter', 'read'];

export const G4_1: readonly CriterionRecord[] = [
  {
    num: '4.1.2',
    name: 'Name, Role, Value',
    level: 'A',
    since: '2.0',
    guideline: '4.1',
    demos: ['name-4-1-2'],
    labs: ['name-role-value'],
    gist:
      'Every control must expose its name, its role and its current state, and update them as they change.',
    plain:
      'Every control on a page, such as a button, checkbox or menu, has to tell [assistive technology](glossary#assistive-technology), the software disabled people use to work a computer, three things in its code: its name, what kind of control it is (its role), and its state, such as on or off. ' +
      'When the state changes, the code has to change with it. ' +
      'Native HTML controls do this by themselves, so the failures are nearly always controls built from div and span elements.',
    impact:
      'People who are blind use a [screen reader](glossary#screen-reader), which reads the page aloud, and it can tell them about a control only what the control’s code exposes. ' +
      'A custom toggle with no name, role or state is announced as nothing they can use, so they cannot tell it is there, what it does or whether it is on. ' +
      'Other assistive technology also reads a control’s role and state from the code to operate it for the person.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked for scripts and applets, the custom controls of the time, to work with assistive technology. ' +
      'WCAG 2.0 (2008) made that [success criterion](glossary#success-criterion) 4.1.2, at [Level A](glossary#level), and spelled out what every control must expose: its name, its role and its state. ' +
      'It reads the same in WCAG 2.1 and 2.2, though 2.2 removed 4.1.1 Parsing, the criterion before it, as obsolete.',
    seeAlso: [
      { num: '2.5.3', reason: 'The name in the code must contain the words people see on the label.' },
      { num: '4.1.3', reason: 'A change a control makes elsewhere on the page needs announcing too.' },
      { num: '2.1.1', reason: 'A custom control must also work from the keyboard, not only a mouse.' },
    ],
    fail: {
      caption: 'A custom toggle that exposes nothing.',
      live: { Example: BrokenToggle, keys: TOGGLE_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="a11ytree">
            <span className="a11ytree__ui">
              <span className="toggle toggle--on" aria-hidden="true">
                <span className="toggle__knob" />
              </span>
              Email notifications
            </span>
            <span className="a11ytree__label">announced as</span>
            <span className="a11ytree__out a11ytree__out--bad">“” — group</span>
          </div>
          <p className="example-note">
            Two <span className="alt-code">div</span>s and a click handler. No name, no role, no
            state — a screen reader user cannot tell it exists, let alone whether it is on.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Name, role, and state, all present and live.',
      live: { Example: FixedToggle, keys: TOGGLE_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="a11ytree">
            <span className="a11ytree__ui">
              <span className="toggle toggle--on" aria-hidden="true">
                <span className="toggle__knob" />
              </span>
              Email notifications
            </span>
            <span className="a11ytree__label">announced as</span>
            <span className="a11ytree__out">“Email notifications, switch, on”</span>
          </div>
          <p className="example-note">
            A native <span className="alt-code">&lt;input type="checkbox" role="switch"&gt;</span>{' '}
            gets all three for nothing and updates itself. Where a custom element is
            unavoidable, <span className="alt-code">role</span>,{' '}
            <span className="alt-code">aria-checked</span>, and a real label have to be written
            and kept in sync by hand.
          </p>
        </>
      ),
    },
    diff: {
      title: 'settings.html',
      lines: [
        { kind: 'del', text: '<div class="toggle" tabindex="0" onclick="toggle()"></div>' },
        { kind: 'del', text: '<div class="toggle-text">Email notifications</div>' },
        { kind: 'add', text: '<label>' },
        { kind: 'add', text: '  <input type="checkbox" role="switch" checked>' },
        { kind: 'add', text: '  Email notifications' },
        { kind: 'add', text: '</label>' },
      ],
      note:
        'The state changes are the part hand-rolled components forget. A native control cannot ' +
        'fall out of sync with itself.',
    },
    quickCheck: {
      question:
        'A “Show filters” control is a summary element with that text, inside a details element. Pressing it opens and closes the list of filters below, and no script is involved. Does it pass 4.1.2?',
      answer:
        'The summary takes its name from its text, and the browser gives it a role and an open or closed state, and updates that state each time it changes. ' +
        'Screen readers word it differently, such as “button, collapsed” or “disclosure triangle”, but each one gives the name, the role and the state.',
      verdict: 'pass',
    },
    procedure: [
      'List every control on the page that is not a native HTML control: anything built from div or span elements that acts as a button, toggle, tab, menu or slider.',
      'Open the accessibility inspector in your browser (the Accessibility pane in Chrome or Edge DevTools, or the Accessibility tab in Firefox) and select each control. Check that it has a name, and that the name says what the control does.',
      'Read the role the inspector shows for each control. It has to say what the control is, such as button, checkbox, switch, tab or slider. A role of generic, group or none means the control exposes no role.',
      'Operate each control with the keyboard while the inspector is open. Check that its state changes with it: a toggle turns checked, a menu button turns expanded, a slider reports its new value.',
      'Turn on a screen reader (NVDA on Windows, VoiceOver on a Mac) and move to each control. Listen for its name, its role and its state, then change it and listen for the new state.',
    ],
    questions: [
      {
        question: 'Do native HTML controls pass 4.1.2 on their own?',
        answer:
          'Yes, once they have a name. A native button, link, checkbox or select exposes its role and state and keeps them up to date by itself. Most failures are custom controls, or native ones whose role has been overridden with [ARIA](glossary#aria), the attributes that tell assistive technology what a control is.',
      },
      {
        question: 'Is aria-label enough to pass 4.1.2?',
        answer:
          'No. aria-label gives a control a name, but it still needs a role, and a state if it has one. A div with aria-label and a click handler is still announced as nothing a person can operate.',
      },
      {
        question: 'Does 4.1.2 check that the name matches the visible label?',
        answer:
          'No. 4.1.2 asks only that the control has a name. 2.5.3 Label in Name asks that the name contains the words of the visible label, so a person using [voice control](glossary#voice-control), software worked by speaking, can say what they see.',
      },
    ],
  },

  {
    num: '4.1.3',
    name: 'Status Messages',
    level: 'AA',
    since: '2.1',
    guideline: '4.1',
    demos: ['live-4-1-3'],
    labs: ['status-message'],
    gist:
      'A message that appears without moving focus, such as a result count, must be read out.',
    plain:
      'When a page shows a short message, such as “3 results”, “Saved” or “Added to basket”, while [keyboard focus](glossary#keyboard-focus), the marker for what the next key press acts on, stays where it was, its code must mark it so that a [screen reader](glossary#screen-reader), software that reads the page aloud, says it. ' +
      'In HTML that means a container with role="status", or role="alert" for a warning that cannot wait, already on the page before the message arrives. ' +
      'Moving focus to each message instead would pull people away from what they were doing.',
    impact:
      'People who are blind or have low vision and use a screen reader hear what is at their focus, so a message that appears somewhere else on screen passes them by. ' +
      'When “Added to basket” is not announced, they press the button, hear nothing, and cannot tell whether it worked. ' +
      'A marked message also lets [assistive technology](glossary#assistive-technology) for people with cognitive disabilities delay or hold back messages that would interrupt them.',
    history:
      '[WCAG](glossary#wcag) 2.1 (2018) added 4.1.3 as a new [success criterion](glossary#success-criterion), at [Level AA](glossary#level). ' +
      'Nothing in WCAG 1.0 or 2.0 asked for a message that does not take focus to be announced. ' +
      'It reads the same in WCAG 2.2.',
    seeAlso: [
      { num: '3.3.1', reason: 'An error message also has to say what went wrong and where.' },
      { num: '4.1.2', reason: 'The control that set off the message needs a name, role and state too.' },
    ],
    fail: {
      caption: 'The basket updates silently.',
      live: { Example: SilentBasket, keys: BASKET_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="a11ytree">
            <span className="a11ytree__ui">Basket (3) → Basket (4)</span>
            <span className="a11ytree__label">announced as</span>
            <span className="a11ytree__out a11ytree__out--bad">— nothing —</span>
          </div>
          <p className="example-note">
            The number changed in the corner of the screen. A screen reader user pressed Add
            and heard silence; they have no way to know whether it worked.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'A live region announces it, without stealing focus.',
      live: { Example: AnnouncedBasket, keys: BASKET_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="a11ytree">
            <span className="a11ytree__ui">Basket (3) → Basket (4)</span>
            <span className="a11ytree__label">announced as</span>
            <span className="a11ytree__out">“Added. 4 items in basket.”</span>
          </div>
          <p className="example-note">
            <span className="alt-code">role="status"</span> for routine updates,{' '}
            <span className="alt-code">role="alert"</span> for problems that need interrupting.
            The container has to exist in the DOM <em>before</em> the text is put into it, or
            many screen readers announce nothing. This page uses exactly this for its filter
            result count.
          </p>
        </>
      ),
    },
    diff: {
      title: 'basket.js',
      lines: [
        { kind: 'del', text: 'counter.textContent = `Basket (${n})`;' },
        { kind: 'context', text: '// <p id="status" role="status"></p> already in the DOM' },
        { kind: 'add', text: 'counter.textContent = `Basket (${n})`;' },
        { kind: 'add', text: 'status.textContent = `Added. ${n} items in basket.`;' },
      ],
      note:
        'Announce sparingly. A live region that fires on every keystroke is as unusable as one ' +
        'that never fires at all — which is why this page’s scroll position indicator is not one.',
    },
    quickCheck: {
      question:
        'After a search, a paragraph reading “12 results” changes its text. The paragraph has role="status" and was in the page from the start, and focus stays in the search box. Does it pass 4.1.3?',
      answer:
        'The message is in a status region that was there before its text changed, so a screen reader reads it without focus moving. ' +
        'It may wait until the screen reader finishes what it is saying, which is how role="status" is meant to work.',
      verdict: 'pass',
    },
    procedure: [
      'List every message that appears without focus moving to it: a result count after filtering, a confirmation that something was saved or added, a progress update, an error summary shown after a form is sent.',
      'Open the accessibility inspector in your browser (in Chrome, Edge or Firefox DevTools) and select the element that holds each message. Check that it, or a container around it, has role="status", role="alert", role="log" or an aria-live attribute.',
      'Reload the page and check, before you trigger the message, that its container is already there. A live region (a container whose changes a screen reader reads out) added to the page together with its text is often not announced.',
      'Turn on a screen reader (NVDA on Windows, VoiceOver on a Mac), trigger each message and listen. It has to be read out while focus stays where you left it.',
      'Check which messages interrupt. Routine updates belong in role="status", which waits until the screen reader finishes speaking; only errors and warnings that cannot wait belong in role="alert".',
    ],
    questions: [
      {
        question: 'Does 4.1.3 apply when focus moves to the message?',
        answer:
          'No. A message that takes focus is read out when it gets focus, so 4.1.3 covers only messages that appear while focus stays somewhere else.',
      },
      {
        question: 'Does a loading spinner need to be announced?',
        answer:
          'Yes, when it tells people something they need to know, such as that their search is still running. Put a text alternative such as “Loading results” in a status region, so a screen reader says it without moving focus.',
      },
      {
        question: 'Should status messages use aria-live="assertive"?',
        answer:
          'Only for a message that cannot wait, such as an error or a session about to time out. An assertive region interrupts whatever the screen reader is saying, so a routine update belongs in role="status", which is polite.',
      },
    ],
  },
];
