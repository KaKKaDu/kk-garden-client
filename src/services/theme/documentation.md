---
title: Theme and accent colour
repository: client
chapter: implementation
order: 430
files:
  - src/services/theme/
  - src/components/providers/AccentThemeProvider/
  - src/components/header/AccentColorPickerButton/
related:
  - client/src/services/metadata/documentation.md
  - server/src/services/crud/profile/documentation.md
---

# Theme and accent colour

## What was done

Each user can pick one accent colour. The client turns that single colour into a full set of interface colours for
the light and the dark theme: backgrounds, text, buttons, borders, chart colours and two of the garden's leaf colours.
The whole application changes colour at once, and a user who opens someone else's shared garden sees it in the owner's
colour.

## How it works

1. The profile from the server carries the accent colour: the user's own choice, or the shared default when there is
   none. `AccentThemeProvider` sits in the root layout, reads the colour from the profile store and applies it whenever
   it changes.
2. `ThemeService.setAccentColor(hex)` asks `createAccentThemePalette` for the colours, writes them as CSS variables into
   one `<style>` element in the page head, and reuses that element on every later call. One rule is written for
   `:root` and one for `.dark`.
3. `createAccentThemePalette` converts the hex colour to OKLCH, a colour space in which equal steps look equally
   different to the eye. It keeps the hue and the strength of the colour and sets the lightness itself for each role:
   - backgrounds, cards and borders are almost neutral, with a slight tint of the hue;
   - the main colour is limited in strength, so very bright choices stay readable;
   - the text on the main colour is black or white, whichever has more contrast;
   - five chart colours and the sharing status colours are spread evenly around the colour wheel from the accent;
   - the three darker leaf colours stay fixed, and the two lighter ones follow the accent.
4. The picker in the header (`AccentColorPickerButton`) opens a colour wheel. Moving it previews the colour right away,
   without saving. Save sends the colour to the server, Use default removes the user's choice, and Cancel or closing the
   picker puts back the saved colour. Only users with a set-up profile can open it. The picker's logic lives in the
   `use-profile-accent` hook next to it. Its panel follows the main menu's panel standard, so its title, description,
   paddings and divider match the profile menu and the settings panel.
5. The shared garden page applies the owner's colour while it is open and puts back the viewer's colour when it closes.

## Why it was done this way

- **One colour in, many colours out.** Asking users for a whole palette would be tedious and would often give
  unreadable pairs. Deriving every colour from one choice keeps the interface consistent and readable.
- **OKLCH.** In RGB, two colours with the same numbers for lightness can look very different in brightness. OKLCH makes
  "same lightness" mean the same to the eye, so every accent gives a palette with similar contrast.
- **CSS variables in one style element.** Every component already reads its colours from CSS variables. Replacing their
  values in one place recolours the page without re-rendering any component.
- **Preview before saving.** Users can try colours freely, and nothing is stored until they press Save.

## Connections

- The accent colour is stored by the server's profile module and arrives with the profile.
- The default colour comes from the shared package's constants.
- The CSS variables are defined in `globals.css`, described in the page shell chapter.
- The garden drawing uses the leaf colour variables.

## Limits

- The palette is built in the browser after the page loads, so the first paint uses the colours from the style sheets.
- The colour is applied with a `<style>` element, so it works only in the browser and not during server rendering.
