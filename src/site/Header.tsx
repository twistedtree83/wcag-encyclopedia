import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { useRoute } from './RouteContext';
import { PATHS, type PageKind } from './routes';

/** Which nav item each page sits under. The 404 page sits under none. */
const SECTION: Record<PageKind, string | undefined> = {
  about: PATHS.about,
  blog: PATHS.blog,
  post: PATHS.blog,
  'colour-check': PATHS.colourCheck,
  criteria: PATHS.criteria,
  criterion: PATHS.criteria,
  // The glossary is linked from the footer, not the main nav.
  glossary: undefined,
  home: PATHS.home,
  'not-found': undefined,
};

const LINKS = [
  { to: PATHS.home, label: 'Home' },
  { to: PATHS.criteria, label: 'All criteria' },
  { to: PATHS.colourCheck, label: 'Colour check' },
  { to: PATHS.blog, label: 'Blog' },
  { to: PATHS.about, label: 'About' },
] as const;

/**
 * Logo, main nav (current section marked), and the theme toggle: at the end of the row on wide
 * screens, beside the logo on phones. CSS shows one of the two, so Tab order follows the drawn
 * order at every width.
 */
export function Header() {
  const { route, href } = useRoute();
  const section = SECTION[route.page];
  return (
    <header className="top">
      <Brand />
      <ThemeToggle place="narrow" />
      <nav aria-label="Main">
        <ul>
          {LINKS.map(({ to, label }) => (
            <li key={label}>
              <a href={href(to)} aria-current={to === section ? 'page' : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeToggle place="wide" />
    </header>
  );
}
