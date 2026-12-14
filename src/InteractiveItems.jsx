import { memo, useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Html } from '@react-three/drei'
import * as THREE from 'three'
import { Cyl, Sph } from './parts'

const PINK = '#ff8fab'

/* ---------- pearl-pink ring hotspot ---------- */
export const Hotspot = memo(function Hotspot({ position = [0, 0, 0], label, onClick, hit = 0.42, delay = 0 }) {
  const ring = useRef()
  const pulse = useRef()
  const hover = useRef(false)
  const labelRef = useRef(null)
  const setHover = (value) => {
    hover.current = value
    document.body.style.cursor = value ? 'pointer' : 'auto'
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(performance.now() / 1000 * 2.4 + delay) * 0.07 + (value ? 0.3 : 0))
    if (labelRef.current) labelRef.current.style.display = value ? '' : 'none'
  }

  useEffect(() => () => { document.body.style.cursor = 'auto' }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + delay
    ring.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.07 + (hover.current ? 0.3 : 0))
    const k = (t * 0.6) % 1
    pulse.current.scale.setScalar(1 + k * 1.2)
    pulse.current.material.opacity = 0.5 * (1 - k)
  })

  return (
    <Billboard position={position}>
      <mesh ref={ring} renderOrder={20}>
        <ringGeometry args={[0.11, 0.15, 40]} />
        <meshBasicMaterial color={PINK} depthTest={false} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh renderOrder={20}>
        <circleGeometry args={[0.05, 24]} />
        <meshBasicMaterial color="#fff0f5" depthTest={false} transparent opacity={0.95} />
      </mesh>
      <mesh ref={pulse} renderOrder={19}>
        <ringGeometry args={[0.11, 0.125, 40]} />
        <meshBasicMaterial color={PINK} depthTest={false} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh
        onClick={(e) => { e.stopPropagation(); onClick?.() }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
        onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[hit, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
      </mesh>
      <Html center position={[0, 0.34, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
        <div ref={labelRef} className="hs-label" style={{ display: 'none' }}>{label}</div>
      </Html>
      <Html center style={{ width: 44, height: 44, pointerEvents: 'auto' }} zIndexRange={[30, 0]}>
        <button
          className="hotspot-accessible-target"
          type="button"
          aria-label={label}
          title={label}
          onClick={(event) => { event.stopPropagation(); onClick?.() }}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
        />
      </Html>
    </Billboard>
  )
})

/* ---------- fluffy maltipoo puppy ---------- */
const FLUFF = '#fbeedd'
const TAN = '#f0d9bc'

export const Puppy = memo(function Puppy({ position = [0.5, 0, -0.5], onPet }) {
  const body = useRef()
  const tail = useRef()
  const headRef = useRef()
  const hop = useRef(0)
  const root = useRef()
  const pats = useRef(0)
  const spin = useRef(0)
  const [hearts, setHearts] = useState([])

  const pet = () => {
    pats.current += 1
    hop.current = 1
    if (pats.current === 5 || pats.current === 10) spin.current = 1.8
    const id = Date.now()
    const batch = [0, 1, 2].map((i) => ({ id: id + i, dx: (i - 1) * 22 + Math.random() * 10 }))
    setHearts((h) => [...h, ...batch].slice(-9))
    setTimeout(() => setHearts((h) => h.filter((x) => !batch.includes(x))), 1500)
    onPet()
  }

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    hop.current = Math.max(0, hop.current - dt * 1.3)
    const previousSpin = spin.current
    spin.current = Math.max(0, spin.current - dt)
    if (root.current && previousSpin > 0) root.current.rotation.y += (dt / 1.8) * Math.PI * 2
    const h = hop.current
    body.current.position.y = Math.abs(Math.sin((1 - h) * Math.PI * 2.5)) * 0.22 * Math.min(1, h * 2.5) * (h > 0 ? 1 : 0)
    body.current.scale.y = 1 + Math.sin(t * 2) * 0.015
    tail.current.rotation.z = Math.sin(t * (h > 0 ? 24 : 9)) * (h > 0 ? 0.8 : 0.45)
    headRef.current.rotation.z = Math.sin(t * 0.7) * 0.08
  })

  return (
    <group ref={root} position={position} rotation={[0, Math.PI / 4, 0]}>
      <group ref={body}>
        <Sph p={[0, 0.26, 0]} r={0.22} s={[0.85, 0.8, 1.2]} c={FLUFF} />
        <Sph p={[0, 0.27, 0.18]} r={0.16} c={FLUFF} />
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <group key={`${sx}${sz}`}>
              <Cyl p={[sx * 0.11, 0.09, sz * 0.14]} r={0.05} h={0.18} c={FLUFF} seg={8} />
              <Sph p={[sx * 0.11, 0.025, sz * 0.14 + 0.02]} r={0.06} s={[1, 0.7, 1.2]} c={FLUFF} seg={8} />
            </group>
          ))
        )}
        <group ref={tail} position={[0, 0.34, -0.27]}>
          <Sph p={[0, 0.08, -0.02]} r={0.075} s={[0.8, 1.4, 0.8]} c={FLUFF} seg={10} />
        </group>
        <group ref={headRef} position={[0, 0.46, 0.27]}>
          <Sph r={0.17} c={FLUFF} />
          <Sph p={[0, 0.13, -0.02]} r={0.1} c={FLUFF} seg={10} />
          <Sph p={[0, -0.04, 0.14]} r={0.08} s={[1, 0.8, 1]} c="#fff7ee" seg={10} />
          <Sph p={[0, -0.005, 0.215]} r={0.028} c="#3a2a2a" seg={8} cast={false} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Sph p={[s * 0.07, 0.04, 0.15]} r={0.022} c="#2a1d1d" seg={8} cast={false} />
              <Sph p={[s * 0.16, -0.03, -0.01]} r={0.09} s={[0.7, 1.35, 0.8]} c={TAN} seg={10} />
            </group>
          ))}
        </group>
        <Cyl p={[0, 0.38, 0.19]} r={0.115} h={0.035} c={PINK} seg={12} rot={[0.5, 0, 0]} />
      </group>

      {hearts.map((h) => (
        <Html key={h.id} position={[0, 0.8, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
          <span className="heart" style={{ '--dx': `${h.dx}px` }}>♡</span>
        </Html>
      ))}

      <mesh position={[0, 0.3, 0.05]} onClick={(e) => { e.stopPropagation(); pet() }}>
        <sphereGeometry args={[0.42, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Hotspot position={[0, 0.95, 0]} label="Pet Puppy" onClick={pet} hit={0.3} delay={2.1} />
    </group>
  )
})
