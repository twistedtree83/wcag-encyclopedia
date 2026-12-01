/**
 * The contrast thresholds the labs judge a pair against, in the design's order. One table for
 * the colour check (all four) and the fade lab (the three text thresholds), so the two labs
 * cannot disagree about a threshold, its criterion or how it is named.
 */

import { AA_BODY, AA_LARGE, AA_UI, AAA_BODY, formatScore } from '../../color/contrast';

export type ThresholdCheck = {
  readonly threshold: number;
  /** What the threshold applies to: "Body text", "Large text", "Borders and icons". */
  readonly appliesTo: string;
  /** Level and criterion, e.g. "AA · 1.4.3". */
  readonly level: string;
  /** The start of its sentence, before the ratio: "Body text needs at least". */
  readonly needs: string;
  /** How a live region says it, e.g. "body text AA". */
  readonly spoken: string;
  /**
   * The threshold's name as a verdict's scope (CONTEXT.md, "Verdict"): "1.4.3 fails for body
   * text". Lower case, as it is read inside a sentence.
   */
  readonly scope: string;
  /** A text threshold. The fade lab shows text, so it checks only these. */
  readonly text: boolean;
};

export const THRESHOLD_CHECKS: readonly ThresholdCheck[] = [
  {
    threshold: AA_BODY,
    appliesTo: 'Body text',
    level: 'AA · 1.4.3',
    needs: 'Body text needs at least',
    spoken: 'body text AA',
    scope: 'body text',
    text: true,
  },
  {
    threshold: AA_LARGE,
    appliesTo: 'Large text',
    level: 'AA · 1.4.3',
    needs: 'Large text needs at least',
    spoken: 'large text AA',
    scope: 'large text',
    text: true,
  },
  {
    threshold: AAA_BODY,
    appliesTo: 'Body text',
    level: 'AAA · 1.4.6',
    needs: 'Body text at AAA needs at least',
    spoken: 'body text AAA',
    scope: 'enhanced text',
    text: true,
  },
  {
    threshold: AA_UI,
    appliesTo: 'Borders and icons',
    level: 'AA · 1.4.11',
    needs: 'Borders and icons need at least',
    spoken: 'borders and icons AA',
    scope: 'borders, icons and controls',
    text: false,
  },
];

/** The three text thresholds, in the same order. */
export const TEXT_CHECKS: readonly ThresholdCheck[] = THRESHOLD_CHECKS.filter((c) => c.text);

/**
 * A check as a sentence: what the threshold needs, then what is on screen has.
 * `has` names the subject: "This pair has", "This text has", "These edges have".
 */
export function checkSentence(check: ThresholdCheck, ratio: number, has: string): string {
  return `${check.needs} ${check.threshold} : 1. ${has} ${formatScore(ratio)} : 1.`;
}

/**
 * The threshold a contrast lab judges on a criterion: the first listed for it, so body text
 * (4.5 : 1) on 1.4.3 and borders, icons and controls (3 : 1) on 1.4.11. `undefined` for a
 * criterion with no threshold here (1.4.1).
 */
export function checkJudgedOn(criterion: string): ThresholdCheck | undefined {
  return THRESHOLD_CHECKS.find((c) => c.level.endsWith(` · ${criterion}`));
}
