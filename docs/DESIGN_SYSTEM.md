# Design system

All styling lives in one file, `src/style.css`. Its `:root` block holds the design tokens; everything else uses them through `var(--name)`. The Figma copy is in **[Simplified DSA — Design system & screens](https://www.figma.com/design/AnshDtO190E6a1oxetid0D)**: every colour token there is a variable with a Light and a Dark mode, and its code syntax is the CSS variable name, so Dev Mode shows `var(--accent)` and so on.

When a token changes in code, change it in Figma too (or the other way round). The CSS is the source of truth.

## Themes

- **Light** follows Stripe: navy ink, indigo `#533afd` accent.
- **Dark** follows Vercel Geist: `#0a0a0a` page, grey scale, blue `#0071f6` accent.
- The theme follows the system (`prefers-color-scheme`) unless the learner picks one with the toggle, which sets `html[data-theme]`. Dark tokens are therefore written twice in the CSS: once under the media query (guarded by `:root:not([data-theme="light"])`) and once under `:root[data-theme="dark"]`. Change both.

## Colour roles

| Group (Figma) | Tokens | Use |
|---|---|---|
| surface | `page`, `surface`, `sunken`, `raised`, `code-bg`, `hover` | Backgrounds, from the page down to hover states |
| line | `line`, `line-soft`, `line-strong`, `edge`, `neutral-fill`, `accent-line` | Borders, dividers, empty cells |
| text | `ink-strong`, `ink`, `ink-body`, `ink-code`, `ink-caption`, `muted`, `subtle`, `faint` | Text, strongest to weakest |
| accent | `accent`, `accent-hover`, `accent-soft`, `accent-ink`, `on-accent`, `link` | Links, buttons, navigation, focus |
| state | `look*`, `done*`, `visited`, `danger*` | Step states in demos, quizzes and widgets |
| misc | `analogy`, `analogy-ink`, `orange`, `on-solid`, `beam-*` | Analogy callouts, the hero beam |

**The one rule that matters:** step states have fixed meanings in both themes.

- **look** (gold): the item being looked at right now.
- **done** (teal): moved, finished, or on the path.
- **ruled out**: faded and crossed out (no colour of its own).
- **danger** (red): a wrong answer or a failed test.
- **Blue is for navigation and actions only, never for a step state.**

Every `on-*` token is the text colour to put on its matching fill, chosen for contrast.

## Type

- **Font:** Geist (variable) for UI and body, Geist Mono for code, Anek Bangla for Bangla. Fonts are self-hosted: Geist through `next/font/local` in `app/layout.js`, Anek Bangla from `public/fonts/` with a preload on Bangla pages.
- In Figma the text styles use **Inter**, because Geist was not in the Figma font list. Swap the family if you install Geist in Figma.
- Most body text is 0.9 to 1rem; headings use `clamp()` so they scale with the screen. Figma's ramp (Display 56, H1 40, H2 28, H3 20, Body 17/15/14, Label 14, Caption 13, Mono 14) is the desktop size of each.

## Radius and shadow

- Corner radii in use: 4, 6, **8** (most common), 10, **12**, 14, 999 (pills), 50% (dots). In Figma these are the `radius/*` variables.
- `--shadow-paper` is the one card shadow (`Shadow/Paper` effect style in Figma). In dark mode it becomes a 1px white ring plus a soft drop.

## Components

There is no component library; components are React files in `components/` styled by classes in `style.css`. The ones worth knowing:

| Class | Where | Notes |
|---|---|---|
| `.demo-button`, `.demo-button.is-primary` | Demos, simulators, study panel | The site's button. Figma: `Button` component set (Primary, Secondary, Look, Done, Danger). |
| `.card-art` | Hub cards | Wave banner per topic. Hue per lesson comes from `HUES` in `components/CardArt.js`, colours are `oklch()` from that hue. |
| `.cells-figure` | Steppers in lessons | Array cells that step through an algorithm. |
| `.study-panel` | Lesson pages | Right-hand panel: Contents, Code, Quiz, Practice. Docked from 1200px, slide-over below. |
| `.quiz` | Lessons and quiz pages | One question with a "why not" for each wrong option. |

## Motion

Motion (motion.dev) drives springs in demos; `src/demos/` exports a shared `SPRING`. Every animation checks `prefers-reduced-motion` (`reduceMotion()` in `src/demos/`) and jumps to the end state when it is set. Keep it that way.

## Accessibility checks that already pass

Skip link first in tab order, visible focus rings in both themes, `aria-live` captions on steppers, decorative SVGs marked `aria-hidden`, 44px touch targets in the phone header. Keep these when changing styles.
