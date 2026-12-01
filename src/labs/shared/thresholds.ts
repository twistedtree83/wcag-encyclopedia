/**
 * The contrast thresholds the labs judge a pair against, in the design's order. One table for
 * the colour check (all four) and the fade lab (the three text thresholds), so the two labs
 * cannot disagree about a threshold, its criterion or how it is named.
 */

import { AA_BODY, AA_LARGE, AA_UI, AAA_BODY, formatScore, passesThreshold } from '../../color/contrast';

export type ThresholdCheck = {
  readonly threshold: number;
  /**
   * The threshold's one name (CONTEXT.md, "Threshold"): "Body text", "Large text", "Enhanced
   * text", "Borders, icons and controls". The result tiles, the threshold cards and every
   * spoken result read it from here.
   */
  readonly name: string;
  /** The criterion that sets it, e.g. "1.4.3". */
  readonly criterion: string;
  /** That criterion's level (CONTEXT.md, "Level"): "AA" or "AAA". */
  readonly level: 'AA' | 'AAA';
  /** Level and criterion as the result tiles show them, e.g. "AA · 1.4.3", from the two above. */
  readonly ref: string;
  /** The start of its sentence, before the ratio: "Body text needs". */
  readonly needs: string;
  /**
   * The name inside a sentence, lower case: a verdict's scope (CONTEXT.md, "Verdict"), "1.4.3
   * fails for body text", and a spoken result, "Fails for body text".
   */
  readonly scope: string;
  /** A text threshold. The fade lab shows text, so it checks only these. */
  readonly text: boolean;
};

/** A threshold, with the names and labels it is read by derived from its one name. */
function thresholdCheck(
  threshold: number,
  name: string,
  level: 'AA' | 'AAA',
  criterion: string,
  text: boolean,
  verb: 'needs' | 'need' = 'needs',
): ThresholdCheck {
  return {
    threshold,
    name,
    criterion,
    level,
    ref: `${level} · ${criterion}`,
    needs: `${name} ${verb}`,
    scope: name.toLowerCase(),
    text,
  };
}

export const BODY_TEXT = thresholdCheck(AA_BODY, 'Body text', 'AA', '1.4.3', true);
export const LARGE_TEXT = thresholdCheck(AA_LARGE, 'Large text', 'AA', '1.4.3', true);
export const ENHANCED_TEXT = thresholdCheck(AAA_BODY, 'Enhanced text', 'AAA', '1.4.6', true);
/** The one non-text threshold, set by 1.4.11. */
export const BORDERS_ICONS_CONTROLS = thresholdCheck(
  AA_UI,
  'Borders, icons and controls',
  'AA',
  '1.4.11',
  false,
  'need',
);

export const THRESHOLD_CHECKS: readonly ThresholdCheck[] = [
  BODY_TEXT,
  LARGE_TEXT,
  ENHANCED_TEXT,
  BORDERS_ICONS_CONTROLS,
];

/** The three text thresholds, in the same order. */
export const TEXT_CHECKS: readonly ThresholdCheck[] = THRESHOLD_CHECKS.filter((c) => c.text);

/**
 * A check as a sentence: what the threshold needs, then what is on screen has.
 * `has` names the subject: "This pair has", "This text has", "These edges have".
 */
export function checkSentence(check: ThresholdCheck, ratio: number, has: string): string {
  return `${check.needs} at least ${check.threshold} : 1. ${has} ${formatScore(ratio)} : 1.`;
}

/**
 * Names as a list: "a", "a and b", "a, b, and c". A comma goes before the last "and" whenever
 * the last name holds an "and" of its own: "large text, and borders, icons and controls".
 */
function listOf(names: readonly string[]): string {
  const last = names.at(-1) ?? '';
  if (names.length < 2) return last;
  if (names.length === 2 && !last.includes(' and ')) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')}, and ${last}`;
}

/**
 * What a ratio passes and fails, by threshold name, for a live region: "Passes for large text,
 * and borders, icons and controls. Fails for body text and enhanced text."
 */
export function resultsSaid(checks: readonly ThresholdCheck[], ratio: number): string {
  const passed = checks.filter((c) => passesThreshold(ratio, c.threshold)).map((c) => c.scope);
  const failed = checks.filter((c) => !passesThreshold(ratio, c.threshold)).map((c) => c.scope);
  return [
    passed.length ? `Passes for ${listOf(passed)}.` : '',
    failed.length ? `Fails for ${listOf(failed)}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * The threshold a contrast lab judges on a criterion: the first listed for it, so body text
 * (4.5 : 1) on 1.4.3 and borders, icons and controls (3 : 1) on 1.4.11. `undefined` for a
 * criterion with no threshold here (1.4.1).
 */
export function checkJudgedOn(criterion: string): ThresholdCheck | undefined {
  return THRESHOLD_CHECKS.find((c) => c.criterion === criterion);
}
