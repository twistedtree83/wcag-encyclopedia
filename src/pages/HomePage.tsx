import { useState, type ReactNode } from 'react';
import { EMPTY_QUERY, filterCriteria, isFiltering, type Query } from '../catalog/filter';
import { Filters, clearFilters } from '../components/Filters';
import { CriteriaResults } from '../components/CriteriaResults';
import { BackToPair, PairCard, usePairTry } from '../components/PairCard';
import { Terms } from '../components/Terms';
import { Pledge } from '../components/Pledge';
import { Marker } from '../components/Tags';
import { CORPUS, criteriaInPrinciple, criterionOrThrow } from '../criteria/corpus';
import { Prose } from '../components/Prose';
import { readingMinutes } from '../criteria/readingTime';
import { LEARNING_PATH, PRINCIPLES, principleFor } from '../criteria/structure';
import type { CriterionRecord } from '../criteria/types';
import { ColourCheck, useColourPair } from '../labs/colour-check/ColourCheck';
import { FadeLab } from '../labs/fade-text/FadeLab';
import { PAIRS } from '../labs/colour-check/pairs';
import { useStepsRead } from '../site/pathProgress';
import { useRoute } from '../site/RouteContext';
import { PATHS, criterionPath } from '../site/routes';

/** Home's colour check, and its text-colour hex field (`hc-fg`). */
const CHECK_ID = 'hc';

/** Home's filter panel, and its search field (`home-search`). */
const INDEX_ID = 'home';

/** The criterion the lab section is about. */
const LAB_CRITERION = '1.4.3';

/**
 * The source of the disability figure in "What is WCAG?": WHO, "Disability", fact sheet of
 * 7 March 2023.
 */
const WHO_FACT_SHEET = 'https://www.who.int/news-room/fact-sheets/detail/disability-and-health';

/**
 * The laws card's sources: the US Department of Justice's page on its 2024 rule for state and
 * local government websites (WCAG 2.1 Level AA; it records the interim final rule of 20 April 2026,
 * which moved the deadlines back a year and left the standard unchanged), ETSI's folder for
 * EN 301 549 V4.1.1 (published 2 September 2026, with a WCAG 2.2 baseline), and W3C's answer on
 * 4.1.1 Parsing, the one criterion 2.2 removed, which the 2.0 and 2.1 errata treat as always met
 * for HTML: the reason a page meeting 2.2 also meets 2.1.
 */
const US_RULE = 'https://www.ada.gov/resources/2024-03-08-web-rule/';
const EN_301_549 = 'https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/';
const BACKWARDS_COMPATIBLE = 'https://www.w3.org/WAI/standards-guidelines/wcag/faq/#parsing411';

const TOTAL = CORPUS.length;
const LEVEL_A = CORPUS.filter((c) => c.level === 'A').length;
const LEVEL_AA = CORPUS.filter((c) => c.level === 'AA').length;
const NEW_IN_22 = CORPUS.filter((c) => c.since === '2.2');

/** A corpus record, or a build failure naming the section that wanted it. */
const record = (num: string, where: string): CriterionRecord => criterionOrThrow(num, `Home ${where}`);

