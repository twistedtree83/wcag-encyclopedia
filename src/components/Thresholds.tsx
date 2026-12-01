import { AA_LARGE } from '../color/contrast';
import { THRESHOLD_CHECKS, type ThresholdCheck } from '../labs/shared/thresholds';
import { Terms } from './Terms';

/** The threshold in the thresholds table a card is named and measured by. */
const named = (name: string): ThresholdCheck => {
  const check = THRESHOLD_CHECKS.find((c) => c.name === name);
  if (!check) throw new Error(`Thresholds: no threshold named ${name}`);
  return check;
};

/** One card per criterion, in order; each takes its name and ratio from the thresholds table. */
const CRITERIA = [
  {
    ref: '1.4.3 · Level AA',
    check: named('Body text'),
    fill: 'a1',
    body: `Text people read, against its background. Large text, at least 24px or 18.66px bold, needs ${AA_LARGE} : 1, because bigger letters stay readable with less contrast.`,
  },
  {
    ref: '1.4.6 · Level AAA, not in the index',
    check: named('Enhanced text'),
    fill: 'a2',
    body: 'The stricter version of 1.4.3, for people with moderately low vision who don’t use a [screen magnifier](glossary#screen-magnifier), software that enlarges the screen. Worth aiming for, but few sites are asked to meet it.',
  },
  {
    ref: '1.4.11 · Level AA',
    check: named('Borders, icons and controls'),
    fill: 'a3',
    body: 'The edges of fields and buttons, focus rings, icons and chart lines, against whatever is next to them. People need to see that these are there, not read them.',
  },
] as const;

/**
 * The three contrast criteria (design guide §8.11): the scale, then one card per criterion with
 * its level, the threshold it is named by and that threshold's ratio. The three set the four
 * thresholds the colour check judges. The bars are decorative; the numbers carry the meaning.
 */
export function Thresholds() {
  return (
    <section className="band" aria-labelledby="numbers-title">
      <div className="bh">
        <div>
          <h2 id="numbers-title">Three contrast criteria</h2>
          <p>
            Contrast runs from 1 : 1, the same colour twice, to 21 : 1, black on white. People
            often treat it as one number, but three criteria set four thresholds: body text, large
            text, enhanced text, and borders, icons and controls. The one you need depends on what
            the colour is doing.
          </p>
        </div>
      </div>
      <ul className="thresholds">
        {CRITERIA.map(({ ref, check, fill, body }) => (
          <li key={check.name}>
            <p className="k">{ref}</p>
            <h3>{check.name}</h3>
            <p className="big">{`${check.threshold} : 1`}</p>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${(check.threshold / 21) * 100}%`, background: `var(--${fill})` }} />
            </div>
            <p>
              <Terms text={body} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
