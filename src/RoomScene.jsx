import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, OrthographicCamera, Line, Billboard, Text, ContactShadows, Html } from '@react-three/drei'
import * as THREE from 'three'
import espressoUrl from './assets/espresso.mp3'
import { B, RB, Cyl, Sph, Disc } from './parts'
import { Hotspot, Puppy } from './InteractiveItems'
import Avatar from './Avatar'
import { LIGHT_KEYS } from './portfolioData'

const WALL_H = 4.2
const GOLD = '#e6be8a'
const CREAM = '#fff1e6'
const PASTELS = ['#f4acb7', '#cdb4db', '#b7d3c0', '#ffcba4', '#ffd6e0', '#bde0fe', '#fff1e6']

/* ---------- shared mutable lighting state (read by lamps, screens, fairy lights) ---------- */
const KEYS = LIGHT_KEYS.map((k) => ({ ...k, amb: new THREE.Color(k.amb), sun: new THREE.Color(k.sun), top: new THREE.Color(k.top), bot: new THREE.Color(k.bot) }))
const makeEnv = () => ({ amb: new THREE.Color(), sun: new THREE.Color(), top: new THREE.Color(), bot: new THREE.Color(), ai: 1, si: 1, lamp: 0, dark: 0 })

const _v = new THREE.Vector3()
const viewDir = (cam) => _v.set(0, 0, -1).applyQuaternion(cam.quaternion)

function sample(t, o) {
  let i = 0
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].h) i++
  const a = KEYS[i], b = KEYS[i + 1]
  const k = THREE.MathUtils.clamp((t - a.h) / (b.h - a.h), 0, 1)
  const s = k
  o.amb.copy(a.amb).lerp(b.amb, s)
  o.sun.copy(a.sun).lerp(b.sun, s)
  o.top.copy(a.top).lerp(b.top, s)
  o.bot.copy(a.bot).lerp(b.bot, s)
  for (const n of ['ai', 'si', 'lamp', 'dark']) o[n] = a[n] + (b[n] - a[n]) * s
}

// Shared glowing materials, mutated per frame by <Lighting />
const M = {
  lantern: new THREE.MeshStandardMaterial({ color: '#ffd166', emissive: '#ffd166', roughness: 0.9 }),
  fairyA: new THREE.MeshStandardMaterial({ color: '#fff1e6', emissive: '#ffd9a8' }),
  fairyB: new THREE.MeshStandardMaterial({ color: '#ffd6e0', emissive: '#ff9fbd' }),
  screen: new THREE.MeshStandardMaterial({ color: '#fff0f5', emissive: '#ffe3ec', roughness: 0.4 }),
  tv: new THREE.MeshStandardMaterial({ color: '#ffc8dd', emissive: '#ffc8dd', roughness: 0.4 }),
  mushroom: new THREE.MeshStandardMaterial({ color: '#ffd6e0', emissive: '#ff9fbd', roughness: 0.6 }),
  cityWin: new THREE.MeshBasicMaterial({ color: '#ffe8a3', transparent: true, opacity: 0, depthWrite: false }),
  city1: new THREE.MeshBasicMaterial({ color: '#b794c4' }),
  city2: new THREE.MeshBasicMaterial({ color: '#d7bfe0' }),
  star: new THREE.MeshBasicMaterial({ color: '#fff6e8', transparent: true, opacity: 0, depthWrite: false }),
}
// Wall materials fade out when the camera is on their outer side, so the interior is never blocked
const wallMat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, transparent: true, side: THREE.FrontSide })
const WALL = { back: wallMat('#fff6ee'), left: wallMat('#fff6ee'), baseB: wallMat('#d8a7b1'), baseL: wallMat('#d8a7b1') }
const C = { day1: new THREE.Color('#b794c4'), night1: new THREE.Color('#2b1d40'), day2: new THREE.Color('#d7bfe0'), night2: new THREE.Color('#3d2a55') }
const SKY_GRADIENT = { top: new THREE.Color('#2b2d42'), mid: new THREE.Color('#cdb4db'), low: new THREE.Color('#ffafcc'), a: new THREE.Color(), b: new THREE.Color(), c: new THREE.Color() }

/* ---------- camera rig: locked isometric angle, limited zoom and pan ---------- */
function Rig() {
  const size = useThree((s) => s.size)
  const camera = useThree((s) => s.camera)
  const ctl = useRef()
  const base = Math.min(size.width / 13, size.height / 11.5)
  useEffect(() => { camera.zoom = base; camera.updateProjectionMatrix() }, [base, camera])
  const lo = useMemo(() => new THREE.Vector3(-1.5, 1.2, -1.5), [])
  const hi = useMemo(() => new THREE.Vector3(1.5, 2.2, 1.5), [])
  const preset = useRef(null)
  useEffect(() => {
    const onPreset = (event) => { preset.current = event.detail }
    window.addEventListener('room-camera-preset', onPreset)
    return () => window.removeEventListener('room-camera-preset', onPreset)
  }, [])
  useFrame(() => {
    const c = ctl.current
    if (!c) return
    if (preset.current) {
      const { target, offset } = preset.current
      const nextTarget = new THREE.Vector3(...target)
      const nextPosition = nextTarget.clone().add(new THREE.Vector3(...offset))
      c.target.lerp(nextTarget, 0.045)
      camera.position.lerp(nextPosition, 0.045)
      if (c.target.distanceTo(nextTarget) < 0.025) preset.current = null
      c.update()
    }
    const d = c.target.clone().clamp(lo, hi).sub(c.target) // keep the room framed
    if (d.lengthSq() > 0) { c.target.add(d); camera.position.add(d) }
  })
  return (
    <>
      <OrthographicCamera makeDefault position={[10, 9, 10]} zoom={base} near={-60} far={120} />
      <OrbitControls ref={ctl} makeDefault target={[0, 1.6, 0]} enableRotate enableDamping dampingFactor={0.1} rotateSpeed={0.7}
        maxPolarAngle={Math.PI / 2.15} minPolarAngle={0.35} zoomSpeed={0.6} minZoom={base * 0.85} maxZoom={base * 2.2} />
    </>
  )
}

