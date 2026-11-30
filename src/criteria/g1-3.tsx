/**
 * Guideline 1.3 — Adaptable.
 *
 * The through-line: structure has to survive losing the presentation. If the only thing making
 * a heading a heading is that it is big and bold, then it is not a heading — it is large text,
 * and nothing but a sighted reader will ever know it was meant as one.
 */

import { useId } from 'react';
import type { CriterionRecord, LiveExample } from './types';
import { OrderPage } from '../labs/orientation/OrientationLab';
import { PHONE } from '../labs/orientation/orientation';

/** 1.3.4's live examples (#55): an order page on a phone in the zoom frame, locked or adapting. */
function LockedOrder() {
  return <OrderPage lock="portrait" />;
}
function AdaptingOrder() {
  return <OrderPage lock="adapts" />;
}
const ORIENT_LIVE = { keys: ['rotate'], instruments: ['orientation-meter'], zoomFrame: PHONE } as const;

/*
 * 1.3.1's live examples (#48): the static examples' shipping note, live. Read aloud, the styled
 * spans run together as one line of text; the real elements say a heading and a list of two.
 */

function StyledDoc() {
  return (
    <div className="fauxdoc">
      <span className="fauxdoc__fake-h">Shipping and returns</span>
      <span className="fauxdoc__line">— Orders leave the warehouse within two days</span>
      <span className="fauxdoc__line">— Returns are free within thirty days</span>
    </div>
  );
}

function RealDoc() {
  return (
    <div className="fauxdoc">
      <h3 className="fauxdoc__real-h">Shipping and returns</h3>
      <ul className="fauxdoc__list">
        <li>Orders leave the warehouse within two days</li>
        <li>Returns are free within thirty days</li>
      </ul>
    </div>
  );
}

const DOC_KEYS: LiveExample['keys'] = ['read'];

/*
 * 1.3.2's live examples (#49): checkout steps as buttons. The broken row is sorted on screen by
 * CSS `order`; Tab and a read-aloud follow the source, Confirm first. The fixed row's source is
 * in the order it shows.
 */

function ReorderedSteps() {
  return (
    <div className="seq seq--reordered live-seq">
      <button type="button" className="seq__step">
        <b>3.</b> Confirm
      </button>
      <button type="button" className="seq__step">
        <b>1.</b> Basket
      </button>
      <button type="button" className="seq__step">
        <b>2.</b> Address
      </button>
    </div>
  );
}

function OrderedSteps() {
  return (
    <div className="seq live-seq">
      <button type="button" className="seq__step">
        <b>1.</b> Basket
      </button>
      <button type="button" className="seq__step">
        <b>2.</b> Address
      </button>
      <button type="button" className="seq__step">
        <b>3.</b> Confirm
      </button>
    </div>
  );
}

const STEP_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'read'];

/*
 * 1.3.5's live examples (#49): the diff's contact fields, labelled in both. "Autofill" fills only
 * the fields whose autocomplete names a purpose, so only the fixed fields fill.
 */

function ContactFields({ purposes }: { purposes: boolean }) {
  const id = useId();
  return (
    <div className="live-form">
      <label htmlFor={`${id}-name`}>Full name</label>
      <input id={`${id}-name`} type="text" autoComplete={purposes ? 'name' : undefined} />
      <label htmlFor={`${id}-email`}>Email</label>
      <input id={`${id}-email`} type="email" autoComplete={purposes ? 'email' : undefined} />
    </div>
  );
}

const UntaggedFields = () => <ContactFields purposes={false} />;
const TaggedFields = () => <ContactFields purposes />;

const FIELD_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'autofill', 'read'];

/*
 * 1.3.3's live examples (#56): the same checkout step under two instructions. The broken one
 * points by place, shape and colour; through "Vision filter" the green button is lost, and read
 * aloud nothing is round or green. The fixed one names the button, which survives both.
 */

