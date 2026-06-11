// Parametric project templates. Each build(p) returns an array of parts:
//   { group, label, size:[sx,sy,sz], pos:[x,y,z], lumber }
// Units: inches. Y is up, origin at floor center of the project.
// `group` ties duplicate parts (e.g. 4 legs) together for editing & the cut list.

const LEG = 1.5 // 2x2 actual

function chairParts({ seatHeight: sh, seatWidth: sw, seatDepth: sd, backHeight: bh, slats }) {
  const parts = []
  const lx = sw / 2 - LEG / 2
  const lz = sd / 2 - LEG / 2
  // back legs run floor -> top of back
  for (const s of [-1, 1])
    parts.push({ group: 'back-leg', label: 'Back leg', lumber: '2x2',
      size: [LEG, bh, LEG], pos: [s * lx, bh / 2, -lz] })
  const fh = sh - 0.75
  for (const s of [-1, 1])
    parts.push({ group: 'front-leg', label: 'Front leg', lumber: '2x2',
      size: [LEG, fh, LEG], pos: [s * lx, fh / 2, lz] })
  parts.push({ group: 'seat', label: 'Seat panel', lumber: 'custom',
    size: [sw, 0.75, sd], pos: [0, sh - 0.375, 0] })
  // aprons (1x3) under the seat
  const apY = sh - 0.75 - 1.25
  parts.push({ group: 'apron-f', label: 'Front apron', lumber: '1x3',
    size: [sw - 2 * LEG, 2.5, 0.75], pos: [0, apY, lz] })
  parts.push({ group: 'apron-b', label: 'Back apron', lumber: '1x3',
    size: [sw - 2 * LEG, 2.5, 0.75], pos: [0, apY, -lz] })
  for (const s of [-1, 1])
    parts.push({ group: 'apron-s', label: 'Side apron', lumber: '1x3',
      size: [0.75, 2.5, sd - 2 * LEG], pos: [s * lx, apY, 0] })
  // back slats between the back legs
  const top = bh - 2.5
  const bottom = sh + 4
  for (let i = 0; i < slats; i++) {
    const y = slats === 1 ? top : top - ((top - bottom) * i) / (slats - 1)
    parts.push({ group: 'back-slat', label: 'Back slat', lumber: '1x3',
      size: [sw - 2 * LEG, 2.5, 0.75], pos: [0, y, -lz] })
  }
  return parts
}

function tableParts({ length: tl, width: tw, height: th, topThk, legSize, apron }) {
  const parts = []
  const lx = tl / 2 - legSize / 2 - 1
  const lz = tw / 2 - legSize / 2 - 1
  const lh = th - topThk
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    parts.push({ group: 'leg', label: 'Leg', lumber: legSize === 3.5 ? '4x4' : legSize === 1.5 ? '2x2' : 'custom',
      size: [legSize, lh, legSize], pos: [sx * lx, lh / 2, sz * lz] })
  parts.push({ group: 'top', label: 'Tabletop', lumber: 'custom',
    size: [tl, topThk, tw], pos: [0, th - topThk / 2, 0] })
  const apY = lh - apron / 2 - 0.5
  for (const s of [-1, 1]) {
    parts.push({ group: 'apron-long', label: 'Long apron', lumber: '1x4',
      size: [tl - 2 * legSize - 2, apron, 0.75], pos: [0, apY, s * lz] })
    parts.push({ group: 'apron-short', label: 'Short apron', lumber: '1x4',
      size: [0.75, apron, tw - 2 * legSize - 2], pos: [s * lx, apY, 0] })
  }
  return parts
}