/**
 * Home (design guide §9.1), written for the newcomer (ADR 0008). The hero says what web
 * accessibility is and what the site does, then: what is WCAG, start here (the learning path),
 * the four principles, the fade lab, done badly and done well with the colour check, the index,
 * new in 2.2 and the pledge. Every count is taken from the corpus.
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <WhatIsWcag />
      <StartHere />
      <Principles />
      <Lab />
      <Pairs />
      <Index />
      <NewIn22 />
      <section className="band" id="pledge" aria-labelledby="pledge-title">
        <Pledge level={2} id="pledge-title" />
      </section>
    </>
  );
}

function Hero() {
  const { href } = useRoute();
  return (
    <section className="hero" aria-labelledby="home-title">
      <div className="txt">
        <p className="eyebrow">Web accessibility, explained</p>
        <h1 id="home-title">
          Build websites <em>everyone</em> can use
        </h1>
        <p className="lede">
          <Terms text="[Web accessibility](glossary#accessibility) means building websites that disabled people can use too: people who are blind and listen to a page read aloud, who use a keyboard instead of a mouse, who read captions instead of listening, or who need text bigger and clearer." />{' '}
          {`This site explains the ${TOTAL} checks most websites are asked to meet, each in plain language and shown broken and then fixed.`}
        </p>
        <div className="cta">
          <a className="btn p" href="#start">
            Start here <span aria-hidden="true">↓</span>
          </a>
          <a className="btn o" href={href(PATHS.criteria)}>
            {`Browse all ${TOTAL} criteria`}
          </a>
        </div>
      </div>
    </section>
  );
}

function WhatIsWcag() {
  const example = record('1.1.1', 'What is WCAG?');
  const cards: { title: string; body: ReactNode }[] = [
    {
      title: 'A success criterion is one check',
      body: (
        <Terms
          text={`WCAG’s requirements are [success criteria](glossary#success-criterion), the testable checks a web page has to pass. Each has a number and a name, such as ${example.num} ${example.name}, and a page either passes it or fails it.`}
        />
      ),
    },
    {
      title: 'Levels A, AA and AAA',
      body: (
        <Terms
          text={`Every criterion has a [level](glossary#level). Level A is the minimum, Level AA adds more, and Level AAA is the strictest. WCAG 2.2 has ${LEVEL_A} at Level A and ${LEVEL_AA} at Level AA, and this site covers all ${TOTAL}.`}
        />
      ),
    },
    {
      title: 'AA is the usual target',
      body: 'A page meets Level AA when it passes every Level A and Level AA criterion. That is what most laws, contracts and audits ask for. W3C advises against requiring AAA for a whole site, because some content can’t meet it.',
    },
    {
      title: 'Laws point to WCAG',
      body: (
        <>
          Accessibility laws rarely write their own checks; they point to WCAG.{' '}
          <a href={US_RULE}>The 2024 US rule for state and local government websites</a> names WCAG
          2.1 Level AA. Europe’s standard, EN 301 549, used WCAG 2.1 Level AA until its{' '}
          <a href={EN_301_549}>2026 edition</a> moved to 2.2.{' '}
          <a href={BACKWARDS_COMPATIBLE}>A page that meets 2.2 at Level AA also meets 2.1.</a>
        </>
      ),
    },
  ];
  return (
    <section className="band" id="wcag" aria-labelledby="wcag-title">
      <div className="bh">
        <div>
          <h2 id="wcag-title">What is WCAG?</h2>
          <p>
            The <a href={WHO_FACT_SHEET}>World Health Organization</a> estimates that about one in
            six people worldwide, 1.3 billion in all, have a significant disability.{' '}
            <Terms text="The [Web Content Accessibility Guidelines](glossary#wcag) (WCAG) are the standard that says what an accessible page has to do." />{' '}
            WCAG is written by the World Wide Web Consortium (W3C), the body that sets standards
            for the web. This site follows version 2.2, published in October 2023. These four
            cards explain the words the rest of the site uses.
          </p>
        </div>
      </div>
      <ul className="basics">
        {cards.map((c) => (
          <li key={c.title} className="surf">
            <h3>{c.title}</h3>
            <p>{c.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The learning path (CONTEXT.md): six criteria in teaching order, each with what it teaches,
 * how long its page takes to read, and (#157) a "Read" mark once this browser has opened it.
 * The reading time comes from the record's words, which only the server has (ADR 0009), so it
 * sits in a `Prose`. The read mark is applied after mount into a slot the server writes empty.
 */
