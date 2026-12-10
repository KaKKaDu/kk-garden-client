---
title: Main menu
repository: client
chapter: implementation
order: 460
files:
  - src/components/header/
  - src/styles/main-menu-scroll.css
related:
  - client/src/components/settings/documentation.md
  - client/src/components/ui/documentation.md
  - client/src/services/theme/documentation.md
  - client/src/features/auth/documentation.md
---

# Main menu

## What was done

Every signed-in page has the same menu: a narrow column of round pixel-art buttons on the left side of the screen. It
leads to the home page, garden access, gifts and the integrity check, opens the accent colour picker, holds the
profile menu, and opens the settings panel. On phones the column folds away behind the logo and opens over the page.

## How it works

1. `Header` decides which page is active by comparing the current address with each section's address. The home
   button is active only on `/`. The other buttons are also active on any address below theirs, so the gift history page
   still highlights the gift button.
2. Each button shows a tooltip with its name and marks the current page with `aria-current="page"` for screen readers.
3. The three plain links, garden access, gifts and integrity, are one component, `HeaderNavLinkButton`, which receives
   its address, icon and label from `Header`.
4. `ProfileDropdown` loads the profile when the menu appears and keeps it in the profile store. Its menu shows the
   picture and name, the profile code with a copy button, and links to edit the profile, log out and delete the
   account. Logging out clears the stored profile and reloads the sign-in page. The copy and log-out items keep the
   menu open, so "copied", "Signing out..." and their errors are shown where the user clicked.
5. `SettingsMenuButton`, the last button, opens the settings panel with passkey management and the legal links. It is
   described in the settings chapter.
6. On wide screens all buttons are always visible. On screens up to 767 pixels wide only the logo is visible. Pressing
   it opens the column with a short slide and fade, a darkened backdrop and a close button. Choosing a page, pressing
   the backdrop or the close button, or making the window wide closes it again.
7. While the column is folded, its hidden buttons are removed from the keyboard order and hidden from screen readers,
   so a keyboard user does not land on invisible buttons. They are also made invisible, not only transparent, because
   the disabled style of a button (the accent picker before the profile exists) sets its own half opacity and would
   otherwise leave that button showing in its desktop place.
8. All menu buttons share one set of classes, `getHeaderMenuItemClassName`, for the slide, the fade and the active
   highlight.
9. The profile menu and the settings panel open the same kind of panel, so they share one style standard,
   `headerMenuPanelClassNames` in `header-menu-panel.styles.ts`, taken from the profile menu: an 8-pixel panel padding,
   rows 40 pixels high with a 16-pixel icon, the accent background on hover and keyboard focus, a light red row for
   destructive actions, a bold section title, and thin dividers that stop at the row padding instead of running from
   edge to edge. Panel headers use the same small bold title and extra-small muted description as the profile name and
   its label. The profile menu passes these classes to its header and menu items, the settings panel uses them for its
   title, links, passkey rows and "Add passkey" row, and the accent colour picker uses them for its panel, header,
   divider and body. Plain link and button rows highlight on hover and on keyboard focus (`focus-visible`) only, so
   focus moved by a script does not look like a hover.

## Why it was done this way

- **A side column of icons.** Gardens are wide pictures. A narrow column on the side leaves the most room for them and
  matches the pixel style of the rest of the client.
- **Tooltips and labels.** Icons alone can be unclear. Every button has a tooltip for sighted users and a label for
  screen readers, and the long-press tooltip makes the names reachable on touch screens.
- **One component for the links.** The three link buttons differed only in their address, icon and text, so they are
  one component with these three values as parameters.
- **One panel standard.** The profile menu is a Base UI menu and the settings panel is a popover, because the settings
  panel holds a text field and buttons that a menu would steal the keyboard from. The two components stay different,
  but both read their sizes, paddings, hover effects and dividers from one style file, so the two panels look like one
  family and a change to the standard reaches both.
- **Closing on resize.** A menu left open while the window grows would cover the page with a backdrop that is no
  longer needed. Listening to the screen-width query closes it.

## Connections

- The buttons are built from `CircleButton`, `Tooltip` and `DropdownMenu`, described in the base UI chapter.
- The accent colour picker is described in the theme chapter.
- Logging out uses `useAuth`, described in the sign-in chapter.
- The settings panel is described in the settings chapter.
- The scroll bar of the column is styled in `main-menu-scroll.css`.

## Limits

- The profile is loaded by the menu. A page that needs the profile before the menu has loaded it must wait for the
  profile store.
- The active page is found by comparing addresses, so a new section needs its address added to `Header`.