export const TEMPLATES = [
  {
    id: 'chair-classic',
    name: 'Classic Dining Chair',
    category: 'Chairs & Seating',
    description: 'A straightforward four-leg dining chair: solid seat, back posts that double as rear legs, and two back slats. The right first chair.',
    params: [
      { key: 'seatHeight', label: 'Seat height', min: 14, max: 20, step: 0.5, default: 17 },
      { key: 'seatWidth', label: 'Seat width', min: 14, max: 22, step: 0.5, default: 17 },
      { key: 'seatDepth', label: 'Seat depth', min: 13, max: 20, step: 0.5, default: 16 },
      { key: 'backHeight', label: 'Back height', min: 28, max: 44, step: 0.5, default: 35 },
      { key: 'slats', label: 'Back slats', min: 1, max: 4, step: 1, default: 2 },
    ],
    suggestedJoints: [
      { joint: 'mortise', where: 'Aprons & slats into legs (traditional, strongest)' },
      { joint: 'pocket', where: 'Aprons to legs (fast modern alternative)' },
      { joint: 'dowel', where: 'Back slats to posts' },
    ],
    build: chairParts,
  },
  {
    id: 'chair-ladderback',
    name: 'Ladderback Chair',
    category: 'Chairs & Seating',
    description: 'A taller, country-style variation: high back posts with a ladder of slats. Same construction as the classic chair with more presence.',
    params: [
      { key: 'seatHeight', label: 'Seat height', min: 14, max: 20, step: 0.5, default: 17.5 },
      { key: 'seatWidth', label: 'Seat width', min: 14, max: 22, step: 0.5, default: 18 },
      { key: 'seatDepth', label: 'Seat depth', min: 13, max: 20, step: 0.5, default: 15 },
      { key: 'backHeight', label: 'Back height', min: 36, max: 48, step: 0.5, default: 42 },
      { key: 'slats', label: 'Back slats', min: 3, max: 6, step: 1, default: 4 },
    ],
    suggestedJoints: [
      { joint: 'mortise', where: 'Slats into posts (classic ladderback construction)' },
      { joint: 'dowel', where: 'Aprons to legs' },
    ],
    build: chairParts,
  },
  {
    id: 'stool',
    name: 'Counter Stool',
    category: 'Chairs & Seating',
    description: 'A backless four-leg stool with lower stretchers for footrest and rigidity. Quick build, very forgiving.',
    params: [
      { key: 'height', label: 'Seat height', min: 16, max: 30, step: 0.5, default: 24 },
      { key: 'seatSize', label: 'Seat size', min: 11, max: 16, step: 0.5, default: 13 },
      { key: 'stretcherH', label: 'Stretcher height', min: 4, max: 14, step: 0.5, default: 8 },
    ],
    suggestedJoints: [
      { joint: 'mortise', where: 'Stretchers into legs' },
      { joint: 'pocket', where: 'Aprons to legs' },
    ],
    build: ({ height: h, seatSize: ss, stretcherH: st }) => {
      const parts = []
      const lx = ss / 2 - LEG / 2 - 0.5
      const lh = h - 0.75
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        parts.push({ group: 'leg', label: 'Leg', lumber: '2x2',
          size: [LEG, lh, LEG], pos: [sx * lx, lh / 2, sz * lx] })
      parts.push({ group: 'seat', label: 'Seat', lumber: 'custom',
        size: [ss, 0.75, ss], pos: [0, h - 0.375, 0] })
      const apY = lh - 1.25
      const span = 2 * lx - LEG
      for (const s of [-1, 1]) {
        parts.push({ group: 'apron', label: 'Apron', lumber: '1x3', size: [span, 2.5, 0.75], pos: [0, apY, s * lx] })
        parts.push({ group: 'apron', label: 'Apron', lumber: '1x3', size: [0.75, 2.5, span], pos: [s * lx, apY, 0] })
        parts.push({ group: 'stretcher', label: 'Stretcher', lumber: '1x2', size: [span, 1.5, 0.75], pos: [0, st, s * lx] })
        parts.push({ group: 'stretcher', label: 'Stretcher', lumber: '1x2', size: [0.75, 1.5, span], pos: [s * lx, st, 0] })
      }
      return parts
    },
  },
  {
    id: 'bench',
    name: 'Garden Bench',
    category: 'Chairs & Seating',
    description: 'A sturdy flat bench: thick slab top on 2x4 legs with aprons. Works as seating, plant stand, or shop furniture.',
    params: [
      { key: 'length', label: 'Length', min: 30, max: 72, step: 1, default: 48 },
      { key: 'height', label: 'Height', min: 14, max: 20, step: 0.5, default: 17 },
      { key: 'depth', label: 'Depth', min: 9, max: 16, step: 0.25, default: 11.25 },
    ],
    suggestedJoints: [
      { joint: 'lap', where: 'Leg frames' },
      { joint: 'pocket', where: 'Aprons to legs, top to aprons' },
    ],
    build: ({ length: bl, height: bh, depth: bd }) => {
      const parts = []
      const lh = bh - 1.5
      const lx = bl / 2 - 1.75 - 2
      const lz = bd / 2 - 0.75
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        parts.push({ group: 'leg', label: 'Leg', lumber: '2x4',
          size: [3.5, lh, 1.5], pos: [sx * lx, lh / 2, sz * lz] })
      parts.push({ group: 'top', label: 'Bench top', lumber: '2x12',
        size: [bl, 1.5, bd], pos: [0, bh - 0.75, 0] })
      for (const s of [-1, 1])
        parts.push({ group: 'apron', label: 'Long apron', lumber: '1x4',
          size: [bl - 8, 3.5, 0.75], pos: [0, lh - 2, s * (lz - 1.15)] })
      return parts
    },
  },
  {
    id: 'coffee-table',
    name: 'Coffee Table',
    category: 'Tables',
    description: 'A low rectangular table with a glued-up top, square legs, and aprons. Scale it down for a side table.',
    params: [
      { key: 'length', label: 'Length', min: 24, max: 54, step: 1, default: 36 },
      { key: 'width', label: 'Width', min: 16, max: 30, step: 1, default: 20 },
      { key: 'height', label: 'Height', min: 14, max: 22, step: 0.5, default: 18 },
    ],
    suggestedJoints: [
      { joint: 'mortise', where: 'Aprons into legs' },
      { joint: 'dowel', where: 'Tabletop glue-up boards' },
    ],
    build: (p) => tableParts({ ...p, topThk: 1, legSize: 2.25, apron: 3.5 }),
  },
  {
    id: 'dining-table',
    name: 'Dining Table',
    category: 'Tables',
    description: 'A full-size farmhouse-style table: 4x4 legs, 2x apron, thick plank top. Seats six at the default size.',
    params: [
      { key: 'length', label: 'Length', min: 48, max: 96, step: 2, default: 66 },
      { key: 'width', label: 'Width', min: 30, max: 44, step: 1, default: 36 },
      { key: 'height', label: 'Height', min: 28, max: 31, step: 0.5, default: 30 },
    ],
    suggestedJoints: [
      { joint: 'mortise', where: 'Aprons into legs (drawbored for a table that never wobbles)' },
      { joint: 'tongue', where: 'Tabletop plank glue-up' },
      { joint: 'pocket', where: 'Top to aprons (use slotted holes for wood movement)' },
    ],
    build: (p) => tableParts({ ...p, topThk: 1.5, legSize: 3.5, apron: 3.5 }),
  },
  {
    id: 'bookshelf',
    name: 'Bookshelf',
    category: 'Storage',
    description: 'A classic open bookcase: 1x10 sides with shelves housed in dados, capped by a full-width top.',
    params: [
      { key: 'width', label: 'Width', min: 20, max: 42, step: 1, default: 32 },
      { key: 'height', label: 'Height', min: 30, max: 78, step: 1, default: 48 },
      { key: 'shelves', label: 'Shelf count', min: 2, max: 6, step: 1, default: 4 },
    ],
    suggestedJoints: [
      { joint: 'dado', where: 'Shelves into sides (the canonical dado application)' },
      { joint: 'rabbet', where: 'Top to sides; back panel into rabbeted edges' },
    ],
    build: ({ width: w, height: h, shelves: n }) => {
      const parts = []
      const d = 9.25
      for (const s of [-1, 1])
        parts.push({ group: 'side', label: 'Side', lumber: '1x10',
          size: [0.75, h - 0.75, d], pos: [s * (w / 2 - 0.375), (h - 0.75) / 2, 0] })
      parts.push({ group: 'top', label: 'Top', lumber: '1x10',
        size: [w, 0.75, d], pos: [0, h - 0.375, 0] })
      for (let i = 0; i < n; i++) {
        const y = 2 + ((h - 8) * i) / Math.max(1, n - 1)
        parts.push({ group: 'shelf', label: 'Shelf', lumber: '1x10',
          size: [w - 1.5, 0.75, d], pos: [0, y, 0] })
      }
      parts.push({ group: 'back', label: 'Back panel (1/4" ply)', lumber: 'custom',
        size: [w - 0.5, h - 2, 0.25], pos: [0, h / 2 - 0.5, -d / 2 + 0.125] })
      return parts
    },
  },
]

export function templateById(id) {
  return TEMPLATES.find((t) => t.id === id)
}

export function defaultParams(tpl) {
  const p = {}
  for (const def of tpl.params) p[def.key] = def.default
  return p
}
