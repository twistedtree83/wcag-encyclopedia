import { AA_LARGE } from '../color/contrast';
import { BODY_TEXT, BORDERS_ICONS_CONTROLS, ENHANCED_TEXT } from '../labs/shared/thresholds';
import { Terms } from './Terms';

/**
 * One card per criterion, in order; each takes its criterion, level, name and ratio from the
 * threshold it is named by. `aside` follows the level: "1.4.6 · Level AAA, not in the index".
 */
const CRITERIA = [
  {
    check: BODY_TEXT,
    aside: '',
    fill: 'a1',
    body: `Text people read, against its background. Large text, at least 24px or 18.66px bold, needs ${AA_LARGE} : 1, because bigger letters stay readable with less contrast.`,
  },
  {
    check: ENHANCED_TEXT,
    aside: ', not in the index',
    fill: 'a2',
    body: 'The stricter version of 1.4.3, for people with moderately low vision who don’t use a [screen magnifier](glossary#screen-magnifier), software that enlarges the screen. Worth aiming for, but few sites are asked to meet it.',
  },
  {
    check: BORDERS_ICONS_CONTROLS,
    aside: '',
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
        {CRITERIA.map(({ check, aside, fill, body }) => (
          <li key={check.name}>
            <p className="k">{`${check.criterion} · Level ${check.grade}${aside}`}</p>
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
