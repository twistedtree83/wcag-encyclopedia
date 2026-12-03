/**
 * Guideline 2.1 — Keyboard Accessible.
 *
 * The audience here is wider than it first looks: not only people who cannot use a mouse, but
 * switch users, voice-control users, screen reader users, and anyone whose trackpad has died.
 * Keyboard support is the substrate every other input method is built on.
 */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { basketText } from '../labs/keyboard-control/keyboard';
import { didAction } from '../live/actions';
import type { CriterionRecord, LiveExample } from './types';

/* --- Live examples (#45) --------------------------------------------------------------------- */

/**
 * 2.1.1: a quantity field and "Add to basket". Broken, the control is a div with a click handler
 * and no tabindex, so Tab never reaches it; fixed, it is a button. The basket is a status message.
 */
function Basket({ real }: { real: boolean }) {
  const [n, setN] = useState(0);
  const add = () => setN((x) => x + 1);
  return (
    <div className="kb-basket">
      <label className="kb-field">
        Quantity
        <input type="text" inputMode="numeric" defaultValue="1" autoComplete="off" />
      </label>
      {real ? (
        <button type="button" className="realbtn" onClick={add}>
          Add to basket
        </button>
      ) : (
        <div className="fakebtn" onClick={add}>
          Add to basket
        </div>
      )}
      <p className="kb-count" role="status">
        {basketText(n)}
      </p>
    </div>
  );
}

const BASKET_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter', 'space'];

/**
 * 2.1.2: a newsletter panel that loops focus between its controls, as a modal does. Broken, it
 * binds no Escape and its Close is a mouse-only span: Tab cycles Email and Subscribe forever.
 * Fixed, Escape and a real Close button shut it and send focus back to the trigger. The fixed
 * loop is real, so its exit is written on the panel.
 */
function Newsletter({ exit }: { exit: boolean }) {
  const [open, setOpen] = useState(true);
  const trigger = useRef<HTMLButtonElement>(null);
  const email = useRef<HTMLInputElement>(null);
  /** Set once the reader opens or closes it, so the first render moves no focus. */
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    (open ? email : trigger).current?.focus();
  }, [open]);
  const show = (next: boolean) => {
    moved.current = true;
    setOpen(next);
  };
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && exit) {
      didAction(e.currentTarget, 'Closed the newsletter');
      show(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const stops = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('input, button'));
    const [first, last] = [stops[0], stops[stops.length - 1]];
    const at = document.activeElement;
    if (!e.shiftKey && at === last) {
      e.preventDefault();
      first?.focus();
    } else if (e.shiftKey && at === first) {
      e.preventDefault();
      last?.focus();
    }
  };
  if (!open) {
    return (
      <button type="button" className="realbtn" ref={trigger} onClick={() => show(true)}>
        Sign up for the newsletter
      </button>
    );
  }
  return (
    <div className={exit ? 'trap trap--ok trap--live' : 'trap trap--live'} onKeyDown={keys}>
      <span className="trap__title">Newsletter</span>
      <label className="kb-field">
        Email
        <input type="email" autoComplete="email" ref={email} />
      </label>
      <div className="trap__row">
        <button type="button" className="realbtn">
          Subscribe
        </button>
        {exit ? (
          <button type="button" className="trap__close" onClick={() => show(false)}>
            Close
          </button>
        ) : (
          <span className="trap__close" onClick={() => show(false)}>
            Close
          </span>
        )}
      </div>
      <span className="trap__cycle">
        {exit
          ? 'Escape closes · focus returns to the trigger'
          : 'Tab ⟲ cycles between these two, forever'}
      </span>
    </div>
  );
}

const TRAP_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter', 'escape'];

/**
 * 2.1.4: a message with a reply box. "s" stars and "e" archives. Broken, the shortcuts listen on
 * the whole mail view, so dictating into the reply box fires them; fixed, they listen only on the
 * focused message, so dictation types into the box.
 */
