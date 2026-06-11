import { fmtIn } from '../data/lumber.js'

// Standard available lengths (inches)
const SCREW_LENGTHS = [0.5, 0.625, 0.75, 1, 1.25, 1.5, 1.625, 2, 2.5, 3, 3.5, 4]
const NAIL_LENGTHS = [
  { len: 1,    name: '2d' }, { len: 1.25, name: '3d' }, { len: 1.5, name: '4d' },
  { len: 2,    name: '6d' }, { len: 2.5,  name: '8d' }, { len: 3,   name: '10d' },
  { len: 3.25, name: '12d' }, { len: 3.5, name: '16d' },
]
const DOWEL_DIAMETERS = [0.25, 0.3125, 0.375, 0.5]
const DOWEL_LENGTHS = [1, 1.25, 1.5, 2, 2.5, 3]

function largestNotOver(list, max) {
  const fit = list.filter((v) => v <= max + 1e-9)
  return fit.length ? fit[fit.length - 1] : null
}

// Pick a screw: should pass through piece A and bury ~2x A's thickness into B,
// but never poke through B (leave 1/8" margin).
export function screwFor(tA, tB, { through = false } = {}) {
  const ideal = tA + 2 * tA
  const maxLen = through ? tA + tB + 1 : tA + tB - 0.125
  const minLen = tA + Math.min(0.625, tB * 0.5) // need meaningful bite
  let len = largestNotOver(SCREW_LENGTHS, Math.min(ideal, maxLen))
  if (len !== null && len < minLen) len = null
  const gauge = tA <= 0.5 ? '#6' : tA <= 1 ? '#8' : '#10'
  return { len, gauge, ideal, maxLen }
}

export function nailFor(tA, tB) {
  const ideal = 3 * tA
  const maxLen = tA + tB - 0.0625
  const pick = [...NAIL_LENGTHS].reverse().find((n) => n.len <= Math.min(ideal, maxLen))
  return pick || null
}

export function pocketScrewFor(t) {
  // Kreg-style chart by stock thickness
  if (t <= 0.5) return { len: 1, note: '1/2" stock' }
  if (t <= 0.625) return { len: 1, note: '5/8" stock' }
  if (t <= 0.75) return { len: 1.25, note: '3/4" stock' }
  if (t <= 0.875) return { len: 1.25, note: '7/8" stock' }
  if (t <= 1.125) return { len: 1.5, note: '1" – 1-1/8" stock' }
  if (t <= 1.25) return { len: 2, note: '1-1/4" stock' }
  return { len: 2.5, note: '1-1/2"+ stock (2x material)' }
}

export function dowelFor(tA, tB) {
  // Dowel diameter ~ 1/3 to 1/2 of the thinner stock; length ~4x diameter total
  const t = Math.min(tA, tB)
  const dia = largestNotOver(DOWEL_DIAMETERS, t / 2) || DOWEL_DIAMETERS[0]
  const ideal = dia * 4
  const maxLen = tA + tB - 0.25
  const len = largestNotOver(DOWEL_LENGTHS, Math.min(ideal + 0.5, maxLen)) || DOWEL_LENGTHS[0]
  return { dia, len }
}

// Full recommendation set for a joint, given thickness of piece A (fastened
// through / the "moving" piece) and piece B (receiving piece).
export function recommendFasteners(jointId, tA, tB) {
  const recs = []
  const add = (type, size, detail) => recs.push({ type, size, detail })

  switch (jointId) {
    case 'butt':
    case 'edge': {
      const s = screwFor(tA, tB)
      if (s.len) add('Wood screw', `${s.gauge} × ${fmtIn(s.len)}`,
        `Through ${fmtIn(tA)} stock into ${fmtIn(tB)} stock — aim for ~2× top-piece thickness of bite, max ${fmtIn(s.maxLen)} to avoid blow-through. Pre-drill to prevent splitting.`)
      const n = nailFor(tA, tB)
      if (n) add('Finish nail', `${n.name} (${fmtIn(n.len)})`,
        `Rule of thumb: nail length ≈ 3× top-piece thickness.`)
      add('Glue', 'PVA wood glue', 'End-grain butt joints are weak — always glue, and reinforce with fasteners.')
      break
    }
    case 'miter': {
      const n = nailFor(tA, tB)
      if (n) add('Brad nail', `18ga × ${fmtIn(Math.min(n.len, 2))}`, 'Pin the miter while glue dries; nail across the joint line.')
      add('Glue', 'PVA wood glue', 'Size the end grain (pre-coat with thinned glue) for a stronger miter.')
      add('Optional spline', `${fmtIn(tA / 4)} spline`, 'A spline or biscuit across the miter adds significant strength.')
      break
    }
    case 'pocket': {
      const p = pocketScrewFor(tA)
      add('Pocket-hole screw', `${fmtIn(p.len)} coarse-thread`, `Standard for ${p.note}. Use fine-thread in hardwoods.`)
      add('Glue', 'PVA wood glue', 'Glue plus pocket screws makes a fast, strong joint.')
      break
    }
    case 'dowel': {
      const d = dowelFor(tA, tB)
      add('Dowel pins', `${fmtIn(d.dia)} dia × ${fmtIn(d.len)}`,
        `Diameter ≈ ⅓–½ of stock thickness. Drill ${fmtIn(d.len / 2 + 0.0625)} deep in each piece (1/16" glue relief).`)
      add('Glue', 'PVA wood glue', 'Coat dowels and holes; use fluted/spiral dowels so glue can escape.')
      break
    }
    case 'dado':
    case 'rabbet':
    case 'tongue': {
      const s = screwFor(tA, tB)
      add('Glue', 'PVA wood glue', 'The mechanical interlock plus glue is usually sufficient.')
      if (s.len) add('Optional screw', `${s.gauge} × ${fmtIn(s.len)}`, 'Through the outside face into the shelf/panel if extra strength is needed (e.g. shelving).')
      break
    }
    case 'lap':
    case 'bridle': {
      add('Glue', 'PVA wood glue', 'Large face-grain glue area makes this very strong with glue alone.')
      const d = dowelFor(tA, tB)
      add('Optional pin', `${fmtIn(d.dia)} dowel through the lap`, 'A through-dowel mechanically locks the joint.')
      break
    }
    case 'mortise': {
      add('Glue', 'PVA wood glue', 'Glue the tenon cheeks (face grain), not just the shoulders.')
      add('Optional drawbore pin', `${fmtIn(Math.min(0.375, tA / 2))} dowel`,
        'Offset the tenon hole 1/32" toward the shoulder to pull the joint tight permanently — no clamps needed.')
      break
    }
    case 'dovetail':
    case 'finger': {
      add('Glue', 'PVA wood glue', 'Mechanically interlocked — glue only. No metal fasteners needed (dovetails hold even unglued in one direction).')
      break
    }
    default: {
      const s = screwFor(tA, tB)
      if (s.len) add('Wood screw', `${s.gauge} × ${fmtIn(s.len)}`, 'General-purpose recommendation.')
      add('Glue', 'PVA wood glue', '')
    }
  }
  return recs
}
