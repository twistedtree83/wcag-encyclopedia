import { AA_BODY, AA_LARGE, AA_UI, AAA_BODY } from '../color/contrast';

const THRESHOLDS = [
  {
    ref: '1.4.3 · Level AA',
    name: 'Text',
    ratio: AA_BODY,
    fill: 'a1',
    body: `Body text against its background. Large text, 24px or 18.66px bold, needs ${AA_LARGE} : 1.`,
  },
  {
    ref: '1.4.6 · Level AAA, not in the index',
    name: 'Enhanced text',
    ratio: AAA_BODY,
    fill: 'a2',
    body: 'The stricter version, for people with moderately low vision who don’t use magnification.',
  },
  {
    ref: '1.4.11 · Level AA',
    name: 'Controls and graphics',
    ratio: AA_UI,
    fill: 'a3',
    body: 'Field borders, focus rings, icons and chart lines against whatever is next to them.',
  },
] as const;

/**
 * Three contrast thresholds (design guide §9.2): one card per ratio, the criterion it belongs
 * to and what it measures. The bars are decorative; the numbers carry the meaning.
 */
export function Thresholds() {
  return (
    <section className="band" aria-labelledby="thresholds-title">
      <div className="bh">
        <div>
          <h2 id="thresholds-title">Three contrast thresholds</h2>
          <p>
            People often treat contrast as one number. WCAG has three thresholds, and they
            measure different things.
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
            <p>{t.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
