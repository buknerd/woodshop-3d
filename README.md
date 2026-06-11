# 🪵 WoodShop 3D

A browser-based 3D designer for woodworking projects. Start from a parametric
template, shape it with sliders, assign real lumber sizes, then explore the
joinery: every joint comes with an interactive exploded 3D view, a generated
cut sheet (widths, depths, and angles computed from *your* stock), and
fastener recommendations sized to your material.

Built with React, Three.js (`@react-three/fiber`), and Vite.

## Features

### Projects tab
- **Starting templates** — Classic Dining Chair, Ladderback Chair, Counter
  Stool, Garden Bench, Coffee Table, Dining Table, Bookshelf. Pick one and
  modify it rather than starting from a blank screen.
- **Parametric shaping** — sliders for seat height, back height, slat count,
  table length, shelf count, etc. The 3D model and parts list update live.
- **Parts & lumber** — every part group (legs, aprons, slats…) shows its
  thickness × width × length. Assign standard dimensional lumber (1x2 through
  6x6, with true actual dimensions — a 2x4 is 1-1/2" × 3-1/2") or switch to
  Custom and type any dimensions.
- **Recommended joinery** — each template suggests appropriate joints and
  links straight into the joint explorer.

### Joints tab
- **12 joints in 3D** — butt, miter, dado, rabbet, half-lap, mortise & tenon,
  dowel, pocket-hole, through dovetail, box/finger, tongue & groove, bridle.
  Each renders in 3D with an **explode slider** to see how it assembles.
- **Generated cut sheets** — step-by-step cutting instructions with concrete
  numbers derived from your stock: tenon thickness (⅓ of rail), dado depth
  (⅓ of side, never ½), miter angles, dovetail slope (1:8 ≈ 7°), finger
  width, shoulder depths, and so on. Change the stock, the numbers change.
- **Fastener calculator** — recommends screw gauge & length (≈2× top-piece
  bite, capped to avoid blow-through, snapped to standard lengths), nail
  penny sizes (3× rule), pocket-screw lengths by stock thickness
  (Kreg-style chart), dowel diameter & length (⅓–½ of stock), and when to
  rely on glue alone.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Project layout

```
src/
  data/lumber.js      # standard lumber sizes (nominal -> actual), fraction formatting
  data/templates.js   # parametric project generators (chair, table, shelf...)
  data/joints.js      # joint catalog: descriptions, cut sheets, 3D preview geometry
  lib/fasteners.js    # screw/nail/dowel/pocket-screw sizing rules
  components/Viewer.jsx  # three.js scenes (project assembly + joint exploded view)
  App.jsx             # UI: tabs, sliders, parts table, cut sheet, fastener panel
```

## Notes & disclaimers

Dimensions and fastener rules follow common shop conventions (they're the
same rules of thumb you'd find in any joinery reference), but always dry-fit
and test on scrap before cutting project stock.
