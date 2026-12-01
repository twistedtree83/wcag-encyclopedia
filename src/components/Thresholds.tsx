import { AA_BODY, AA_LARGE, AA_UI, AAA_BODY } from '../color/contrast';
import { Terms } from './Terms';

const THRESHOLDS = [
  {
    ref: '1.4.3 · Level AA',
    name: 'Text',
    ratio: AA_BODY,
    fill: 'a1',
    body: `Text people read, against its background. Large text, at least 24px or 18.66px bold, needs ${AA_LARGE} : 1, because bigger letters stay readable with less contrast.`,
  },
  {
    ref: '1.4.6 · Level AAA, not in the index',
    name: 'Enhanced text',
    ratio: AAA_BODY,
    fill: 'a2',
    body: 'The stricter version of 1.4.3, for people with moderately low vision who don’t use a [screen magnifier](glossary#screen-magnifier), software that enlarges the screen. Worth aiming for, but few sites are asked to meet it.',
  },
  {
    ref: '1.4.11 · Level AA',
    name: 'Controls and graphics',
    ratio: AA_UI,
    fill: 'a3',
    body: 'The edges of fields and buttons, focus rings, icons and chart lines, against whatever is next to them. People need to see that these are there, not read them.',
  },
] as const;

/**
 * What the numbers mean (design guide §9.2): the scale, then the three contrast thresholds, one
 * card per ratio with the criterion it belongs to and what it measures. The bars are decorative;
 * the numbers carry the meaning.
 */
export function Thresholds() {
  return (
    <section className="band" aria-labelledby="numbers-title">
      <div className="bh">
        <div>
          <h2 id="numbers-title">What the numbers mean</h2>
          <p>
            Contrast runs from 1 : 1, the same colour twice, to 21 : 1, black on white. People
            often treat it as one number, but WCAG has three thresholds, and the one you need
            depends on what the colour is doing.
          </p>
        </div>
      </div>
      <ul className="thresholds">
        {THRESHOLDS.map((t) => (
          <li key={t.name}>
            <p className="k">{t.ref}</p>
            <h3>{t.name}</h3>
            <p className="big">{`${t.ratio} : 1`}</p>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${(t.ratio / 21) * 100}%`, background: `var(--${t.fill})` }} />
            </div>
            <p>
              <Terms text={t.body} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