/* ---------- lights, sky, skyline ---------- */
function Lighting({ timeRef, env }) {
  const camera = useThree((st) => st.camera)
  const skyGroup = useRef(), hemi = useRef()
  const amb = useRef(), sun = useRef(), skyGeo = useRef(), disc = useRef(), discMat = useRef(), glow = useRef(), lamp1 = useRef(), lamp2 = useRef()
  const buildings = useMemo(() => {
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const make = (z, topMin, topMax, x0, x1) => {
      const out = []
      for (let x = x0; x < x1; ) {
        const w = 0.55 + rnd() * 0.4, top = topMin + rnd() * (topMax - topMin)
        const wins = []
        for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) if (rnd() > 0.45) wins.push([(c - 0.5) * w * 0.5, top - 0.18 - r * 0.2])
        out.push({ x: x + w / 2, w, top, z, wins })
        x += w + 0.05
      }
      return out
    }
    return { near: make(-4.72, -0.9, 0.8, -3.68, -1.32), far: make(-4.78, -1.4, 0.2, -3.68, -1.32) }
  }, [])
  const skyColors = useMemo(() => new Float32Array(18), [])
  const stars = useMemo(() => Array.from({ length: 28 }, (_, i) => [-3.65 + ((i * 37) % 23) / 10, 1.35 + ((i * 53) % 20) / 10]), [])

  useFrame(() => {
    const t = timeRef.current
    sample(t, env)
    amb.current.color.copy(env.amb); amb.current.intensity = env.ai
    hemi.current.color.copy(env.amb); hemi.current.intensity = 0.32 * (1 - env.dark * 0.55)
    skyGroup.current.visible = viewDir(camera).z < -0.25 && viewDir(camera).x < 0.4 // window view only makes sense from the front
    sun.current.color.copy(env.sun); sun.current.intensity = env.si
    const day = t >= 6 && t < 18
    const p = day ? (t - 6) / 12 : (((t - 18) % 24) + 24) % 24 / 12
    const a = Math.PI * p
    sun.current.position.set(-8, 3 + 7 * Math.sin(a), 5 - 9 * Math.cos(a))
    disc.current.position.set(THREE.MathUtils.lerp(-3.55, -1.45, p), 1.35 + 1.9 * Math.sin(a), -4.72)
    discMat.current.color.set(day ? '#fff3cf' : '#fff6ee').lerp(env.sun, day ? 0.35 : 0)
    const col = skyGeo.current
    const skyTop = SKY_GRADIENT.a.copy(SKY_GRADIENT.top).lerp(env.top, 0.2)
    const skyMid = SKY_GRADIENT.b.copy(SKY_GRADIENT.mid).lerp(env.top, 0.18)
    const skyLow = SKY_GRADIENT.c.copy(SKY_GRADIENT.low).lerp(env.bot, 0.15)
    col.setXYZ(0, skyTop.r, skyTop.g, skyTop.b); col.setXYZ(1, skyTop.r, skyTop.g, skyTop.b)
    col.setXYZ(2, skyMid.r, skyMid.g, skyMid.b); col.setXYZ(3, skyMid.r, skyMid.g, skyMid.b)
    col.setXYZ(4, skyLow.r, skyLow.g, skyLow.b); col.setXYZ(5, skyLow.r, skyLow.g, skyLow.b)
    col.needsUpdate = true
    glow.current.material.opacity = 0.18 + env.dark * 0.35
    M.city1.color.copy(C.day1).lerp(C.night1, env.dark)
    M.city2.color.copy(C.day2).lerp(C.night2, env.dark)
    M.cityWin.opacity = env.dark * 0.95
    M.star.opacity = Math.max(0, env.dark - 0.5) * 2
    M.lantern.emissiveIntensity = 0.12 + env.lamp * 0.95
    M.fairyA.emissiveIntensity = 0.25 + env.dark * 2.4
    M.fairyB.emissiveIntensity = 0.25 + env.dark * 2.4
    M.screen.emissiveIntensity = 0.55 + env.dark * 0.3
    M.tv.emissiveIntensity = 0.5 + env.dark * 0.5
    M.mushroom.emissiveIntensity = 0.1 + env.lamp * 1.1
    lamp1.current.intensity = env.lamp * 14
    lamp2.current.intensity = env.lamp * 3.5
  })

  return (
    <>
      <ambientLight ref={amb} />
      <hemisphereLight ref={hemi} args={['#fff1e6', '#ffd6e0', 0.3]} />
      <directionalLight ref={sun} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={1} shadow-camera-far={40} />
      <pointLight ref={lamp1} position={[4.15, 1.65, -2.55]} color="#ffd0bf" distance={9} decay={2} />
      <pointLight position={[2.6, 2.5, -3.1]} color="#ffe0c7" intensity={0.65} distance={5} decay={2} />
      <pointLight position={[1.5, 1.55, -1.8]} color="#ffd166" intensity={0.7} distance={4.5} decay={2} />
      <pointLight position={[-1.65, 1.35, -3.5]} color="#ffb887" intensity={0.55} distance={2.5} decay={2} />
      <pointLight ref={lamp2} position={[-1.65, 1.35, -3.5]} color="#ffd6e0" distance={3.5} decay={2} />

      {/* sky behind the window */}
      <group ref={skyGroup}>
      <mesh position={[-2.5, 2.35, -4.76]}>
        <planeGeometry args={[2.32, 2.12, 1, 2]}>
          <bufferAttribute ref={skyGeo} attach="attributes-color" args={[skyColors, 3]} />
        </planeGeometry>
        <meshBasicMaterial vertexColors />
      </mesh>
      <mesh ref={glow} position={[-2.5, 1.4, -4.74]} scale={[1.0, 0.45, 1]}>
        <circleGeometry args={[1.2, 24]} />
        <meshBasicMaterial color="#ff8fab" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={disc} rotation={[0, 0, 0]}>
        <circleGeometry args={[0.38, 24]} />
        <meshBasicMaterial ref={discMat} />
      </mesh>
      {stars.map(([x, y], i) => (
        <mesh key={i} position={[x, y, -8.85]} material={M.star}><circleGeometry args={[0.025 + (i % 3) * 0.01, 6]} /></mesh>
      ))}
      {[...buildings.far, ...buildings.near].map((b, i) => {
        const h = b.top + 4
        const far = b.z < -7
        return (
          <group key={i}>
            <mesh position={[b.x, b.top - h / 2 + 2.35, b.z]} material={far ? M.city2 : M.city1}><boxGeometry args={[b.w, h, 0.02]} /></mesh>
            {!far && b.wins.map(([dx, y], j) => (
              <mesh key={j} position={[b.x + dx, y + 2.35, b.z + 0.02]} material={M.cityWin}><planeGeometry args={[0.09, 0.11]} /></mesh>
            ))}
          </group>
        )
      })}
      </group>
    </>
  )
}

