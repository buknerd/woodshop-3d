import { fmtIn } from './lumber.js'

// Each joint defines:
//   cuts(tA, wA, tB, wB)  -> array of { title, detail } cut instructions (inches in, strings out)
//   preview(tA, wA, tB, wB) -> array of render parts:
//     { type:'box',   size:[x,y,z], pos:[x,y,z], piece, expl:[dx,dy,dz] }
//     { type:'prism', pts:[[x,z]..], depth, pos:[x,y,z], piece, expl }   (polygon in XZ plane, extruded down `depth` from pos.y)
//     { type:'cyl',   r, h, pos, rot:[x,y,z], piece, expl }
// piece: 'A' (the piece being joined/inserted), 'B' (receiving piece), 'accent' (fasteners/markers)
// Boards in previews are L long; vertical members Lv tall. All units inches.

const L = 6
const Lv = 5
const DT = Math.tan((7 * Math.PI) / 180) // dovetail slope, ~1:8

export const JOINTS = [
  {
    id: 'butt',
    name: 'Butt Joint',
    category: 'Basic',
    difficulty: 1,
    description:
      'The simplest joint: the square-cut end of one board pressed against another. Weak on its own (end grain glues poorly) — always reinforce with screws, nails, dowels, or pocket screws.',
    cuts: (tA, wA, tB, wB) => [
      { title: 'Cut piece A square', detail: `Crosscut the end of piece A at exactly 90°. Check with a square — any gap shows.` },
      { title: 'No cuts on piece B', detail: `Piece B keeps its full ${fmtIn(tB)} thickness; A simply butts against its face or edge.` },
      { title: 'Pre-drill for fasteners', detail: `Drill pilot holes through B into A's end grain to prevent splitting. Countersink if using screws.` },
    ],
    preview: (tA, wA, tB, wB) => [
      { type: 'box', size: [L, tA, wA], pos: [wB / 2 + L / 2, tA / 2, wA / 2], piece: 'A', expl: [2, 0, 0] },
      { type: 'box', size: [wB, tB, L], pos: [0, tB / 2, wA - L / 2], piece: 'B', expl: [0, 0, 0] },
    ],
  },
  {
    id: 'miter',
    name: 'Miter Joint',
    category: 'Basic',
    difficulty: 2,
    description:
      'Both pieces cut at 45° so they meet at a clean 90° corner with no visible end grain. Classic for picture frames, trim, and boxes. Glue area is all end grain, so reinforce for anything structural.',
    cuts: (tA, wA) => [
      { title: 'Set saw to 45°', detail: `Cut the end of each piece at exactly 45.0°. The two cuts must sum to the corner angle (90° corner = 45° + 45°).` },
      { title: 'Match lengths', detail: `Measure both pieces along the LONG edge (outside of the corner). The miter face will be ${fmtIn(wA * Math.SQRT2)} long across a ${fmtIn(wA)} wide board.` },
      { title: 'Check the corner', detail: `Dry-fit: the assembled corner must read exactly 90° on a square. Adjust the saw in 0.25° steps if there is a gap at the inside or outside.` },
    ],
    preview: (tA, wA) => [
      { type: 'prism', pts: [[0, 0], [L, 0], [L, wA], [wA, wA]], depth: tA, pos: [-3, tA, -3], piece: 'A', expl: [2, 0, 0] },
      { type: 'prism', pts: [[0, 0], [wA, wA], [wA, L], [0, L]], depth: tA, pos: [-3, tA, -3], piece: 'B', expl: [0, 0, 2] },
    ],
  },
  {
    id: 'dado',
    name: 'Dado Joint',
    category: 'Housed',
    difficulty: 2,
    description:
      'A flat-bottomed channel cut across the grain of one board that houses the full thickness of another. The standard joint for bookshelf shelves and cabinet partitions — it carries load on a solid ledge, not just fasteners.',
    cuts: (tA, wA, tB) => {
      const d = tB / 3
      return [
        { title: 'Lay out the dado', detail: `Mark a channel exactly ${fmtIn(tA)} wide (the ACTUAL thickness of piece A — measure your board, not its nominal size) across piece B.` },
        { title: 'Cut to depth', detail: `Cut the dado ${fmtIn(d)} deep (1/3 of piece B's ${fmtIn(tB)} thickness — never more than 1/2). Use a dado stack, router with straight bit, or multiple saw kerfs cleaned up with a chisel.` },
        { title: 'Test the fit', detail: `Piece A should slide in with hand pressure — snug, not hammered. If tight, sand A's faces lightly; never widen the dado unevenly.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const d = tB / 3
      return [
        { type: 'box', size: [L, tB - d, wB], pos: [0, (tB - d) / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [(L - tA) / 2, d, wB], pos: [-(L + tA) / 4, tB - d / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [(L - tA) / 2, d, wB], pos: [(L + tA) / 4, tB - d / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [tA, 4, wA], pos: [0, tB - d + 2, 0], piece: 'A', expl: [0, 2, 0] },
      ]
    },
  },
  {
    id: 'rabbet',
    name: 'Rabbet Joint',
    category: 'Housed',
    difficulty: 2,
    description:
      'A step cut along the end or edge of a board that receives the mating piece. Common at cabinet-box corners and for setting backs into cases. Stronger than a butt joint: more glue surface plus a mechanical shoulder.',
    cuts: (tA, wA, tB) => {
      const d = tB / 2
      return [
        { title: 'Lay out the rabbet', detail: `On the end of piece B, mark a step ${fmtIn(tA)} wide (matching piece A's actual thickness) and ${fmtIn(d)} deep (half of B's ${fmtIn(tB)} thickness).` },
        { title: 'Cut the step', detail: `Two passes on the table saw (one on the face, one on the end), or one pass with a dado stack or rabbeting router bit.` },
        { title: 'Square the shoulder', detail: `The inside corner must be exactly 90° — clean it with a shoulder plane or chisel so piece A seats flat.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const d = tB / 2
      return [
        { type: 'box', size: [L - tA, tB, wB], pos: [-tA / 2, tB / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [tA, tB - d, wB], pos: [L / 2 - tA / 2, (tB - d) / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [tA, 4, wA], pos: [L / 2 - tA / 2, tB - d + 2, 0], piece: 'A', expl: [0, 2, 0] },
      ]
    },
  },
  {
    id: 'lap',
    name: 'Half-Lap Joint',
    category: 'Interlocking',
    difficulty: 2,
    description:
      'Half the thickness is removed from each piece where they cross or meet, so the assembled joint is flush at the original thickness. Big face-grain glue area makes it very strong. Great for frames, grids, and shop furniture.',
    cuts: (tA, wA, tB, wB) => [
      { title: 'Mark the laps', detail: `On piece A mark a notch ${fmtIn(wB)} long (B's width); on piece B mark ${fmtIn(wA)} long. Depth on each: exactly half its thickness — ${fmtIn(tA / 2)} on A, ${fmtIn(tB / 2)} on B.` },
      { title: 'Remove the waste', detail: `Cut the shoulders at 90°, then clear the waste with repeated saw kerfs, a dado stack, or a router. Sneak up on the depth.` },
      { title: 'Check flushness', detail: `Assembled faces must be flush: combined depth of the two laps should equal one full board thickness (${fmtIn(tA / 2)} + ${fmtIn(tB / 2)} = ${fmtIn(tA / 2 + tB / 2)}).` },
    ],
    preview: (tA, wA, tB, wB) => [
      { type: 'box', size: [L - wB, tA, wA], pos: [-L / 2, tA / 2, 0], piece: 'A', expl: [0, 0, 0] },
      { type: 'box', size: [wB, tA / 2, wA], pos: [0, tA / 4, 0], piece: 'A', expl: [0, 0, 0] },
      { type: 'box', size: [wB, tA, L - wA], pos: [0, tA / 2, L / 2], piece: 'B', expl: [0, 1.5, 0] },
      { type: 'box', size: [wB, tA / 2, wA], pos: [0, (3 * tA) / 4, 0], piece: 'B', expl: [0, 1.5, 0] },
    ],
  },
  {
    id: 'mortise',
    name: 'Mortise & Tenon',
    category: 'Interlocking',
    difficulty: 4,
    description:
      'The king of frame joints for 3,000+ years: a tongue (tenon) on the rail fits a matching pocket (mortise) in the leg or stile. The right choice for chair and table legs, doors, and any frame that takes racking loads.',
    cuts: (tA, wA, tB, wB) => {
      const tt = tA / 3
      const tl = Math.min((2 * wB) / 3, 2)
      const tw = wA * 0.75
      return [
        { title: 'Size the tenon', detail: `Tenon thickness: ${fmtIn(tt)} (1/3 of the rail's ${fmtIn(tA)} thickness). Tenon width: ${fmtIn(tw)} (rail width minus shoulders). Tenon length: ${fmtIn(tl)}.` },
        { title: 'Cut the mortise FIRST', detail: `Chop or rout a pocket ${fmtIn(tt)} wide × ${fmtIn(tw)} tall × ${fmtIn(tl + 0.0625)} deep in piece B (1/16" extra depth for glue). Mortise first — it's easier to fit a tenon to a mortise than the reverse.` },
        { title: 'Cut the tenon shoulders', detail: `Crosscut all four shoulders at 90°, ${fmtIn(tl)} from the rail end. Shoulder depth: ${fmtIn(tt)} on each face, ${fmtIn((wA - tw) / 2)} on each edge.` },
        { title: 'Cut the cheeks & fit', detail: `Rip the cheeks to leave the ${fmtIn(tt)} tenon centered. Aim for a friction fit: the tenon should push in with firm hand pressure and hold the rail's weight.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const tt = tA / 3
      const tl = Math.min((2 * wB) / 3, 2)
      const tw = wA * 0.75
      const legW = wB
      const hy = Lv / 2 // mortise center height
      const ft = tl // front (mortised) section thickness in x
      const parts = [
        // leg: solid back portion + frame of 4 boxes around the mortise
        { type: 'box', size: [legW - ft, Lv, legW], pos: [-ft / 2, Lv / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [ft, Lv - (hy + tw / 2), legW], pos: [legW / 2 - ft / 2, (hy + tw / 2 + Lv) / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [ft, hy - tw / 2, legW], pos: [legW / 2 - ft / 2, (hy - tw / 2) / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [ft, tw, legW / 2 - tt / 2], pos: [legW / 2 - ft / 2, hy, -(legW / 2 + tt / 2) / 2], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [ft, tw, legW / 2 - tt / 2], pos: [legW / 2 - ft / 2, hy, (legW / 2 + tt / 2) / 2], piece: 'B', expl: [0, 0, 0] },
        // rail + tenon
        { type: 'box', size: [L, wA, tA], pos: [legW / 2 + tl + L / 2, hy, 0], piece: 'A', expl: [2.5, 0, 0] },
        { type: 'box', size: [tl, tw, tt], pos: [legW / 2 + tl / 2, hy, 0], piece: 'A', expl: [2.5, 0, 0] },
      ]
      return parts
    },
  },
  {
    id: 'dowel',
    name: 'Dowel Joint',
    category: 'Reinforced',
    difficulty: 2,
    description:
      'A butt joint reinforced with round hardwood pins glued into matching holes in both pieces. Invisible from outside, decent strength, and only needs a drill and a doweling jig.',
    cuts: (tA, wA, tB) => {
      const dia = Math.min(0.5, Math.max(0.25, Math.round((tA / 2) * 16) / 16))
      return [
        { title: 'Cut both pieces square', detail: `Both mating surfaces must be flat and square — dowels won't close a gap.` },
        { title: 'Drill piece A', detail: `Use a ${fmtIn(dia)} brad-point bit (≈ 1/3–1/2 of stock thickness). Drill 2+ holes, centered ${fmtIn(tA / 2)} from the face, at least ${fmtIn(wA / 4)} from each edge. Depth: half the dowel + 1/16" for glue.` },
        { title: 'Transfer to piece B', detail: `Insert dowel centers in A's holes, press against B to mark exact positions, then drill B to the same depth. A doweling jig keeps everything at 90°.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const dia = Math.min(0.5, Math.max(0.25, tA / 3))
      const dl = 1.5
      return [
        { type: 'box', size: [L, tA, wA], pos: [wB / 2 + L / 2, tA / 2, wA / 2], piece: 'A', expl: [2.2, 0, 0] },
        { type: 'box', size: [wB, tB, L], pos: [0, tB / 2, wA - L / 2], piece: 'B', expl: [0, 0, 0] },
        { type: 'cyl', r: dia / 2, h: dl, pos: [wB / 2, tA / 2, wA * 0.3], rot: [0, 0, Math.PI / 2], piece: 'accent', expl: [1.1, 0, 0] },
        { type: 'cyl', r: dia / 2, h: dl, pos: [wB / 2, tA / 2, wA * 0.7], rot: [0, 0, Math.PI / 2], piece: 'accent', expl: [1.1, 0, 0] },
      ]
    },
  },
  {
    id: 'pocket',
    name: 'Pocket-Hole Joint',
    category: 'Reinforced',
    difficulty: 1,
    description:
      'A butt joint driven together by screws set in steep angled pockets drilled with a jig. The fastest strong joint there is — face frames, aprons, and shop projects. Hide the pockets on the unseen side.',
    cuts: (tA) => [
      { title: 'Set the jig', detail: `Set the pocket-hole jig and drill-bit collar for ${fmtIn(tA)} stock thickness (the jig has marked detents).` },
      { title: 'Drill the pockets', detail: `Drill 2 pockets in the END of piece A, angled at 15° to the face. Space them ~1" from each edge; for boards over 6" wide add a pocket every 4".` },
      { title: 'Clamp and drive', detail: `Clamp the joint face-flush (the screw will try to shift it), then drive the screws. No glue needed for shop work; add glue for furniture.` },
    ],
    preview: (tA, wA, tB, wB) => {
      const ang = (75 * Math.PI) / 180
      return [
        { type: 'box', size: [L, tA, wA], pos: [wB / 2 + L / 2, tA / 2, wA / 2], piece: 'A', expl: [2, 0, 0] },
        { type: 'box', size: [wB, tB, L], pos: [0, tB / 2, wA - L / 2], piece: 'B', expl: [0, 0, 0] },
        { type: 'cyl', r: 0.18, h: 1.6, pos: [wB / 2 + 0.7, tA * 0.55, wA * 0.3], rot: [0, 0, ang], piece: 'accent', expl: [2, 0, 0] },
        { type: 'cyl', r: 0.18, h: 1.6, pos: [wB / 2 + 0.7, tA * 0.55, wA * 0.7], rot: [0, 0, ang], piece: 'accent', expl: [2, 0, 0] },
      ]
    },
  },
  {
    id: 'dovetail',
    name: 'Through Dovetail',
    category: 'Interlocking',
    difficulty: 5,
    description:
      'Interlocking wedge-shaped tails and pins — the signature joint of fine drawers and boxes. Mechanically locked against pulling apart in one direction, enormous glue area, and unmistakably hand-craft.',
    cuts: (tA, wA, tB) => [
      { title: 'Set the dovetail angle', detail: `Use 1:8 (≈7°) for hardwoods, 1:6 (≈9.5°) for softwoods. Mark the baseline ${fmtIn(tB)} from the end of the tail board (equal to the pin board's thickness).` },
      { title: 'Lay out the tails', detail: `Divide the ${fmtIn(wA)} width into evenly-spaced tails — for this width, ${Math.max(2, Math.round(wA / 1.75))} tails works well. Saw the angled cheeks down to the baseline, then chop out the waste.` },
      { title: 'Transfer to the pin board', detail: `Stand the finished tail board on the pin board's end and scribe around the tails with a marking knife — the tails ARE the template. Saw on the waste side of the lines.` },
      { title: 'Chop the pins & fit', detail: `Remove waste between pins to the ${fmtIn(tA)} baseline. Pare with a chisel until the joint taps together — it should need a mallet but not crush fibers.` },
    ],
    preview: (tA, wA, tB, wB) => {
      const tl = tB // tail length = pin board thickness
      const n = Math.max(2, Math.round(wA / 1.75))
      const yTop = Lv // pin board stands on the floor; tail board rides its top end
      const parts = [
        { type: 'box', size: [L - tl, tA, wA], pos: [-(L - tl) / 2, yTop + tA / 2, 0], piece: 'A', expl: [-2.2, 0, 0] },
        { type: 'box', size: [tB, Lv, wA], pos: [tl / 2, Lv / 2, 0], piece: 'B', expl: [0, 0, 0] },
      ]
      const pitch = wA / n
      for (let i = 0; i < n; i++) {
        const zc = -wA / 2 + pitch * (i + 0.5)
        const bw = pitch * 0.55
        const flare = DT * tl
        parts.push({
          type: 'prism',
          pts: [[0, zc - bw / 2], [tl, zc - bw / 2 - flare], [tl, zc + bw / 2 + flare], [0, zc + bw / 2]],
          depth: tA, pos: [0, yTop + tA, 0], piece: 'A', expl: [-2.2, 0, 0],
        })
        // socket markers on top of the pin board
        parts.push({
          type: 'prism',
          pts: [[0, zc - bw / 2], [tl, zc - bw / 2 - flare], [tl, zc + bw / 2 + flare], [0, zc + bw / 2]],
          depth: 0.02, pos: [0, yTop + 0.015, 0], piece: 'accent', expl: [0, 0, 0],
        })
      }
      return parts
    },
  },
  {
    id: 'finger',
    name: 'Box (Finger) Joint',
    category: 'Interlocking',
    difficulty: 3,
    description:
      'Straight interlocking fingers, like a dovetail without the angle. Easy to cut in batches with a simple table-saw jig, with huge glue area. The workhorse corner joint for boxes, drawers, and blanket chests.',
    cuts: (tA, wA, tB) => {
      const fw = tA
      const n = Math.max(3, Math.round(wA / fw))
      return [
        { title: 'Choose finger width', detail: `A good default is the stock thickness: ${fmtIn(fw)} fingers. Across ${fmtIn(wA)}, that's ~${n} fingers. Finger length = mating board thickness (${fmtIn(tB)}).` },
        { title: 'Build/set the jig', detail: `Set a dado stack to exactly ${fmtIn(fw)} wide and the blade height to ${fmtIn(tB)}. The jig's index pin must be exactly one finger-width from the blade.` },
        { title: 'Cut alternating notches', detail: `Cut piece A starting at the edge; cut piece B offset by one finger width (start B against the index pin with a ${fmtIn(fw)} spacer). The boards then interleave.` },
        { title: 'Fit', detail: `Fingers should slide together with light mallet taps. Trim finger length flush after glue-up.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const fw = Math.max(0.4, tA)
      const n = Math.max(3, Math.round(wA / fw))
      const pitch = wA / n
      const X0 = L / 2 - tB
      const parts = [
        { type: 'box', size: [L - tB, tA, wA], pos: [X0 / 1 - (L - tB) / 2 + 0, tA / 2, 0], piece: 'A', expl: [-2, 0, 0] },
        { type: 'box', size: [tB, Lv - tA, wA], pos: [X0 + tB / 2, tA + (Lv - tA) / 2, 0], piece: 'B', expl: [0, 1.5, 0] },
      ]
      for (let i = 0; i < n; i++) {
        const zc = -wA / 2 + pitch * (i + 0.5)
        const part = {
          type: 'box', size: [tB, tA, pitch * 0.96],
          pos: [X0 + tB / 2, tA / 2, zc],
          piece: i % 2 === 0 ? 'A' : 'B',
          expl: i % 2 === 0 ? [-2, 0, 0] : [0, 1.5, 0],
        }
        parts.push(part)
      }
      return parts
    },
  },
  {
    id: 'tongue',
    name: 'Tongue & Groove',
    category: 'Edge',
    difficulty: 3,
    description:
      'A ridge on one board\'s edge fits a matching channel in its neighbor. Aligns boards perfectly during glue-up and lets panels (flooring, tabletops, wainscoting) expand and contract without gaps.',
    cuts: (tA, wA, tB) => {
      const tt = tA / 3
      return [
        { title: 'Match the stock', detail: `Edge-joined boards should be the same thickness — both pieces here are treated as ${fmtIn(tA)} stock.` },
        { title: 'Cut the groove first', detail: `Center a ${fmtIn(tt)} wide × ${fmtIn(tt + 0.0312)} deep groove on piece B's edge (1/3 of the ${fmtIn(tA)} thickness, with 1/32" extra depth so the tongue never bottoms out).` },
        { title: 'Cut the tongue', detail: `Two rabbets on piece A's edge leave a centered tongue ${fmtIn(tt)} thick × ${fmtIn(tt)} long. Sneak up on the thickness with test cuts.` },
        { title: 'Check alignment', detail: `Assembled faces must be flush. If the tongue is off-center, flip-cutting (referencing both faces) self-centers it.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const tt = tA / 3
      return [
        { type: 'box', size: [L, tA, wA], pos: [0, tA / 2, wA / 2 + tt + 0.0], piece: 'A', expl: [0, 0, 2] },
        { type: 'box', size: [L, tt, tt], pos: [0, tA / 2, tt / 2], piece: 'A', expl: [0, 0, 2] },
        { type: 'box', size: [L, tt, wB], pos: [0, tt / 2, -wB / 2], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [L, tt, wB], pos: [0, tA - tt / 2, -wB / 2], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [L, tt, wB - tt], pos: [0, tA / 2, -wB / 2 - tt / 2], piece: 'B', expl: [0, 0, 0] },
      ]
    },
  },
  {
    id: 'bridle',
    name: 'Bridle Joint',
    category: 'Interlocking',
    difficulty: 3,
    description:
      'An open mortise & tenon: a slot cut through the end of one piece receives a tenon on the other. All the cutting is visible and saw-only — a great first step toward true mortise & tenon work. Strong for frame corners.',
    cuts: (tA, wA, tB, wB) => {
      const tt = tA / 3
      return [
        { title: 'Lay out the slot', detail: `On piece B's end, mark a centered slot ${fmtIn(tt)} wide (1/3 of thickness) × ${fmtIn(wA)} deep (piece A's full width).` },
        { title: 'Saw the slot', detail: `Two rip cuts down to the depth line, then remove the waste with a coping saw and pare the bottom flat with a chisel.` },
        { title: 'Cut the tenon', detail: `On piece A, cut shoulders ${fmtIn(wB)} from the end on both faces, ${fmtIn(tt)} deep each, leaving a centered ${fmtIn(tt)} tongue that fills the slot exactly.` },
        { title: 'Fit', detail: `Firm hand-pressure fit. The joint shows end grain on three faces — crisp shoulders make it look intentional.` },
      ]
    },
    preview: (tA, wA, tB, wB) => {
      const tt = tA / 3
      return [
        { type: 'box', size: [L - wB, tA, wA], pos: [wB / 2 + (L - wB) / 2, tA / 2, 0], piece: 'A', expl: [2, 0, 0] },
        { type: 'box', size: [wB, tt, wA], pos: [0, tA / 2, 0], piece: 'A', expl: [2, 0, 0] },
        { type: 'box', size: [wB, tB, L - wA], pos: [0, tB / 2, -(wA / 2) - (L - wA) / 2], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [wB, tt, wA], pos: [0, tt / 2, 0], piece: 'B', expl: [0, 0, 0] },
        { type: 'box', size: [wB, tt, wA], pos: [0, tB - tt / 2, 0], piece: 'B', expl: [0, 0, 0] },
      ]
    },
  },
]

export function jointById(id) {
  return JOINTS.find((j) => j.id === id)
}
