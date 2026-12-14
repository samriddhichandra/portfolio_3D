import { RoundedBox } from '@react-three/drei'

// Compact low-poly primitives. p = position, s = size/scale, c = colour, o = opacity, e/ei = emissive colour/intensity.
const mat = (c, o, e, ei, rough = 0.85, shared) =>
  shared ? <primitive object={shared} attach="material" /> : (
    <meshStandardMaterial color={c} roughness={rough} emissive={e || '#000000'} emissiveIntensity={ei || 0}
      transparent={o !== undefined} opacity={o ?? 1} depthWrite={o === undefined} />
  )

export const B = ({ p = [0, 0, 0], s = [1, 1, 1], c = '#fff', o, e, ei, rot, cast = true, m, rough, ...rest }) => (
  <mesh position={p} rotation={rot} castShadow={cast && o === undefined} receiveShadow {...rest}>
    <boxGeometry args={s} />
    {mat(c, o, e, ei, rough, m)}
  </mesh>
)

export const RB = ({ p = [0, 0, 0], s = [1, 1, 1], c = '#fff', r = 0.08, rot, rough = 0.95, ...rest }) => (
  <RoundedBox args={s} radius={r} smoothness={3} position={p} rotation={rot} castShadow receiveShadow {...rest}>
    <meshStandardMaterial color={c} roughness={rough} />
  </RoundedBox>
)

// Cylinder: r = [top, bottom] or a number, h = height
export const Cyl = ({ p = [0, 0, 0], r = 0.1, h = 1, c = '#fff', seg = 16, rot, o, e, ei, cast = true, m, ...rest }) => (
  <mesh position={p} rotation={rot} castShadow={cast} receiveShadow {...rest}>
    <cylinderGeometry args={[Array.isArray(r) ? r[0] : r, Array.isArray(r) ? r[1] : r, h, seg]} />
    {mat(c, o, e, ei, 0.85, m)}
  </mesh>
)

// Sphere with optional non-uniform scale
export const Sph = ({ p = [0, 0, 0], r = 0.1, s = [1, 1, 1], c = '#fff', seg = 16, rot, e, ei, o, cast = true, m, ...rest }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow={cast} receiveShadow {...rest}>
    <sphereGeometry args={[r, seg, Math.max(8, seg - 4)]} />
    {mat(c, o, e, ei, 0.9, m)}
  </mesh>
)

// Flat disc / plane helpers for wall art and screens
export const Disc = ({ p, r = 0.1, c, rot, s = [1, 1, 1], e, ei, ...rest }) => (
  <mesh position={p} rotation={rot} scale={s} {...rest}>
    <circleGeometry args={[r, 24]} />
    <meshStandardMaterial color={c} emissive={e || '#000'} emissiveIntensity={ei || 0} roughness={0.9} />
  </mesh>
)
