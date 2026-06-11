import React, { useMemo, useState } from 'react'
import { TEMPLATES, templateById, defaultParams } from './data/templates.js'
import { JOINTS, jointById } from './data/joints.js'
import { LUMBER_SIZES, lumberByName, fmtIn } from './data/lumber.js'
import { recommendFasteners } from './lib/fasteners.js'
import { ProjectViewer, JointViewer } from './components/Viewer.jsx'

// Edit semantics: T (min dim), W (mid dim), L (max dim) of each box, applied
// back to the same axes so rotated instances in a group stay consistent.
function sortedDims(size) {
  const idx = [0, 1, 2].sort((a, b) => size[a] - size[b])
  return { t: size[idx[0]], w: size[idx[1]], l: size[idx[2]], idx }
}
function applyDims(size, { t, w, l }) {
  const { idx } = sortedDims(size)
  const out = [...size]
  out[idx[0]] = t
  out[idx[1]] = w
  out[idx[2]] = l
  return out
}

function NumberField({ value, onChange, step = 0.125, min = 0.125, max = 200 }) {
  return (
    <input
      type="number" className="num" value={value} step={step} min={min} max={max}
      onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v) && v > 0) onChange(v) }}
    />
  )
}

// ---------------- Projects tab ----------------
function ProjectsPanel({ state, set, goToJoint }) {
  const tpl = templateById(state.templateId)
  const byCategory = useMemo(() => {
    const m = new Map()
    for (const t of TEMPLATES) {
      if (!m.has(t.category)) m.set(t.category, [])
      m.get(t.category).push(t)
    }
    return [...m.entries()]
  }, [])

  const groups = useMemo(() => {
    const m = new Map()
    for (const p of state.parts) {
      if (!m.has(p.group)) m.set(p.group, { ...p, qty: 0 })
      m.get(p.group).qty++
    }
    return [...m.values()]
  }, [state.parts])

  const updateGroup = (group, dims) => {
    set({ overrides: { ...state.overrides, [group]: { ...(state.overrides[group] || {}), dims } } })
  }
  const setGroupLumber = (group, name) => {
    const cur = groups.find((g) => g.group === group)
    const d = sortedDims(cur.size)
    if (name === 'custom') {
      set({ overrides: { ...state.overrides, [group]: { lumber: 'custom', dims: { t: d.t, w: d.w, l: d.l } } } })
    } else {
      const lum = lumberByName(name)
      set({ overrides: { ...state.overrides, [group]: { lumber: name, dims: { t: lum.t, w: lum.w, l: d.l } } } })
    }
  }

  return (
    <>
      <section>
        <h3>1 · Start from a template</h3>
        <select
          value={state.templateId}
          onChange={(e) => set({ templateId: e.target.value, params: defaultParams(templateById(e.target.value)), overrides: {}, selectedGroup: null })}
        >
          {byCategory.map(([cat, items]) => (
            <optgroup key={cat} label={cat}>
              {items.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </optgroup>
          ))}
        </select>
        <p className="hint">{tpl.description}</p>
      </section>

      <section>
        <h3>2 · Shape it</h3>
        {tpl.params.map((p) => (
          <label key={p.key} className="slider-row">
            <span>{p.label}</span>
            <input
              type="range" min={p.min} max={p.max} step={p.step}
              value={state.params[p.key]}
              onChange={(e) => set({ params: { ...state.params, [p.key]: parseFloat(e.target.value) }, overrides: {} })}
            />
            <b>{p.step >= 1 ? state.params[p.key] : fmtIn(state.params[p.key])}</b>
          </label>
        ))}
      </section>

      <section>
        <h3>3 · Parts & lumber <span className="hint-inline">(click a part in 3D to highlight)</span></h3>
        <table className="parts">
          <thead><tr><th>Part</th><th>Qty</th><th>T</th><th>W</th><th>L</th><th>Stock</th></tr></thead>
          <tbody>
            {groups.map((g) => {
              const d = sortedDims(g.size)
              const lum = state.overrides[g.group]?.lumber ?? g.lumber
              const isStd = lum !== 'custom' && lumberByName(lum)
              return (
                <tr
                  key={g.group}
                  className={state.selectedGroup === g.group ? 'sel' : ''}
                  onClick={() => set({ selectedGroup: state.selectedGroup === g.group ? null : g.group })}
                >
                  <td>{g.label}</td>
                  <td>{g.qty}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    {isStd ? fmtIn(d.t) : <NumberField value={d.t} onChange={(v) => updateGroup(g.group, { ...d, t: v })} />}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    {isStd ? fmtIn(d.w) : <NumberField value={d.w} onChange={(v) => updateGroup(g.group, { ...d, w: v })} />}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <NumberField value={d.l} onChange={(v) => updateGroup(g.group, { ...d, l: v })} />
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <select value={isStd ? lum : 'custom'} onChange={(e) => setGroupLumber(g.group, e.target.value)}>
                      <option value="custom">Custom</option>
                      {LUMBER_SIZES.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="hint">T/W/L in inches. Standard stock locks T & W to actual surfaced dimensions (a 2x4 is really 1-1/2" × 3-1/2") — switch to Custom to free them.</p>
      </section>

      <section>
        <h3>4 · Recommended joinery</h3>
        {tpl.suggestedJoints.map((s) => {
          const j = jointById(s.joint)
          return (
            <button key={s.joint + s.where} className="joint-link" onClick={() => goToJoint(s.joint)}>
              <b>{j.name}</b>
              <span>{s.where}</span>
            </button>
          )
        })}
      </section>
    </>
  )
}

// ---------------- Joints tab ----------------
function StockPicker({ label, stock, onChange }) {
  const std = LUMBER_SIZES.find((l) => Math.abs(l.t - stock.t) < 1e-6 && Math.abs(l.w - stock.w) < 1e-6)
  return (
    <div className="stock-picker">
      <span className="stock-label">{label}</span>
      <select
        value={std ? std.name : 'custom'}
        onChange={(e) => {
          if (e.target.value === 'custom') return
          const l = lumberByName(e.target.value)
          onChange({ t: l.t, w: l.w })
        }}
      >
        <option value="custom">Custom</option>
        {LUMBER_SIZES.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
      </select>
      <label>T <NumberField value={stock.t} onChange={(t) => onChange({ ...stock, t })} max={6} /></label>
      <label>W <NumberField value={stock.w} onChange={(w) => onChange({ ...stock, w })} max={12} /></label>
    </div>
  )
}

function JointsPanel({ state, set }) {
  const joint = jointById(state.jointId)
  const { t: tA, w: wA } = state.stockA
  const { t: tB, w: wB } = state.stockB
  const cuts = joint.cuts(tA, wA, tB, wB)
  const fasteners = recommendFasteners(joint.id, tA, tB)

  return (
    <>
      <section>
        <h3>1 · Pick a joint</h3>
        <div className="joint-grid">
          {JOINTS.map((j) => (
            <button
              key={j.id}
              className={'joint-card' + (j.id === state.jointId ? ' active' : '')}
              onClick={() => set({ jointId: j.id })}
            >
              <b>{j.name}</b>
              <span>{j.category} · {'●'.repeat(j.difficulty)}{'○'.repeat(5 - j.difficulty)}</span>
            </button>
          ))}
        </div>
        <p className="hint">{joint.description}</p>
      </section>

      <section>
        <h3>2 · Your stock</h3>
        <StockPicker label="Piece A (joining)" stock={state.stockA} onChange={(s) => set({ stockA: s })} />
        <StockPicker label="Piece B (receiving)" stock={state.stockB} onChange={(s) => set({ stockB: s })} />
        <label className="slider-row">
          <span>Explode view</span>
          <input type="range" min={0} max={1} step={0.01} value={state.exploded}
            onChange={(e) => set({ exploded: parseFloat(e.target.value) })} />
          <b>{Math.round(state.exploded * 100)}%</b>
        </label>
      </section>

      <section>
        <h3>3 · Cut sheet</h3>
        <ol className="cuts">
          {cuts.map((c, i) => (
            <li key={i}><b>{c.title}.</b> {c.detail}</li>
          ))}
        </ol>
      </section>

      <section>
        <h3>4 · Fasteners</h3>
        <table className="parts">
          <thead><tr><th>Type</th><th>Size</th></tr></thead>
          <tbody>
            {fasteners.map((f, i) => (
              <React.Fragment key={i}>
                <tr><td>{f.type}</td><td><b>{f.size}</b></td></tr>
                {f.detail && <tr className="detail-row"><td colSpan={2}>{f.detail}</td></tr>}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}

// ---------------- App ----------------
export default function App() {
  const [tab, setTab] = useState('projects')
  const [proj, setProjRaw] = useState(() => ({
    templateId: TEMPLATES[0].id,
    params: defaultParams(TEMPLATES[0]),
    overrides: {},
    selectedGroup: null,
  }))
  const [jnt, setJntRaw] = useState({
    jointId: 'mortise',
    stockA: { t: 0.75, w: 2.5 },
    stockB: { t: 1.5, w: 1.5 },
    exploded: 0.6,
  })
  const setProj = (patch) => setProjRaw((s) => ({ ...s, ...patch }))
  const setJnt = (patch) => setJntRaw((s) => ({ ...s, ...patch }))

  const parts = useMemo(() => {
    const tpl = templateById(proj.templateId)
    const base = tpl.build(proj.params)
    return base.map((p) => {
      const ov = proj.overrides[p.group]
      if (!ov?.dims) return p
      return { ...p, size: applyDims(p.size, ov.dims) }
    })
  }, [proj.templateId, proj.params, proj.overrides])

  const joint = jointById(jnt.jointId)
  const jointParts = useMemo(
    () => joint.preview(jnt.stockA.t, jnt.stockA.w, jnt.stockB.t, jnt.stockB.w),
    [jnt.jointId, jnt.stockA, jnt.stockB],
  )

  const projState = { ...proj, parts }

  return (
    <div className="app">
      <aside className="sidebar">
        <header>
          <h1>🪵 WoodShop 3D</h1>
          <nav>
            <button className={tab === 'projects' ? 'active' : ''} onClick={() => setTab('projects')}>Projects</button>
            <button className={tab === 'joints' ? 'active' : ''} onClick={() => setTab('joints')}>Joints</button>
          </nav>
        </header>
        <div className="panel">
          {tab === 'projects'
            ? <ProjectsPanel state={projState} set={setProj} goToJoint={(id) => { setJnt({ jointId: id }); setTab('joints') }} />
            : <JointsPanel state={jnt} set={setJnt} />}
        </div>
      </aside>
      <main className="viewport">
        {tab === 'projects'
          ? <ProjectViewer parts={parts} selectedGroup={proj.selectedGroup} onSelectGroup={(g) => setProj({ selectedGroup: proj.selectedGroup === g ? null : g })} />
          : <JointViewer parts={jointParts} exploded={jnt.exploded} />}
        <div className="viewport-hud">
          {tab === 'projects'
            ? 'Drag to orbit · scroll to zoom · click a part to highlight it'
            : `${joint.name} — drag to orbit · use the Explode slider to see how it goes together`}
        </div>
      </main>
    </div>
  )
}
