/**
 * The four principles and thirteen guidelines.
 *
 * Structure is fixed by the standard, so it lives apart from the corpus, which grows.
 */

import type { Guideline, Principle } from './types';

export const PRINCIPLES: readonly Principle[] = [
  {
    num: 1,
    name: 'Perceivable',
    tagline:
      "Helps people who can't see or can't hear part of a page get it another way, such as words for images and captions for sound.",
  },
  {
    num: 2,
    name: 'Operable',
    tagline:
      'Makes every control work for people who use a keyboard, their voice or a switch instead of a mouse, and for people who need more time.',
  },
  {
    num: 3,
    name: 'Understandable',
    tagline:
      'Helps people with cognitive and learning disabilities, and anyone short of time, follow the page and fill in its forms.',
  },
  {
    num: 4,
    name: 'Robust',
    tagline:
      'Helps people who use assistive technology, such as a screen reader that reads the page aloud. Those tools can only pass on what the code says.',
  },
];

export const GUIDELINES: readonly Guideline[] = [
  { num: '1.1', name: 'Text Alternatives', principle: 1 },
  { num: '1.2', name: 'Time-based Media', principle: 1 },
  { num: '1.3', name: 'Adaptable', principle: 1 },
  { num: '1.4', name: 'Distinguishable', principle: 1 },
  { num: '2.1', name: 'Keyboard Accessible', principle: 2 },
  { num: '2.2', name: 'Enough Time', principle: 2 },
  { num: '2.3', name: 'Seizures & Physical Reactions', principle: 2 },
  { num: '2.4', name: 'Navigable', principle: 2 },
  { num: '2.5', name: 'Input Modalities', principle: 2 },
  { num: '3.1', name: 'Readable', principle: 3 },
  { num: '3.2', name: 'Predictable', principle: 3 },
  { num: '3.3', name: 'Input Assistance', principle: 3 },
  { num: '4.1', name: 'Compatible', principle: 4 },
];

/**
 * The learning path (CONTEXT.md): the one order of six criteria a newcomer starts with, each
 * building on the last, with the line Home's "Start here" shows for it: what that step teaches.
 * A criterion page on it names its step.
 */
export const LEARNING_PATH: readonly { readonly num: string; readonly line: string }[] = [
  { num: '1.1.1', line: 'Images need words that stand in for them when someone can’t see them.' },
  { num: '1.4.3', line: 'Text needs enough contrast with its background to stay readable, and you can measure it.' },
  { num: '2.1.1', line: 'Everything you can do with a mouse has to work from the keyboard too.' },
  { num: '2.4.7', line: 'People using a keyboard need to see where they are on the page.' },
  { num: '1.3.1', line: 'Headings, lists and labels have to be in the code, not only in how the page looks.' },
  { num: '3.3.2', line: 'Every form field needs a label or instructions that say what to enter.' },
];

export function guidelineFor(num: string): Guideline | undefined {
  return GUIDELINES.find((g) => g.num === num);
}

export function principleFor(guidelineNum: string): Principle | undefined {
  const g = guidelineFor(guidelineNum);
  return g ? PRINCIPLES.find((p) => p.num === g.principle) : undefined;
}
