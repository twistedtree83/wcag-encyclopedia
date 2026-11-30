import { useState, type ReactNode } from 'react';
import { EMPTY_QUERY, filterCriteria, isFiltering, type Query } from '../catalog/filter';
import { searchFromQuery } from '../catalog/urlQuery';
import { Filters } from '../components/Filters';
import { CriteriaResults } from '../components/CriteriaResults';
import { PairCard } from '../components/PairCard';
import { Terms } from '../components/Terms';
import { Pledge } from '../components/Pledge';
import { CORPUS, criteriaInPrinciple, criterion } from '../criteria/corpus';
import { LEARNING_PATH, PRINCIPLES, principleFor } from '../criteria/structure';
import type { CriterionRecord } from '../criteria/types';
import { ColourCheck, useColourPair } from '../labs/colour-check/ColourCheck';
import { FadeLab } from '../labs/fade-text/FadeLab';
import { PAIRS, type ColourPair } from '../labs/colour-check/pairs';
import { useRoute } from '../site/RouteContext';
import { PATHS, criterionPath } from '../site/routes';

/** Home's colour check, and its text-colour hex field (`hc-fg`). */
const CHECK_ID = 'hc';

/** How many index cards Home shows before any filter is set. */
const INDEX_PREVIEW = 6;

/** The criterion the lab section is about. */
const LAB_CRITERION = '1.4.3';

/** The source of the hero's disability figure: WHO, "Disability", fact sheet of 7 March 2023. */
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

/** What each learning-path step teaches, one line each, keyed by criterion number. */
const PATH_LINES: Readonly<Record<string, string>> = {
  '1.1.1': 'Images need words that stand in for them when someone can’t see them.',
  '1.4.3': 'Text needs enough contrast with its background to stay readable, and you can measure it.',
  '2.1.1': 'Everything you can do with a mouse has to work from the keyboard too.',
  '2.4.7': 'People using a keyboard need to see where they are on the page.',
  '1.3.1': 'Headings, lists and labels have to be in the code, not only in how the page looks.',
  '3.3.2': 'Every form field needs a label or instructions that say what to enter.',
};

const TOTAL = CORPUS.length;
const LEVEL_A = CORPUS.filter((c) => c.level === 'A').length;
const LEVEL_AA = CORPUS.filter((c) => c.level === 'AA').length;
const NEW_IN_22 = CORPUS.filter((c) => c.since === '2.2');

/** A corpus record, or a build failure naming the section that wanted it. */
function record(num: string, where: string): CriterionRecord {
  const found = criterion(num);
  if (!found) throw new Error(`Home ${where}: no record for ${num}`);
  return found;
}

/**
 * Home (design guide §9.1), written for the newcomer (ADR 0008). The hero says what web
 * accessibility and WCAG are, then: what is WCAG, start here (the learning path), the four
 * principles, the fade lab, done well and done badly with the colour check, the index, new in
 * 2.2 and the pledge. Every count is taken from the corpus.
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
      <svg className="loop" viewBox="0 0 1168 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M640 860 C 700 800, 660 720, 560 740" />
        <path d="M560 20 C 600 80, 520 140, 600 180" />
      </svg>
      <div className="txt">
        <p className="eyebrow">Web accessibility, explained</p>
        <h1 id="home-title">
          Build websites <em>everyone</em> can use
        </h1>
        <p className="lede">
          <Terms text="[Web accessibility](glossary#accessibility) means building websites that disabled people can use too: people who are blind and listen to a page read aloud, who use a keyboard instead of a mouse, who read captions instead of listening, or who need text bigger and clearer." />{' '}
          The <a href={WHO_FACT_SHEET}>World Health Organization</a> estimates that about one in
          six people worldwide, 1.3 billion in all, have a significant disability.{' '}
          <Terms text="The [Web Content Accessibility Guidelines](glossary#wcag) (WCAG) are the standard that says what an accessible page has to do." />{' '}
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

/** The learning path (CONTEXT.md): six criteria in teaching order, each with what it teaches. */
function StartHere() {
  const { href } = useRoute();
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
        {LEARNING_PATH.map((num, i) => {
          const step = record(num, 'Start here');
          const line = PATH_LINES[num];
          if (!line) throw new Error(`Home Start here: no line for ${num}`);
          return (
            <li key={num}>
              <a href={href(criterionPath(num))} className="surf">
                <span className="k">{`Step ${i + 1}`}</span>
                <span className="num">{step.num}</span>
                <h3>{step.name}</h3>
                <p>{line}</p>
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
            Each criterion page has a live exhibit you can break yourself. This one is about grey
            text.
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
  const { set } = check;

  const tryPair = ({ fg, bg }: ColourPair) => {
    set(fg, bg);
    document.getElementById(CHECK_ID)?.scrollIntoView({ block: 'start' });
    document.getElementById(`${CHECK_ID}-fg`)?.focus({ preventScroll: true });
  };

  return (
    <section className="band" id="pairs" aria-labelledby="pairs-title">
      <div className="bh">
        <div>
          <h2 id="pairs-title">Done well, done badly</h2>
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
        <ColourCheck state={check} id={CHECK_ID} wide level={3} title="Check a colour pair" />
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
 * The index: the filter panel and the first six cards. Any filter shows every match, the same
 * way the All criteria page does; the state stays on this page.
 */
function Index() {
  const { href } = useRoute();
  const [query, setQuery] = useState<Query>(EMPTY_QUERY);
  const matches = filterCriteria(CORPUS, query);
  const shown = isFiltering(query) ? matches : matches.slice(0, INDEX_PREVIEW);
  return (
    <section className="band index" id="index" aria-labelledby="index-title">
      <div className="bh">
        <div>
          <h2 id="index-title">The index</h2>
          <p>
            Every Level A and AA success criterion in WCAG 2.2. Search by number, name, or the
            way it usually goes wrong.
          </p>
        </div>
      </div>
      <Filters id="home" query={query} onChange={(over) => setQuery({ ...query, ...over })} />
      <CriteriaResults records={shown} counts={{ shown: shown.length, total: TOTAL }} />
      <p className="more">
        <a className="btn o" href={href(PATHS.criteria + searchFromQuery(query))}>
          {`See all ${TOTAL} criteria`}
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
        {NEW_IN_22.map((r) => (
          <li key={r.num}>
            <a href={href(criterionPath(r.num))}>
              <span className="num">{r.num}</span>
              <h3>{r.name}</h3>
              <p>{`Level ${r.level}. ${r.pass.caption}`}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
