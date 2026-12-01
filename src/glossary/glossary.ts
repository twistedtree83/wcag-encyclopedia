/**
 * The glossary (CONTEXT.md "Glossary"): the words a newcomer meets on this site, each a term
 * and one or two plain sentences, drawn on `/glossary/` in this order. `id` is the entry's
 * fragment, so `glossary/#screen-reader` lands on its definition: a page links a term's first
 * use there, so an id never changes once published.
 *
 * Plain data with no JSX. The writing test (tests/writing.test.ts) holds every definition to
 * docs/WRITING.md.
 */

import { EXPECTED_TOTAL } from '../criteria/manifest';

export type GlossaryEntry = {
  /** The term as the page shows it, in sentence case. */
  readonly term: string;
  /** Its fragment id on the glossary page: lower case words joined by hyphens. */
  readonly id: string;
  /** One or two plain sentences. */
  readonly definition: string;
};

export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'Accessibility',
    id: 'accessibility',
    definition:
      'Web accessibility means disabled people can perceive, understand, find their way around and use a website. ' +
      'It covers people who are blind, deaf or have low vision, limited movement or a cognitive disability, and it helps many others too.',
  },
  {
    term: 'Assistive technology',
    id: 'assistive-technology',
    definition:
      'Software or hardware a disabled person uses to work a computer or phone, such as a screen reader, a screen magnifier, voice control or a switch. ' +
      'It can only help on a page whose code says what each part is.',
  },
  {
    term: 'Screen reader',
    id: 'screen-reader',
    definition:
      'Software that reads the screen aloud, or sends it to a braille display, for people who are blind or have low vision. ' +
      'It reads the page’s code, not its look, so an image with no alt text or a button with no name says nothing useful.',
  },
  {
    term: 'Screen magnifier',
    id: 'screen-magnifier',
    definition:
      'Software that enlarges part of the screen, often many times over, for people with low vision. ' +
      'The reader sees only a small area at once, so a message that appears far from where they are looking is easy to miss.',
  },
  {
    term: 'Voice control',
    id: 'voice-control',
    definition:
      'Software that lets a person work a computer by speaking, for example saying “click Search” to press a button. ' +
      'It works only when the name a control shows on screen is also the name in its code.',
  },
  {
    term: 'Keyboard focus',
    id: 'keyboard-focus',
    definition:
      'The marker showing which link, button or field will respond to the keyboard. ' +
      'People who use a keyboard instead of a mouse move it with the Tab key, and need to see where it is.',
  },
  {
    term: 'WCAG',
    id: 'wcag',
    definition:
      'The Web Content Accessibility Guidelines, the W3C standard that says what makes web content accessible. ' +
      'Version 2.2, the one this site explains, was published in October 2023.',
  },
  {
    term: 'Success criterion',
    id: 'success-criterion',
    definition:
      'One testable check in WCAG that a page either passes or fails, such as 1.4.3 Contrast (Minimum). ' +
      `WCAG 2.2 has ${EXPECTED_TOTAL} of them at Levels A and AA.`,
  },
  {
    term: 'Level (A, AA, AAA)',
    id: 'level',
    definition:
      'Every success criterion has a level: A is the minimum, AA adds more, and AAA is the strictest. ' +
      'Laws and policies usually ask for Level AA, which means meeting every A and AA criterion.',
  },
  {
    term: 'Conformance',
    id: 'conformance',
    definition:
      'Meeting every success criterion at a chosen level, across a whole page. ' +
      'A page conforms to Level AA when it passes every Level A and AA criterion.',
  },
  {
    term: 'Principle',
    id: 'principle',
    definition:
      'One of the four groups at the top of WCAG, such as Perceivable or Operable, each naming what content must be for everyone to use it. ' +
      'Every guideline and success criterion sits under one of them.',
  },
  {
    term: 'Guideline',
    id: 'guideline',
    definition:
      'A goal under a principle, such as 1.4 Distinguishable, that groups related success criteria. ' +
      'A guideline is not tested on its own; its success criteria are.',
  },
  {
    term: 'Contrast ratio',
    id: 'contrast-ratio',
    definition:
      'How far apart two colours are in lightness, from 1 : 1 for the same colour to 21 : 1 for black on white. ' +
      'Body text needs at least 4.5 : 1 against its background at Level AA.',
  },
  {
    term: 'Alt text',
    id: 'alt-text',
    definition:
      'A short text alternative for an image, written in its alt attribute, that a screen reader reads in place of the image. ' +
      'An image that only decorates gets an empty alt, so it is skipped.',
  },
  {
    term: 'Accessible name',
    id: 'accessible-name',
    definition:
      'The name assistive technology gives a link, button or field, worked out from its text, its label or its ARIA attributes. ' +
      'A button that shows only an icon and has no name is announced as just “button”.',
  },
  {
    term: 'ARIA',
    id: 'aria',
    definition:
      'Accessible Rich Internet Applications: HTML attributes that tell assistive technology what a custom control is and what state it is in. ' +
      'Where a native HTML element does the job, such as a button, use that instead.',
  },
  {
    term: 'Label',
    id: 'label',
    definition:
      'The visible text that says what a form field is for, such as “Email address”. ' +
      'Tied to its field in the code, it also becomes the field’s accessible name.',
  },
  {
    term: 'Heading structure',
    id: 'heading-structure',
    definition:
      'The outline a page’s headings make, from one h1 down through h2 and h3. ' +
      'Screen reader users jump from heading to heading to find the part of the page they want.',
  },
  {
    term: 'Reflow',
    id: 'reflow',
    definition:
      'Content rearranging into one column when the window narrows or the page is zoomed in, so no one has to scroll sideways to read. ' +
      'WCAG checks it at 320 CSS pixels wide, the width of a 1280-pixel window zoomed to 400%.',
  },
  {
    term: 'European Accessibility Act',
    id: 'european-accessibility-act',
    definition:
      'An EU law that requires many products and services, including online shops, banking and e-books, to be accessible from 28 June 2025. ' +
      'Its web requirements are met through the European standard EN 301 549, which is built on WCAG.',
  },
  {
    term: 'ADA',
    id: 'ada',
    definition:
      'The Americans with Disabilities Act, a 1990 US civil rights law against discrimination on the grounds of disability. ' +
      'The US Department of Justice requires state and local government websites to meet WCAG 2.1 at Level AA, and courts often point to WCAG for other sites.',
  },
];