/* ---------- walls, floor, window ---------- */
function Shell() {
  const camera = useThree((st) => st.camera)
  const backDeco = useRef()
  useFrame(() => {
    const d = viewDir(camera)
    const fade = (v) => 1 - THREE.MathUtils.smoothstep(v, -0.05, 0.3) // 1 = camera inside, 0 = camera behind the wall
    const set = (m, o) => { m.opacity = o; m.visible = o > 0.02; m.depthWrite = o > 0.95 }
    const ob = fade(d.z), ol = fade(d.x)
    set(WALL.back, ob); set(WALL.baseB, ob); set(WALL.left, ol); set(WALL.baseL, ol)
    backDeco.current.visible = ob > 0.4
  })
  const planks = ['#c89666', '#b98255', '#d0a071', '#bd895e']
  const Wb = (props) => <B cast={false} m={WALL.back} {...props} />
  const Wl = (props) => <B cast={false} m={WALL.left} {...props} />
  return (
    <group>
      <B p={[0, -0.45, 0]} s={[8.4, 0.5, 8.4]} c="#b98255" />
      {Array.from({ length: 16 }, (_, i) => (
        <B key={i} p={[-3.75 + i * 0.5, -0.1, 0]} s={[0.49, 0.2, 8]} c={planks[i % 4]} cast={false} />
      ))}
      {Array.from({ length: 8 }, (_, i) => <B key={`seam-${i}`} p={[0, 0.006, -3.5 + i]} s={[8.1, 0.008, 0.012]} c="#9e6b49" cast={false} />)}
      {/* back wall (z = -4) with a window opening x -3.7..-1.3, y 1.25..3.45 */}
      <Wb p={[0, 0.625, -4.1]} s={[8.4, 1.25, 0.2]} />
      <Wb p={[0, 3.825, -4.1]} s={[8.4, 0.75, 0.2]} />
      <Wb p={[-3.85, 2.35, -4.1]} s={[0.3, 2.2, 0.2]} />
      <Wb p={[1.35, 2.35, -4.1]} s={[5.3, 2.2, 0.2]} />
      {/* left wall (x = -4) */}
      <Wl p={[-4.1, WALL_H / 2, 0]} s={[0.2, WALL_H, 8]} />
      {/* baseboards */}
      <B p={[0, 0.07, -3.96]} s={[8, 0.14, 0.06]} m={WALL.baseB} cast={false} />
      <B p={[-3.96, 0.07, 0]} s={[0.06, 0.14, 8]} m={WALL.baseL} cast={false} />
      <group ref={backDeco}>
      {/* window frame, mullions, glass */}
      {[[0, 1.25, 2.4, 0.1], [0, 3.45, 2.4, 0.1]].map(([, y, w, h], i) => <B key={i} p={[-2.5, y, -3.95]} s={[w + 0.2, h, 0.14]} c="#fffdfb" cast={false} />)}
      {[-3.7, -1.3].map((x) => <B key={x} p={[x, 2.35, -3.95]} s={[0.1, 2.3, 0.14]} c="#fffdfb" cast={false} />)}
      <B p={[-2.5, 2.35, -3.97]} s={[0.07, 2.2, 0.08]} c="#fffdfb" cast={false} />
      <B p={[-2.5, 2.35, -3.97]} s={[2.4, 0.07, 0.08]} c="#fffdfb" cast={false} />
      <B p={[-2.5, 1.2, -3.85]} s={[2.7, 0.07, 0.3]} c="#fffdfb" cast={false} />
      <B p={[-2.5, 2.35, -3.99]} s={[2.4, 2.2, 0.01]} c="#ffffff" o={0.07} cast={false} />
      {/* sheer curtains + rod */}
      {[-3.55, -1.45].map((x, ci) => (
        <group key={x}>
          {[-0.2, 0, 0.2].map((dx, i) => (
            <B key={i} p={[x + dx, 2.3, -3.82 + (i % 2) * 0.05]} s={[0.2, 2.7, 0.03]} c={ci ? '#f8e1f4' : '#ffd6e0'} o={0.7} cast={false} />
          ))}
        </group>
      ))}
      <Cyl p={[-2.5, 3.72, -3.82]} r={0.025} h={2.9} c={GOLD} rot={[0, 0, Math.PI / 2]} seg={8} cast={false} />
      {[-3.95, -1.05].map((x) => <Sph key={x} p={[x, 3.72, -3.82]} r={0.05} c={GOLD} seg={8} cast={false} />)}
      </group>
    </group>
  )
}

/* ---------- fairy lights ---------- */
function Fairy({ from, to, n = 10, sag = 0.18 }) {
  const pts = useMemo(() => Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n
    return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - sag * 4 * u * (1 - u), from[2] + (to[2] - from[2]) * u]
  }), [from, to, n, sag])
  return (
    <group>
      <Line points={pts} color="#d9b99b" lineWidth={1} />
      {pts.map((p, i) => <Sph key={i} p={p} r={0.04} seg={8} cast={false} m={i % 2 ? M.fairyA : M.fairyB} />)}
    </group>
  )
}

