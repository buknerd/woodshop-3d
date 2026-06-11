// Standard dimensional lumber: nominal name -> actual dimensions (inches).
// thickness (t) and width (w) are the ACTUAL surfaced (S4S) dimensions.
export const LUMBER_SIZES = [
  { name: '1x2',  t: 0.75, w: 1.5 },
  { name: '1x3',  t: 0.75, w: 2.5 },
  { name: '1x4',  t: 0.75, w: 3.5 },
  { name: '1x6',  t: 0.75, w: 5.5 },
  { name: '1x8',  t: 0.75, w: 7.25 },
  { name: '1x10', t: 0.75, w: 9.25 },
  { name: '1x12', t: 0.75, w: 11.25 },
  { name: '2x2',  t: 1.5,  w: 1.5 },
  { name: '2x3',  t: 1.5,  w: 2.5 },
  { name: '2x4',  t: 1.5,  w: 3.5 },
  { name: '2x6',  t: 1.5,  w: 5.5 },
  { name: '2x8',  t: 1.5,  w: 7.25 },
  { name: '2x10', t: 1.5,  w: 9.25 },
  { name: '2x12', t: 1.5,  w: 11.25 },
  { name: '4x4',  t: 3.5,  w: 3.5 },
  { name: '6x6',  t: 5.5,  w: 5.5 },
]

// Common hardwood / sheet-good thicknesses for the custom dropdowns
export const COMMON_THICKNESSES = [0.25, 0.375, 0.5, 0.625, 0.75, 1, 1.25, 1.5, 1.75, 2]

export function lumberByName(name) {
  return LUMBER_SIZES.find((l) => l.name === name) || null
}

// Format inches as a friendly fraction string, e.g. 1.625 -> 1-5/8"
export function fmtIn(value) {
  if (value == null || isNaN(value)) return '—'
  const sign = value < 0 ? '-' : ''
  let v = Math.abs(value)
  const whole = Math.floor(v + 1e-9)
  let frac = v - whole
  // round to nearest 1/16
  let n = Math.round(frac * 16)
  let d = 16
  if (n === 16) return `${sign}${whole + 1}"`
  if (n === 0) return `${sign}${whole}"`
  while (n % 2 === 0) { n /= 2; d /= 2 }
  return whole > 0 ? `${sign}${whole}-${n}/${d}"` : `${sign}${n}/${d}"`
}
