---
title: Base UI components and pixel graphics
repository: client
chapter: implementation
order: 440
files:
  - src/components/ui/
  - src/components/brand-mark/
  - src/components/header/ProjectStyleMenuIcon/
  - src/components/navigation/GoHomeButton/
  - src/components/pixel-ribbon/
  - src/components/text-input/
  - src/components/user-preview-card/
  - src/features/pixel-icons/
  - src/services/pixel-icon/
related:
  - client/src/services/theme/documentation.md
  - client/src/services/metadata/documentation.md
---

# Base UI components and pixel graphics

## What was done

The client is built from a small set of shared pieces: buttons, fields, menus, tooltips and cards, plus pixel-art
icons and decorations that give the application its look. This module holds those pieces, so every screen looks and
behaves the same way.

## How it works

### Base components

The files in `src/components/ui/` follow the shadcn pattern: each wraps a Base UI primitive, which handles keyboard use,
focus and screen readers, and adds the project's styles with Tailwind classes.

| Component      | What it adds                                                                    |
| -------------- | ------------------------------------------------------------------------------- |
| `Button`       | Variants and sizes; a flat "pixel" shadow that moves when the button is pressed |
| `CircleButton` | The round icon button used in the header and the gift screens                   |
| `Input`        | A text field with the shared `component-input` style                            |
| `Textarea`     | A multi-line field with the same style                                          |
| `Tooltip`      | Opens on hover and focus, and also on a long press on touch screens             |
| `Popover`      | A small floating panel, used by the colour picker                               |
| `DropdownMenu` | The profile menu in the header                                                  |
| `Tabs`         | Switching between views, for example on the sign-in and garden access pages     |
| `Spinner`      | A spinning icon with the "Loading" label for screen readers                     |

Touch screens have no hover, so a tooltip would never open there. `use-touch-long-press` opens it after half a second of
pressing, keeps it open for one and a half seconds after the finger lifts, and swallows the click and the system menu
that would otherwise follow the long press.

### Project components

- `TextInput` is the standard text field: `Input` with the project's height, padding and placeholder style.
- `UserPreviewCard` shows a user's picture, name, an optional status label and an optional action button. The garden
  access lists and the search results use it.
- `GoHomeButton` is a link to the home page that looks like a button.
- `BrandMark` is the round logo on the sign-in page. `BrandHomeLink` puts the medium logo, with the same hover lift as the menu buttons, and the name in a link to the
  home page at the top of the about and legal pages.

### Pixel graphics

1. The icons are SVG files in `public/`, drawn as squares on a 16 by 16 grid. Their colours are CSS variables such as
   `--svg-deep` and `--svg-pale`.
2. `ProjectStyleMenuIcon` shows one of them by name. Its `use-pixel-icon-markup` hook asks `PixelIconService` for the
   file's text, and the component places that SVG directly into the page.
3. `PixelIconRepository` downloads each file once and keeps the request, so ten icons of the same name make one
   request. If the download fails or the answer is not an SVG, the request is forgotten, so a later attempt can retry.
4. `PixelRibbon` draws a thin decorative strip from an 8 by 6 pixel pattern that repeats across the width. It uses the
   same colour variables.

## Why it was done this way

- **Base UI with shadcn styles.** Accessible menus, tooltips and popovers are hard to build correctly. Base UI provides
  the behaviour, and keeping the shadcn file layout makes it easy to add more components the same way.
- **Icons placed into the page instead of `<img>`.** An image file cannot read the page's CSS variables. Placing the SVG
  text into the page lets every icon follow the user's accent colour, as described in the theme chapter.
- **One request per icon.** The header alone shows several icons, and they appear on every page. Keeping the request
  avoids downloading the same file again.
- **Pixel art from squares.** Drawing with whole squares and `crispEdges` keeps the edges sharp at every size, which
  matches the pixel style of the gardens.

## Connections

- The colour variables come from the theme module, which recalculates the two lighter leaf colours from the accent.
- The text field style is defined in `component-input.css`, described in the page shell chapter.
- Most other client components are built from these pieces.

## Limits

- The icon is placed into the page as raw SVG text. This is safe only because the files come from the client's own
  `public/` folder. The repository checks that the text starts with `<svg`, but it does not clean the content.
- `ProjectStyleMenuIcon` is used far beyond the header menu, so its name and folder no longer describe it well.
