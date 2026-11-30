/**
 * The closed set: every Level A and AA success criterion in WCAG 2.2.
 *
 * Fifty-five entries — twenty Perceivable, twenty Operable, thirteen Understandable, two
 * Robust. WCAG 2.2 removed `4.1.1 Parsing`; its absence here is correct and deliberate.
 *
 * This is the corpus's contract. The data-integrity test asserts that every authored record
 * appears here with a matching level and guideline, so a typo'd criterion number or a
 * mislabelled level fails the gate rather than shipping. As content tasks land, the corpus
 * grows toward this list; when it matches, the encyclopedia is complete.
 *
 * AAA criteria are deliberately absent: they appear inline in the corpus only where they
 * change a common pattern, and are exempt from this manifest.
 */

import type { Level } from './types';

export type ManifestEntry = {
  readonly num: string;
  readonly name: string;
  readonly level: Level;
  readonly guideline: string;
  /**
   * The last part of the criterion's WCAG 2.2 Understanding page address, as W3C spells it
   * (`contrast-minimum`). `understandingUrl` builds the address; prose never types it.
   */
  readonly understanding: string;
};

const e = (num: string, name: string, level: Level, understanding: string): ManifestEntry => ({
  num,
  name,
  level,
  understanding,
  guideline: num.split('.').slice(0, 2).join('.'),
});

export const EXPECTED: readonly ManifestEntry[] = [
  // 1.1 Text Alternatives
  e('1.1.1', 'Non-text Content', 'A', 'non-text-content'),
  // 1.2 Time-based Media
  e('1.2.1', 'Audio-only and Video-only (Prerecorded)', 'A', 'audio-only-and-video-only-prerecorded'),
  e('1.2.2', 'Captions (Prerecorded)', 'A', 'captions-prerecorded'),
  e('1.2.3', 'Audio Description or Media Alternative (Prerecorded)', 'A', 'audio-description-or-media-alternative-prerecorded'),
  e('1.2.4', 'Captions (Live)', 'AA', 'captions-live'),
  e('1.2.5', 'Audio Description (Prerecorded)', 'AA', 'audio-description-prerecorded'),
  // 1.3 Adaptable
  e('1.3.1', 'Info and Relationships', 'A', 'info-and-relationships'),
  e('1.3.2', 'Meaningful Sequence', 'A', 'meaningful-sequence'),
  e('1.3.3', 'Sensory Characteristics', 'A', 'sensory-characteristics'),
  e('1.3.4', 'Orientation', 'AA', 'orientation'),
  e('1.3.5', 'Identify Input Purpose', 'AA', 'identify-input-purpose'),
  // 1.4 Distinguishable
  e('1.4.1', 'Use of Color', 'A', 'use-of-color'),
  e('1.4.2', 'Audio Control', 'A', 'audio-control'),
  e('1.4.3', 'Contrast (Minimum)', 'AA', 'contrast-minimum'),
  e('1.4.4', 'Resize Text', 'AA', 'resize-text'),
  e('1.4.5', 'Images of Text', 'AA', 'images-of-text'),
  e('1.4.10', 'Reflow', 'AA', 'reflow'),
  e('1.4.11', 'Non-text Contrast', 'AA', 'non-text-contrast'),
  e('1.4.12', 'Text Spacing', 'AA', 'text-spacing'),
  e('1.4.13', 'Content on Hover or Focus', 'AA', 'content-on-hover-or-focus'),
  // 2.1 Keyboard Accessible
  e('2.1.1', 'Keyboard', 'A', 'keyboard'),
  e('2.1.2', 'No Keyboard Trap', 'A', 'no-keyboard-trap'),
  e('2.1.4', 'Character Key Shortcuts', 'A', 'character-key-shortcuts'),
  // 2.2 Enough Time
  e('2.2.1', 'Timing Adjustable', 'A', 'timing-adjustable'),
  e('2.2.2', 'Pause, Stop, Hide', 'A', 'pause-stop-hide'),
  // 2.3 Seizures and Physical Reactions
  e('2.3.1', 'Three Flashes or Below Threshold', 'A', 'three-flashes-or-below-threshold'),
  // 2.4 Navigable
  e('2.4.1', 'Bypass Blocks', 'A', 'bypass-blocks'),
  e('2.4.2', 'Page Titled', 'A', 'page-titled'),
  e('2.4.3', 'Focus Order', 'A', 'focus-order'),
  e('2.4.4', 'Link Purpose (In Context)', 'A', 'link-purpose-in-context'),
  e('2.4.5', 'Multiple Ways', 'AA', 'multiple-ways'),
  e('2.4.6', 'Headings and Labels', 'AA', 'headings-and-labels'),
  e('2.4.7', 'Focus Visible', 'AA', 'focus-visible'),
  e('2.4.11', 'Focus Not Obscured (Minimum)', 'AA', 'focus-not-obscured-minimum'),
  // 2.5 Input Modalities
  e('2.5.1', 'Pointer Gestures', 'A', 'pointer-gestures'),
  e('2.5.2', 'Pointer Cancellation', 'A', 'pointer-cancellation'),
  e('2.5.3', 'Label in Name', 'A', 'label-in-name'),
  e('2.5.4', 'Motion Actuation', 'A', 'motion-actuation'),
  e('2.5.7', 'Dragging Movements', 'AA', 'dragging-movements'),
  e('2.5.8', 'Target Size (Minimum)', 'AA', 'target-size-minimum'),
  // 3.1 Readable
  e('3.1.1', 'Language of Page', 'A', 'language-of-page'),
  e('3.1.2', 'Language of Parts', 'AA', 'language-of-parts'),
  // 3.2 Predictable
  e('3.2.1', 'On Focus', 'A', 'on-focus'),
  e('3.2.2', 'On Input', 'A', 'on-input'),
  e('3.2.3', 'Consistent Navigation', 'AA', 'consistent-navigation'),
  e('3.2.4', 'Consistent Identification', 'AA', 'consistent-identification'),
  e('3.2.6', 'Consistent Help', 'A', 'consistent-help'),
  // 3.3 Input Assistance
  e('3.3.1', 'Error Identification', 'A', 'error-identification'),
  e('3.3.2', 'Labels or Instructions', 'A', 'labels-or-instructions'),
  e('3.3.3', 'Error Suggestion', 'AA', 'error-suggestion'),
  e('3.3.4', 'Error Prevention (Legal, Financial, Data)', 'AA', 'error-prevention-legal-financial-data'),
  e('3.3.7', 'Redundant Entry', 'A', 'redundant-entry'),
  e('3.3.8', 'Accessible Authentication (Minimum)', 'AA', 'accessible-authentication-minimum'),
  // 4.1 Compatible — 4.1.1 Parsing was removed in WCAG 2.2.
  e('4.1.2', 'Name, Role, Value', 'A', 'name-role-value'),
  e('4.1.3', 'Status Messages', 'AA', 'status-messages'),
];

export const EXPECTED_TOTAL = 55;

export function expectedFor(num: string): ManifestEntry | undefined {
  return EXPECTED.find((entry) => entry.num === num);
}

/** The criterion's WCAG 2.2 Understanding page, the official explanation "Where it came from" links to. */
export function understandingUrl(num: string): string {
  const entry = expectedFor(num);
  if (!entry) throw new Error(`understandingUrl: ${num} is not in the corpus`);
  return `https://www.w3.org/WAI/WCAG22/Understanding/${entry.understanding}.html`;
}
