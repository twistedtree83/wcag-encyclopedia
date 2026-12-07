import { useTheme } from '../theme/useTheme';

/**
 * The theme toggle: one button, "Dark theme", pressed when the dark theme is on. The label
 * never changes; `aria-pressed` carries the state, so a screen reader hears "Dark theme,
 * toggle button, pressed" rather than a label that might name either the state or the action.
 *
 * The header draws it in one of two places, and CSS shows only one (#147): `wide` at the end of
 * the row, after the nav, and `narrow` on the brand row of a phone, before the nav, so Tab meets
 * it where it is drawn. The narrow one shows "Dark" and keeps " theme" for screen readers only,
 * so its name still holds its visible word (2.5.3).
 */
export function ThemeToggle({ place }: { place: 'wide' | 'narrow' }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      className={`btn o sm theme-toggle theme-toggle--${place}`}
      aria-pressed={theme === 'dark'}
      onClick={toggle}
    >
      <span aria-hidden="true" className="theme-toggle__glyph">
        ☾
      </span>
      {place === 'wide' ? (
        'Dark theme'
      ) : (
        <span>
          Dark<span className="sr"> theme</span>
        </span>
      )}
    </button>
  );
}
