import { useCallback, useId, useState, type ReactNode } from 'react';
import {
  contrastRatio,
  formatScore,
  nearestPass,
  normaliseHex,
  passesThreshold,
} from '../../color/contrast';
import { FailIcon, PassIcon } from '../../components/Icons';
import { useRoute } from '../../site/RouteContext';
import { PATHS } from '../../site/routes';
import { LabShell, type Said, type Verdict } from '../shared/LabShell';
import { DEFAULT_PAIR, type ColourPair } from './pairs';
import { searchFromPair } from './pairQuery';
import { RatioExplained } from '../shared/RatioExplained';
import {
  BODY_TEXT,
  THRESHOLD_CHECKS,
  checkJudgedOn,
  checkSentence,
  resultsSaid,
} from '../shared/thresholds';

/**
 * The colour check, the site's signature lab (design guide §8.4). Built once, mounted on the
 * Colour check page (wide), in the "Try it yourself" section of 1.4.3 and 1.4.11, and
 * on Home above the "Done badly, done well" pairs. Every ratio it shows is measured from the
 * two colours it is drawing with.
 *
 * State lives in `useColourPair`, owned by whoever mounts the check, so a page can load a
 * pair into it (quick-start chips, "Try it in the colour check", `?fg=`/`?bg=`). It renders in the
 * lab shell, so it has a verdict, a Reset button and the shell's polite region.
 */

/**
 * The pair on screen, and what the live region may speak. Only the reader's own changes move
 * `changes` and `said`; a load they did not make (a `?fg=`/`?bg=` preload) moves `pair` alone,
 * so it is never announced, whatever the reader did before it. Reset goes back to `start` and
 * clears `said`: the lab shell announces Reset itself, as it does in every lab.
 */
export type PairModel = {
  /** The pair the check started with, which Reset returns to. */
  readonly start: ColourPair;
  readonly pair: ColourPair;
  /** Counts the reader's changes; the verdict is announced after each one. */
  readonly changes: number;
  /**
   * What to announce for the reader's last change, or `null` before they made one. A new
   * object for each change, so the shell speaks a second Swap although its words are the same.
   */
  readonly said: Said | null;
};

/** How a pair was loaded: by the reader (announced), or not (a preload), and by which action. */
export type PairLoad = {
  readonly announce: boolean;
  /** Names an action that may leave the ratio as it was, said first: "Colours swapped." */
  readonly action?: string;
};

export function initialPairModel(pair: ColourPair): PairModel {
  return { start: pair, pair, changes: 0, said: null };
}

export function nextPairModel(
  model: PairModel,
  fg: string,
  bg: string,
  { announce, action }: PairLoad,
): PairModel {
  const pair = { fg, bg };
  if (!announce) return { ...model, pair };
  const result = announcement(contrastRatio(fg, bg));
  return {
    ...model,
    pair,
    changes: model.changes + 1,
    said: { text: action ? `${action} ${result}` : result },
  };
}

export function resetPairModel(model: PairModel): PairModel {
  return { ...model, pair: model.start, said: null };
}

/** Something to say that leaves the pair as it was: a part-typed code the field dropped. */
export function notedPairModel(model: PairModel, text: string): PairModel {
  return { ...model, said: { text } };
}

/** What a hex code field holds while the reader types: the text, and the colour typed over. */
export type HexDraft = { readonly text: string; readonly over: string };

/**
 * What to say when a hex code field loses focus and drops a draft that is not a whole code,
 * naming the entry, the field and the colour kept (WCAG 3.3.1): "#12 is not a whole hex code,
 * so the text colour stays #767676." `null` for a whole code, no draft, or a draft another
 * colour (a swap, a preset) has replaced.
 */
export function keptSaid(field: string, draft: HexDraft | null, colour: string): string | null {
  if (!draft || draft.over !== colour || normaliseHex(draft.text)) return null;
  const kept = `so the ${field.toLowerCase()} stays ${colour}.`;
  const entry = draft.text.trim();
  return entry ? `${entry} is not a whole hex code, ${kept}` : `No hex code was typed, ${kept}`;
}