/* ---------- furniture ---------- */
function Desk({ onOpen }) {
  const code = [[-0.28, 0.17, 0.5, '#ffb3c6'], [-0.15, 0.1, 0.35, '#cdb4db'], [-0.2, 0.03, 0.55, '#b7d3c0'], [-0.12, -0.04, 0.3, '#ffcba4'], [-0.22, -0.11, 0.45, '#ffb3c6'], [-0.18, -0.18, 0.4, '#bde0fe']]
  return (
    <group>
      <B p={[-2.5, 0.78, -3.5]} s={[2.2, 0.07, 0.9]} c="#f1dcc4" />
      {[[-3.5, -3.85], [-1.5, -3.85], [-3.5, -3.15], [-1.5, -3.15]].map(([x, z], i) => <Cyl key={i} p={[x, 0.38, z]} r={0.04} h={0.76} c="#e8cfb0" seg={8} />)}
      <B p={[-1.75, 0.52, -3.5]} s={[0.7, 0.4, 0.8]} c="#f6e6d2" />
      <B p={[-1.75, 0.52, -3.09]} s={[0.6, 0.12, 0.02]} c={GOLD} />
      <B p={[-1.8, 0.64, -3.12]} s={[0.54, 0.08, 0.44]} c="#cdb4db" />
      <B p={[-1.8, 0.7, -3.12]} s={[0.5, 0.06, 0.4]} c="#faedcd" />
      {/* monitor */}
      <B p={[-2.75, 0.84, -3.72]} s={[0.5, 0.04, 0.3]} c="#fff7fa" />
      <B p={[-2.75, 1.05, -3.75]} s={[0.07, 0.4, 0.05]} c="#fff7fa" />
      <B p={[-2.75, 1.4, -3.75]} s={[1.1, 0.68, 0.06]} c="#ffc2d1" />
      <B p={[-2.75, 1.4, -3.715]} s={[1.0, 0.58, 0.02]} m={M.screen} cast={false} />
      {code.map(([dx, dy, w, c], i) => <B key={i} p={[-2.75 + dx + w / 2 - 0.2, 1.4 + dy, -3.7]} s={[w, 0.03, 0.01]} c={c} cast={false} />)}
      {/* speakers */}
      {[-3.5, -2.0].map((x) => (
        <group key={x}>
          <RB p={[x, 1.0, -3.72]} s={[0.22, 0.4, 0.22]} c="#fff7fa" r={0.04} />
          <Disc p={[x, 0.93, -3.6]} r={0.07} c="#f4acb7" />
          <Disc p={[x, 1.1, -3.6]} r={0.035} c="#f4acb7" />
        </group>
      ))}
      <Cyl p={[-2.75, 0.93, -3.3]} r={[0.12, 0.1]} h={0.16} c="#e6be8a" seg={12} />
      <Sph p={[-2.75, 1.06, -3.3]} r={0.14} s={[1, 0.12, 0.7]} c="#ffd6ba" seg={10} />
      <Sph p={[-2.85, 1.12, -3.3]} r={0.035} c="#4a3036" seg={8} />
      <Sph p={[-2.65, 1.12, -3.3]} r={0.035} c="#4a3036" seg={8} />
      <B p={[-2.84, 1.16, -3.3]} s={[0.08, 0.09, 0.05]} c="#ffd6ba" rot={[0, 0, -0.35]} cast={false} />
      <B p={[-2.66, 1.16, -3.3]} s={[0.08, 0.09, 0.05]} c="#ffd6ba" rot={[0, 0, 0.35]} cast={false} />
      {/* keyboard + mouse */}
      <RB p={[-2.5, 0.84, -3.3]} s={[0.72, 0.04, 0.24]} c="#fff7fa" r={0.02} />
      {Array.from({ length: 12 }, (_, i) => (
        <B key={i} p={[-2.8 + (i % 6) * 0.11, 0.875, -3.35 + Math.floor(i / 6) * 0.1]} s={[0.09, 0.02, 0.08]} c={i % 5 === 0 ? '#f4acb7' : '#ffeef3'} cast={false} />
      ))}
      <RB p={[-1.95, 0.84, -3.3]} s={[0.1, 0.04, 0.15]} c="#ffc2d1" r={0.04} />
      {/* mushroom lamp */}
      <Cyl p={[-1.65, 0.97, -3.72]} r={[0.04, 0.06]} h={0.3} c="#fff1e6" seg={10} />
      <mesh position={[-1.65, 1.12, -3.72]} castShadow material={M.mushroom}><sphereGeometry args={[0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {/* mug + tulips on desk */}
      <Cyl p={[-3.1, 0.88, -3.35]} r={0.05} h={0.1} c="#ffd6e0" seg={10} />
      <Pot p={[-3.4, 0.82, -3.3]} c="#ffd6e0" s={0.55} tulips />
      <Hotspot position={[-2.75, 2.0, -3.5]} label="Projects" onClick={() => onOpen('projects')} />
    </group>
  )
}

function Chair() {
  return (
    <group position={[-2.5, 0, -2.5]} rotation={[0, Math.PI, 0]}>
      <RB p={[0, 0.45, 0]} s={[0.66, 0.12, 0.62]} c={CREAM} r={0.05} />
      <RB p={[0, 0.95, -0.3]} s={[0.62, 0.7, 0.1]} c={CREAM} r={0.05} />
      <Cyl p={[0, 0.22, 0]} r={0.04} h={0.4} c="#e8cfb0" seg={8} />
      {[0, 1, 2, 3, 4].map((i) => (
        <B key={i} p={[Math.sin((i * 2 * Math.PI) / 5) * 0.2, 0.04, Math.cos((i * 2 * Math.PI) / 5) * 0.2]} s={[0.07, 0.06, 0.4]} rot={[0, (i * 2 * Math.PI) / 5, 0]} c="#e8cfb0" />
      ))}
    </group>
  )
}

function Sofa() {
  const blush = '#e07a8f'
  return (
      <group position={[2.75, 0, -3.45]}>
      <RB p={[0, 0.2, 0]} s={[2.4, 0.4, 1.0]} c={blush} r={0.1} />
      <RB p={[0, 0.7, -0.4]} s={[2.4, 0.9, 0.25]} c={blush} r={0.12} />
      {[-1, 1].map((s) => <RB key={s} p={[s * 1.1, 0.4, 0.02]} s={[0.26, 0.7, 1.0]} c="#d86f86" r={0.12} />)}
      {[-0.5, 0.5].map((x, i) => <RB key={x} p={[x, 0.51, 0.1]} s={[0.92, 0.22, 0.75]} c={i ? '#f1e8c8' : '#f4a582'} r={0.09} />)}
      {[-0.82, 0, 0.78].map((x, i) => <RB key={x} p={[x, 0.82, -0.12]} s={[0.46, 0.42, 0.14]} c={['#fff1e6', '#ffd6ba', '#ccd5ae'][i]} r={0.07} rot={[0.15, i ? -0.3 : 0.3, i ? -0.1 : 0.1]} />)}
      <RB p={[-1.08, 0.72, 0.12]} s={[0.32, 0.16, 0.72]} c="#cdb4db" r={0.08} rot={[0.12, 0, -0.12]} />
      <RB p={[-1.08, 0.58, 0.27]} s={[0.34, 0.08, 0.4]} c="#b79caf" r={0.05} rot={[0.1, 0, -0.12]} />
      {[-1.1, 1.1].map((x) => <B key={x} p={[x, -0.02, 0.4]} s={[0.1, 0.04, 0.1]} c="#e6be8a" />)}
      <Boucle />
    </group>
  )
}

function Boucle() {
  const bumps = useMemo(() => Array.from({ length: 46 }, (_, i) => {
    const f = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1
    return i < 26 ? [(f(1) - 0.5) * 1.8, 0.62, 0.1 + (f(2) - 0.5) * 0.65] : [(f(3) - 0.5) * 2.1, 0.35 + f(4) * 0.8, -0.27]
  }), [])
  return bumps.map((p, i) => <Sph key={i} p={p} r={0.045} s={[1, 0.7, 1]} c={i % 3 ? '#f7b9c2' : '#f2a1ae'} seg={6} cast={false} />)
}

function CoffeeSteam() {
  const steam = useRef([])
  useFrame(({ clock }) => steam.current.forEach((particle, i) => {
    if (!particle) return
    const phase = (clock.elapsedTime * 0.45 + i / 3) % 1
    particle.position.y = 0.62 + phase * 0.34
    particle.position.x = -0.35 + Math.sin(clock.elapsedTime * 1.5 + i) * 0.025
    particle.material.opacity = (1 - phase) * 0.38
  }))
  return <>{[0, 1, 2].map((i) => <mesh key={i} ref={(node) => { steam.current[i] = node }} position={[-0.35, 0.62, 0.05]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color="#fff8f3" transparent depthWrite={false} /></mesh>)}</>
}

function CozyBasket() {
  return <group position={[1.05, 0, -2.8]}>
    <Cyl p={[0, 0.2, 0]} r={[0.34, 0.25]} h={0.38} c="#e8c9b8" seg={12} />
    {[0.11, 0.2, 0.29].map((y) => <Cyl key={y} p={[0, y, 0]} r={[0.3 - y * 0.13, 0.27 - y * 0.12]} h={0.025} c="#d7b49f" seg={12} cast={false} />)}
    <Sph p={[0.04, 0.46, 0.02]} r={0.2} s={[1.2, 0.7, 0.9]} c="#f7b9c2" />
    <Sph p={[-0.12, 0.45, 0.09]} r={0.14} c="#fff1e6" />
    <Cyl p={[-0.1, 0.38, 0]} r={0.095} h={0.34} c="#ccd5ae" seg={10} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[0.08, 0.39, 0.05]} r={0.09} h={0.3} c="#cdb4db" seg={10} rot={[0, 0, Math.PI / 2]} />
    {[-0.16, 0.16].map((x) => <RB key={x} p={[x, 0.045, 0.42]} s={[0.16, 0.07, 0.26]} c="#cdb4db" r={0.06} rot={[0, x, 0]} />)}
  </group>
}

function PetBed() {
  return <group position={[1.3, 0, 0.48]}>
    <Cyl p={[0, 0.08, 0]} r={0.42} h={0.12} c="#cdb4db" seg={24} />
    <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.34, 0.075, 8, 24]} /><meshStandardMaterial color="#e07a8f" roughness={0.95} /></mesh>
    <Cyl p={[0.02, 0.14, 0]} r={0.31} h={0.05} c="#fff1e6" seg={20} cast={false} />
    <Cyl p={[-0.09, 0.2, 0.02]} r={0.035} h={0.2} c="#e6be8a" seg={8} rot={[0, 0, Math.PI / 2]} cast={false} />
    <Sph p={[-0.2, 0.2, 0.02]} r={0.06} c="#e6be8a" seg={8} cast={false} />
    <Sph p={[0.02, 0.2, 0.02]} r={0.06} c="#e6be8a" seg={8} cast={false} />
  </group>
}