function CheckoutStep({ named }: { named: boolean }) {
  return (
    <div className="vis-step">
      <p className="vis-step__say">
        {named ? (
          <>
            Fill in <b>Delivery details</b>, then press <b>Continue to payment</b>.
          </>
        ) : (
          'Fill in the panel on the left, then press the round green button below it to continue.'
        )}
      </p>
      <div className="vis-step__panel">
        <b>Delivery details</b>
        <span>12 Acacia Avenue, Leeds</span>
      </div>
      <div className="vis-step__buttons">
        <button type="button" className="vis-btn vis-btn--stop" data-cue-peer="the red button">
          Save for later
        </button>
        <button
          type="button"
          className="vis-btn vis-btn--go"
          data-cue="the green button"
          data-cue-part="fill"
          data-cue-vs="peer"
          {...(named ? { 'data-cue-also': 'named in the instruction' } : {})}
        >
          Continue to payment
        </button>
      </div>
    </div>
  );
}

const STEP_SENSE_KEYS: LiveExample['keys'] = ['vision', 'read', 'tab', 'shift-tab'];

export const G1_3: readonly CriterionRecord[] = [
  {
    num: '1.3.1',
    name: 'Info and Relationships',
    level: 'A',
    since: '2.0',
    guideline: '1.3',
    labs: ['structure'],
    gist: 'Headings, lists, tables and labels people can see must be built into the HTML too.',
    plain:
      'Structure people can see, such as headings, lists, tables and the [label](glossary#label) that belongs to each form field, has to be in the HTML too, not drawn with styling alone. ' +
      'A [screen reader](glossary#screen-reader), software that reads the page aloud, finds structure only in the code, so bold text that looks like a heading must be a real heading element. ' +
      'Turn off the page’s styles: any structure that vanishes was never in the code.',
    impact:
      'People who are blind learn the structure of a page from their screen reader, which tells them what each part is, such as a heading, a list or a table. ' +
      'When that structure is only drawn on screen, they hear one long run of text, and in a table they cannot tell which row and column header each value belongs to. ' +
      'People who are deaf-blind and read the page on a braille display lose the same information, and so does anyone who swaps the site’s styles for their own.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked for headings, lists and table headers to be marked up properly, and for each label to be tied to its form control. ' +
      'WCAG 2.0 (2008) brought those requests together as [success criterion](glossary#success-criterion) 1.3.1, at [Level A](glossary#level). ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '1.3.2', reason: 'Structure in the code also needs a reading order that makes sense.' },
      { num: '2.4.6', reason: 'Once headings are real, their words have to say what each section holds.' },
      { num: '4.1.2', reason: 'Custom controls need the same treatment: a name, a role and a state.' },
    ],
    fail: {
      caption: 'Styling stands in for structure.',
      live: { Example: StyledDoc, keys: DOC_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="fauxdoc">
            <span className="fauxdoc__fake-h">Shipping and returns</span>
            <span className="fauxdoc__line">— Orders leave the warehouse within two days</span>
            <span className="fauxdoc__line">— Returns are free within thirty days</span>
          </div>
          <p className="example-note">
            A <span className="alt-code">span</span> in bold 20px, and two more with dashes
            typed in front. To a screen reader this is three sentences in a row: no heading to
            jump to, no list to count, no way to skim.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The same appearance, built from real elements.',
      live: { Example: RealDoc, keys: DOC_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="fauxdoc">
            <h3 className="fauxdoc__real-h">Shipping and returns</h3>
            <ul className="fauxdoc__list">
              <li>Orders leave the warehouse within two days</li>
              <li>Returns are free within thirty days</li>
            </ul>
          </div>
          <p className="example-note">
            Identical on screen. Now it is announced as "heading level 3" and "list, 2 items",
            and it survives a stylesheet that fails to load.
          </p>
        </>
      ),
    },
    diff: {
      title: 'shipping.html',
      lines: [
        { kind: 'del', text: '<span class="h">Shipping and returns</span>' },
        { kind: 'del', text: '<span class="li">— Orders leave within two days</span>' },
        { kind: 'add', text: '<h2>Shipping and returns</h2>' },
        { kind: 'add', text: '<ul><li>Orders leave within two days</li></ul>' },
      ],
      note:
        'The CSS does not need to change. Restyle the real elements to look how the fake ones ' +
        'looked, and nothing is lost visually while everything is gained structurally.',
    },
    quickCheck: {
      question:
        'A recipe’s steps are an ol element. The CSS sets list-style: none and draws each number in a circle with a CSS counter, so no number is typed into the text. Does it pass 1.3.1?',
      answer:
        'The list is in the markup, so a screen reader announces a list and how many steps it holds; the counter only changes how the numbers look. ' +
        'Safari with VoiceOver drops list semantics from a list set to list-style: none unless it finds another marker, such as the counter’s text, so a Mac tester may hear no list. ' +
        'Either way it passes, because 1.3.1 asks for the structure in the code, and it is there.',
      verdict: 'pass',
    },
    procedure: [
      'Open the page with styles turned off (in Firefox, View > Page Style > No Style). Check headings, lists, tables and form fields still read as what they are.',
      'List the headings with the accessibility inspector (the Accessibility pane in Chrome or Edge DevTools) or a free extension such as WAVE or HeadingsMap. Check every piece of text that looks like a heading is marked up as one, and nothing else is.',
      'Inspect each list and check it uses ul, ol or dl elements, not lines of text with dashes or line breaks.',
      'Inspect each data table. Check it is built from table elements, not a grid of div elements, and that its header cells are th elements.',
      'Select each form field in the accessibility inspector and check its [accessible name](glossary#accessible-name), the name a screen reader announces, comes from its visible label. Check each group of radio buttons or checkboxes sits in a fieldset with a legend, or in a group with a name.',
      'Look for meaning carried only by styling, such as bold for required fields or a shaded row for the selected item, and check the same information is in the markup or the text.',
    ],
    questions: [
      {
        question: 'Does skipping a heading level fail 1.3.1?',
        answer:
          'No. 1.3.1 asks that headings are marked up as headings. W3C’s guidance does not make skipping a level, such as h2 to h4, a failure, though a [heading structure](glossary#heading-structure) without gaps is easier to move through.',
      },
      {
        question: 'Does text that looks like a heading have to be a heading element?',
        answer:
          'Yes. If bold or large text works as a heading on screen, a screen reader user needs it marked up as one, with h1 to h6 or the [ARIA](glossary#aria) attribute role="heading". Styling alone is a listed failure of 1.3.1.',
      },
      {
        question: 'Do layout tables fail 1.3.1?',
        answer:
          'Only when they claim structure they do not have, such as th elements for cells that are not headers. A layout table of plain cells does not fail 1.3.1, though CSS layout is the better choice.',
      },
    ],
  },

  {
    num: '1.3.2',
    name: 'Meaningful Sequence',
    level: 'A',
    since: '2.0',
    guideline: '1.3',
    labs: ['meaningful-sequence'],
    gist: 'When the order of content carries its meaning, the order in the code must make sense too.',
    plain:
      'When the order of content changes its meaning, such as the steps of a recipe, the order in the HTML has to make sense too. ' +
      'CSS can move things around on screen, but a [screen reader](glossary#screen-reader), software that reads the page aloud, follows the order in the code. ' +
      'If the two disagree, people hear the content in the wrong order.',
    impact:
      'People who are blind hear the page through a screen reader, which reads the content in the order it sits in the code, not where it appears on screen. ' +
      'When CSS has moved things, they can hear step 3 of a checkout before step 1, or a price before the item it belongs to, and the content stops making sense. ' +
      'Anyone else who has the page read aloud, such as some people with dyslexia, hears the same jumbled order.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked that a table used for page layout still make sense when its cells are read one after another, in the order of the code. ' +
      'WCAG 2.0 (2008) widened that to any content whose order carries meaning, as [success criterion](glossary#success-criterion) 1.3.2, at [Level A](glossary#level). ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '2.4.3', reason: 'The Tab key has to move between controls in an order that keeps the meaning.' },
      { num: '1.3.3', reason: 'Words such as "below" only work when the reading order matches the layout.' },
      { num: '1.3.1', reason: 'Order is one kind of structure; headings, lists and tables are the rest.' },
    ],
    fail: {
      caption: 'The visual order and the document order disagree.',
      live: { Example: ReorderedSteps, keys: STEP_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="seq seq--reordered">
            <span className="seq__step">
              <b>3.</b> Confirm
            </span>
            <span className="seq__step">
              <b>1.</b> Basket
            </span>
            <span className="seq__step">
              <b>2.</b> Address
            </span>
          </div>
          <p className="example-note">
            Laid out correctly with <span className="alt-code">order:</span> in flexbox. Read
            aloud, and tabbed through, it is Confirm → Basket → Address.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Document order matches what is on screen.',
      live: { Example: OrderedSteps, keys: STEP_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="seq">
            <span className="seq__step">
              <b>1.</b> Basket
            </span>
            <span className="seq__step">
              <b>2.</b> Address
            </span>
            <span className="seq__step">
              <b>3.</b> Confirm
            </span>
          </div>
          <p className="example-note">
            The source is in the order the reader experiences. Flex and grid stay for layout,
            not for sequence — reordering properties are a presentation tool, not a content one.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A page of common questions uses CSS grid to place each answer under its question. In the HTML, all five questions come first, then all five answers. Does it pass 1.3.2?',
      answer:
        'On screen each answer sits under its question, but a screen reader follows the HTML and reads all five questions, then all five answers, with nothing to pair them. ' +
        'Put each answer straight after its question in the code.',
      verdict: 'fail',
    },
    procedure: [
      'Read the page and note where order carries meaning: the steps of a set of instructions, a question and its answer, a price and what it is for.',
      'Turn styles off (in Firefox, View > Page Style > No Style) and read the page from top to bottom. Check each sequence you noted still reads in an order that makes sense.',
      'Inspect the CSS for content moved on screen: the order property in flexbox, grid placement, absolute positioning or floats. Check each moved item still makes sense where it sits in the source.',
      'Turn on a screen reader (NVDA on Windows, VoiceOver on a Mac) and let it read the page through. Check it never reads an item out of place, such as a label after its field or step 3 before step 2.',
      'Look for layout made with spaces or tabs, such as columns lined up with space characters. With styles off, text arranged that way reads as one jumbled line.',
    ],
    questions: [
      {
        question: 'Does 1.3.2 need the source order to match the visual order?',
        answer:
          'Only where the order changes the meaning. A sidebar can come before or after the main content in the source, but the steps of a recipe have to come in the order they are done.',
      },
      {
        question: 'Does CSS reordering with flexbox fail 1.3.2?',
        answer:
          'Only when it changes the meaning. Moving a picture beside its text is fine. Moving the second paragraph of an argument above the first is not, because a screen reader reads the source order.',
      },
      {
        question: 'Is 1.3.2 the same as focus order?',
        answer:
          'No. 1.3.2 covers the order in which all content is read. 2.4.3 Focus Order covers the order in which [keyboard focus](glossary#keyboard-focus), the marker for the control your next key press acts on, moves between controls.',
      },
    ],
  },

  {
    num: '1.3.3',
    name: 'Sensory Characteristics',
    level: 'A',
    since: '2.0',
    guideline: '1.3',
    labs: ['sensory-instruction'],
    gist: 'Instructions must not point to things only by shape, colour, size, position or sound.',
    plain:
      'Instructions must not point to things only by how they look, where they sit or how they sound, such as "press the round button on the right" or "go on when you hear the beep". ' +
      'Someone using a [screen reader](glossary#screen-reader), software that reads the page aloud, hears no shape or position, and on a phone "the right" may now be underneath. ' +
      'Name the thing as well, by its label or heading, so everyone can find it.',
    impact:
      'People who are blind and people with low vision may not be able to tell which button is the round one or which panel is on the left. ' +
      'When an instruction points only that way, they cannot follow it, and can be stuck partway through a form or a task. ' +
      'Shape and position still help many people, including some with cognitive disabilities, as long as the instruction also names the thing.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked only that information shown by colour also be available without it. ' +
      'WCAG 2.0 (2008) added 1.3.3 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level), for instructions that rely on shape, size, position or sound. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '1.4.1', reason: 'Colour alone cannot carry meaning anywhere, not only in instructions.' },
      { num: '1.3.2', reason: 'Words such as "above" depend on the reading order being right.' },
      { num: '3.3.2', reason: 'Form instructions start with labels that say what each field wants.' },
    ],
    fail: {
      caption: 'The instruction relies on where things happen to sit.',
      live: {
        Example: () => <CheckoutStep named={false} />,
        keys: STEP_SENSE_KEYS,
        instruments: ['vision-filter', 'announcement-log'],
      },
      render: () => (
        <>
          <p className="example-prose">
            Fill in the panel on the left, then press the round green button below it to
            continue.
          </p>
          <p className="example-note">
            Three sensory references and no name. On a narrow screen there is no "left"; to a
            screen reader there is no "round"; in greyscale there is no "green".
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The instruction names the thing.',
      live: {
        Example: () => <CheckoutStep named />,
        keys: STEP_SENSE_KEYS,
        instruments: ['vision-filter', 'announcement-log'],
      },
      render: () => (
        <>
          <p className="example-prose">
            Fill in <b>Delivery details</b>, then press <b>Continue to payment</b>.
          </p>
          <p className="example-note">
            Position and colour can still help — "the green Continue to payment button on the
            left" is fine. What must not happen is position and colour being the *only* way to
            identify it.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A form ends with the line "When you are done, press the green Submit button below." The button below it is green and its text reads "Submit". Does it pass 1.3.3?',
      answer:
        'The instruction names the button by its text, "Submit", so someone who cannot see its colour or where it sits can still find it. ' +
        'Colour and position are allowed as extra help, as long as they are not the only way to find it.',
      verdict: 'pass',
    },
    procedure: [
      'Find every instruction on the page: form help, error messages, onboarding hints, tutorial text.',
      'Mark each instruction that relies on how something looks, where it sits or how it sounds: "the round button", "the menu on the left", "the large box", "when you hear the beep".',
      'For each one, check it also names the thing by text a person can find without seeing or hearing it, such as the button label "Next".',
      'Turn on a screen reader (NVDA on Windows, VoiceOver on a Mac), follow each instruction without looking at the screen, and check you can find what it points to.',
      'Check that words such as "above" or "below" point to content just before or after in reading order, so the reference still works in a screen reader.',
    ],
    questions: [
      {
        question: 'Can instructions say "select the round arrow"?',
        answer:
          'Only when they also give the control’s label, such as "select Next, the round arrow". Shape and position help people who can see them, but cannot be the only way to find the control.',
      },
      {
        question: 'Can I write "see the links below"?',
        answer:
          'Yes, when the links come right after the sentence in reading order. "Below" then matches what a screen reader reaches next, so the reference does not depend on seeing the layout.',
      },
      {
        question: 'Does 1.3.3 cover instructions that rely on colour?',
        answer:
          'Yes. Colour is in 1.3.3’s list, so "press the green button" on its own fails it. It also fails 1.4.1 Use of Color, which covers any information shown by colour alone, not only instructions.',
      },
    ],
  },

  {
    num: '1.3.4',
    name: 'Orientation',
    level: 'AA',
    since: '2.1',
    guideline: '1.3',
    labs: ['orientation'],
    gist: 'Do not lock the screen to portrait or landscape unless that orientation is essential.',
    plain:
      'A page must work whichever way the screen is turned, upright (portrait) or sideways (landscape), and must not lock itself to one. ' +
      'Some people cannot turn their device, because it is fixed in place, such as on the arm of a wheelchair. ' +
      'Locking is allowed only when one orientation is essential, such as a piano app that needs the width for its keys.',
    impact:
      'People with limited movement in their hands or arms often have their phone or tablet mounted in one position, such as on a powered wheelchair, and cannot turn it. ' +
      'When a page works only the other way up, or shows "please rotate your device", they cannot use it at all. ' +
      'People with low vision may turn a screen sideways so that larger text fits on each line, and a page locked upright takes that away.',
    history:
      '[WCAG](glossary#wcag) 2.1 (2018) added 1.3.4 as a new [success criterion](glossary#success-criterion), at [Level AA](glossary#level), one of its additions for disabled people who use phones and tablets. ' +
      'Nothing in WCAG 1.0 or 2.0 covered which way a screen is turned. ' +
      'It reads the same in WCAG 2.2.',
    seeAlso: [
      { num: '1.4.10', reason: 'A layout that reflows to any width copes with either orientation.' },
      { num: '2.5.4', reason: 'Tilting and shaking a phone must not be the only way to do something.' },
    ],
    fail: {
      caption: 'The app refuses to work sideways.',
      live: { Example: LockedOrder, ...ORIENT_LIVE },
      render: () => (
        <>
          <div className="orient">
            <span className="orient__device orient__device--land">
              <span className="orient__msg">Please rotate your device</span>
            </span>
          </div>
          <p className="example-note">
            A content page with nothing orientation-specific about it, blocking half its
            readers on a preference.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The same content adapts to whichever way the screen is turned.',
      live: { Example: AdaptingOrder, ...ORIENT_LIVE },
      render: () => (
        <>
          <div className="orient">
            <span className="orient__device orient__device--port">
              <span className="orient__bar" />
              <span className="orient__bar" />
            </span>
            <span className="orient__device orient__device--land">
              <span className="orient__bar" />
              <span className="orient__bar" />
            </span>
          </div>
          <p className="example-note">
            Both orientations work. This is the same discipline as 1.4.10 Reflow — if the
            layout responds to its container, orientation stops being a special case.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A banking app turns freely with the phone, except on the step that photographs a cheque, where the camera view stays sideways. Does it pass 1.3.4?',
      answer:
        'A cheque is wider than it is tall, so landscape is essential while the camera is open; W3C gives a bank cheque as an example of just such a case. ' +
        'Every other step still works either way up, so nobody is shut out of the rest of the app.',
      verdict: 'pass',
    },
    procedure: [
      'Open the page on a phone or tablet with rotation lock off, or use the device toolbar in Chrome or Firefox DevTools, which has a rotate button.',
      'Load the page in portrait, then rotate to landscape. Check the content turns with the screen and nothing asks you to rotate back.',
      'Load the page in landscape, then rotate to portrait, and check the same.',
      'In each orientation, use the page: open the menus, fill in a form field, play a video. Check everything works.',
      'Search the CSS and scripts for orientation locks, such as screen.orientation.lock() or a media query that hides the content in one orientation, and check each has a reason that is essential.',
    ],
    questions: [
      {
        question: 'Does a "please rotate your device" message fail 1.3.4?',
        answer:
          'Yes. W3C lists it as a failure. A person whose tablet is fixed to a wheelchair may not be able to rotate it.',
      },
      {
        question: 'Do I have to design a separate layout for each orientation?',
        answer:
          'No. 1.3.4 asks only that the content is not locked to one orientation. The layout can change with the screen, as long as it shows and works either way.',
      },
      {
        question: 'When is locking the orientation allowed?',
        answer:
          'Only when one orientation is essential, such as a piano keyboard app, a banking app that photographs a cheque, or slides made for a projector.',
      },
    ],
  },

  {
    num: '1.3.5',
    name: 'Identify Input Purpose',
    level: 'AA',
    since: '2.1',
    guideline: '1.3',
    labs: ['input-purpose'],
    gist: 'Fields asking for the user’s own details must say in the markup what each one is for.',
    plain:
      'Form fields that ask for the user’s own details, such as their name, email, address or phone number, must say in the code what each one is for. ' +
      'In HTML that is the autocomplete attribute, with a value from a fixed list, such as autocomplete="email" on an email field. ' +
      'Browsers can then fill the fields in, and [assistive technology](glossary#assistive-technology), the software disabled people use to work a computer or phone, can show a familiar icon beside each one.',
    impact:
      'People with memory, language or decision-making disabilities can find it hard to recall and type their own details, and a browser that fills them in does it for them. ' +
      'People with motor impairments, for whom every key press takes effort, type far less. ' +
      'Some people with cerebral palsy, a stroke or a learning disability understand pictures more easily than words, and their tools can add one to each field, such as a cake beside the birthday field. ' +
      'When the code does not say what a field is for, none of this works, and they type everything by hand on every site.',
    history:
      'WCAG 2.1 (2018) added 1.3.5 as a new [success criterion](glossary#success-criterion), at [Level AA](glossary#level), one of its additions for people with cognitive and learning disabilities. ' +
      'It came with a list of input purposes, taken from the names HTML uses for autofill; nothing in WCAG 1.0 or 2.0 asked for it. ' +
      'It reads the same in WCAG 2.2.',
    seeAlso: [
      { num: '3.3.7', reason: 'Not asking twice for the same details saves typing in the same way.' },
      { num: '3.3.2', reason: 'A field the browser can fill still needs a label people can see.' },
      { num: '3.3.8', reason: 'Login forms must let a password manager fill them in too.' },
    ],
    fail: {
      caption: 'Nothing tells the browser what these fields are for.',
      live: {
        Example: UntaggedFields,
        keys: FIELD_KEYS,
        instruments: ['autofill', 'announcement-log'],
      },
      render: () => (
        <>
          <p className="swatch-label">Contact</p>
          <div aria-hidden="true" className="swatch-field border--strong">
            Full name
          </div>
          <div aria-hidden="true" className="swatch-field border--strong" style={{ marginTop: '0.5rem' }}>
            Email
          </div>
          <p className="example-note">
            Correctly labelled, and still unfillable. Someone with a motor or memory impairment
            retypes their details on every site, every time.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Each field declares its purpose from the standard list.',
      live: {
        Example: TaggedFields,
        keys: FIELD_KEYS,
        instruments: ['autofill', 'announcement-log'],
      },
      render: () => (
        <>
          <p className="swatch-label">Contact</p>
          <div aria-hidden="true" className="swatch-field border--strong">
            Full name
          </div>
          <div aria-hidden="true" className="swatch-field border--strong" style={{ marginTop: '0.5rem' }}>
            Email
          </div>
          <p className="example-note">
            <span className="alt-code">autocomplete="name"</span> and{' '}
            <span className="alt-code">autocomplete="email"</span>. The tokens are a fixed
            vocabulary, not free text — inventing one silently does nothing.
          </p>
        </>
      ),
    },
    diff: {
      title: 'contact.html',
      lines: [
        { kind: 'del', text: '<input id="name" type="text">' },
        { kind: 'add', text: '<input id="name" type="text" autocomplete="name">' },
        { kind: 'del', text: '<input id="email" type="text">' },
        { kind: 'add', text: '<input id="email" type="email" autocomplete="email">' },
      ],
      note:
        'The input type matters too: type="email" gets the right keyboard on a phone and the ' +
        'right validation everywhere.',
    },
    quickCheck: {
      question:
        'A checkout’s email field has autocomplete="e-mail". When you test it, your browser still fills in your email address. Does it pass 1.3.5?',
      answer:
        'The value on W3C’s list is "email", with no hyphen, so the code does not state what the field is for. ' +
        'Browsers often guess from the field’s name, which is why it filled in, but other tools rely on the attribute. ' +
        'Change it to autocomplete="email".',
      verdict: 'fail',
    },
    procedure: [
      'List every form field that asks for information about the person filling it in: name, email, phone, address, date of birth, card details, username.',
      'Inspect each field and read its autocomplete attribute. Check it is there and has the value that matches the field, such as autocomplete="email" or autocomplete="postal-code".',
      'Check each value against the list of input purposes in [WCAG](glossary#wcag), the Web Content Accessibility Guidelines, which uses the HTML autofill names. A misspelt or made-up value does nothing, and fails.',
      'Fill the form in with your browser’s autofill. Check each field gets the right information.',
    ],
    questions: [
      {
        question: 'Does 1.3.5 apply to fields about someone else?',
        answer:
          'No. It covers fields that ask about the person using the form. A field for a friend’s email address in a referral form does not need to identify its purpose.',
      },
      {
        question: 'Does every form field need an autocomplete attribute?',
        answer:
          'No. Only fields whose purpose is on the WCAG list of input purposes. A search box or a comment field has no matching purpose, so it needs none.',
      },
      {
        question: 'Is a visible label enough to pass 1.3.5?',
        answer:
          'No. A label tells people what the field is for. 1.3.5 asks that software can tell too, through the autocomplete attribute, so a browser can fill the field in for people who find typing hard.',
      },
    ],
  },
];