function StartHere() {
  const { href } = useRoute();
  const read = useStepsRead();
  return (
    <section className="band" id="start" aria-labelledby="start-title">
      <div className="bh">
        <div>
          <h2 id="start-title">Start here</h2>
          <p>
            {`Six criteria, in an order where each builds on the last. Every page on the path links to the next step, so you can begin with the first and keep going.`}
          </p>
        </div>
      </div>
      <ol className="path">
        {LEARNING_PATH.map(({ num, line }, i) => {
          const step = record(num, 'Start here');
          const minutes = readingMinutes(step);
          return (
            <li key={num}>
              <a href={href(criterionPath(num))} className="surf">
                <span className="k">{`Step ${i + 1}`}</span>
                <span className="num">{step.num}</span>
                <h3>{step.name}</h3>
                <p>{line}</p>
                <span className="meta">
                  <Prose as="span" id={`path-time-${num}`} className="time">
                    <span aria-hidden="true">{`${minutes} min`}</span>
                    <span className="sr">
                      {` About ${minutes} minute${minutes === 1 ? '' : 's'} to read.`}
                    </span>
                  </Prose>
                  <span className="read">
                    {read.has(num) ? (
                      <>
                        <span aria-hidden="true">✓ Read</span>
                        <span className="sr"> You have read this step.</span>
                      </>
                    ) : null}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Principles() {
  const { href } = useRoute();
  return (
    <section className="band" id="principles" aria-labelledby="principles-title">
      <div className="bh">
        <div>
          <h2 id="principles-title">Four principles</h2>
          <p>
            <Terms text="WCAG sorts its criteria under four [principles](glossary#principle), the four things a page has to be for everyone to use it." /> Each card says who its principle helps. Each principle has a
            colour and a number here, so the grouping survives greyscale.
          </p>
        </div>
      </div>
      <ul className="princ">
        {PRINCIPLES.map((p) => {
          const count = criteriaInPrinciple(p.num).length;
          return (
            <li key={p.num}>
              <a href={href(`${PATHS.criteria}?p=${p.num}`)} className={`pc p${p.num}`}>
                <span className="mark">{p.num}</span>
                <div className="pc__body">
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                  <span className="ct">{`${count} criteria`}</span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Lab() {
  const { href } = useRoute();
  const lab = record(LAB_CRITERION, 'lab');
  const principle = principleFor(lab.guideline);
  if (!principle) throw new Error(`Home lab: no principle for ${LAB_CRITERION}`);
  return (
    <section className="band" id="lab" aria-labelledby="lab-title">
      <div className="bh">
        <div>
          <h2 id="lab-title">Try it: fade the text</h2>
          <p>
            Each criterion page has a lab you can break yourself. This one is about grey text.
          </p>
        </div>
        <a className="btn o" href={href(criterionPath(lab.num))}>
          {`Read ${lab.num} in full`}
        </a>
      </div>
      <div className="spot">
        <div className="info">
          <p className="k">{`${lab.num} · Level ${lab.level} · ${principle.name}`}</p>
          <h3>{lab.name}</h3>
          <p>
            <Terms text={lab.plain} />
          </p>
        </div>
        <FadeLab />
      </div>
    </section>
  );
}

function Pairs() {
  const { href } = useRoute();
  const check = useColourPair();
  const { tryPair, from } = usePairTry(check, CHECK_ID);

  return (
    <section className="band" id="pairs" aria-labelledby="pairs-title">
      <div className="bh">
        <div>
          <h2 id="pairs-title">Done badly, done well</h2>
          <p>
            Contrast, how strongly text stands out from its background, is one of the failures
            audits find most often. Try your own colours in the check, or load any pair below into
            it. Each pair shows the usual mistake next to its fix.
          </p>
        </div>
        <a className="btn o" href={href(PATHS.colourCheck)}>
          Open the full colour check
        </a>
      </div>
      <div className="home-chk">
        <ColourCheck
          state={check}
          id={CHECK_ID}
          wide
          level={3}
          title="Check a colour pair"
          explain={false}
          back={from ? <BackToPair pair={from} /> : null}
        />
      </div>
      <ul className="pairs">
        {PAIRS.map((p) => (
          <PairCard key={p.title} pair={p} onTry={tryPair} />
        ))}
      </ul>
    </section>
  );
}

/**
 * The index: the filter panel, and no cards until the reader searches or presses a chip. Any
 * search text or chip shows every match, the same way the All criteria page does. The state
 * stays on this page, not in the URL, and "Browse all" always opens the unfiltered page.
 */
function Index() {
  const { href } = useRoute();
  const [query, setQuery] = useState<Query>(EMPTY_QUERY);
  const shown = filterCriteria(CORPUS, query);
  return (
    <section className="band index" id="index" aria-labelledby="index-title">
      <div className="bh">
        <div>
          <h2 id="index-title">All criteria</h2>
          <p>
            Every Level A and AA success criterion in WCAG 2.2. Search by number, name, or the
            way it usually goes wrong.
          </p>
        </div>
      </div>
      <Filters id={INDEX_ID} query={query} onChange={(over) => setQuery({ ...query, ...over })} />
      <CriteriaResults
        records={shown}
        counts={{ shown: shown.length, total: TOTAL }}
        query={query}
        onClear={() => clearFilters(INDEX_ID, setQuery)}
        idle={!isFiltering(query)}
      />
      <p className="more">
        <a className="btn o" href={href(PATHS.criteria)}>
          {`Browse all ${TOTAL} criteria`}
        </a>
      </p>
    </section>
  );
}

function NewIn22() {
  const { href } = useRoute();
  return (
    <section className="band" aria-labelledby="new-title">
      <div className="bh">
        <div>
          <h2 id="new-title">New in 2.2</h2>
          <p>
            {`WCAG 2.2 added ${NEW_IN_22.length} criteria at Levels A and AA. Most are about focus, pointers and forms that ask too much.`}
          </p>
        </div>
      </div>
      <ul className="news">
        {NEW_IN_22.map((r) => {
          const principle = principleFor(r.guideline);
          if (!principle) throw new Error(`New in 2.2: no principle for ${r.num}`);
          return (
            <li key={r.num} className={`p${principle.num}`}>
              <a href={href(criterionPath(r.num))}>
                <span className="num">
                  <Marker principle={principle.num} />
                  {r.num}
                </span>
                <span className="sr">, {principle.name}</span>
                <h3>{r.name}</h3>
                <p>
                  {`Level ${r.level}. `}
                  <b>Fails when:</b> {r.fail.caption}
                </p>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