function RugAndTable() {
  return (
    <group>
      <group position={[1.5, 0, -1.0]}>
        <Cyl p={[0, 0.02, 0]} r={1.55} h={0.04} c="#ffe5ec" seg={32} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2
          return <Cyl key={i} p={[Math.cos(a) * 1.5, 0.02, Math.sin(a) * 1.5]} r={0.42} h={0.04} c="#ffe5ec" seg={14} cast={false} />
        })}
        <Cyl p={[0, 0.045, 0]} r={1.0} h={0.02} c={CREAM} seg={28} cast={false} />
      </group>
      <group position={[1.5, 0, -1.8]}>
        <B p={[0, 0.42, 0]} s={[1.3, 0.05, 0.8]} c="#fdeff2" o={0.45} />
        {[[0, 0.4], [0, -0.4]].map(([, z], i) => <B key={i} p={[0, 0.42, z]} s={[1.32, 0.04, 0.03]} c={GOLD} />)}
        {[[0, -0.65], [0, 0.65]].map(([, x], i) => <B key={i} p={[x, 0.42, 0]} s={[0.03, 0.04, 0.8]} c={GOLD} />)}
        {[[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].map(([x, z], i) => <Cyl key={i} p={[x, 0.2, z]} r={0.025} h={0.4} c={GOLD} seg={8} />)}
      <Cyl p={[-0.35, 0.49, 0.05]} r={[0.055, 0.048]} h={0.1} c="#fff6ee" seg={12} o={0.45} />
      <Cyl p={[-0.35, 0.48, 0.05]} r={[0.044, 0.044]} h={0.045} c="#e07a8f" seg={12} />
      <Cyl p={[-0.35, 0.515, 0.05]} r={[0.043, 0.043]} h={0.025} c="#a3b18a" seg={12} />
      <Cyl p={[-0.32, 0.64, 0.05]} r={0.009} h={0.24} c="#e6be8a" seg={7} rot={[0, 0, -0.12]} />
      <RB p={[-0.35, 0.55, 0.05]} s={[0.13, 0.025, 0.13]} c="#fff1e6" r={0.015} />
        <CoffeeSteam />
      <B p={[0.2, 0.47, -0.05]} s={[0.34, 0.035, 0.24]} c="#e6be8a" rot={[0, 0.3, 0]} />
      <B p={[0.2, 0.495, -0.05]} s={[0.3, 0.025, 0.2]} c="#fff6ee" rot={[0, 0.3, 0]} />
      {[[-0.12, 0.13], [0.18, 0.12], [0.0, -0.13]].map(([x, z], i) => <Sph key={i} p={[0.2 + x, 0.53, -0.05 + z]} r={0.055} s={[1, 0.7, 0.85]} c={['#f4a582', '#cdb4db', '#faedcd'][i]} seg={10} />)}
      <B p={[0.48, 0.48, -0.12]} s={[0.3, 0.025, 0.2]} c="#cdb4db" rot={[0, -0.2, 0]} />
      <B p={[0.42, 0.5, -0.1]} s={[0.23, 0.018, 0.16]} c="#fff1e6" rot={[0, -0.2, 0]} />
      <B p={[0.5, 0.48, 0.12]} s={[0.3, 0.025, 0.2]} c="#e07a8f" rot={[0, 0.15, 0]} />
      <B p={[0.44, 0.5, 0.13]} s={[0.23, 0.018, 0.16]} c="#fff1e6" rot={[0, 0.15, 0]} />
      <Pot p={[0.5, 0.45, 0.15]} c="#faedcd" s={0.4} tulips />
      </group>
    </group>
  )
}

function Books({ x0, y, w, seed = 1 }) {
  const items = useMemo(() => {
    let s = seed * 9301
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const out = []
    for (let x = 0; x < w - 0.12; ) {
      const bw = 0.07 + rnd() * 0.06, bh = 0.38 + rnd() * 0.22
      if (x + bw > w - 0.1) break
      out.push({ x: x + bw / 2, bw, bh, c: PASTELS[Math.floor(rnd() * PASTELS.length)], tilt: rnd() > 0.93 ? 0.18 : 0 })
      x += bw + 0.004
    }
    return out
  }, [w, seed])
  return items.map((b, i) => <B key={i} p={[x0 + b.x, y + b.bh / 2, -3.72]} s={[b.bw, b.bh, 0.3]} c={b.c} rot={[0, 0, b.tilt]} />)
}

function Bookshelf({ onOpen }) {
  const cx = 0.2, w = 1.5
  return (
    <group>
      <B p={[cx, 1.4, -3.95]} s={[w, 2.8, 0.05]} c="#f4e9e1" />
      {[-1, 1].map((s) => <B key={s} p={[cx + s * (w / 2 - 0.025), 1.4, -3.75]} s={[0.05, 2.8, 0.45]} c="#fffaf6" />)}
      {[0.05, 0.85, 1.6, 2.35, 2.8].map((y, i) => <B key={i} p={[cx, y, -3.75]} s={[w, 0.05, 0.45]} c="#fffaf6" />)}
      <Books x0={cx - w / 2 + 0.06} y={0.88} w={w - 0.12} seed={3} />
      <Books x0={cx - w / 2 + 0.06} y={1.63} w={w - 0.12} seed={5} />
      <Books x0={cx - w / 2 + 0.06} y={0.08} w={0.8} seed={8} />
      {[0.84, 1.59, 2.34].map((y, i) => <B key={i} p={[cx, y, -3.515]} s={[1.32, 0.025, 0.018]} c={i % 2 ? '#d9bbef' : '#ffc5a6'} e={i % 2 ? '#cdb4db' : '#ffaf87'} ei={0.55} cast={false} />)}
      {[-0.48, -0.3, -0.12].map((x, i) => <Sph key={i} p={[cx + x, 2.62 - i * 0.12, -3.48]} r={0.1} s={[0.55, 1.5, 0.3]} c={i % 2 ? '#a3b18a' : '#588157'} seg={8} rot={[0, 0, 0.18]} cast={false} />)}
      {/* shelf objects */}
      <Cyl p={[cx + 0.35, 0.3, -3.7]} r={[0.1, 0.16]} h={0.44} c="#ffd6e0" seg={12} />
      <Cyl p={[cx - 0.1, 0.22, -3.7]} r={[0.07, 0.09]} h={0.28} c="#b7d3c0" seg={12} />
      <Pot p={[cx - 0.55, 2.38, -3.72]} c="#d48c70" s={0.55} monstera />
      <Cyl p={[cx + 0.05, 2.55, -3.72]} r={[0.06, 0.1]} h={0.36} c="#cdb4db" seg={12} />
      <Cyl p={[cx + 0.05, 2.8, -3.72]} r={0.012} h={0.22} c="#8fb996" seg={6} cast={false} />
      <Sph p={[cx + 0.05, 2.94, -3.72]} r={0.06} c="#faedcd" seg={8} />
      <Pot p={[cx + 0.5, 2.38, -3.72]} c="#d48c70" s={0.5} tulips />
      <Fairy from={[cx - 0.8, 2.96, -3.48]} to={[cx + 0.8, 2.96, -3.48]} n={9} sag={0.12} />
      <Hotspot position={[cx, 3.25, -3.48]} label="Skills" onClick={() => onOpen('skills')} delay={0.6} />
    </group>
  )
}

