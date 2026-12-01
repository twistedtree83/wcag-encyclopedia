/**
 * Guideline 3.2 — Predictable.
 *
 * The shared idea: the interface may not change under you. Something you did not ask for, or a
 * thing that moves between pages, costs a sighted mouse user a moment of confusion and costs a
 * screen magnifier or screen reader user their entire orientation.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { ADDRESS, COUNTRIES, OI_NAME, type Country } from '../labs/on-input/onInput';
import type { CriterionRecord, LiveExample } from './types';
import { MockSite } from '../live/SiteWindow';
import { SHUFFLED_SITE, STEADY_SITE } from '../labs/consistent-navigation/consistentNav';
import { FICKLE_SEARCH_SITE, STEADY_SEARCH_SITE } from '../labs/consistent-identification/consistentId';
import { ROAMING_HELP_SITE, STEADY_HELP_SITE } from '../labs/consistent-help/consistentHelp';

type HelpPage = 'help' | 'delivery' | 'returns';
type Section = Exclude<HelpPage, 'help'>;

const SECTION: Readonly<Record<Section, { readonly title: string; readonly text: string }>> = {
  delivery: { title: 'Delivery', text: 'Orders arrive in two to three working days.' },
  returns: { title: 'Returns', text: 'Send anything back within 30 days, free.' },
};

/**
 * 3.2.1's live examples (#47): a mock help page with its own address bar (`data-context`, read by
 * the stage's "Where the example is" instrument). Its "Jump to section" select either changes
 * the mock's page the moment it gets focus (broken) or waits for Go (fixed). The change of page
 * happens inside the mock only; on the fixed stage focus then moves to the new page's button.
 */
function JumpToSection({ onFocusJumps }: { onFocusJumps: boolean }) {
  const id = useId();
  const [page, setPage] = useState<HelpPage>('help');
  const [section, setSection] = useState<Section>('delivery');
  const go = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    (page === 'help' ? go : back).current?.focus();
  }, [page]);
  const open = (to: HelpPage) => {
    moved.current = true;
    setPage(to);
  };

  return (
    <div className="ctx">
      <p className="ctx__bar">
        <span data-context>{page === 'help' ? 'shop.example/help' : `shop.example/help/${page}`}</span>
      </p>
      {page === 'help' ? (
        <div className="ctx__page">
          <div className="ctx__row">
            <label className="ctx__field" htmlFor={`${id}-jump`}>
              Jump to section
            </label>
            <select
              id={`${id}-jump`}
              value={section}
              onChange={(e) => setSection(e.target.value as Section)}
              onFocus={onFocusJumps ? () => open(section) : undefined}
            >
              <option value="delivery">Delivery</option>
              <option value="returns">Returns</option>
            </select>
            {onFocusJumps ? null : (
              <button ref={go} type="button" className="btn o sm" onClick={() => open(section)}>
                Go
              </button>
            )}
          </div>
          <label className="ctx__field">
            Search help
            <input type="search" />
          </label>
        </div>
      ) : (
        <div className="ctx__page">
          <p className="ctx__title">{SECTION[page].title}</p>
          <p className="ctx__text">{SECTION[page].text}</p>
          <button ref={back} type="button" className="btn o sm" onClick={() => open('help')}>
            Back to help
          </button>
        </div>
      )}
    </div>
  );
}

const JUMP_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter'];
const JUMP_INSTRUMENTS: LiveExample['instruments'] = ['context', 'focus-tracker'];

/*
 * 3.2.2's live examples (#59). A checkout form with a name already typed and a country choice.
 * In the broken one, choosing a country reloads the page for that country (inside the example):
 * the address changes and the name is gone. In the fixed one, choosing only chooses; the button
 * updates the address format in place, and nothing typed is lost.
 */

function CountryChoice({
  id,
  chosen,
  onChoose,
}: {
  readonly id: string;
  readonly chosen: Country;
  readonly onChoose: (c: Country) => void;
}) {
  return (
    <fieldset className="lform__set">
      <legend className="lform__label">Country</legend>
      {COUNTRIES.map((c) => (
        <label key={c.value}>
          <input
            type="radio"
            name={`${id}-country`}
            value={c.value}
            checked={chosen === c.value}
            onChange={() => onChoose(c.value)}
          />{' '}
          {c.label}
        </label>
      ))}
    </fieldset>
  );
}

