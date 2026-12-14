import { memo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { B, RB, Cyl, Sph } from './parts'
import { Hotspot } from './InteractiveItems'
import { activityAt } from './portfolioData'

const { damp, lerp, clamp } = THREE.MathUtils
const PI = Math.PI
const SKIN = '#ffd1b8'
const SWEATER = '#ffccd5'
const CREAM = '#fff1e6'
const HAIR = '#4a3036'
const WAVE_T = 1.8
const WALK_Y = 1.08

/* Rig hierarchy (all pivots are <group>s):
   root > hips > [thighL > shinL] [thighR > shinR] > torso > [shoulderL > elbowL] [shoulderR > elbowR] > neck > head
   Pose targets are joint angles in radians; useFrame damps toward them and layers on breathing, blinking, typing, waving. */
const BASE = { hipsRx: 0, thigh: -PI / 2, shin: PI / 2, spread: 0.06, torsoX: 0, shLx: -0.2, shRx: -0.2, shZ: 0.08, elLx: -0.3, elRx: -0.3, neckX: 0, ringY: 1.75, ringZ: 0 }
const POSES = {
  code: { ...BASE, torsoX: 0.14, shLx: -0.75, shRx: -0.75, elLx: -0.95, elRx: -0.95, neckX: -0.1, pos: [-2.5, 0.66, -2.5], ry: PI },
  relax: { ...BASE, torsoX: -0.08, shLx: -0.3, shRx: -0.3, elLx: -0.8, elRx: -0.8, neckX: 0.03, spread: 0.12, pos: [2.75, 0.76, -3.45], ry: 0 },
  sleep: { ...BASE, hipsRx: -PI / 2, thigh: -0.6, shin: 1.0, shLx: -0.1, shRx: -0.1, elLx: -0.6, elRx: -0.6, ringY: 0.75, ringZ: -0.95, pos: [2.75, 1.02, -3.43], ry: PI / 2 },
}
const WALK = { ...BASE, thigh: 0, shin: 0, torsoX: 0.04, shLx: 0, shRx: 0, elLx: -0.15, elRx: -0.15, ringY: 1.2 }
const KEYS = ['hipsRx', 'thigh', 'shin', 'spread', 'torsoX', 'shLx', 'shRx', 'shZ', 'elLx', 'elRx', 'neckX', 'ringY', 'ringZ']
const angleDiff = (a, b) => ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI

function Leg({ x, thighRef, shinRef }) {
  return (
    <group ref={thighRef} position={[x, -0.02, 0]}>
      <Cyl p={[0, -0.25, 0]} r={[0.085, 0.07]} h={0.5} c={SKIN} seg={10} />
      <group ref={shinRef} position={[0, -0.5, 0]}>
        <Sph r={0.07} c={SKIN} seg={10} />
        <Cyl p={[0, -0.22, 0]} r={[0.065, 0.055]} h={0.44} c={SKIN} seg={10} />
        {/* cozy sock with pink cuff */}
        <Cyl p={[0, -0.34, 0]} r={0.072} h={0.26} c={CREAM} seg={10} />
        <Cyl p={[0, -0.22, 0]} r={0.079} h={0.05} c="#ffb3c6" seg={10} />
        <Sph p={[0, -0.5, 0.07]} r={0.085} s={[1, 0.65, 1.55]} c={CREAM} seg={10} />
      </group>
    </group>
  )
}

function Arm({ side, shRef, elRef }) {
  return (
    <group ref={shRef} position={[side * 0.31, 0.55, 0]}>
      <Sph r={0.1} c={SKIN} seg={10} />
      <Cyl p={[0, -0.17, 0]} r={[0.12, 0.14]} h={0.34} c={SWEATER} seg={10} />
      <group ref={elRef} position={[0, -0.32, 0]}>
        <Cyl p={[0, -0.14, 0]} r={[0.14, 0.11]} h={0.3} c={SWEATER} seg={10} />
        <Cyl p={[0, -0.29, 0]} r={0.108} h={0.05} c={CREAM} seg={10} />
        <Sph p={[0, -0.35, 0]} r={0.07} c={SKIN} seg={10} />
      </group>
    </group>
  )
}

function Eye({ x, eyeRef }) {
  return (
    <group ref={eyeRef} position={[x, 0.26, 0.24]}>
      <Sph r={0.05} s={[1, 1.3, 0.45]} c="#3b2a2f" seg={10} cast={false} />
      <Sph p={[0.015, 0.025, 0.02]} r={0.016} c="#ffffff" seg={6} cast={false} />
      <Sph p={[-0.012, -0.02, 0.02]} r={0.008} c="#ffffff" seg={6} cast={false} />
    </group>
  )
}

function Avatar({ timeRef, onOpen }) {
  const r = {
    root: useRef(), hips: useRef(), torso: useRef(), neck: useRef(), hairBack: useRef(), mouth: useRef(), ring: useRef(),
    thL: useRef(), thR: useRef(), shnL: useRef(), shnR: useRef(), shL: useRef(), shR: useRef(), elL: useRef(), elR: useRef(), eyeL: useRef(), eyeR: useRef(),
  }
  const start = POSES[activityAt(timeRef.current)]
  const cur = useRef({ ...start, x: start.pos[0], y: start.pos[1], z: start.pos[2] })
  const walking = useRef(false)
  const wave = useRef(0)
  const blink = useRef({ next: 2, t: 0 })
  const [act, setAct] = useState(activityAt(timeRef.current))

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = clock.elapsedTime
    const a = activityAt(timeRef.current)
    if (a !== act) setAct(a)
    const tp = POSES[a], c = cur.current
    const dx = tp.pos[0] - c.x, dz = tp.pos[2] - c.z, dist = Math.hypot(dx, dz)
    if (!walking.current && dist > 0.35) walking.current = true
    if (walking.current && dist < 0.04) walking.current = false
    const w = walking.current
    const tg = w ? WALK : tp

    // locomotion: walk straight to the new spot facing the direction of travel, then settle into the pose
    if (w) {
      const step = Math.min(dist, 1.7 * dt)
      c.x += (dx / dist) * step; c.z += (dz / dist) * step
      c.ry += angleDiff(c.ry, Math.atan2(dx, dz)) * (1 - Math.exp(-8 * dt))
    } else {
      c.x = damp(c.x, tp.pos[0], 6, dt); c.z = damp(c.z, tp.pos[2], 6, dt)
      c.ry += angleDiff(c.ry, tp.ry) * (1 - Math.exp(-6 * dt))
    }
    c.y = damp(c.y, w ? WALK_Y : tp.pos[1], 6, dt)
    for (const k of KEYS) c[k] = damp(c[k], tg[k], 6, dt)

    const ph = t * 7
    const sleeping = a === 'sleep' && !w
    const bob = w ? Math.abs(Math.sin(ph)) * 0.04 : 0
    r.root.current.position.set(c.x, c.y + bob, c.z)
    r.root.current.rotation.y = c.ry
    r.hips.current.rotation.x = c.hipsRx

    // legs: walk cycle, relaxed foot swing
    const sw = w ? Math.sin(ph) * 0.5 : 0
    r.thL.current.rotation.set(c.thigh + sw, 0, -c.spread)
    r.thR.current.rotation.set(c.thigh - sw, 0, c.spread)
    const idle = a === 'relax' && !w ? Math.sin(t * 1.6) * 0.07 : 0
    r.shnL.current.rotation.x = c.shin + (w ? Math.max(0, -Math.sin(ph)) * 0.7 : idle)
    r.shnR.current.rotation.x = c.shin + (w ? Math.max(0, Math.sin(ph)) * 0.7 : -idle)

    // breathing
    const br = Math.sin(t * (sleeping ? 1.1 : 1.8))
    r.torso.current.scale.set(1 + br * 0.006, 1 + br * (sleeping ? 0.025 : 0.014), 1)
    r.torso.current.rotation.x = c.torsoX

    // arms: pose, typing at desk, walking swing, wave on click
    const typing = a === 'code' && !w ? Math.sin(t * 13) * 0.07 : 0
    const swing = w ? Math.sin(ph) * 0.5 : 0
    wave.current = Math.max(0, wave.current - dt)
    const e = clamp(Math.min(wave.current * 3, (WAVE_T - wave.current) * 5), 0, 1)
    r.shL.current.rotation.set(c.shLx - swing, 0, -c.shZ)
    r.elL.current.rotation.x = c.elLx + typing
    r.shR.current.rotation.set(lerp(c.shRx + swing, 0, e), 0, lerp(c.shZ, 2.5, e))
    r.elR.current.rotation.set(lerp(c.elRx - typing, 0, e), 0, e * (0.25 + Math.sin(t * 12) * 0.55))

    // head: sway, tilt, hair follows
    r.neck.current.rotation.set(c.neckX, Math.sin(t * 0.5) * 0.12 * (sleeping ? 0.2 : 1), Math.sin(t * 0.4) * 0.03 + e * 0.12 + (sleeping ? 0.12 : 0))
    r.hairBack.current.rotation.x = Math.sin(t * 1.3) * 0.03 - c.torsoX * 0.4

    // blinking, sleepy and happy eyes, smile
    const bl = blink.current
    if (t > bl.next) { bl.t = 0.14; bl.next = t + 2 + Math.random() * 3 }
    bl.t = Math.max(0, bl.t - dt)
    const closed = Math.max(sleeping ? 0.92 : 0, bl.t > 0 ? Math.sin((bl.t / 0.14) * PI) : 0, e * 0.35)
    r.eyeL.current.scale.y = r.eyeR.current.scale.y = 1 - closed * 0.9
    r.mouth.current.scale.set(1 + e * 0.5, 1 + e * 2, 1)
    r.ring.current.position.set(0, c.ringY, c.ringZ)
  })

  const hello = () => {
    if (act !== 'sleep') wave.current = WAVE_T
    onOpen('about')
  }

  return (
    <group ref={r.root}>
      <group ref={r.hips}>
        {/* cream skirt / loungewear */}
        <Cyl p={[0, -0.03, 0]} r={[0.19, 0.29]} h={0.26} c={CREAM} seg={14} />
        <Leg x={-0.12} thighRef={r.thL} shinRef={r.shnL} />
        <Leg x={0.12} thighRef={r.thR} shinRef={r.shnR} />

        <group ref={r.torso} position={[0, 0.06, 0]}>
          {/* oversized off-shoulder blush sweater */}
          <RB p={[0, 0.3, 0]} s={[0.58, 0.56, 0.38]} c={SWEATER} r={0.12} />
          <RB p={[0, 0.03, 0]} s={[0.62, 0.09, 0.42]} c={CREAM} r={0.04} />
          <RB p={[0, 0.61, -0.01]} s={[0.54, 0.1, 0.3]} c={SKIN} r={0.05} />
          <RB p={[0, 0.575, 0.01]} s={[0.58, 0.05, 0.36]} c="#ffb3c6" r={0.02} />
          <Arm side={-1} shRef={r.shL} elRef={r.elL} />
          <Arm side={1} shRef={r.shR} elRef={r.elR} />

          <group ref={r.neck} position={[0, 0.66, 0]}>
            <Cyl p={[0, 0.03, 0]} r={0.05} h={0.12} c={SKIN} seg={8} />
            <group position={[0, 0.1, 0]}>
              <Sph p={[0, 0.24, 0]} r={0.27} c={SKIN} seg={20} />
              <Eye x={-0.1} eyeRef={r.eyeL} />
              <Eye x={0.1} eyeRef={r.eyeR} />
              {[-1, 1].map((s) => <B key={s} p={[s * 0.1, 0.32, 0.235]} s={[0.11, 0.014, 0.02]} rot={[0, 0, s * -0.12]} c="#3b2a2f" cast={false} />)}
              {[-1, 1].map((s) => <Sph key={s} p={[s * 0.17, 0.17, 0.2]} r={0.05} s={[1.2, 0.7, 0.3]} c="#ff9eb5" o={0.8} seg={8} cast={false} />)}
              <Sph p={[0, 0.2, 0.265]} r={0.011} c="#f2b79c" seg={6} cast={false} />
              <group ref={r.mouth} position={[0, 0.135, 0.255]}>
                <Sph r={0.02} s={[1.8, 0.7, 0.4]} c="#d9667a" seg={8} cast={false} />
              </group>
              {/* long hair, bangs, side locks, pastel clips */}
              <Sph p={[0, 0.3, -0.02]} r={0.285} s={[1, 0.88, 1]} c={HAIR} />
              <group ref={r.hairBack} position={[0, 0.28, -0.04]}>
                <Sph p={[0, -0.05, -0.1]} r={0.27} s={[1.12, 1.15, 0.7]} c={HAIR} />
                <Sph p={[0, -0.42, -0.16]} r={0.24} s={[1.05, 1.9, 0.5]} c={HAIR} />
              </group>
              {[-0.15, -0.05, 0.05, 0.15].map((x, i) => (
                <Sph key={x} p={[x, 0.45 - Math.abs(x) * 0.25, 0.17]} r={0.085} s={[1.1, 0.9, 0.6]} c={HAIR} seg={10} rot={[0.2, 0, x * -1.5 + (i % 2 ? 0.1 : -0.1)]} />
              ))}
              {[-1, 1].map((s) => <Sph key={s} p={[s * 0.255, 0.12, 0.07]} r={0.075} s={[0.7, 2.7, 0.75]} c={HAIR} seg={10} />)}
              <B p={[0.2, 0.4, 0.17]} s={[0.1, 0.03, 0.025]} rot={[0, 0, 0.5]} c="#cdb4db" cast={false} />
              <Sph p={[0.2, 0.4, 0.19]} r={0.03} c="#ffb3c6" seg={8} cast={false} />
              <B p={[0.14, 0.43, 0.19]} s={[0.08, 0.025, 0.02]} rot={[0, 0, 0.5]} c="#b7d3c0" cast={false} />
            </group>
          </group>
        </group>
      </group>

      {act === 'sleep' && (
        <Html position={[0, 1.25, -0.95]} center style={{ pointerEvents: 'none' }} zIndexRange={[5, 0]}>
          <div className="zzz">z z z</div>
        </Html>
      )}

      <mesh position={[0, 0.55, 0]} onClick={(ev) => { ev.stopPropagation(); hello() }}>
        <sphereGeometry args={[0.75, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={r.ring}>
        <Hotspot label="About Me" onClick={hello} delay={1.3} />
      </group>
    </group>
  )
}

export default memo(Avatar)
