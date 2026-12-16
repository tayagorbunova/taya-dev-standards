# The switcher

Build this when the project has no prototype setup of its own. Build it once, and every exploration in the project uses it.

## The page

- Each exploration gets its own page, such as `/lab/<id>`.
- Show one version at a time, full size, with the surroundings it will have in the app.
- Switching is instant, with no animation between versions.

## The flip bar

The bar sits at the bottom centre of the page, above everything else. From left to right:

1. The exploration's title, or a dropdown when one page holds several explorations.
2. One button per version, numbered: `1 Quiet`, `2 Bold`. The current one is filled and marked with `aria-pressed`.
3. Replay, which remounts the current version so its entrance animation runs again.
4. Controls, which opens the Controls panel above the bar.
5. Hide, which hides the bar.

Keys work anywhere on the page, except while typing in a field or holding a modifier key:

| Key | Action                                        |
| --- | --------------------------------------------- |
| ← → | The previous or next version, wrapping around |
| 1–9 | That version                                  |
| R   | Replay                                        |
| H   | Hide or show the bar                          |

## The Controls panel

- Each version has its own controls, with its own defaults.
- Each control is a row: its label, an input, and the current value with its unit.
- There are three kinds of input: a slider for a number, with a minimum, maximum, step and unit; a colour picker for a colour, in hex, because colour inputs only accept hex; and a dropdown for a choice between named options.
- Reset brings back the version's defaults.
- Copy puts one line on the clipboard, for the user to paste into chat: `example / Quiet: radius 6px, colour #2b2b2b, speed 160ms`. If the browser blocks the clipboard, show the line in a selected text box instead.

## Remembering

- Local storage keeps the current version and the user's tweaks across reloads.
- A tweak is dropped when its control's default changes, so new defaults from the user's copied values always show.

## After the pick

- The same bar switches between the winner's states instead of versions: Default, Empty, Error, Stress and so on.
- The states share the winner's controls, with the user's values as defaults.
- `?state=<id>` in the URL opens a state directly, so a check script can screenshot each one.

## Look

- The bar and the panel are tools, not part of the design. They never use the project's tokens or fonts, so they never blend into what the user is judging.
- Both are dark boxes: background `#1d1d1f`, a `#555` border, 10px corners, light text and a 13px monospace font. The current version's button is filled light.
- Mark both with a `data-lab-chrome` attribute, so a check script can hide them in screenshots and leave them out of accessibility scans.