// Potted plant. s scales the whole thing; monstera = big leaves, tulips = pink tulips
function Pot({ p, c = '#d48c70', s = 1, monstera, tulips }) {
  const leaves = [[0, 0.5, 0, 0.3, 0], [0.18, 0.62, 0.05, -0.5, 1], [-0.18, 0.58, -0.04, 0.55, 2], [0.04, 0.75, -0.12, -0.15, 3], [-0.06, 0.45, 0.16, 0.2, 4]]
  return (
    <group position={p} scale={s}>
      <Cyl p={[0, 0.17, 0]} r={[0.2, 0.15]} h={0.34} c={c} seg={12} />
      <Cyl p={[0, 0.35, 0]} r={0.19} h={0.03} c="#6b4f3b" seg={12} cast={false} />
      {monstera && leaves.map(([x, y, z, rz, i]) => (
        <group key={i}>
          <Cyl p={[x / 2, y / 2 + 0.2, z / 2]} r={0.012} h={y} c="#588157" seg={5} rot={[0, 0, rz * 0.4]} cast={false} />
          <Sph p={[x * 1.3, y + 0.3, z]} r={0.2} s={[1, 0.08, 0.85]} c={i % 2 ? '#a3b18a' : '#588157'} rot={[0.3, i, rz]} seg={8} />
        </group>
      ))}
      {tulips && [[-0.07, 0.3], [0.06, 0.38], [0, 0.46]].map(([x, h], i) => (
        <group key={i} position={[x, 0.35, (i - 1) * 0.05]}>
          <Cyl p={[0, h / 2, 0]} r={0.01} h={h} c="#588157" seg={5} cast={false} />
          <Sph p={[0, h + 0.03, 0]} r={0.06} s={[1, 1.3, 1]} c={['#ffb3c6', '#ff8fab', '#ffd6e0'][i]} seg={8} />
        </group>
      ))}
    </group>
  )
}

function Wardrobe() {
  return (
    <group position={[-3.6, 0, 2.4]}>
      <B p={[0, 1.5, 0]} s={[0.8, 3.0, 1.5]} c="#f8edeb" />
      <B p={[0.405, 1.5, 0]} s={[0.01, 2.8, 0.02]} c="#e6d3cf" cast={false} />
      {[-0.38, 0.38].map((z) => <B key={z} p={[0.405, 1.5, z]} s={[0.01, 2.8, 0.7]} c="#fbf3f1" cast={false} />)}
      {[-0.06, 0.06].map((z) => <Cyl key={z} p={[0.43, 1.5, z]} r={0.018} h={0.4} c={GOLD} seg={6} cast={false} />)}
      <B p={[0, 3.03, 0]} s={[0.84, 0.06, 1.54]} c="#f1e1dd" />
    </group>
  )
}

function TVUnit({ onOpen, musicOn, toggleMusic }) {
  return (
    <group position={[-3.7, 0, -0.5]}>
      <B p={[0, 0.25, 0]} s={[0.6, 0.5, 1.8]} c="#fffaf6" />
      {[-0.45, 0.45].map((z) => <B key={z} p={[0.305, 0.28, z]} s={[0.01, 0.34, 0.8]} c="#f8edeb" cast={false} />)}
      <B p={[-0.27, 1.5, 0]} s={[0.06, 0.95, 1.65]} c="#2a2230" />
      <B p={[-0.225, 1.5, 0]} s={[0.01, 0.85, 1.55]} m={M.tv} cast={false} />
      {/* lo-fi sunset on the screen */}
      <Disc p={[-0.215, 1.65, 0.3]} r={0.26} c="#fff1e6" rot={[0, Math.PI / 2, 0]} />
      <B p={[-0.218, 1.22, -0.3]} s={[0.005, 0.3, 0.95]} c="#cdb4db" cast={false} />
      <B p={[-0.218, 1.15, 0.35]} s={[0.005, 0.2, 0.8]} c="#b79ced" cast={false} />
      <Pot p={[0, 0.5, 0.65]} c="#ffd6e0" s={0.5} tulips />
      {[-0.6, 0.6].map((z) => <group key={z} position={[-0.12, 0.55, z]}>
        <RB p={[0, 0.14, 0]} s={[0.24, 0.28, 0.24]} c="#fff6ee" r={0.04} />
        <Disc p={[0.125, 0.14, 0]} r={0.065} c="#e07a8f" rot={[0, Math.PI / 2, 0]} />
        <Disc p={[0.126, 0.21, 0]} r={0.027} c="#cdb4db" rot={[0, Math.PI / 2, 0]} />
      </group>)}
      <mesh position={[-0.12, 0.72, 0]} onClick={(event) => { event.stopPropagation(); toggleMusic() }}>
        <boxGeometry args={[0.5, 0.48, 1.6]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Hotspot position={[-0.12, 1.02, 0]} label={musicOn ? 'Pause lo-fi' : 'Play lo-fi'} onClick={toggleMusic} hit={0.34} delay={0.4} />
      {musicOn && <SpeakerNotes position={[-3.82, 0.82, -0.5]} />}
      <Hotspot position={[0.1, 2.35, 0]} label="Featured Work" onClick={() => onOpen('demos')} delay={1.9} />
    </group>
  )
}

function ArtFrame({ p, w, h, children }) {
  return (
    <group position={p}>
      <B p={[0, 0, 0]} s={[w + 0.12, h + 0.12, 0.05]} c="#fffdfb" />
      <B p={[0, 0, 0.026]} s={[w + 0.12, h + 0.12, 0.004]} c={GOLD} o={0.5} cast={false} />
      <B p={[0, 0, 0.03]} s={[w, h, 0.01]} c="#fff8f3" cast={false} />
      {children}
    </group>
  )
}

function GalleryCanvas({ variant = 0, width = 1.8, height = 1.3 }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const ctx = canvas.getContext('2d')
    const sky = ctx.createLinearGradient(0, 0, 0, 480)
    sky.addColorStop(0, variant === 1 ? '#cdb4db' : '#ffafcc')
    sky.addColorStop(0.55, variant === 2 ? '#faedcd' : '#ffd6ba')
    sky.addColorStop(1, '#fff1e6')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 640, 480)

    if (variant === 0) {
      ctx.fillStyle = '#fff1e6'
      ctx.beginPath(); ctx.arc(470, 125, 58, 0, Math.PI * 2); ctx.fill()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath(); ctx.arc(495, 105, 52, 0, Math.PI * 2); ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      ;[[85, 255, 90], [245, 205, 70], [545, 285, 105]].forEach(([x, y, r]) => {
        ctx.fillStyle = 'rgba(255,248,243,.48)'
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.24, -0.08, 0, Math.PI * 2); ctx.fill()
      })
      ctx.fillStyle = 'rgba(255,255,255,.4)'
      ctx.fillRect(0, 348, 640, 132)
    } else {
      ctx.fillStyle = variant === 1 ? '#588157' : '#e07a8f'
      ctx.globalAlpha = 0.7
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.translate(320 + (i - 2) * 70, 260 + (i % 2) * 25); ctx.rotate((i - 2) * 0.24)
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 105, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore()
      }
      ctx.globalAlpha = 1
      ctx.strokeStyle = '#e6be8a'; ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(320, 450); ctx.bezierCurveTo(300, 340, 345, 210, 320, 100); ctx.stroke()
    }
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.needsUpdate = true
    map.anisotropy = 4
    return map
  }, [variant])
  useEffect(() => () => texture.dispose(), [texture])
  return (
      <mesh position={[0, 0, 0.08]} onClick={(event) => event.stopPropagation()}>
      <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} transparent side={THREE.DoubleSide} />
    </mesh>
  )
}

