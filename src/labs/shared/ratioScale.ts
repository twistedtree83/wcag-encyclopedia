/**
 * The 1 to 21 contrast scale every contrast lab draws under its ratio (`RatioExplained`): where a
 * ratio sits on it, and the same thing in words. Pure, so the static HTML and the live lab agree.
 *
 * The scale is logarithmic, as contrast is: 1 : 1 at the left end, 21 : 1 at the right, and the
 * thresholds spread out where the reader can see them. Which thresholds depends on what the lab
 * measures, its `RatioSubject`: text marks 3, 4.5 and 7; edges mark 3 alone.
 */

import {
  AA_BODY,
  AA_LARGE,
  AA_UI,
  AAA_BODY,
  formatScore,
  passesThreshold,
} from '../../color/contrast';

/**
 * What the ratio is measured on. `text` for the colour check and the fade lab; `edges` for the
 * 1.4.11 lab, where the edges of a field and a checkbox are judged against 3 : 1 alone.
 */
export type RatioSubject = 'text' | 'edges';

/** The thresholds marked on the scale for text, lowest first. */
export const RATIO_MARKS = [AA_LARGE, AA_BODY, AAA_BODY] as const;

/** The thresholds marked on the scale for a subject, lowest first. */
export function ratioMarks(subject: RatioSubject): readonly number[] {
  return subject === 'edges' ? [AA_UI] : RATIO_MARKS;
}

/** Where a ratio sits on the scale, 0..100 (percent of its width): log(ratio) / log(21). */
export function ratioPosition(ratio: number): number {
  return (Math.log(ratio) / Math.log(21)) * 100;
}

/** The scale in words, the text equivalent of the drawing. Judged as the checks are: truncated. */
export function scaleSentence(ratio: number, subject: RatioSubject = 'text'): string {
  const at = `On the scale from 1 : 1 to 21 : 1, ${formatScore(ratio)} : 1 is`;
  const r = (n: number) => `${n} : 1`;
  if (subject === 'edges') {
    return passesThreshold(ratio, AA_UI)
      ? `${at} at or above ${r(AA_UI)}: enough for borders, icons and controls.`
      : `${at} below ${r(AA_UI)}: too low for borders, icons and controls.`;
  }
  if (!passesThreshold(ratio, AA_LARGE)) {
    return `${at} below ${r(AA_LARGE)}: too low for every threshold.`;
  }
  if (!passesThreshold(ratio, AA_BODY)) {
    return `${at} between ${r(AA_LARGE)} and ${r(AA_BODY)}: enough for large text, and borders, icons and controls, not for body text.`;
  }
  if (!passesThreshold(ratio, AAA_BODY)) {
    return `${at} between ${r(AA_BODY)} and ${r(AAA_BODY)}: enough for body text, not for enhanced text.`;
  }
  return `${at} at or above ${r(AAA_BODY)}: enough for every threshold.`;
}
