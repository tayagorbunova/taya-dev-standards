---
name: styling
description: House rules for styling web UI, covering units, design tokens, CSS structure, design-system components, and the checks every UI change needs. Use when writing, reviewing or planning UI, CSS, components, design tokens or accessibility work, and before finishing any UI change.
---

# Styling

These are the house decisions for UI work. General web practice comes from two outside skills:

- `modern-web-guidance` from Google shows the current way to build a pattern, such as a dialog, a form or dark mode. It runs at the start of each UI piece.
- `web-design-guidelines` from Vercel reviews finished code. It runs as part of the checks at the end.

Where either one disagrees with these rules, these rules win.

These rules are defaults, not limits. When the user asks for something different, follow the user. Point out the trade-off only when the request would hurt accessibility.

## Units

- Respect the reader's text size: use `rem` for anything that should grow with it, `px` for anything that shouldn't ([why](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/)).

  | Unit                      | Use for                                                                         |
  | ------------------------- | ------------------------------------------------------------------------------- |
  | `rem`                     | Font sizes, spacing, control sizes, content widths, breakpoints                 |
  | `em`                      | Values that follow the element's own font size, such as an icon next to a label |
  | `px`                      | Borders, outlines, dividers, shadows                                            |
  | Unitless                  | `line-height`                                                                   |
  | `%`, `fr`, viewport units | Layout proportions                                                              |

- For viewport heights, use `dvh` or `svh`. Stylelint rejects `vh`, which is taller than the visible area while a phone's address bar shows.
- Define token values in `rem`.

## Design tokens

- Tokens are CSS custom properties on `:root` in the global stylesheet.
- Base tokens hold raw values, such as the colour palette and the spacing and type scales, named by their place in a scale. Semantic tokens are named by purpose and reference base tokens. Components use semantic tokens for every colour, never base palette tokens.
- Semantic colours are named `--color-{role}-{variant}-{state}`, for example `--color-action-primary-hover` or `--color-text-muted`. Roles: `text`, `background`, `surface`, `border`, `action`, `feedback`. States: `hover`, `pressed`, `disabled`.
- Other shared values get semantic tokens too: control and icon sizes, content widths, z-index layers (`--z-sticky`), the focus ring.
- A unique component, such as a logo, keeps its own tokens next to its code, and they may use base palette tokens directly. Global CSS holds no feature tokens.
- Define only tokens that code uses. A value used by one component is a custom property in that component's CSS. It moves to the global tokens once a second component needs it. When a shared value fits no scale step, add a step to the scale instead of a one-off value.
- A value used by both CSS and TypeScript has one source in TypeScript and reaches CSS as a custom property.
- Write colours in `oklch()`. When converting an existing hex colour, convert it exactly so it renders the same.
- Mix colours with `color-mix()` in `oklab`, not `oklch`, which tints greys pink in Chrome.

## CSS

- Global CSS holds only the reset, the tokens and base element styles.
- A component never places or styles its parent, or another component's elements, and has no outer margin. The parent places and spaces its children, using `gap`.
- Put `:hover` inside `@media (hover: hover)`, and show focus with `:focus-visible`. Anything revealed on hover also shows on keyboard focus, and stays visible on touch screens.
- Don't add shadows (`box-shadow`, `drop-shadow()`, `text-shadow`) unless the user asks for one, prototypes included. Separate layers with colour or a border instead.
- Use large blurs, `backdrop-filter` and animated shadows sparingly on big or often-redrawn areas, and measure their cost.

## Design-system components

- Design-system components don't accept a class or style from outside; appearance changes go through props such as `variant` and `size`.
- Button and link versions of a control share one source of styles.
- Style every state of an interactive component: default, hover, pressed, focus-visible, disabled, and where relevant selected, invalid and pending. Each component draws its own focus indicator; the code using it never adds one.
- Visually hidden text uses one shared primitive.

## Layout

- Work mobile first: base styles describe the narrowest layout, and `min-width` media queries add to it.
- Add a breakpoint only when a layout needs it. Prefer layouts that adapt on their own (`flex-wrap`, `auto-fill`, `min()`, `clamp()`), and container queries when a component's layout depends on its own width.

## Accessibility

- Meet WCAG 2.2 AA, including contrast for hover, focus and selected states.
- Every interactive element shows a visible focus indicator on keyboard focus, drawn with `outline` from the focus ring tokens. A component that shows focus another way keeps a transparent outline, which forced colours mode turns into a visible ring.
- Show focus, selected and current states with an outline, border, text or icon, so they survive forced colours mode.

## Motion

- Colour changes on controls, such as hover and pressed states, may transition. This is a deliberate exception to Vercel's "transform and opacity only".
- Small SVG line drawings on controls may animate their stroke for under half a second.

## Checking UI changes

First, review the changed files with the `web-design-guidelines` skill, and fix what it finds. Skip its Vercel brand style: Title Case labels and "&" for "and".

Then, if the project has the `check-page` command, run `pnpm exec check-page <page address>` on each changed page while the dev server runs. If the app has a dark theme, run it again with `--color-scheme dark`. It checks the page as it first loads, without signing in. Its report has screenshots at 320, 768 and 1280 px, at 200% zoom, with very large text, in forced colours and with reduced motion. It also lists axe findings, sideways scrolling and the tab order. Fix every finding, and judge every screenshot against the list below. Keep `.checks/` in `.gitignore`.

Then use the changed flow in the running app, and check the list below for what the report can't reach: other breakpoints, pages behind sign-in, states such as open dialogs, menus and errors, hover and focus states, vision deficiencies and the phone. Without `check-page`, check the whole list by hand.

1. Widths: 320 px, each breakpoint, and a wide desktop window. Nothing scrolls sideways except two-dimensional content, such as a canvas.
2. Text size: Chrome's font size setting on "Very large", and 200% zoom. No clipped or overlapping text, and no horizontal scrolling outside two-dimensional content.
3. Keyboard only: everything is reachable in a logical order, and focus is always visible and never hidden.
4. DevTools → Rendering: emulate `forced-colors: active`, `prefers-reduced-motion: reduce` and vision deficiencies.
5. Contrast of every new colour pair.
6. On a phone: no hover state sticks after a tap, content revealed on hover is visible, and targets are at least 44 by 44 px.

When a screenshot looks broken but DOM measurements look fine, trust the screenshot and resolve the contradiction.