export type ColourPairState = ColourPair & {
  readonly changes: number;
  readonly said: Said | null;
  /** Load a pair. `announce: false` for loads the reader did not make (URL preload). */
  readonly set: (fg: string, bg: string, options?: Partial<PairLoad>) => void;
  /** Back to the starting pair; the lab shell announces it. */
  readonly reset: () => void;
  /** Announce something that leaves the pair as it was (see `keptSaid`). */
  readonly note: (text: string) => void;
};

export function useColourPair(initial: ColourPair = DEFAULT_PAIR): ColourPairState {
  const [model, setModel] = useState<PairModel>(() => initialPairModel(initial));
  const set = useCallback<ColourPairState['set']>((fg, bg, { announce = true, ...rest } = {}) => {
    setModel((m) => nextPairModel(m, fg, bg, { ...rest, announce }));
  }, []);
  const reset = useCallback(() => setModel(resetPairModel), []);
  const note = useCallback((text: string) => setModel((m) => notedPairModel(m, text)), []);
  return { ...model.pair, changes: model.changes, said: model.said, set, reset, note };
}

/**
 * The sentence the live region reads, naming each threshold from the thresholds table:
 * "2.84 to 1. Fails for body text, large text, enhanced text, and borders, icons and controls."
 */
export function announcement(ratio: number): string {
  return `${formatScore(ratio)} to 1. ${resultsSaid(THRESHOLD_CHECKS, ratio)}`;
}

/**
 * The check's verdict on the criterion page it is shown on, named for the threshold it judged:
 * body text at 4.5 : 1 on 1.4.3, and borders, icons and controls at 3 : 1 on 1.4.11. Anywhere
 * else it judges body text and says 1.4.3, never a criterion that sets no ratio.
 */
export function pairVerdict({ fg, bg }: ColourPair, criterion: string): Verdict {
  const check = checkJudgedOn(criterion) ?? BODY_TEXT;
  const passes = passesThreshold(contrastRatio(fg, bg), check.threshold);
  return { criterion: check.criterion, passes, scope: check.scope };
}

/** The text-colour hex field's id in the check with this id: `cc` gives `cc-fg`. */
export const textColourId = (id: string) => `${id}-fg`;

/**
 * After a page loads a pair into the check with this id: bring the check into view and put
 * focus in its text colour, where the reader carries on.
 */
export function showCheck(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
  document.getElementById(textColourId(id))?.focus({ preventScroll: true });
}

type Props = {
  readonly state: ColourPairState;
  /** Prefix for every id inside. Defaults to a generated one, so two checks never collide. */
  readonly id?: string;
  /** The wide layout of the Colour check page: preview on the right. */
  readonly wide?: boolean;
  /** A heading for the check. Without one the form is named "Colour check". */
  readonly title?: string;
  /** The title's heading level: 2 on its own, 3 inside a section that has its own h2. */
  readonly level?: 2 | 3;
  /** The criterion the verdict judges (see `pairVerdict`). */
  readonly criterion?: string;
  /**
   * Show what the ratio means under it (`RatioExplained`). Home sets `false`: its fade lab, just
   * above, already shows the explanation, and the reader should not meet it twice.
   */
  readonly explain?: boolean;
  /** A way back to where the pair came from (`BackToPair`), shown under the instruction. */
  readonly back?: ReactNode;
};