function ReloadingCountry() {
  const id = useId();
  const [page, setPage] = useState<Country>('uk');
  return (
    <form className="lform" noValidate onSubmit={(e) => e.preventDefault()}>
      <p className="addrbar">{ADDRESS[page]}</p>
      <label className="lform__label" htmlFor={`${id}-name`}>
        Name
      </label>
      {/* A reload builds a new form: what was typed is gone. */}
      <input
        key={page}
        id={`${id}-name`}
        autoComplete="name"
        defaultValue={page === 'uk' ? OI_NAME : ''}
        className="lform__field"
      />
      <CountryChoice id={id} chosen={page} onChoose={setPage} />
    </form>
  );
}

function CountryWithButton() {
  const id = useId();
  const [chosen, setChosen] = useState<Country>('uk');
  const [format, setFormat] = useState<Country>('uk');
  return (
    <form className="lform" noValidate onSubmit={(e) => e.preventDefault()}>
      <p className="addrbar">{ADDRESS.uk}</p>
      <label className="lform__label" htmlFor={`${id}-name`}>
        Name
      </label>
      <input id={`${id}-name`} autoComplete="name" defaultValue={OI_NAME} className="lform__field" />
      <CountryChoice id={id} chosen={chosen} onChoose={setChosen} />
      <button type="button" className="btn o sm" onClick={() => setFormat(chosen)}>
        Update address format
      </button>
      <label className="lform__label" htmlFor={`${id}-post`}>
        {format === 'uk' ? 'Postcode' : 'Code postal, 5 digits'}
      </label>
      <input id={`${id}-post`} autoComplete="postal-code" className="lform__field" />
    </form>
  );
}

const ON_INPUT_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'space', 'enter', 'read'];

/*
 * 3.2.3's live examples (#63): a four-page shop as a mock site. Broken: the menu is in another
 * order on every page but Home. Fixed: one order everywhere. Moving between pages counts the Tab
 * presses to "Support" again; the menu order instrument compares each page with the first.
 */

const ShuffledShop = () => <MockSite site={SHUFFLED_SITE} />;
const SteadyShop = () => <MockSite site={STEADY_SITE} />;

const SHOP_KEYS: LiveExample['keys'] = ['tab', 'shift-tab', 'enter'];
const SHOP_INSTRUMENTS: LiveExample['instruments'] = ['menu-order', 'announcement-log'];

/*
 * 3.2.4's and 3.2.6's live examples (#64), on the same mock shop. 3.2.4: the search button is
 * "Search" on Home, "Find" on Products and "Go" on Support (broken), or "Search" on every page.
 * 3.2.6: the help link sits in the header, the footer or the page, page by page (broken), or
 * in the header on every page. Each instrument judges every page visited against the first.
 */

const FickleSearch = () => <MockSite site={FICKLE_SEARCH_SITE} />;
const SteadySearch = () => <MockSite site={STEADY_SEARCH_SITE} />;
const RoamingHelp = () => <MockSite site={ROAMING_HELP_SITE} />;
const SteadyHelp = () => <MockSite site={STEADY_HELP_SITE} />;

const ID_INSTRUMENTS: LiveExample['instruments'] = ['search-name', 'announcement-log'];
const HELP_INSTRUMENTS: LiveExample['instruments'] = ['help-place', 'announcement-log'];

