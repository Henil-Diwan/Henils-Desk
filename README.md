# Henil's Desk

My resume as an interactive 3D room. Click anything on the desk (the laptop, the bookshelf, the pinboard, the badge hanging off the monitor) to open that part of my resume. A plain, printable version lives at `/#resume`.

![The desk in day mode, with the overview card open](docs/desk-day.png)

| Selected object | Night mode |
| --- | --- |
| ![Digipro badge selected, showing the experience card](docs/desk-selected.png) | ![The room at night](docs/desk-night.png) |

| Phone | Plain resume |
| --- | --- |
| <img src="docs/phone.png" alt="The site on a phone, with the bottom sheet" width="280"> | ![The printable plain resume page](docs/plain-resume.png) |

## Features

- **Clickable room.** Each object opens a card: projects on the laptop, publications on the bookshelf, education on the wall frames, experience on the badge, and so on.
- **Search.** Press `/` to search projects, skills, certifications and experience.
- **Day and night.** Follows your system theme until you pick one.
- **Free camera.** Orbit, zoom toward the cursor and pan, with buttons for zoom, rotate and reset.
- **Phone layout.** A draggable bottom sheet replaces the side panels.
- **Plain resume.** `/#resume` is a full text version that prints cleanly, plus a PDF download.
- **No 3D files.** Every model is built in code from primitives and canvas textures, so there are no `.glb` files or image textures to load.

## Tech stack

[Vite](https://vite.dev) · [React](https://react.dev) · TypeScript · [three.js](https://threejs.org) via [React Three Fiber](https://r3f.docs.pmnd.rs) and [drei](https://github.com/pmndrs/drei) · [zustand](https://github.com/pmndrs/zustand)

## Run it locally

You need Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-checks, then builds into dist/
npm run preview    # serves dist/ at http://localhost:4173
```

## Project structure

```
src/
  data/       resume content, clickable objects, card definitions, search index
  state/      zustand store (selection, theme, camera)
  three/      the 3D scene
    room/       floor, walls, window, skyline
    objects/    desk, laptop, monitor, bookshelf, pinboard, phone, cube...
    effects/    steam, window light
    interaction/ hover labels, click and keyboard activation
  ui/         panels, cards, bottom sheet, top bar, plain resume page
  styles/     design tokens and CSS
public/       favicon, social preview image, resume PDF
docs/         screenshots used in this README
```

## Edit the resume

All of the content lives in [`src/data/resume.ts`](src/data/resume.ts): profile, education, experience, projects, publications, skills, certifications, activities, test scores, the career timeline and the journey. The room, panels, search and plain resume all read from it, so changing the text never means touching scene code.

[`src/data/objects.ts`](src/data/objects.ts) lists the clickable objects: their names, which card each one opens, and the keyboard Tab order.

`public/Henil_Diwan_Resume.pdf` is the file behind the "Download PDF" and "Resume PDF" buttons. Replace it when the resume changes.

## Social preview image

`public/og.png` (1200×630) is a screenshot of `/#og`, a view that shows only the room and my name. To regenerate it, open `http://localhost:5173/#og` in a 1200×630 window and take a screenshot. With Playwright:

```js
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto('http://localhost:5173/#og')
await page.waitForTimeout(4000)
await page.screenshot({ path: 'public/og.png' })
```

## Accessibility

- **Plain resume:** `/#resume` is fully readable on its own, and "Skip to plain resume" is the first Tab stop.
- **Keyboard:** every room object is also a button. Tab moves between objects, Enter opens one, Esc closes the card.
- **Camera:** drag to orbit, scroll or pinch to zoom, right-drag or two fingers to pan.
- **Reduced motion:** with `prefers-reduced-motion` set, the intro and ambient motion are off. The clock still shows the real time.

## Dev helpers

Available only in `npm run dev`:

- `window.__drawCalls`: draw calls in the last frame, including the shadow pass.
- `window.__motion.trigger('phone')` or `window.__motion.trigger('plane')`: makes the phone buzz or the plane fly past right away.
- `window.__controls`: the [camera-controls](https://github.com/yomotsu/camera-controls) instance, for checking angles and zoom.

## Contact

Henil Diwan · [LinkedIn](https://www.linkedin.com/in/henil-diwan) · [GitHub](https://github.com/Henil-Diwan)