export function ColourCheck({
  state,
  id: given,
  wide = false,
  title,
  level = 2,
  criterion = '1.4.3',
  explain = true,
  back,
}: Props) {
  const Heading = level === 3 ? 'h3' : 'h2';
  const generated = useId();
  const id = given ?? `cc${generated.replace(/[^a-zA-Z0-9]/g, '')}`;
  const { fg, bg, said, set, reset, note } = state;
  const [grey, setGrey] = useState(false);
  // Keys the colour fields, so Reset clears a note about a dropped code with everything else.
  const [resets, setResets] = useState(0);

  const ratio = contrastRatio(fg, bg);
  const bodyFails = !passesThreshold(ratio, BODY_TEXT.threshold);
  const fix = bodyFails ? nearestPass(fg, bg) : null;

  return (
    <LabShell
      as="form"
      className={wide ? 'chk wide' : 'chk'}
      id={id}
      {...(title ? { 'aria-labelledby': `${id}-h` } : { 'aria-label': 'Colour check' })}
      verdict={pairVerdict({ fg, bg }, criterion)}
      said={said}
      onReset={() => {
        setGrey(false);
        setResets((n) => n + 1);
        reset();
      }}
    >
      {title ? (
        <Heading className="t" id={`${id}-h`}>
          {title}
        </Heading>
      ) : null}
      <p className="s">
        Pick a text colour and a background. Everything below is drawn in those two colours and
        measured live.
      </p>
      {back}
      <div className="chk-in">
        <ColourField
          key={`fg${resets}`}
          id={textColourId(id)}
          legend="Text colour"
          name="Text colour"
          value={fg}
          onColour={(c) => set(c, bg)}
          onKept={note}
        />
        <button
          type="button"
          className="swap"
          aria-label="Swap text and background colours"
          onClick={() => set(bg, fg, { action: 'Colours swapped.' })}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path
              d="M4 7h12m0 0-3-3m3 3-3 3M16 13H4m0 0 3-3m-3 3 3 3"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <ColourField
          key={`bg${resets}`}
          id={`${id}-bg`}
          legend="Background"
          name="Background"
          value={bg}
          onColour={(c) => set(fg, c)}
          onKept={note}
        />
      </div>

      {/* Below 4.5 : 1 the preview is the failure the reader asked to see, drawn in their own
          colours: only then is it marked as a deliberate failure, and axe leaves it out. */}
      <div
        className={grey ? 'prev grey' : 'prev'}
        data-lab-mock
        {...(bodyFails ? { 'data-depicts-failure': true } : {})}
        role="group"
        aria-label="Preview in the chosen colours"
        style={{ color: fg, background: bg }}
      >
        {/* Drawn in the site's own colours, not the pair's, so it reads whatever the pair is:
            it tells the reader the button, field and link below are a picture, not controls. */}
        <p className="prev-cap">Preview</p>
        <p className="pvh">Opening hours</p>
        <p>
          Monday to Friday, nine until five. <span className="lnk">See holiday hours</span>
        </p>
        <div className="row">
          <span className="fbtn">Book a visit</span>
          <span className="finp">Email address</span>
        </div>
        <small>Small print: closed on public holidays.</small>
      </div>

      <div className="score">
        <span>Contrast ratio</span>
        {/* <output> is a live status region by default; the verdict below speaks instead. */}
        <output htmlFor={`${textColourId(id)} ${id}-bg`} aria-live="off">
          {`${formatScore(ratio)} : 1`}
        </output>
      </div>

      {explain ? <RatioExplained ratio={ratio} open={wide} /> : null}

      <ul className="res">
        {THRESHOLD_CHECKS.map((check) => {
          const { threshold, name, ref } = check;
          const ok = passesThreshold(ratio, threshold);
          return (
            <li className={ok ? 'ok' : 'bad'} key={name}>
              <strong>
                {ok ? <PassIcon /> : <FailIcon />}
                {ok ? 'Passes' : 'Fails'}
              </strong>
              <span>{`${name}, ${ref}`}</span>
              <span>{checkSentence(check, ratio, 'This pair has')}</span>
            </li>
          );
        })}
      </ul>

      {fix ? (
        <div className="fix">
          <span>
            Closest text colour that passes for body text: <b>{fix}</b>
            {`, ${formatScore(contrastRatio(fix, bg))} : 1`}
          </span>
          <button
            type="button"
            className="btn o sm"
            onClick={() => {
              set(fix, bg);
              // The row goes once the pair passes, and this button with it: focus moves to
              // the colour it changed, never to the page.
              document.getElementById(textColourId(id))?.focus();
            }}
          >
            {`Use ${fix}`}
          </button>
        </div>
      ) : null}

      <label className="chk-x">
        <input type="checkbox" checked={grey} onChange={(e) => setGrey(e.target.checked)} />
        Preview in greyscale
      </label>
    </LabShell>
  );
}