export const G3_2: readonly CriterionRecord[] = [
  {
    num: '3.2.1',
    name: 'On Focus',
    level: 'A',
    since: '2.0',
    guideline: '3.2',
    labs: ['on-focus'],
    gist: 'Landing on a control must never, by itself, load a page, send a form or open a window.',
    plain:
      'When a link, button or field receives [keyboard focus](glossary#keyboard-focus), the marker for what the next key press will act on, that alone must not change the context: load another page, send a form, open a window or dialog, or move focus somewhere else. ' +
      'Pressing Tab focuses every control on the way past, so landing on one is never a decision to use it. ' +
      'A tooltip or a menu that appears on focus is fine, as long as focus and the page stay where they were.',
    impact:
      'People who use a keyboard reach a control by tabbing past every one before it, so a control that acts on focus goes off just because they passed it. ' +
      'People who are blind and use a [screen reader](glossary#screen-reader), software that reads the page aloud, and people with low vision who see only part of the screen at a time, may not notice that a new page loaded or a window opened, and lose their place. ' +
      'People with cognitive limitations or motor impairments are thrown too when the page changes without being asked.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked pages not to open new windows or change the current window without telling the user. ' +
      'WCAG 2.0 (2008) split that by what sets the change off: 3.2.1, a [success criterion](glossary#success-criterion) at [Level A](glossary#level), for focus, 3.2.2 for input, and 3.2.5 Change on Request, at Level AAA, which asks that such changes happen only when the user asks. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.2.2', reason: 'Choosing an option must not set off a change either, unless the page warns first.' },
      { num: '1.4.13', reason: 'What may appear on focus or hover, and how it has to behave.' },
      { num: '2.1.1', reason: 'Keyboard users meet this first, since Tab focuses every control in turn.' },
    ],
    fail: {
      caption: 'Tabbing onto the select navigates immediately.',
      live: {
        Example: () => <JumpToSection onFocusJumps />,
        keys: JUMP_KEYS,
        instruments: JUMP_INSTRUMENTS,
      },
      render: () => (
        <>
          <div className="press">
            <span className="press__btn">Jump to section ▾</span>
            <span className="press__note">navigates on focus</span>
          </div>
          <p className="example-note">
            A keyboard user tabbing toward the search box lands on this and is thrown to
            another page. They cannot get past it — every attempt to move on triggers it again.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Focus does nothing; an explicit action navigates.',
      live: {
        Example: () => <JumpToSection onFocusJumps={false} />,
        keys: JUMP_KEYS,
        instruments: JUMP_INSTRUMENTS,
      },
      render: () => (
        <>
          <div className="press">
            <span className="press__btn">Jump to section ▾</span>
            <span className="pill">Go</span>
            <span className="press__note">navigates on Go</span>
          </div>
          <p className="example-note">
            Focusing shows the options. Choosing one selects it. Pressing Go acts on it. Three
            separate events, and only the last one is a decision.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A date field opens a calendar below it when it receives focus. Focus stays in the field, typing a date still works, and Escape closes the calendar. Does it pass 3.2.1?',
      answer:
        'The calendar changes what is on screen, but focus, the page and the window stay where they were, so the context has not changed. ' +
        'A tester may find the calendar in the way as they tab past, but that alone does not fail 3.2.1.',
      verdict: 'pass',
    },
    procedure: [
      'Put the mouse aside, reload the page and press Tab to move through every link, button, form field and other control in turn.',
      'Watch what happens as each one receives focus. Nothing may submit a form, load another page, or open a new window or dialog.',
      'Check that focus stays where Tab put it. A script that sends focus somewhere else as soon as a control receives it fails 3.2.1.',
      'Note anything that appears on focus, such as a tooltip or a menu that expands. That is allowed, as long as focus, the page and the window stay the same.',
      'Repeat the check inside every dialog, menu and later form step that opens when you activate something.',
    ],
    questions: [
      {
        question: 'Is a menu that opens on focus a failure of 3.2.1?',
        answer:
          'No. A menu that expands when it receives focus changes the content, not the context. It fails only if it also moves focus or takes the reader to another page.',
      },
      {
        question: 'Does 3.2.1 apply to mouse hover?',
        answer:
          'No. Hovering does not move focus, so 3.2.1 is about keyboard focus. Content that appears on hover is covered by 1.4.13 Content on Hover or Focus.',
      },
      {
        question: 'Does opening a dialog when a field gets focus fail 3.2.1?',
        answer:
          'Yes. A dialog that opens on focus and pulls focus into it is a change of context, and a keyboard user sets it off just by tabbing past.',
      },
    ],
  },

  {
    num: '3.2.2',
    name: 'On Input',
    level: 'A',
    since: '2.0',
    guideline: '3.2',
    labs: ['on-input'],
    gist: 'Picking an option or typing must not load a page or send a form unless the page warns first.',
    plain:
      'Changing a setting, such as ticking a checkbox, choosing an option or typing in a field, must not by itself change the context: send the form, load another page, open a window or move focus elsewhere. ' +
      'If it will, the page has to say so before the reader uses the control. ' +
      'Showing or hiding fields in place is fine, because the reader stays where they were.',
    impact:
      'People who are blind or have low vision may not notice that a new window opened or a new page loaded, and then find the Back button no longer takes them where they expect. ' +
      'People with cognitive limitations or reading disabilities, and people who are easily distracted, can miss the change and lose track of where they are. ' +
      'A keyboard user arrowing through a select menu that acts on change is sent away by the first option they pass, before they reach the one they wanted.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked pages not to open new windows or change the current window without telling the user. ' +
      'WCAG 2.0 (2008) named changing a setting as one thing that must not set off such a change, in [success criterion](glossary#success-criterion) 3.2.2, at [Level A](glossary#level), unless the reader is told before using the control. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.2.1', reason: 'The same idea for focus: landing on a control must not set off a change.' },
      { num: '3.3.2', reason: 'A warning before a control is an instruction, and 3.3.2 says how to give one.' },
      { num: '4.1.3', reason: 'A change made in place can still be announced, without moving focus.' },
    ],
    fail: {
      caption: 'Choosing a country reloads the page mid-form.',
      live: { Example: ReloadingCountry, keys: ON_INPUT_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="press">
            <span className="press__btn press__btn--bad">Country: France ▾</span>
            <span className="press__note">reloads on change</span>
          </div>
          <p className="example-note">
            Everything typed above it is gone. A screen reader user hears the page restart and
            has to work out what happened and how much they lost.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The change is applied by a button, or announced in advance.',
      live: { Example: CountryWithButton, keys: ON_INPUT_KEYS, instruments: ['announcement-log'] },
      render: () => (
        <>
          <div className="press">
            <span className="press__btn">Country: France ▾</span>
            <span className="pill">Update address format</span>
          </div>
          <p className="example-note">
            Updating part of the page in place is fine and does not count as a change of
            context — what fails is navigating, submitting, or moving focus somewhere
            unexpected.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A product list has a "Sort by" select. Choosing an option loads the page again in the new order, and nothing before the select says it will. Does it pass 3.2.2?',
      answer:
        'Loading a page is a change of context, and choosing an option sets it off without warning. ' +
        'With a mouse it can feel natural, but on Windows a keyboard user arrowing through the closed select reloads the page on the first option they pass. ' +
        'Sort the list in place, or add a Sort button.',
      verdict: 'fail',
    },
    procedure: [
      'List every form control that changes a setting: select menus, radio buttons, checkboxes, switches and text fields.',
      'Change each one with the keyboard: the arrow keys in a select menu or a radio group, Space on a checkbox, typing in a text field.',
      'After each change, watch for a change of context: a form that submits, another page that loads, a new window that opens, or focus that jumps to another field.',
      'For each change of context you find, look before the control for text that warns about it, such as "Choosing a country reloads the page". A warning that appears only after the change does not count.',
      'Change a value in each form without activating its submit button. Check that the form is not sent, unless text before the control says it will be.',
    ],
    questions: [
      {
        question: 'Can a select menu submit the form when an option is chosen?',
        answer:
          'No, unless the page says so before the reader uses it. Without a warning, a keyboard user who arrows through the options is sent away on the first one. A separate Go button avoids the problem.',
      },
      {
        question: 'Is showing more fields when a radio button is chosen a failure?',
        answer:
          'No. Revealing fields changes the content while the form and focus stay where they are, so it is not a change of context.',
      },
      {
        question: 'Does moving focus to the next field automatically fail 3.2.2?',
        answer:
          'Only when the reader was not told first. Moving focus is a change of context, so a phone number field that jumps ahead after three digits needs an instruction before it that says so.',
      },
    ],
  },

  {
    num: '3.2.3',
    name: 'Consistent Navigation',
    level: 'AA',
    since: '2.0',
    guideline: '3.2',
    labs: ['consistent-navigation'],
    gist: 'Menus that repeat across pages must keep their links in the same order on every page.',
    plain:
      'Navigation that repeats on many pages of a site, such as the main menu, must list its links in the same order on each page. ' +
      'Some pages may add or drop links, as long as the links that repeat keep their order relative to each other. ' +
      'People learn where things are once and expect to find them there on the next page.',
    impact:
      'People with low vision who use a [screen magnifier](glossary#screen-magnifier), software that enlarges the screen, see only part of the page at a time, and find the menu by where it was last time. ' +
      'People who are blind and use a [screen reader](glossary#screen-reader), software that reads the page aloud, move through a page in order, and learn how far along the link they want sits. ' +
      'People with cognitive limitations or intellectual disabilities rely on the menu working the same way on every page. ' +
      'When the order shuffles, all of them have to learn the menu again on each page.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked for navigation used in a consistent way and, at its lowest priority, a style of presentation consistent across pages. ' +
      'WCAG 2.0 (2008) made the order of navigation that repeats [success criterion](glossary#success-criterion) 3.2.3, at [Level AA](glossary#level). ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.2.4', reason: 'Keeping the order is half of it; the same control also needs the same name.' },
      { num: '2.4.5', reason: 'A menu is one way to find a page; 2.4.5 asks for at least two.' },
      { num: '3.2.6', reason: 'Help links follow the same idea: the same place on every page.' },
    ],
    fail: {
      caption: 'The order changes from page to page.',
      live: { Example: ShuffledShop, keys: SHOP_KEYS, instruments: SHOP_INSTRUMENTS },
      render: () => (
        <>
          <div className="navcompare">
            <span className="navcompare__row">Page A · Home · Products · Support · Account</span>
            <span className="navcompare__row">Page B · Support · Home · Account · Products</span>
          </div>
          <p className="example-note">
            Anyone navigating by position — a magnifier user, a switch user counting tab stops,
            or a person relying on motor memory — has to relearn the menu on every page.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'The same order everywhere.',
      live: { Example: SteadyShop, keys: SHOP_KEYS, instruments: SHOP_INSTRUMENTS },
      render: () => (
        <>
          <div className="navcompare">
            <span className="navcompare__row">Page A · Home · Products · Support · Account</span>
            <span className="navcompare__row">Page B · Home · Products · Support · Account</span>
          </div>
          <p className="example-note">
            Adding a page-specific item is fine as long as the shared items keep their relative
            order. Consistency is about sequence, not identical content.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'A shop’s menu reads Home, Products, Support, Account. On each page, the link to that page moves to the front, so the Support page lists Support, Home, Products, Account. Does it pass 3.2.3?',
      answer:
        'The same four links repeat, but their order changes from page to page, which is what 3.2.3 forbids. ' +
        'Someone counting Tab presses to Support finds it in a new place each time. ' +
        'Keep one order, and mark the current page with aria-current="page" and a visible style.',
      verdict: 'fail',
    },
    procedure: [
      'Pick three or more pages of the site that share navigation, such as the home page, a section page and a page deep inside that section.',
      'On each page, write down the order of the links in the main navigation, the header and any other menu that repeats.',
      'Compare the lists. Links that appear on more than one page have to come in the same order relative to each other; extra links on some pages are allowed.',
      'Press Tab through the navigation on each page and note the order focus takes, so you check the source order as well as the visual order.',
      'Compare the pages at the same window width. A menu that collapses into a button on a narrow screen has to list its links in the same order on every page at that width.',
    ],
    questions: [
      {
        question: 'Can some pages have extra navigation links?',
        answer:
          'Yes. Links can be added or removed on some pages, as long as the links that repeat stay in the same order relative to each other.',
      },
      {
        question: 'Does 3.2.3 apply to a single page?',
        answer:
          'No. It compares a set of pages that share navigation, such as the pages of one site. A page with no other pages around it has nothing to be consistent with.',
      },
      {
        question: 'Can users reorder the navigation themselves?',
        answer:
          'Yes. A change the user asks for, such as pinning favourite links to the top, is allowed. 3.2.3 is about changes the site makes on its own.',
      },
    ],
  },

  {
    num: '3.2.4',
    name: 'Consistent Identification',
    level: 'AA',
    since: '2.0',
    guideline: '3.2',
    labs: ['consistent-identification'],
    gist: 'A control that does the same job on several pages must have the same name and icon on each.',
    plain:
      'A control that does the same job on several pages, such as a search button or a sign-in link, must be identified the same way on each: the same label or icon, and the same [accessible name](glossary#accessible-name), the name a [screen reader](glossary#screen-reader), software that reads the page aloud, announces for it. ' +
      'The words need not match exactly, as long as people can tell it is the same control. ' +
      'Search on one page and Find on the next fails.',
    impact:
      'People who use a screen reader often find their way by recognising the names it announces, so a control with a new name on each page sounds like a new control. ' +
      'People with cognitive and learning disabilities find a function faster when it looks and reads the same everywhere. ' +
      'When names change, people spend time checking whether two controls do the same thing, or take them for different things.',
    history:
      '[WCAG](glossary#wcag) 1.0 (1999) asked for navigation used in a consistent way and, at its lowest priority, a style of presentation consistent across pages. ' +
      'WCAG 2.0 (2008) made naming the same function the same way [success criterion](glossary#success-criterion) 3.2.4, at [Level AA](glossary#level), beside 3.2.3 for the order of navigation. ' +
      'It reads the same in WCAG 2.1 and 2.2.',
    seeAlso: [
      { num: '3.2.3', reason: 'The same controls should also come in the same order on every page.' },
      { num: '2.5.3', reason: 'The name in the code has to contain the words people see on the label.' },
      { num: '1.1.1', reason: 'An icon-only control gets its name from a text alternative.' },
    ],
    fail: {
      caption: 'One action, three names.',
      live: { Example: FickleSearch, keys: SHOP_KEYS, instruments: ID_INSTRUMENTS },
      render: () => (
        <>
          <div className="navcompare">
            <span className="navcompare__row">Basket page — "Checkout"</span>
            <span className="navcompare__row">Product page — "Buy now"</span>
            <span className="navcompare__row">Mini basket — "Proceed"</span>
          </div>
          <p className="example-note">
            A screen reader user cannot tell whether "Proceed" is the same as "Checkout" or a
            different, riskier thing. Voice-control users have to memorise all three.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'One action, one name.',
      live: { Example: SteadySearch, keys: SHOP_KEYS, instruments: ID_INSTRUMENTS },
      render: () => (
        <>
          <div className="navcompare">
            <span className="navcompare__row">Basket page — "Checkout"</span>
            <span className="navcompare__row">Product page — "Checkout"</span>
            <span className="navcompare__row">Mini basket — "Checkout"</span>
          </div>
          <p className="example-note">
            Same for icons: one glyph per function, and never the same glyph for two different
            functions.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'On product pages, a button reads "Save for later" and adds the item to your saved list. In the basket, a button that adds the item to the same list reads "Add to wishlist". Does it pass 3.2.4?',
      answer:
        'Both buttons give the same result, so they are one function with two names. ' +
        'A screen reader user hears two different controls and has to try both to learn that they match. ' +
        'Use one name, such as "Save for later", on every page.',
      verdict: 'fail',
    },
    procedure: [
      'List the functions that appear on more than one page, such as search, sign in, the basket, print and share.',
      'Visit several pages and note the visible label or icon each function has on each page.',
      'Open the accessibility inspector in your browser (in Chrome, Edge or Firefox DevTools), select each one and note the name a screen reader would announce for it.',
      'Compare your notes. One function needs the same label, icon and name everywhere; Search on one page and Find on another fails.',
      'Check icons the other way round too. An icon used for two different functions, such as a tick for approved and for completed, needs a different text alternative for each.',
    ],
    questions: [
      {
        question: 'Do the labels have to be identical for 3.2.4?',
        answer:
          'No. They have to be consistent. A link that reads "Go to page 4" on one page and "Go to page 5" on the next is the same function named the same way.',
      },
      {
        question: 'Does 3.2.4 apply to icons?',
        answer:
          'Yes. An icon that does the same thing on every page needs the same text alternative everywhere. A save icon named Save on one page and Store on another fails.',
      },
      {
        question: 'Does 3.2.4 apply to two copies of one control on the same page?',
        answer:
          'Yes. The W3C guidance treats a search button in the header and another in the footer like copies on separate pages, so give both the same name.',
      },
    ],
  },

  {
    num: '3.2.6',
    name: 'Consistent Help',
    level: 'A',
    since: '2.2',
    guideline: '3.2',
    labs: ['consistent-help'],
    gist: 'Where pages offer help, such as a contact link or a chat, it must sit in the same place on each.',
    plain:
      'If several pages offer help, such as contact details, a contact form, a chat or a help page, it must come in the same place on each of them, relative to the rest of the page. ' +
      'Help in the header on one page belongs in the header on the next, not moved to the footer. ' +
      'A site need not offer help at all; this applies only where it does.',
    impact:
      'People with cognitive and learning disabilities may struggle to finish a task, such as a form, without help, and they look for it when they are already stuck. ' +
      'If help sits in the same place on every page, they find it where they found it before. ' +
      'When it moves, someone already tired from the task has to search the page again, and may give up.',
    history:
      '[WCAG](glossary#wcag) 2.2 (2023) added 3.2.6 as a new [success criterion](glossary#success-criterion), at [Level A](glossary#level). ' +
      'Since WCAG 2.0 (2008), 3.3.5 Help, at Level AAA, had asked for help with the task in hand, such as a hint beside a form field; 3.2.6 asks instead that general help, such as a contact page, is easy to find. ' +
      'It draws on W3C’s guidance on making content usable for people with cognitive and learning disabilities, which asks for help that is easy to find.',
    seeAlso: [
      { num: '3.2.3', reason: 'The same idea for menus: links that repeat stay in the same order.' },
      { num: '3.3.7', reason: 'Another 2.2 addition for people who find forms hard: no typing it twice.' },
      { num: '3.3.2', reason: 'Clear labels and hints are the help people need inside a form.' },
    ],
    fail: {
      caption: 'Help moves around.',
      live: { Example: RoamingHelp, keys: SHOP_KEYS, instruments: HELP_INSTRUMENTS },
      render: () => (
        <>
          <div className="navcompare">
            <span className="navcompare__row">Home — help link in the footer</span>
            <span className="navcompare__row">Checkout — floating chat bubble, bottom right</span>
            <span className="navcompare__row">Account — buried under a settings menu</span>
          </div>
          <p className="example-note">
            Three mechanisms in three places. Someone who found help once has learned nothing
            transferable.
          </p>
        </>
      ),
    },
    pass: {
      caption: 'Help sits in the same relative position throughout.',
      live: { Example: SteadyHelp, keys: SHOP_KEYS, instruments: HELP_INSTRUMENTS },
      render: () => (
        <>
          <div className="navcompare">
            <span className="navcompare__row">Home — "Help" last in the header</span>
            <span className="navcompare__row">Checkout — "Help" last in the header</span>
            <span className="navcompare__row">Account — "Help" last in the header</span>
          </div>
          <p className="example-note">
            The criterion does not require help on every page — only that where it exists, it
            is in a consistent place relative to the rest of the page.
          </p>
        </>
      ),
    },
    quickCheck: {
      question:
        'Every page has a Contact us link last in its header. The checkout page alone also shows a chat button at the bottom right. Does it pass 3.2.6?',
      answer:
        'The contact link, the help offered on every page, keeps its place. ' +
        'The chat is on one page only, so there is no other page for it to match, and 3.2.6 does not ask for help on every page. ' +
        'If the chat later appears on more pages, it has to come in the same place on each.',
      verdict: 'pass',
    },
    procedure: [
      'List the help the site offers: contact details such as a phone number or email address, a contact form, a help page, and a chat widget or chatbot.',
      'Open three or more pages that offer the same help, all at the same window width.',
      'On each page, note where each help item comes relative to the rest of the page: in the header after the search box, say, or in the footer before the copyright line.',
      'Read each page from top to bottom with a [screen reader](glossary#screen-reader), software that reads the page aloud, such as NVDA on Windows or VoiceOver on a Mac, and check that each help item comes at the same point in that order on every page.',
    ],
    questions: [
      {
        question: 'Does 3.2.6 require a site to offer help?',
        answer:
          'No. It applies only when help is offered on more than one page. Then it has to appear in the same order relative to the rest of the page on each of them.',
      },
      {
        question: 'Does help have to be in exactly the same place on screen?',
        answer:
          'No. 3.2.6 compares the order of the content, not its position in pixels, so help can move as the layout changes, as long as it keeps its place in that order.',
      },
      {
        question: 'Does a chatbot count as help under 3.2.6?',
        answer:
          'Yes. A fully automated contact such as a chatbot is one of the kinds of help it covers, along with contact details, a way to reach a person, and self-help such as a help page.',
      },
    ],
  },
];
