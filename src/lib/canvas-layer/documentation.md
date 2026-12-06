---
title: Drawing a garden in the browser
repository: client
chapter: implementation
order: 500
files:
  - src/components/visualisation/GardenVisualisation/
  - src/lib/canvas-layer/
related:
  - shared/src/transformers/documentation.md
  - client/src/components/assignment/documentation.md
---

# Drawing a garden in the browser

## What was done

The client draws a garden as a square pixel-art picture: the ground, stones, bushes and trees, with the bushes and
trees gently animated. The same component draws a garden on the assignment page, on the user's own garden page and on
a shared garden page.

## How it works

### The component

`GardenVisualisation` receives the garden's drawing data and the grid sizes, both as plain JSON objects from the
server, and an optional size in pixels, 512 by default.

1. The shared `gardenDrawDataTransformer` turns the JSON into drawing data with sprite references. The grid sizes
   become `GridConstants` objects.
2. A new `GardenPlugin` creates the canvases inside the component's `div` and draws the garden.
3. When the component closes, or its data changes, the plugin removes its canvases and its `<style>` element and
   stops the animations. This works at any moment, also while the garden is still loading.

If anything fails, the component reports the error through the logger service and shows "This garden visualisation
could not be displayed." in place of the picture. Otherwise the picture has the `img` role and a label, so screen readers can name it.

### The layers

`GardenPlugin.init` creates three canvases on top of each other and a `<style>` element for them. Each call gets a
random number, called the seed, which makes its CSS class names and IDs unique, so two gardens on one page do not
share styles.

| Layer        | Grid       | What it holds  | Order  |
| ------------ | ---------- | -------------- | ------ |
| Tile         | Small grid | Ground         | Bottom |
| Small object | Small grid | Stones, bushes | Middle |
| Object       | Large grid | Trees          | Top    |

The canvases are drawn at the grid's own size and stretched by CSS with `image-rendering: pixelated`, so the pixels
stay sharp at any width.

### Drawing

- `CanvasContext` holds a canvas's 2D context and sets its size.
- `GridDrawer` draws one element: it loads the sprite sheet once and caches it, then copies the element's part of the
  sheet into its cell. A sheet that cannot be loaded rejects with an error, so the component shows its message. `drawElements` groups the elements by their layer index and draws the groups from low to high,
  so higher elements cover lower ones.
- `SpriteDrawer` animates bushes and trees. Each sprite starts after a random delay of up to 200 ms, so they do not
  move in step, and then redraws its next frame at the sprite's frame rate. `clear` cancels both the waiting delays
  and the running timers.

The plugin draws the ground first, then the stones, then loads the bush and tree sprite sheets, and then starts their
animations. `GardenPlugin.init` registers the clean-up before anything is drawn. If the garden was closed while it
loaded, `draw` stops before the animations start.

## Why it was done this way

- **Canvas instead of HTML elements.** A garden has hundreds of cells. Drawing them on a canvas is much lighter for
  the browser than one element per cell, and pixel art scales cleanly.
- **Several layers.** Animated sprites redraw their own cells many times a second. On a separate canvas, that never
  erases the ground below.
- **Plain JSON in, objects inside.** The server sends JSON, and the shared transformer rebuilds the sprite objects in
  the browser. The same transformer is used by the server, so both sides read the data the same way.
- **A seed per garden.** The styles are written into the page at run time. Unique names keep several gardens on one
  page apart.

## Connections

- The drawing data and grid sizes come from the shared package, which the server also uses to generate gardens.
- The assignment page, the owned garden page and the shared garden page use `GardenVisualisation`.

## Limits

- The ground and stones may still be drawn on the removed canvas when the garden closes during loading. Nothing is
  shown, and the canvas is freed once that drawing ends.
