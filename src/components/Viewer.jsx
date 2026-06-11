import React, { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Edges, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

const COLORS = {
  A: '#cfa169',
  B: '#8c6239',
  accent: '#c8cdd4',
  selected: '#e8b54a',
}

function WoodBox({ size, pos, color, selected, onClick }) {
  return (
    <mesh position={pos} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={selected ? COLORS.selected : color} roughness={0.75} metalness={0.05} />
      <Edges color={selected ? '#7a4a00' : '#3a2a18'} threshold={20} />
    </mesh>
  )
}

function Prism({ pts, depth, pos, color }) {
  const geom = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1])
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    return g
  }, [JSON.stringify(pts), depth])
  return (
    <mesh geometry={geom} position={pos} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} side={THREE.DoubleSide} />
      <Edges color="#3a2a18" threshold={20} />
    </mesh>
  )
}

function Cyl({ r, h, pos, rot, color }) {
  return (
    <mesh position={pos} rotation={rot || [0, 0, 0]} castShadow>
      <cylinderGeometry args={[r, r, h, 20]} />
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.3} />
    </mesh>
  )
}

function SceneChrome({ size = 40 }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[18, 30, 14]} intensity={1.1} castShadow />
      <directionalLight position={[-14, 18, -10]} intensity={0.35} />
      <gridHelper args={[size, size, '#b9a98f', '#ddd2c0']} position={[0, -0.01, 0]} />
    </>
  )
}

// ---- Project scene: an assembly of boxes ----
export function ProjectViewer({ parts, selectedGroup, onSelectGroup }) {
  const maxDim = useMemo(() => {
    let m = 12
    for (const p of parts) {
      m = Math.max(m, Math.abs(p.pos[0]) + p.size[0], p.pos[1] + p.size[1], Math.abs(p.pos[2]) + p.size[2])
    }
    return m
  }, [parts])
  return (
    <Canvas shadows camera={{ position: [maxDim * 1.2, maxDim * 0.9, maxDim * 1.2], fov: 40, near: 0.1, far: 2000 }}>
      <SceneChrome size={Math.ceil(maxDim * 2.2)} />
      {parts.map((p, i) => (
        <WoodBox
          key={i}
          size={p.size}
          pos={p.pos}
          color={i % 2 === 0 ? COLORS.A : '#c19258'}
          selected={selectedGroup === p.group}
          onClick={(e) => { e.stopPropagation(); onSelectGroup(p.group) }}
        />
      ))}
      <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={maxDim * 2.5} blur={2.2} far={20} />
      <OrbitControls makeDefault target={[0, maxDim * 0.35, 0]} />
    </Canvas>
  )
}

// ---- Joint scene: boxes / prisms / cylinders with exploded-view support ----
export function JointViewer({ parts, exploded }) {
  return (
    <Canvas shadows camera={{ position: [10, 8, 11], fov: 38, near: 0.1, far: 500 }}>
      <SceneChrome size={24} />
      {parts.map((p, i) => {
        const e = p.expl || [0, 0, 0]
        const pos = [p.pos[0] + e[0] * exploded, p.pos[1] + e[1] * exploded, p.pos[2] + e[2] * exploded]
        const color = p.piece === 'accent' ? COLORS.accent : COLORS[p.piece] || COLORS.A
        if (p.type === 'prism') return <Prism key={i} pts={p.pts} depth={p.depth} pos={pos} color={p.piece === 'accent' ? '#43301d' : color} />
        if (p.type === 'cyl') return <Cyl key={i} r={p.r} h={p.h} pos={pos} rot={p.rot} color={color} />
        return <WoodBox key={i} size={p.size} pos={pos} color={color} />
      })}
      <ContactShadows position={[0, 0, 0]} opacity={0.3} scale={30} blur={2.5} far={12} />
      <OrbitControls makeDefault target={[0, 1.5, 0]} />
    </Canvas>
  )
}