function Inbox({ scoped }: { scoped: boolean }) {
  const [starred, setStarred] = useState(false);
  const [archived, setArchived] = useState(false);
  /** The star as of the last key, since a dictated phrase arrives faster than a render. */
  const star = useRef(false);
  const shortcut = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 's') {
      e.preventDefault();
      star.current = !star.current;
      didAction(e.currentTarget, star.current ? 'Starred the message' : 'Unstarred the message');
      setStarred(star.current);
    } else if (e.key === 'e') {
      e.preventDefault();
      didAction(e.currentTarget, 'Archived the message');
      setArchived(true);
    }
  };
  const where = archived ? 'Archived' : 'In the inbox';
  return (
    <div className="sc-mail" onKeyDown={scoped ? undefined : shortcut}>
      <button type="button" className="sc-msg" onKeyDown={scoped ? shortcut : undefined}>
        Quarterly report
      </button>
      <p className="sc-state" role="status">
        {starred ? `${where} · Starred` : where}
      </p>
      <label className="kb-field">
        Reply
        <input type="text" autoComplete="off" />
      </label>
    </div>
  );
}

const SHORTCUT_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'dictate'];

export const G2_1: readonly CriterionRecord[] = [
  {
    num: '2.1.1',
    name: 'Keyboard',
    level: 'A',
    since: '2.0',
    guideline: '2.1',
    labs: ['keyboard-control'],
    gist: 'Everything a page does with a mouse must also work from a keyboard alone.',
    plain:
      'Everything a page lets you do with a mouse must also work from a keyboard alone: every link, button, menu, form field and drag. ' +
      'Many people cannot use a mouse, and use the keyboard, or software that acts like one, instead. ' +
      'The one exception is a task that depends on the exact path of a hand movement, such as freehand drawing.',
    impact:
      'People who are blind cannot use a mouse, which needs eye and hand to work together, so they use the keyboard, often with a [screen reader](glossary#screen-reader) reading the page aloud. ' +
      'People with low vision can lose track of the pointer on screen, and some people with hand tremors find a mouse so hard to use that they rely on the keyboard. ' +
      'Many of the tools that stand in for a mouse operate a page by sending it keystrokes: on-screen keyboards, switches worked by breath, called sip-and-puff, and often [voice control](glossary#voice-control). ' +
      'A control the keyboard cannot reach, such as a menu that opens only on mouse hover, is out of reach for anyone who relies on the keyboard.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked for scripts and interface elements to work with any input device, not only a mouse. ' +
      'WCAG 2.0 (2008) made that [success criterion](glossary#success-criterion) 2.1.1, at [Level A](glossary#level), and named the keyboard as the device everything must work from. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '2.4.7', reason: 'Reaching every control is half the job; people also need to see where focus is.' },
      { num: '2.1.2', reason: 'Focus that can move into a widget must also be able to move out.' },
      { num: '2.4.3', reason: 'Tab has to move through the page in an order that makes sense.' },
    ],
    fail: {
      caption: 'A div pretending to be a button.',
      live: {
        Example: () => <Basket real={false} />,
        keys: BASKET_KEYS,
        instruments: ['focus-tracker', 'announcement-log'],
      },
      render: () => (
        <>
          <span aria-hidden="true" className="fakebtn">
            Add to basket
          </span>
          <p className="example-note">
            <span className="alt-code">&lt;div class="btn" onclick="…"&gt;</span>. It looks
            right and it works with a mouse. It takes no focus, Enter and Space do nothing, and
            a screen reader announces it as text.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'A real button element.',
      live: {
        Example: () => <Basket real />,
        keys: BASKET_KEYS,
        instruments: ['focus-tracker', 'announcement-log'],
      },
      render: () => (
        <>
          <button type="button" className="realbtn" onClick={(e) => e.preventDefault()}>
            Add to basket
          </button>
          <p className="example-note">
            Focusable, activated by Enter and Space, announced as a button, and it inherits the
            focus ring. Every one of those behaviours would otherwise be hand-written — and
            three of them are usually forgotten.
          </p>
        </>
      ),
    },
    diff: {
      title: 'basket.html',
      lines: [
        { kind: 'del', text: '<div class="btn" onclick="addToBasket()">Add to basket</div>' },
        { kind: 'add', text: '<button type="button" class="btn">Add to basket</button>' },
      ],
      note:
        'If a div genuinely cannot be replaced, it needs role="button", tabindex="0", and key ' +
        'handlers for both Enter and Space. Four things to get right instead of none.',
    },
    quickCheck: {
      question:
        'A price slider takes focus when you press Tab, but the arrow keys do not move it. Only a mouse drag changes the price. Does it pass 2.1.1?',
      answer:
        'Reaching a control is half the job; it also has to work from the keyboard. ' +
        'Someone who cannot use a mouse can land on the slider and still cannot set a price. ' +
        'Make the arrow keys move it, as a native range input does.',
      verdict: 'fail',
    },
    procedure: [
      'Put the mouse aside and click once in the browser address bar, so the page starts with no element focused.',
      'Press Tab to move [keyboard focus](glossary#keyboard-focus), the marker showing which control the keyboard will act on, through the page. Check that every link, button, field and custom control receives focus at some point.',
      'Activate each control from the keyboard: Enter for links and buttons, Space for buttons and checkboxes, arrow keys inside menus, tabs, radio groups and sliders. Check that it does what a click does.',
      'Find every function that a pointer reaches through hover, drag or right-click, such as a hover menu, a tooltip or a sortable list. Check that the same function can be reached from the keyboard.',
      'Check that no function needs a key held down or pressed in quick succession. A keystroke may take as long as the person needs.',
    ],
    questions: [
      {
        question: 'Does 2.1.1 require a visible focus indicator?',
        answer:
          'No. 2.1.1 asks only that everything can be operated from the keyboard. Seeing where focus is belongs to 2.4.7 Focus Visible, so a page can pass one and fail the other.',
      },
      {
        question: 'Does a drawing or signature tool have to work from the keyboard?',
        answer:
          'Only when the function does not depend on the path the pointer takes. Freehand drawing, where the speed and shape of each stroke are the result, is exempt. Placing a shape or drawing a straight line between two points is not, because the start and end points can be given from the keyboard.',
      },
      {
        question: 'Does a menu that opens only on mouse hover fail 2.1.1?',
        answer:
          'Yes, if its links cannot be reached any other way from the keyboard. Open it on focus or on Enter as well as on hover, or make every item in it reachable by Tab.',
      },
    ],
  },

  {
    num: '2.1.2',
    name: 'No Keyboard Trap',
    level: 'A',
    since: '2.0',
    guideline: '2.1',
    labs: ['keyboard-trap'],
    gist: 'Keyboard focus that can move into any part of a page must be able to move out again.',
    plain:
      'If someone can move [keyboard focus](glossary#keyboard-focus), the marker showing which control the keyboard will act on, into a part of the page, they must be able to move it out again with the keyboard alone. ' +
      'Tab, Shift+Tab, the arrow keys or Escape usually do it, and if leaving needs any other key, the page must say which. ' +
      'A dialog may hold focus inside it while it is open, as long as the keyboard can close it.',
    impact:
      'People who are blind and people with physical disabilities who rely on the keyboard, or a device that acts like one, move through a page only by moving focus. ' +
      'When focus goes into a part of the page and cannot leave, such as an embedded player or a custom widget, everything after it is out of their reach. ' +
      'A mouse user clicks somewhere else and never notices the trap; a keyboard user has no key that gets them out.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked for a logical tab order and for scripts to work without a mouse, but said nothing about focus getting stuck. ' +
      'WCAG 2.0 (2008) added 2.1.2 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level), and made it one of the few that apply to every part of a page, even content the page does not rely on to meet WCAG. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '2.1.1', reason: 'Every control has to be reachable from the keyboard before leaving it matters.' },
      { num: '2.4.3', reason: 'Once focus can leave a widget, it has to land somewhere that makes sense.' },
      { num: '2.4.7', reason: 'People also need to see where focus is, or they cannot tell they are stuck.' },
    ],
    fail: {
      caption: 'A hand-rolled focus trap with no way out.',
      live: {
        Example: () => <Newsletter exit={false} />,
        keys: TRAP_KEYS,
        instruments: ['focus-tracker', 'key-log'],
      },
      render: () => (
        <>
          <div className="trap">
            <span className="trap__title">Newsletter</span>
            <span aria-hidden="true" className="swatch-field border--strong">
              you@example.com
            </span>
            <span className="trap__cycle">Tab ⟲ cycles between these two, forever</span>
          </div>
          <p className="example-note">
            The modal loops focus correctly but binds no Escape and its close button is
            mouse-only. A mouse user closes it without noticing; a keyboard user is finished.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The loop has an exit.',
      live: {
        Example: () => <Newsletter exit />,
        keys: TRAP_KEYS,
        instruments: ['focus-tracker', 'key-log'],
      },
      render: () => (
        <>
          <div className="trap trap--ok">
            <span className="trap__title">Newsletter</span>
            <span aria-hidden="true" className="swatch-field border--strong">
              you@example.com
            </span>
            <span className="trap__cycle">Escape closes · focus returns to the trigger</span>
          </div>
          <p className="example-note">
            Trapping focus inside a modal is correct — the requirement is that the trap has a
            documented exit. Native <span className="alt-code">&lt;dialog&gt;</span> with{' '}
            <span className="alt-code">showModal()</span> provides one for free.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A cookie dialog keeps focus inside it: Tab and Shift+Tab cycle between its “Accept” and “Reject” buttons, and pressing Enter on either one closes it and puts focus back on the page. Escape does nothing. Does it pass 2.1.2?',
      answer:
        'Holding focus inside a dialog is fine while the keyboard can still close it, and Tab and Enter, keys everyone uses, do that here. ' +
        'Escape is the usual way out, so a tester who tries it first may think they are stuck, but 2.1.2 does not require it.',
      verdict: 'pass',
    },
    procedure: [
      'Start at the top of the page and press Tab repeatedly. Check that focus moves forward through every part of the page and on to the browser address bar.',
      'Press Shift+Tab from the end of the page. Check that focus moves back through every part of the page.',
      'Open each widget that takes focus, such as a dialog, a date picker, a video player, an embedded map or an iframe (a frame that shows another page inside this one). Check that Tab, Shift+Tab or Escape moves focus out of it again.',
      'Where a widget needs some other key to leave, check that the page tells the person which key, before or inside the widget.',
      'Check content that loads later, such as a chat widget or an advert, the same way. A trap in a third-party embed fails the page it sits on.',
    ],
    questions: [
      {
        question: 'Is a modal dialog that keeps focus inside it a keyboard trap?',
        answer:
          'No, as long as the person can leave it. A modal dialog is a box that opens over the page and blocks the rest of it until it closes, so holding focus inside it is expected; it passes when Escape, a close button or a cancel button returns focus to the page.',
      },
      {
        question: 'Do embedded players and third-party widgets count for 2.1.2?',
        answer:
          'Yes. Every part of the page has to let focus out, even content that you did not write and that does not help the page meet any other criterion. One trapped iframe stops a keyboard user from reaching anything after it.',
      },
      {
        question: 'Can a widget use an unusual key to let focus out?',
        answer:
          'Only when the page tells the person what that key is. Tab, Shift+Tab, the arrow keys and Escape need no explanation; anything else needs an instruction they can find before they get stuck.',
      },
    ],
  },

  {
    num: '2.1.4',
    name: 'Character Key Shortcuts',
    level: 'A',
    since: '2.1',
    guideline: '2.1',
    labs: ['character-shortcuts'],
    gist:
      'Single-key shortcuts must be possible to turn off or change, or work only while their control has focus.',
    plain:
      'A keyboard shortcut set off by one character key, such as a letter, a number or a punctuation mark, must be possible to turn off, or to change so it needs a modifier key such as Ctrl or Alt as well, or must work only while its own control has [keyboard focus](glossary#keyboard-focus), the marker showing which control the keyboard will act on. ' +
      'Shortcuts like these are easy to set off by mistake: one stray key press can fire one, and [voice control](glossary#voice-control) software that types out spoken words can fire several at once. ' +
      'Shortcuts that already need Ctrl, Alt or Cmd are not covered.',
    impact:
      'People who use voice control, operating a computer by speaking, can set off single-character shortcuts just by talking, because some speech software sends each spoken word to the page as key presses. ' +
      'Dictating a sentence can then star, archive or delete things they never meant to touch. ' +
      'Keyboard users with limited dexterity who often hit keys by accident meet the same problem, and turning these shortcuts off or adding a modifier key stops it. ' +
      'Letting people change shortcuts also helps some people with cognitive disabilities, who can set the keys they already know from other sites and apps.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked pages to offer keyboard shortcuts for important links and form controls, a request WCAG 2.0 (2008) dropped. ' +
      'WCAG 2.1 (2018) added 2.1.4 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level), so that shortcuts made of one character could no longer fire by accident. ' +
      'It reads the same in WCAG 2.2.',
    seeAlso: [
      { num: '2.1.1', reason: 'Shortcuts are extras; every function still has to work from the keyboard.' },
      { num: '2.5.3', reason: 'Voice control users say what they see, so a control’s name must match its label.' },
      { num: '2.5.4', reason: 'Actions set off by moving the device need a way to turn them off too.' },
    ],
    fail: {
      caption: 'Single-key shortcuts, always listening.',
      live: {
        Example: () => <Inbox scoped={false} />,
        keys: SHORTCUT_KEYS,
        instruments: ['focus-tracker', 'key-log'],
      },
      render: () => (
        <>
          <div className="keys">
            <kbd>s</kbd> star · <kbd>e</kbd> archive · <kbd>#</kbd> delete
          </div>
          <p className="example-note">
            Bound at the document level with no way to disable them. A voice-control user
            dictating “send this” fires several of these mid-sentence, and one of them deletes
            something.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Scoped to focus, or remappable, or off.',
      live: {
        Example: () => <Inbox scoped />,
        keys: SHORTCUT_KEYS,
        instruments: ['focus-tracker', 'key-log'],
      },
      render: () => (
        <>
          <div className="keys">
            <kbd>g</kbd> then <kbd>i</kbd> · or <kbd>⌘</kbd>+<kbd>k</kbd>
          </div>
          <p className="example-note">
            Any one of the three remedies satisfies this: add a modifier, require a sequence,
            scope the binding to the focused component, or offer a setting to turn shortcuts
            off. The last is the only one that also helps someone whose disability makes
            accidental keypresses likely.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A webmail page deletes the open message when you press the D key, wherever focus is on the page. Its help page lists the shortcut, but no setting turns it off or changes it. Does it pass 2.1.4?',
      answer:
        'Listing a shortcut tells people it exists; it does not stop a stray key press or a dictated word from setting it off. ' +
        'Add a setting that turns it off or adds Ctrl or Alt, or make D work only while the message has focus. ' +
        'Test with focus on the page itself, not in a text field, where D just types a letter.',
      verdict: 'fail',
    },
    procedure: [
      'Look for keyboard shortcuts in the page’s help, its settings and its code: search the scripts for keydown or keypress handlers, the code that runs when a key is pressed, that act on a single character.',
      'Click on an empty part of the page so that no field has focus. Press each letter, number, punctuation mark and symbol key in turn, and note any that does something.',
      'For each shortcut found, check that at least one of these holds: a setting turns it off, a setting changes it to include Ctrl, Alt or another modifier key, or it works only while its own control has focus.',
      'Turn on speech recognition (Voice Control on a Mac, Voice access on Windows 11) and dictate a sentence with the page open. Check that no word sets off a shortcut.',
    ],
    questions: [
      {
        question: 'Do shortcuts that use Ctrl or Alt fall under 2.1.4?',
        answer:
          'No. 2.1.4 covers shortcuts made only of printable characters: letters, numbers, punctuation and symbols. A shortcut that needs Ctrl, Alt or Cmd is not set off by speech input or by a stray key press, so it is out of scope.',
      },
      {
        question: 'Do I have to offer a way to turn off and a way to remap each shortcut?',
        answer:
          'No. One is enough for each shortcut. It can be turned off, or remapped to include a modifier key, or it can work only while its own control has focus.',
      },
      {
        question: 'Does typing a letter to jump to an option in a listbox fail 2.1.4?',
        answer:
          'No. A listbox, a list of options to pick from, or a drop-down menu responds to letters only while it has focus, which is one of the ways to pass. The risk is a shortcut that listens to the whole page.',
      },
    ],
  },
];