function GalleryFrame({ position, rotation = [0, 0, 0], width, height, variant, onClick }) {
  return (
    <group position={position} rotation={rotation} onClick={onClick}>
      <B p={[0, 0, 0]} s={[width + 0.14, height + 0.14, 0.09]} c="#e6be8a" rough={0.48} />
      <B p={[0, 0, 0.05]} s={[width + 0.045, height + 0.045, 0.018]} c="#fff8f3" cast={false} />
      <GalleryCanvas variant={variant} width={width} height={height} />
      <mesh position={[0, 0, 0.09]} onClick={(event) => { event.stopPropagation(); onClick() }}>
        <planeGeometry args={[width, height]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Frames({ onOpen }) {
  return (
    <group>
      <pointLight position={[2.35, 3.5, -3.15]} color="#ffe1c2" intensity={0.28} distance={3.5} decay={2} />
      <pointLight position={[1.02, 3.05, -3.35]} color="#ffe1c2" intensity={0.14} distance={2.2} decay={2} />
      <pointLight position={[3.55, 3.0, -3.35]} color="#ffe1c2" intensity={0.14} distance={2.2} decay={2} />
      <GalleryFrame position={[2.35, 2.68, -3.96]} width={1.8} height={1.3} variant={0} onClick={() => onOpen('experience')} />
      <GalleryFrame position={[1.02, 2.47, -3.96]} width={0.62} height={0.96} variant={1} onClick={() => onOpen('experience')} />
      <GalleryFrame position={[3.55, 2.48, -3.96]} width={0.56} height={0.9} variant={2} onClick={() => onOpen('experience')} />
      <Hotspot position={[2.35, 3.55, -3.8]} label="Experience" onClick={() => onOpen('experience')} delay={0.3} />
    </group>
  )
}

function TVWallDecor({ onOpen }) {
  return (
    <>
      <group position={[-3.86, 2.72, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <B p={[0, 0, 0]} s={[1.95, 0.09, 0.4]} c="#d9b98c" />
        <Pot p={[-0.7, 0.08, 0.03]} c="#d48c70" s={0.38} monstera />
        {[-0.7, -0.48, -0.26].map((x, i) => <Sph key={i} p={[x, -0.1 - i * 0.09, 0.13]} r={0.085} s={[0.55, 1.45, 0.35]} c={i % 2 ? '#a3b18a' : '#588157'} seg={8} rot={[0, 0, 0.15]} cast={false} />)}
        <Cyl p={[-0.08, 0.11, 0.02]} r={[0.075, 0.09]} h={0.16} c="#cdb4db" seg={12} />
        <Sph p={[-0.08, 0.21, 0.02]} r={0.065} c="#cdb4db" seg={10} />
        <Cyl p={[0.18, 0.11, 0.02]} r={[0.075, 0.09]} h={0.16} c="#faedcd" seg={12} />
        <Sph p={[0.18, 0.21, 0.02]} r={0.065} c="#faedcd" seg={10} />
        <B p={[0.65, 0.22, 0.025]} s={[0.32, 0.4, 0.045]} c="#e6be8a" />
        <B p={[0.65, 0.22, 0.052]} s={[0.26, 0.33, 0.012]} c="#fff8f3" cast={false} />
        <Text position={[0.65, 0.22, 0.063]} fontSize={0.16} color="#e07a8f" anchorX="center" anchorY="middle">{'\u2661'}</Text>
      </group>
      <pointLight position={[-3.4, 3.0, -0.5]} color="#ffd6ba" intensity={0.32} distance={3.5} decay={2} />
      <GalleryFrame position={[-3.9, 3.25, -1.65]} rotation={[0, Math.PI / 2, 0]} width={0.7} height={0.78} variant={1} onClick={() => onOpen('experience')} />
      <GalleryFrame position={[-3.9, 3.15, 0.72]} rotation={[0, Math.PI / 2, 0]} width={0.68} height={0.82} variant={2} onClick={() => onOpen('experience')} />
      <Fairy from={[-3.88, 3.82, -3.65]} to={[-3.88, 3.82, 3.55]} n={18} sag={0.28} />
    </>
  )
}

function Lantern() {
  const rings = [0.2, 0.3, 0.37, 0.4, 0.37, 0.3, 0.2]
  return (
    <group position={[4.15, 0, -2.55]}>
      <Cyl p={[0, 0.5, 0]} r={0.015} h={1.0} c="#3b2a2f" seg={6} />
      {[[0.3, 0], [-0.25, 0.2], [-0.2, -0.22]].map(([x, z], i) => <Cyl key={i} p={[x * 0.5, 0.015, z * 0.5]} r={0.03} h={0.03} c="#3b2a2f" seg={6} cast={false} />)}
      {rings.map((r, i) => (
        <Cyl key={i} p={[0, 1.2 + i * 0.13, 0]} r={[r * (i % 2 ? 1 : 0.94), r * (i % 2 ? 0.94 : 1)]} h={0.13} seg={14} m={M.lantern} />
      ))}
    </group>
  )
}

function Plants() {
  return (
    <group>
      <Pot p={[-3.45, 0, -1.95]} c="#d48c70" s={1.7} monstera />
      <Pot p={[-3.35, 0, 3.55]} c="#d48c70" s={1.5} monstera />
    </group>
  )
}

function MiniRobot({ position, hoverBot = false }) {
  const bob = useRef()
  const head = useRef()
  const arm = useRef()
  const eyeL = useRef()
  const eyeR = useRef()
  const timer = useRef()
  const [happy, setHappy] = useState(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    if (bob.current) bob.current.position.y = Math.sin(t * 2.2 + position[0]) * (hoverBot ? 0.07 : 0.018)
    if (head.current) head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, happy ? 0.32 : Math.sin(t * 1.1) * 0.035, 8, dt)
    if (arm.current) arm.current.rotation.z = Math.sin(t * (happy ? 12 : 2.3)) * (happy ? 0.65 : 0.12)
    const blink = Math.pow(Math.max(0, Math.cos(t * 1.3 + position[0])), 72)
    if (eyeL.current) eyeL.current.scale.y = 1 - blink * 0.8
    if (eyeR.current) eyeR.current.scale.y = 1 - blink * 0.8
  })

  const greet = (event) => {
    event.stopPropagation()
    setHappy(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHappy(false), 1200)
  }

  return (
    <group position={position}>
      <group ref={bob}>
        {hoverBot && <Sph p={[0, 0.03, 0]} r={0.23} s={[1.15, 0.24, 1]} c="#cdb4db" seg={12} />}
        <RB p={[0, 0.22, 0]} s={[0.4, 0.38, 0.3]} c={hoverBot ? '#d7e7d0' : '#fff8f3'} r={0.1} />
        <group ref={head} position={[0, 0.45, 0]}>
          <RB p={[0, 0.06, 0.015]} s={[0.42, 0.32, 0.32]} c={hoverBot ? '#cdb4db' : '#ffccd5'} r={0.12} />
          <RB p={[0, 0.05, 0.185]} s={[0.3, 0.18, 0.025]} c="#1e1b2e" r={0.04} />
          <mesh ref={eyeL} position={[-0.075, 0.06, 0.205]} scale={[1, 1, 1]}><sphereGeometry args={[0.027, 10, 8]} /><meshBasicMaterial color={happy ? '#ff8fab' : '#94f7e8'} /></mesh>
          <mesh ref={eyeR} position={[0.075, 0.06, 0.205]} scale={[1, 1, 1]}><sphereGeometry args={[0.027, 10, 8]} /><meshBasicMaterial color={happy ? '#ff8fab' : '#94f7e8'} /></mesh>
          {hoverBot && <RB p={[-0.24, 0.08, 0]} s={[0.12, 0.14, 0.1]} c="#ffd6ba" r={0.05} />}
          {hoverBot && <RB p={[0.24, 0.08, 0]} s={[0.12, 0.14, 0.1]} c="#ffd6ba" r={0.05} />}
        </group>
        <Cyl p={[0, 0.72, 0]} r={0.018} h={0.16} c="#e6be8a" seg={8} />
        <Sph p={[0, 0.81, 0]} r={0.045} c="#ff8fab" e="#ff8fab" ei={0.8} seg={10} />
        <RB p={[-0.27, 0.25, 0]} s={[0.16, 0.1, 0.13]} c="#ffccd5" r={0.05} />
        <group ref={arm} position={[0.27, 0.3, 0]}>
          <RB p={[0.06, -0.02, 0]} s={[0.16, 0.1, 0.13]} c="#ffccd5" r={0.05} />
        </group>
        {hoverBot && [-1, 1].map((side) => <Cyl key={side} p={[side * 0.22, 0.09, 0]} r={0.075} h={0.08} c="#e6be8a" rot={[0, 0, Math.PI / 2]} seg={10} />)}
        {happy && <Text position={[0, 1.0, 0.05]} fontSize={0.24} color="#ff8fab" anchorX="center" anchorY="middle">{'\u2661'}</Text>}
      </group>
      <mesh position={[0, 0.4, 0.02]} onClick={greet}>
        <boxGeometry args={[0.62, 0.95, 0.5]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------- whole scene ---------- */
function SpeakerNotes({ position }) {
  const notes = useRef([])
  const textNodes = useRef([])
  const glyphs = ['♪', '♫', '♪', '♫']
  useFrame(({ clock }) => {
    notes.current.forEach((node, i) => {
      if (!node) return
      const phase = (clock.elapsedTime * 0.65 + i * 0.48) % 1
      node.position.y = phase * 0.85
      node.position.x = Math.sin(clock.elapsedTime * 2 + i) * 0.12
      if (textNodes.current[i]) textNodes.current[i].material.opacity = 1 - phase
    })
  })
  return <group position={position}>{glyphs.map((glyph, i) => <group key={i} ref={(n) => { notes.current[i] = n }}><Billboard><Text ref={(n) => { textNodes.current[i] = n }} fontSize={0.22} color="#ff8fab" anchorX="center" anchorY="middle">{glyph}</Text></Billboard></group>)}</group>
}

function MusicWelcome({ onStart, onQuiet }) {
  return (
    <Html fullscreen zIndexRange={[100, 0]} style={{ pointerEvents: 'auto' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 20, background: 'rgba(28,20,29,.62)', backdropFilter: 'blur(8px)' }}>
        <section style={{ width: 'min(390px, 92vw)', padding: '28px 30px', textAlign: 'center', borderRadius: 26, color: '#4a2f3a', background: 'rgba(255,248,243,.96)', border: '1px solid rgba(255,255,255,.8)', boxShadow: '0 20px 60px rgba(0,0,0,.3)' }}>
          <div style={{ fontSize: 30, color: '#e07a8f', marginBottom: 8 }}>♫</div>
          <h2 style={{ margin: '0 0 8px', font: '700 1.5rem Georgia, serif' }}>A little lo-fi for your visit?</h2>
          <p style={{ margin: '0 0 20px', color: '#8a6b77', lineHeight: 1.55 }}>Settle into the room with a soft soundtrack. You can pause it anytime from the TV speakers.</p>
          <button onClick={onStart} style={{ display: 'block', width: '100%', padding: '11px 16px', border: 0, borderRadius: 999, background: '#e07a8f', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Enter with music</button>
          <button onClick={onQuiet} style={{ marginTop: 12, padding: '5px 12px', border: 0, background: 'transparent', color: '#8a6b77', cursor: 'pointer' }}>Enter quietly</button>
        </section>
      </div>
    </Html>
  )
}

function RoomScene({ timeRef, onOpen, onPet }) {
  const env = useMemo(makeEnv, [])
  const [musicOn, setMusicOn] = useState(false)
  const [welcomeOpen, setWelcomeOpen] = useState(true)
  const audio = useRef(null)
  useEffect(() => () => {
    audio.current?.pause()
  }, [])
  const toggleMusic = async () => {
    if (musicOn) {
      audio.current?.pause()
      setMusicOn(false)
      return false
    }
    const player = audio.current || new Audio(espressoUrl)
    player.loop = true
    player.volume = 0.35
    audio.current = player
    try {
      await player.play()
      setMusicOn(true)
      return true
    } catch {
      setMusicOn(false)
      return false
    }
  }
  return (
    <>
      <color attach="background" args={['#1c141d']} />
      <Rig />
      <Lighting timeRef={timeRef} env={env} />
      <Shell />
      <Desk onOpen={onOpen} />
      <MiniRobot position={[-1.3, 0.81, -3.2]} />
      <Chair />
      <Sofa />
      <RugAndTable />
      <Bookshelf onOpen={onOpen} />
      <Wardrobe />
      <TVUnit onOpen={onOpen} musicOn={musicOn} toggleMusic={toggleMusic} />
      <TVWallDecor onOpen={onOpen} />
      <Frames onOpen={onOpen} />
      <Lantern />
      <Plants />
      <MiniRobot position={[-2.55, 0.02, -1.25]} hoverBot />
      <Fairy from={[-3.9, 3.6, -3.7]} to={[-1.1, 3.6, -3.7]} n={14} sag={0.25} />
      <CozyBasket />
      <PetBed />
      <ContactShadows position={[0, -0.16, 0]} opacity={0.3} scale={9} blur={2.5} far={4} resolution={256} />
      <Avatar timeRef={timeRef} onOpen={onOpen} />
      <Puppy position={[0.6, 0, -0.4]} onPet={onPet} />
      {welcomeOpen && <MusicWelcome onStart={async () => { if (await toggleMusic()) setWelcomeOpen(false) }} onQuiet={() => setWelcomeOpen(false)} />}
    </>
  )
}

export default memo(RoomScene)