/**
 * The format hint under each hex code field, which the field names as its description. The
 * example is one unbroken run, so a narrow field wraps before "such as", never inside it.
 */
const HEX_HINT_FORMAT = 'Hex code, 3 or 6 digits, ';
const HEX_HINT_EXAMPLE = 'such as #1A1C1C';

/**
 * One colour: a native picker and a hex field. The hex field ignores a partly typed code
 * until it is a whole one, and shows the current colour again when it loses focus. It never
 * marks itself invalid: the visible hint says what it takes before the reader gets it wrong.
 * If it drops a code that was not whole on leaving, it says so under the hint, names that line
 * as part of its description, and hands the same words to the lab shell to announce.
 */
function ColourField({
  id,
  legend,
  name,
  value,
  onColour,
  onKept,
}: {
  id: string;
  legend: string;
  name: string;
  value: string;
  onColour: (colour: string) => void;
  onKept: (text: string) => void;
}) {
  // What the reader is typing, and the colour it was typed against. A draft typed against
  // another colour (a swap, a preset) is stale and the field shows the colour instead.
  const [draft, setDraft] = useState<HexDraft | null>(null);
  const shown = draft && draft.over === value ? draft.text : value;
  // The note for the last code dropped, shown while the colour it names is still the field's.
  const [kept, setKept] = useState<{ text: string; colour: string } | null>(null);
  const keptShown = kept && kept.colour === value ? kept.text : null;
  const describedBy = keptShown ? `${id}-hint ${id}-kept` : `${id}-hint`;

  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="cf">
        <input
          type="color"
          id={`${id}c`}
          aria-label={`${name} picker`}
          value={value.toLowerCase()}
          onChange={(e) => {
            const c = normaliseHex(e.target.value);
            if (c) {
              setDraft(null);
              setKept(null);
              onColour(c);
            }
          }}
        />
        <input
          type="text"
          id={id}
          aria-label={`${name} hex code`}
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          aria-describedby={describedBy}
          value={shown}
          onChange={(e) => {
            const text = e.target.value;
            const c = normaliseHex(text);
            setDraft({ text, over: c ?? value });
            setKept(null);
            if (c && c !== value) onColour(c);
          }}
          onBlur={() => {
            const said = keptSaid(name, draft, value);
            setDraft(null);
            if (said) {
              setKept({ text: said, colour: value });
              onKept(said);
            }
          }}
        />
      </div>
      <p className="cf-hint" id={`${id}-hint`}>
        {HEX_HINT_FORMAT}
        <span className="cf-eg">{HEX_HINT_EXAMPLE}</span>
      </p>
      {keptShown ? (
        <p className="cf-hint cf-kept" id={`${id}-kept`}>
          {keptShown}
        </p>
      ) : null}
    </fieldset>
  );
}

/** The colour check as a lab on a criterion page, with a way into the full page. */
export function ColourCheckLab({ criterion }: { readonly criterion: string }) {
  const state = useColourPair();
  const { href } = useRoute();
  const query = searchFromPair(state);
  return (
    <>
      <ColourCheck state={state} criterion={criterion} />
      <p className="lab-more">
        <a className="btn o" href={href(PATHS.colourCheck + query)}>
          Open the full colour check
        </a>
      </p>
    </>
  );
}
