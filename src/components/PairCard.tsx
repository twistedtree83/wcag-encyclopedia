import { useState } from 'react';
import { contrastRatio, formatScore } from '../color/contrast';
import { showCheck, type ColourPairState } from '../labs/colour-check/ColourCheck';
import type { ColourPair, MistakePair } from '../labs/colour-check/pairs';
import { FailIcon, PassIcon } from './Icons';

/**
 * The id of a pair's card, from its title: "Pale grey on white" gives
 * `pair-pale-grey-on-white`.
 */
export const pairCardId = (title: string) =>
  `pair-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

/**
 * One "Done badly, done well" card (design guide §8.5): the mistake, the pair drawn badly and
 * well, one sentence of advice, and a button that loads the bad pair into the colour check.
 * Render inside `ul.pairs`.
 */
export function PairCard({
  pair,
  onTry,
}: {
  pair: MistakePair;
  onTry: (pair: MistakePair) => void;
}) {
  return (
    <li className="surf" id={pairCardId(pair.title)}>
      <h3>{pair.title}</h3>
      <div className="duo">
        <Tile colours={pair.bad} well={false} />
        <Tile colours={pair.good} well />
      </div>
      <p>{pair.why}</p>
      <button type="button" className="btn o sm" onClick={() => onTry(pair)}>
        Try it in the colour check<span className="sr">{`: ${pair.title}`}</span>
      </button>
    </li>
  );
}

/**
 * "Try it in the colour check" for the cards on a page: loads a card's bad pair into the check
 * with this id, brings the check into view, and remembers the card, so the check can offer the
 * way back to it (`BackToPair`). A later card replaces the one remembered.
 */
export function usePairTry({ set }: Pick<ColourPairState, 'set'>, checkId: string) {
  const [from, setFrom] = useState<MistakePair | null>(null);
  const tryPair = (pair: MistakePair) => {
    set(pair.bad.fg, pair.bad.bg);
    setFrom(pair);
    showCheck(checkId);
  };
  return { tryPair, from };
}

/**
 * The link from the colour check back to the card whose pair it loaded. It brings the card into
 * view and puts focus on that card's "Try it in the colour check", where the reader left.
 */
export function BackToPair({ pair }: { pair: MistakePair }) {
  const id = pairCardId(pair.title);
  return (
    <p className="pair-back">
      <a
        href={`#${id}`}
        onClick={(e) => {
          e.preventDefault();
          const card = document.getElementById(id);
          card?.scrollIntoView({ block: 'center' });
          card?.querySelector('button')?.focus({ preventScroll: true });
        }}
      >
        <span aria-hidden="true">←</span>
        {`Back to “${pair.title}”`}
      </a>
    </p>
  );
}

const SAMPLE = 'Opening hours';

/**
 * A sample in the pair's colours with a badge carrying its measured ratio. The badly tile's
 * text is drawn by a pseudo-element and hidden from assistive technology; its badge says in
 * words which colours it shows.
 */
function Tile({ colours: { fg, bg }, well }: { colours: ColourPair; well: boolean }) {
  // Non-breaking spaces keep the ratio on one line. In a narrow tile it moves under the word on
  // every badge alike.
  const score = `${formatScore(contrastRatio(fg, bg))} : 1`;
  return (
    <div className="tile" style={{ background: bg }}>
      {well ? (
        <span className="sm" style={{ color: fg }}>
          {SAMPLE}
        </span>
      ) : (
        <span className="sm" style={{ color: fg }} data-t={SAMPLE} aria-hidden="true"></span>
      )}
      <span className="tag">
        {well ? <PassIcon /> : <FailIcon />}
        <span>{well ? 'Well' : 'Badly'}</span>
        {/* Its own flex item: the gap sets both sides, and the spaces only keep the text whole. */}
        <span className="tag__dot">{' · '}</span>
        <span className="tag__score">{score}</span>
        <span className="sr">{`. ${fg} text on ${bg}.`}</span>
      </span>
    </div>
  );
}
